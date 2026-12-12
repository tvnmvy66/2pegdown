"use client";

import { useEffect, useMemo, useState } from "react";
import { event } from "@/lib/event";
import {
  buildWhatsappPollText,
  createEmptyPollCounts,
  DEFAULT_POLL_ID,
  POLL_DEFINITIONS,
  type PollCounts,
  type PollDefinition
} from "@/lib/poll";
import { PollWordmark } from "@/components/zine-art";

const VOTER_ID_KEY = "2pegdown:voterId";

function getVoteCacheKey(pollId: string): string {
  return `2pegdown:poll:${event.id}:${pollId}`;
}

function getOrCreateVoterId(): string {
  try {
    const existing = window.localStorage.getItem(VOTER_ID_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,80}$/.test(existing)) {
      return existing;
    }
    const generated =
      typeof window.crypto?.randomUUID === "function"
        ? window.crypto.randomUUID().replace(/-/g, "")
        : `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(VOTER_ID_KEY, generated);
    return generated;
  } catch {
    return `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  }
}

interface LivePollProps {
  initialPoll?: PollDefinition;
}

export default function DressCodePoll({
  initialPoll = POLL_DEFINITIONS[0]
}: LivePollProps) {
  const [poll, setPoll] = useState<PollDefinition>(initialPoll);
  const [counts, setCounts] = useState<PollCounts>(() =>
    createEmptyPollCounts(initialPoll.options)
  );
  const [totalVotes, setTotalVotes] = useState(0);
  const [userVote, setUserVote] = useState<string | null>(null);
  const [voterId, setVoterId] = useState<string>("");
  const [storageMode, setStorageMode] = useState<"mongodb" | "memory" | null>(null);
  const [liveState, setLiveState] = useState<"connecting" | "live" | "polling">("connecting");
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [copiedPoll, setCopiedPoll] = useState(false);
  const [pollUrl, setPollUrl] = useState("");

  useEffect(() => {
    setPollUrl(`${window.location.origin}/#poll`);
    const id = getOrCreateVoterId();
    setVoterId(id);

    const validIds = new Set(initialPoll.options.map((option) => option.id));
    try {
      const cached = window.localStorage.getItem(getVoteCacheKey(initialPoll.pollId));
      if (cached && validIds.has(cached)) {
        setUserVote(cached);
      }
    } catch {
      // Ignore storage restrictions.
    }

    let active = true;
    let fallbackInterval: number | null = null;
    let source: EventSource | null = null;

    async function fetchSnapshot() {
      try {
        const response = await fetch(
          `/api/poll?pollId=${encodeURIComponent(initialPoll.pollId)}&voterId=${encodeURIComponent(id)}`,
          { cache: "no-store" }
        );
        const data = await response.json();
        if (!response.ok || !active) return;
        if (data.poll) setPoll(data.poll);
        if (data.counts) setCounts(data.counts);
        if (typeof data.totalVotes === "number") setTotalVotes(data.totalVotes);
        if (data.storage) setStorageMode(data.storage);
        if (data.userVote) {
          setUserVote(data.userVote);
          try {
            window.localStorage.setItem(getVoteCacheKey(initialPoll.pollId), data.userVote);
          } catch {
            // Ignore storage errors.
          }
        }
      } catch {
        // Keep current UI state on transient poll fetch failures.
      }
    }

    function startFallbackPolling() {
      if (fallbackInterval !== null || !active) return;
      setLiveState("polling");
      void fetchSnapshot();
      fallbackInterval = window.setInterval(() => {
        if (document.visibilityState === "visible") {
          void fetchSnapshot();
        }
      }, 4000);
    }

    if (typeof EventSource !== "undefined") {
      source = new EventSource(
        `/api/poll/stream?pollId=${encodeURIComponent(initialPoll.pollId)}&voterId=${encodeURIComponent(id)}`
      );

      source.addEventListener("poll-update", (eventObj) => {
        if (!active) return;
        try {
          const payload = JSON.parse((eventObj as MessageEvent).data);
          if (payload.counts) setCounts(payload.counts);
          if (typeof payload.totalVotes === "number") setTotalVotes(payload.totalVotes);
          if (payload.storage) setStorageMode(payload.storage);
          if (typeof payload.userVote === "string") {
            setUserVote(payload.userVote);
            try {
              window.localStorage.setItem(getVoteCacheKey(initialPoll.pollId), payload.userVote);
            } catch {
              // Ignore storage errors.
            }
          }
          setLiveState("live");
        } catch {
          // Ignore malformed stream frame.
        }
      });

      source.onerror = () => {
        if (!active) return;
        if (source?.readyState === EventSource.CLOSED) {
          source.close();
          startFallbackPolling();
        } else {
          // Temporary reconnect or proxy drop: fetch fresh snapshot and switch to polling if needed.
          setLiveState("polling");
          void fetchSnapshot();
        }
      };
    } else {
      startFallbackPolling();
    }

    // Also pull full poll definition once on mount so DB-updated metadata syncs cleanly.
    void fetchSnapshot();

    return () => {
      active = false;
      if (source) source.close();
      if (fallbackInterval !== null) window.clearInterval(fallbackInterval);
    };
  }, [initialPoll]);

  const topCount = useMemo(() => {
    const values = Object.values(counts);
    return values.length ? Math.max(...values) : 0;
  }, [counts]);

  const leadingOptions = useMemo(() => {
    if (topCount === 0) return [];
    return poll.options.filter((option) => (counts[option.id] ?? 0) === topCount);
  }, [poll.options, counts, topCount]);

  const selectedOption = useMemo(
    () => poll.options.find((option) => option.id === userVote) ?? null,
    [poll.options, userVote]
  );

  async function handleVote(optionId: string) {
    if (submittingId || poll.status !== "open") return;
    setErrorMessage("");

    const activeVoterId = voterId || getOrCreateVoterId();
    if (!voterId) setVoterId(activeVoterId);

    const previousCounts = counts;
    const previousTotal = totalVotes;
    const previousVote = userVote;

    if (previousVote === optionId) {
      return;
    }

    const nextCounts: PollCounts = { ...previousCounts };
    if (previousVote && previousVote in nextCounts) {
      nextCounts[previousVote] = Math.max(0, nextCounts[previousVote] - 1);
    }
    nextCounts[optionId] = (nextCounts[optionId] ?? 0) + 1;

    setCounts(nextCounts);
    setTotalVotes(previousVote ? previousTotal : previousTotal + 1);
    setUserVote(optionId);
    setSubmittingId(optionId);

    try {
      const response = await fetch("/api/poll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pollId: poll.pollId || DEFAULT_POLL_ID,
          optionId,
          voterId: activeVoterId
        })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Could not save your vote. Please try again.");
      }
      if (data.poll) setPoll(data.poll);
      if (data.counts) setCounts(data.counts);
      if (typeof data.totalVotes === "number") setTotalVotes(data.totalVotes);
      if (data.storage) setStorageMode(data.storage);
      if (data.userVote) {
        setUserVote(data.userVote);
        try {
          window.localStorage.setItem(getVoteCacheKey(poll.pollId), data.userVote);
        } catch {
          // Ignore storage errors.
        }
      }
    } catch (error) {
      setCounts(previousCounts);
      setTotalVotes(previousTotal);
      setUserVote(previousVote);
      setErrorMessage(
        error instanceof Error ? error.message : "Could not save your vote. Please try again."
      );
    } finally {
      setSubmittingId(null);
    }
  }

  async function handleCopyWhatsappPoll() {
    try {
      await navigator.clipboard.writeText(buildWhatsappPollText(poll.title, poll.options));
      setCopiedPoll(true);
      window.setTimeout(() => setCopiedPoll(false), 2200);
    } catch {
      setErrorMessage("Could not copy automatically—select and share your pick on WhatsApp instead.");
    }
  }

  const shareVoteMessage = selectedOption
    ? `I voted "${selectedOption.title}" for the 2pegdown dress code on Sat 19 Dec in Malad. Cast your vote: ${pollUrl}`
    : `Vote on the 2pegdown dress code for Sat 19 Dec in Malad: ${pollUrl}`;

  const liveBadgeText =
    liveState === "live"
      ? storageMode === "mongodb"
        ? "LIVE · DB SYNCED"
        : "LIVE STREAM"
      : liveState === "polling"
        ? "LIVE · AUTO SYNC"
        : "CONNECTING…";

  return (
    <div className="poll-block" id="poll">
      <div className="poll-header">
        <div className="poll-heading-col">
          <span className="tape-badge tape-badge-white">{poll.badge}</span>
          <PollWordmark className="poll-svg" />
          <p className="poll-intro">{poll.description}</p>
        </div>

        <div className="poll-scoreboard" aria-live="polite">
          <div className="poll-score-top">
            <span>REAL-TIME BALLOT</span>
            <span className="poll-live-pill">
              <i className="poll-live-dot" aria-hidden="true" />
              {liveBadgeText}
            </span>
          </div>
          <div className="poll-score-stats">
            <div>
              <strong>{totalVotes}</strong>
              <small>{totalVotes === 1 ? "VOTE CAST" : "VOTES CAST"}</small>
            </div>
            <div className="poll-score-leader">
              <span>{leadingOptions.length > 1 ? "TIED AT #1" : "CURRENT LEADER"}</span>
              <strong>
                {leadingOptions.length > 0
                  ? leadingOptions.map((item) => item.title).join(" / ")
                  : "BE THE FIRST TO VOTE"}
              </strong>
            </div>
          </div>
        </div>
      </div>

      <div className="poll-grid" role="group" aria-label="Live party dress code poll options">
        {poll.options.map((option, index) => {
          const voteCount = counts[option.id] ?? 0;
          const percent = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0;
          const isSelected = userVote === option.id;
          const isLeader = topCount > 0 && voteCount === topCount;
          const isFeatured = index === 0;

          return (
            <button
              type="button"
              key={option.id}
              className={`poll-card ${isFeatured ? "poll-card-featured" : ""} ${
                isSelected ? "is-selected" : ""
              }`}
              data-accent={option.accent}
              aria-pressed={isSelected}
              disabled={submittingId !== null || poll.status !== "open"}
              onClick={() => handleVote(option.id)}
            >
              <div className="poll-card-top">
                <div className="poll-card-badges">
                  <span className="poll-num">{option.number}</span>
                  <span className="poll-tag">{option.tag}</span>
                  {isLeader && <span className="poll-leader-badge">LEADING</span>}
                </div>
                <span className="poll-pick-state">
                  {submittingId === option.id ? "SAVING…" : isSelected ? "YOUR PICK ✓" : "TAP TO VOTE"}
                </span>
              </div>

              <h3 className="poll-card-title">{option.title}</h3>
              <p className="poll-card-desc">{option.description}</p>
              {option.fitNote && (
                <p className="poll-card-note">
                  <b>FIT CHECK:</b> {option.fitNote}
                </p>
              )}

              <div className="poll-meter-row">
                <div className="poll-meter-track" aria-hidden="true">
                  <div className="poll-meter-fill" style={{ width: `${percent}%` }} />
                </div>
                <span className="poll-meter-stat">
                  <strong>{percent}%</strong> · {voteCount} {voteCount === 1 ? "vote" : "votes"}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {errorMessage && (
        <p className="poll-error" role="alert">
          {errorMessage}
        </p>
      )}

      <div className="poll-actions-bar">
        <p className="poll-status-copy" aria-live="polite">
          {selectedOption ? (
            <>
              Locked in: <strong>{selectedOption.title}</strong>. Results update live—tap any look to switch.
            </>
          ) : (
            "Tap any fit above to cast your vote. Tally updates live across all guests."
          )}
        </p>
        <div className="poll-action-buttons">
          <button type="button" className="button poll-copy-btn" onClick={handleCopyWhatsappPoll}>
            {copiedPoll ? "COPIED POLL ✓" : "COPY WHATSAPP POLL"}
          </button>
          <a
            className="button button-cyan"
            href={`https://wa.me/?text=${encodeURIComponent(shareVoteMessage)}`}
            target="_blank"
            rel="noreferrer"
          >
            {selectedOption ? "SHARE YOUR PICK ↗" : "SHARE POLL ↗"}
          </a>
        </div>
      </div>
    </div>
  );
}
