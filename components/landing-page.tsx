"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { event, eventConfig } from "@/lib/event";
import { houseRulesAfterReveal, websiteHouseGuidelines } from "@/lib/guidelines";
import DressCodePoll from "@/components/dress-code-poll";
import HeroSnow from "@/components/hero-snow";
import {
  AboutWordmark,
  DetailCardArt,
  FaqWordmark,
  FooterCroppedWordmark,
  HeroWordmark,
  HowWordmark,
  ManifestoWordmark,
  SmileyPair,
  StepCardArt,
  VibeBannerWordmark
} from "@/components/zine-art";

type FormState = {
  fullName: string;
  phone: string;
  age: string;
  groupSize: string;
  interest: "in" | "curious";
  instagramHandle: string;
  area: string;
  source: string;
  email: string;
  consent: boolean;
  futureEvents: boolean;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  refCode: string;
  honeypot: string;
};

type FieldErrors = Partial<Record<"fullName" | "phone" | "age" | "email" | "consent", string>>;

const initialForm: FormState = {
  fullName: "",
  phone: "",
  age: "",
  groupSize: "1",
  interest: "in",
  instagramHandle: "",
  area: "",
  source: "",
  email: "",
  consent: false,
  futureEvents: false,
  utmSource: "",
  utmMedium: "",
  utmCampaign: "",
  refCode: "",
  honeypot: ""
};

const faqs = [
  {
    question: "Is it 18+?",
    answer: "Yep. 18+ only. Bring a valid photo ID—we’ll check it at the door."
  },
  {
    question: `What does ₹${event.price} get me?`,
    answer:
      "Your entry to the 2pegdown night on 19 December. Any additional inclusions will be confirmed by the team before payment."
  },
  {
    question: "Can I come solo?",
    answer: "Absolutely. Solo, stags, couples and groups are welcome. Come as you are."
  },
  {
    question: "How do I confirm my entry?",
    answer:
      "Drop your details in the form. The founder will WhatsApp you within 30 minutes to settle payment one-on-one. Your spot is confirmed after payment."
  },
  {
    question: "Can I get a refund?",
    answer: `No. The ₹${event.price} entry is non-refundable, so please be sure before you pay.`
  },
  {
    question: "Where and when is the exact venue revealed?",
    answer: `The party is in ${event.area}, Mumbai. To keep things tight, the exact spot drops on Monday, 14 December (5 nights before) directly to ${event.venueRevealAudience}.`
  }
];

function Arrow() {
  return <span aria-hidden="true">↗</span>;
}

function getTimeLeft(targetIso: string) {
  const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  return {
    days: String(days).padStart(2, "0"),
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0")
  };
}

export default function LandingPage() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [tracked, setTracked] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [alreadyOnList, setAlreadyOnList] = useState(false);
  const [countdown, setCountdown] = useState<{ days: string; hours: string; minutes: string } | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const utmSource = params.get("utm_source") ?? "";
    const utmMedium = params.get("utm_medium") ?? "";
    const utmCampaign = params.get("utm_campaign") ?? "";
    const refCode = params.get("ref") ?? "";
    const hasTracking = Boolean(utmSource || refCode);
    setTracked(hasTracking);
    setForm((current) => ({
      ...current,
      utmSource,
      utmMedium,
      utmCampaign,
      refCode,
      source: hasTracking ? "" : current.source
    }));
  }, []);

  useEffect(() => {
    setCountdown(getTimeLeft(event.startDateTime));
    const timer = window.setInterval(() => {
      setCountdown(getTimeLeft(event.startDateTime));
    }, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const shareUrl = useMemo(() => {
    if (!referralCode || typeof window === "undefined") return "";
    return `${window.location.origin}/?ref=${encodeURIComponent(referralCode)}`;
  }, [referralCode]);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    if (key in fieldErrors) {
      setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  }

  function validateField(name: keyof FieldErrors, current: FormState = form): string | undefined {
    if (name === "fullName") {
      const len = current.fullName.trim().length;
      if (len < 2 || len > 50) return "Enter your name (2–50 characters).";
    }
    if (name === "phone") {
      if (current.phone.length !== 10 || !/^[6-9]\d{9}$/.test(current.phone)) {
        return "Enter a valid 10-digit Indian WhatsApp number.";
      }
    }
    if (name === "age") {
      const ageNum = Number(current.age);
      if (!current.age || Number.isNaN(ageNum)) return "Enter your age.";
      if (ageNum < event.ageLimit) {
        return "This night is 18+ only. You’ll have to catch us at a future one.";
      }
    }
    if (name === "email" && current.email.trim()) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(current.email.trim())) {
        return "Enter a valid email address or leave it blank.";
      }
    }
    if (name === "consent" && !current.consent) {
      return "Please confirm you are 18+, have a valid photo ID, and agree to the House Guidelines and Policy.";
    }
    return undefined;
  }

  function handleBlur(name: keyof FieldErrors) {
    const err = validateField(name);
    setFieldErrors((prev) => ({ ...prev, [name]: err }));
  }

  async function handleSubmit(eventObject: FormEvent<HTMLFormElement>) {
    eventObject.preventDefault();
    setErrorMessage("");

    const errors: FieldErrors = {
      fullName: validateField("fullName"),
      phone: validateField("phone"),
      age: validateField("age"),
      email: validateField("email"),
      consent: validateField("consent")
    };
    setFieldErrors(errors);

    const firstError = Object.values(errors).find(Boolean);
    if (firstError) {
      setErrorMessage(firstError);
      return;
    }

    setStatus("loading");
    try {
      const response = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          age: Number(form.age),
          phone: `+91${form.phone}`,
          groupSize: Number(form.groupSize)
        })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not submit your details. Please try again.");
      setReferralCode(result.referralCode || "");
      setAlreadyOnList(Boolean(result.alreadyOnList));
      setStatus("success");
    } catch (error) {
      setStatus("error");
      setErrorMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    }
  }

  const shareMessage = `I'm on the 2pegdown list for Sat 19 Dec in Malad. ₹${event.price} entry, 18+. Join my crew: ${shareUrl}`;

  return (
    <main>
      {/* Top Black Ticker */}
      <div
        className="ticker"
        aria-label={`Saturday 19 December, Malad Mumbai, ${event.price} rupees, 18 plus, spot drops 14 December`}
      >
        <div className="ticker-track">
          {Array.from({ length: 4 }).map((_, index) => (
            <span className="ticker-copy" key={index} aria-hidden={index > 0}>
              SAT 19 DEC <b>✳</b> MALAD, MUMBAI <b>✳</b> ₹{event.price} ENTRY <b>✳</b> 18+ ONLY <b>✳</b> THE SPOT DROPS{" "}
              <u>MON 14 DEC</u> <b>✳</b> COUNT ME IN <b>✳</b>
            </span>
          ))}
        </div>
      </div>

      {/* Black Navbar */}
      <header className="site-header">
        <a className="wordmark-small" href="#top" aria-label="2pegdown home">
          <span className="wordmark-text">2PEGDOWN</span>
          <span className="wordmark-tag">MALAD</span>
        </a>
        <nav className="desktop-nav" aria-label="Main navigation">
          <a href="#details">THE NIGHT</a>
          <a href="#signup">GET ON THE LIST</a>
          <a href="#vibe">THE VIBE</a>
          <a href="#poll">DRESS POLL</a>
          <a href="#how">HOW IT WORKS</a>
          <a href="#faq">FAQ</a>
        </nav>
        <a className="button button-cyan header-cta" href="#signup">
          I’M IN <Arrow />
        </a>
      </header>

      {/* Band 1: Lilac Torn-Paper Hero */}
      <section className="hero" id="top">
        <div className="hero-texture" aria-hidden="true" />
        <HeroSnow />
        <div className="hero-inner">
          <div className="hero-top-group">
            <SmileyPair className="smiley-pair" />
            <div className="hero-tape">OUT OF OFFICE · INTO THE NIGHT</div>

            <h1 className="hero-title-wrap">
              <HeroWordmark className="hero-wordmark-svg" />
            </h1>

            <div className="hero-subrow">
              <div className="hero-stamp">
                THE SPOT? <span>CLASSIFIED.</span>
              </div>
              <p className="hero-subtitle">
                MALAD, MUMBAI. <span>DROPS MON 14 DEC — 5 NIGHTS BEFORE.</span>
              </p>
            </div>
          </div>

          <div className="hero-actions-row">
            <a className="button button-cyan hero-cta" href="#signup">
              I’M IN <Arrow />
            </a>
            <div className="hero-bottom-copy">
              <span>SAT 19 DEC · 8 PM–2 AM</span>
              <span>₹{event.price} ENTRY · NO REFUNDS</span>
              <span>18+ · PHOTO ID</span>
            </div>
          </div>

          <div className="hero-sticker-slot">
            <div
              className="event-sticker"
              aria-label={`${event.dateLabel}, ${event.timeLabel}, ${event.area}, entry ${event.price} rupees`}
            >
              <span className="sticker-top">2PEGDOWN · MALAD</span>
              <strong>{event.dateLabel}</strong>
              <span>{event.timeLabel}</span>
              <b>₹{event.price}</b>
              <small>18+ · EVERYONE WELCOME</small>
              <small className="sticker-reveal">SPOT DROPS {event.venueRevealShort}</small>
            </div>
          </div>
        </div>
        <div className="hero-torn-bottom" aria-hidden="true" />
      </section>

      {/* Band 2: Black Manifesto + 4 Framed Event Detail Cards */}
      <section className="manifesto-section" id="details">
        <div className="section-wrap">
          <div className="manifesto-split">
            <div className="manifesto-title-col">
              <span className="tape-badge tape-badge-white">SAT 19 DEC · MALAD</span>
              <ManifestoWordmark className="manifesto-svg" />
            </div>
            <div className="manifesto-copy-col">
              <p>
                <strong>2pegdown</strong> is taking over a secret spot in Malad, Mumbai on{" "}
                <strong>Saturday, 19 December 2026</strong> from <strong>8 PM to 2 AM</strong>. Entry is{" "}
                <strong>₹{event.price} per person</strong> (non-refundable), strictly <strong>18+</strong> with valid photo ID at
                the door.
              </p>
              <p>
                No spoilers before time. The exact location stays under wraps until{" "}
                <strong>Monday, 14 December</strong>—five nights before the party—when it drops exclusively to confirmed
                guests in the private 2pegdown hood.
              </p>
            </div>
          </div>

          <div className="details-grid">
            <article className="poster-card">
              <div className="poster-frame">
                <DetailCardArt variant="when" />
              </div>
              <small>WHEN</small>
              <h3>{event.dateLabel}</h3>
              <p>Saturday night · 2026</p>
            </article>

            <article className="poster-card">
              <div className="poster-frame">
                <DetailCardArt variant="time" />
              </div>
              <small>TIME</small>
              <h3>{event.timeLabel}</h3>
              <p>Ends Sunday, 20 Dec</p>
            </article>

            <article className="poster-card">
              <div className="poster-frame">
                <DetailCardArt variant="where" />
              </div>
              <small>WHERE</small>
              <h3>{event.area}, MUMBAI</h3>
              <p>Exact spot drops Mon 14 Dec</p>
            </article>

            <article className="poster-card">
              <div className="poster-frame">
                <DetailCardArt variant="entry" />
              </div>
              <small>ENTRY</small>
              <h3>₹{event.price} · 18+</h3>
              <p>Non-refundable · Photo ID</p>
            </article>
          </div>
        </div>
      </section>

      {/* Band 3: Torn Lilac Full-Width Mixed-Lettering Divider */}
      <section className="divider-lilac" aria-label="The Vibe">
        <div className="divider-lilac-top" aria-hidden="true" />
        <div className="divider-lilac-inner">
          <span className="tape-badge divider-tape">NO SPOILERS · 18+</span>
          <VibeBannerWordmark className="vibe-banner-svg" />
        </div>
      </section>

      {/* Band 4: Mint Cyan Torn-Paper Signup Band */}
      <section className="signup-section" id="signup">
        <div className="signup-watermark" aria-hidden="true">
          2PD
        </div>
        <div className="signup-grain" aria-hidden="true" />
        <div className="section-wrap signup-wrap">
          <div className="signup-heading">
            <span className="tape-badge">THE LIST STARTS HERE</span>
            <h2>
              DON’T JUST
              <br />
              <em>HEAR ABOUT IT.</em>
            </h2>
            <p>
              Drop your name and WhatsApp in under 60 seconds. Bring your crew or pull up solo—we’ll message you within
              30 minutes.
            </p>
            <div className="signup-price">
              ₹{event.price}
              <small>PER PERSON · NON-REFUNDABLE</small>
            </div>
          </div>

          <div className="form-panel">
            {status === "success" ? (
              <div className="success-state" aria-live="polite">
                <div className="success-burst" aria-hidden="true">
                  ✳
                </div>
                <p className="eyebrow">THAT’S THE ENERGY</p>
                <h3>{alreadyOnList ? "YOU’RE ALREADY ON THE LIST." : "YOU’RE ON THE LIST."}</h3>
                <p>
                  We’ll WhatsApp you within 30 minutes to settle the ₹{event.price} entry one-on-one. Keep your phone
                  close.
                </p>
                <div className="success-actions">
                  <a
                    className="button button-cyan"
                    href={`https://wa.me/?text=${encodeURIComponent(shareMessage)}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    SHARE WITH YOUR CREW <Arrow />
                  </a>
                  <a className="button button-outline" href="/event.ics">
                    ADD TO CALENDAR ↓
                  </a>
                </div>
                <small className="success-small">
                  Your entry is confirmed after payment. The exact spot drops on Mon 14 Dec (5 nights before) to{" "}
                  {event.venueRevealAudience}. ₹{event.price} entry is non-refundable.
                </small>
              </div>
            ) : (
              <form className="signup-form" onSubmit={handleSubmit} noValidate>
                <div className="form-topline">
                  <span>THE QUICK CHECK-IN</span>
                  <span>~ 60 SECONDS</span>
                </div>
                <div className="form-grid">
                  <label className="field field-full">
                    <span>
                      FULL NAME <b>*</b>
                    </span>
                    <input
                      autoComplete="name"
                      name="fullName"
                      value={form.fullName}
                      onChange={(e) => update("fullName", e.target.value)}
                      onBlur={() => handleBlur("fullName")}
                      placeholder="What do we call you?"
                      minLength={2}
                      maxLength={50}
                      required
                    />
                    {fieldErrors.fullName && <em className="field-error">{fieldErrors.fullName}</em>}
                  </label>

                  <label className="field field-full">
                    <span>
                      WHATSAPP NUMBER <b>*</b>
                    </span>
                    <div className="phone-input">
                      <strong>+91</strong>
                      <input
                        autoComplete="tel-national"
                        inputMode="numeric"
                        type="tel"
                        name="phone"
                        value={form.phone}
                        onChange={(e) => update("phone", e.target.value.replace(/\D/g, "").slice(0, 10))}
                        onBlur={() => handleBlur("phone")}
                        placeholder="10-digit mobile number"
                        maxLength={10}
                        required
                      />
                    </div>
                    <small>We’ll WhatsApp you here within 30 minutes about entry.</small>
                    {fieldErrors.phone && <em className="field-error">{fieldErrors.phone}</em>}
                  </label>

                  <label className="field">
                    <span>
                      YOUR AGE <b>*</b>
                    </span>
                    <input
                      inputMode="numeric"
                      type="number"
                      name="age"
                      min={18}
                      max={100}
                      value={form.age}
                      onChange={(e) => update("age", e.target.value)}
                      onBlur={() => handleBlur("age")}
                      placeholder="18+"
                      required
                    />
                    {fieldErrors.age && <em className="field-error">{fieldErrors.age}</em>}
                  </label>

                  <fieldset className="field field-group">
                    <legend>
                      COMING WITH <b>*</b>
                    </legend>
                    <div className="choice-row">
                      {[
                        { value: "1", label: "JUST ME" },
                        { value: "2", label: "2" },
                        { value: "4", label: "3–4" },
                        { value: "5", label: "5+" }
                      ].map((choice) => (
                        <button
                          type="button"
                          key={choice.value}
                          className={`choice ${form.groupSize === choice.value ? "is-selected" : ""}`}
                          aria-pressed={form.groupSize === choice.value}
                          onClick={() => update("groupSize", choice.value)}
                        >
                          {choice.label}
                        </button>
                      ))}
                    </div>
                  </fieldset>

                  <fieldset className="field field-full interest-field">
                    <legend>
                      WHAT’S THE MOOD? <b>*</b>
                    </legend>
                    <div className="interest-options">
                      <button
                        type="button"
                        className={`interest-option ${form.interest === "in" ? "is-selected" : ""}`}
                        aria-pressed={form.interest === "in"}
                        onClick={() => update("interest", "in")}
                      >
                        <strong>I’M IN.</strong>
                        <span>Message me to pay.</span>
                      </button>
                      <button
                        type="button"
                        className={`interest-option ${form.interest === "curious" ? "is-selected" : ""}`}
                        aria-pressed={form.interest === "curious"}
                        onClick={() => update("interest", "curious")}
                      >
                        <strong>INTERESTED.</strong>
                        <span>Keep me posted.</span>
                      </button>
                    </div>
                  </fieldset>

                  <label className="field">
                    <span>
                      INSTAGRAM <small>OPTIONAL</small>
                    </span>
                    <input
                      name="instagramHandle"
                      value={form.instagramHandle}
                      onChange={(e) => update("instagramHandle", e.target.value.replace(/^@/, ""))}
                      placeholder="your.handle"
                      maxLength={30}
                    />
                  </label>

                  <label className="field">
                    <span>
                      AREA <small>OPTIONAL</small>
                    </span>
                    <select name="area" value={form.area} onChange={(e) => update("area", e.target.value)}>
                      <option value="">Pick your area</option>
                      {["Malad", "Goregaon", "Kandivali", "Borivali", "Andheri", "Bandra", "Other"].map((area) => (
                        <option key={area} value={area}>
                          {area}
                        </option>
                      ))}
                    </select>
                  </label>

                  {!tracked && (
                    <label className="field">
                      <span>
                        HOW’D YOU HEAR? <small>OPTIONAL</small>
                      </span>
                      <select name="source" value={form.source} onChange={(e) => update("source", e.target.value)}>
                        <option value="">Choose one</option>
                        <option>Instagram</option>
                        <option>A friend</option>
                        <option>WhatsApp group</option>
                        <option>Other</option>
                      </select>
                    </label>
                  )}

                  <label className="field">
                    <span>
                      EMAIL <small>OPTIONAL</small>
                    </span>
                    <input
                      autoComplete="email"
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={(e) => update("email", e.target.value)}
                      onBlur={() => handleBlur("email")}
                      placeholder="you@example.com"
                    />
                    {fieldErrors.email && <em className="field-error">{fieldErrors.email}</em>}
                  </label>
                </div>

                <div className="consent-stack">
                  <label className="check-row">
                    <input
                      type="checkbox"
                      checked={form.consent}
                      onChange={(e) => update("consent", e.target.checked)}
                      required
                    />
                    <span>
                      I’m 18 or over, will carry a valid photo ID, agree to the{" "}
                      <a href="#guidelines">House Guidelines</a> &amp; <a href="/policy">House Policy</a>, and consent
                      to WhatsApp contact about this event. <b>*</b>
                    </span>
                  </label>
                  {fieldErrors.consent && <em className="field-error">{fieldErrors.consent}</em>}

                  <label className="check-row">
                    <input
                      type="checkbox"
                      checked={form.futureEvents}
                      onChange={(e) => update("futureEvents", e.target.checked)}
                    />
                    <span>Keep me in the loop for future 2pegdown nights too.</span>
                  </label>
                </div>

                <label className="honeypot" aria-hidden="true">
                  Leave this field empty
                  <input
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.honeypot}
                    onChange={(e) => update("honeypot", e.target.value)}
                  />
                </label>

                <p className="privacy-copy">
                  Your details are only used by the 2pegdown core team to coordinate this event and contact you on
                  WhatsApp.
                </p>

                {errorMessage && (
                  <p className="form-error" role="alert">
                    {errorMessage}
                  </p>
                )}

                <button className="button button-black submit-button" type="submit" disabled={status === "loading"}>
                  {status === "loading" ? (
                    <>
                      <span className="spinner" /> SENDING YOU IN…
                    </>
                  ) : (
                    <>
                      COUNT ME IN <Arrow />
                    </>
                  )}
                </button>
                <p className="form-terms">18+ ONLY · ₹{event.price} ENTRY · NON-REFUNDABLE</p>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Band 5: Black Suspense Callout Banner (SCAD-style strip) + The Vibe + How It Works */}
      <section className="black-middle-section" id="vibe">
        <div className="section-wrap">
          <div className="suspense-banner">
            <div className="suspense-badge-box" aria-hidden="true">
              <span>WHERE TO?</span>
              <strong>14 DEC</strong>
            </div>
            <div className="suspense-banner-copy">
              <strong>THE SPOT DROPS MON 14 DEC — FIVE NIGHTS BEFORE.</strong>
              <span>
                Malad, Mumbai · Exact address stays secret until reveal day ·{" "}
                {countdown ? `${countdown.days}D : ${countdown.hours}H : ${countdown.minutes}M TO PARTY` : "SAT 19 DEC"}
              </span>
            </div>
            <a className="button button-cyan" href="#signup">
              I’M IN <Arrow />
            </a>
          </div>

          <div className="about-split">
            <div className="about-mark-col">
              <span className="tape-badge tape-badge-white">THE 2PEGDOWN FREQUENCY</span>
              <AboutWordmark className="about-svg" />
            </div>
            <div className="about-copy-col">
              <h3>
                Less scrolling. <em>More living.</em>
              </h3>
              <p>
                Pull up with your college crew or roll in solo—everyone 18+ is welcome. No corporate fluff, no spoilers,
                just good people and high energy in Malad on Saturday, 19 December.
              </p>
              <div className="energy-strip">
                <span>GOOD PEOPLE</span>
                <b>✳</b>
                <span>BIG ENERGY</span>
                <b>✳</b>
                <span>NO SPOILERS</span>
                <b>✳</b>
                <span>MALAD, MUMBAI</span>
              </div>
            </div>
          </div>

          {/* Dress Code Poll */}
          <DressCodePoll />

          {/* How It Works (NEWS-style block with big background 19 DEC watermark) */}
          <div className="how-block" id="how">
            <div className="watermark-19dec" aria-hidden="true">
              19 DEC
            </div>
            <div className="how-heading">
              <span className="tape-badge tape-badge-white">FOUR STEPS</span>
              <HowWordmark className="how-svg" />
            </div>

            <div className="steps-grid">
              <article className="news-step-card">
                <div className="news-step-art">
                  <StepCardArt step={1} />
                </div>
                <h3>DROP YOUR DETAILS</h3>
                <div className="pill-row">
                  <span className="pill">STEP 01</span>
                  <span className="pill">60 SEC</span>
                </div>
                <p>Fill the short form with your WhatsApp number, age (18+), and crew size.</p>
              </article>

              <article className="news-step-card">
                <div className="news-step-art">
                  <StepCardArt step={2} />
                </div>
                <h3>WE WHATSAPP YOU</h3>
                <div className="pill-row">
                  <span className="pill">STEP 02</span>
                  <span className="pill">30 MINS</span>
                </div>
                <p>The founder reaches out within 30 minutes to sort your ₹{event.price} entry one-on-one.</p>
              </article>

              <article className="news-step-card">
                <div className="news-step-art">
                  <StepCardArt step={3} />
                </div>
                <h3>HOOD + 14 DEC DROP</h3>
                <div className="pill-row">
                  <span className="pill">STEP 03</span>
                  <span className="pill">14 DEC</span>
                </div>
                <p>Once confirmed, join the private 2pegdown hood. The exact spot drops Monday, 14 December.</p>
              </article>

              <article className="news-step-card">
                <div className="news-step-art">
                  <StepCardArt step={4} />
                </div>
                <h3>SHOW UP WITH ID</h3>
                <div className="pill-row">
                  <span className="pill">STEP 04</span>
                  <span className="pill">18+ ID</span>
                </div>
                <p>Bring a valid photo ID for the door check and pull up at 8 PM on Saturday, 19 Dec.</p>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* Band 6: Lilac Torn-Paper FAQ Band (PARTNERS-style centered header) */}
      <section className="faq-section" id="faq">
        <div className="faq-torn-top" aria-hidden="true" />
        <div className="section-wrap faq-wrap">
          <div className="faq-header-center">
            <span className="tape-badge">BEFORE YOU ASK</span>
            <FaqWordmark className="faq-svg" />
            <p className="faq-subcopy">Straight answers. No mystery novel.</p>
          </div>

          <div className="faq-panel">
            {faqs.map((faq, index) => (
              <details className="faq-item" key={faq.question}>
                <summary>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  {faq.question}
                  <b>+</b>
                </summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>

          <div className="guidelines-panel" id="guidelines" aria-labelledby="guidelines-heading">
            <div className="guidelines-head">
              <div>
                <span className="tape-badge">READ BEFORE YOU SIGN UP</span>
                <h3 id="guidelines-heading">HOUSE GUIDELINES &amp; RULES</h3>
                <p>Every guest agrees to these before submitting the RSVP form.</p>
              </div>
              <a className="button button-outline guidelines-policy-link" href="/policy">
                FULL POLICY PAGE ↗
              </a>
            </div>

            <div className="guidelines-columns">
              <div className="guidelines-group">
                <div className="guidelines-group-label">WEBSITE HOUSE GUIDELINES</div>
                <div className="guidelines-list">
                  {websiteHouseGuidelines.map((rule) => (
                    <article className="guideline-item" key={rule.title}>
                      <span>{rule.number}</span>
                      <div>
                        <h4>{rule.title}</h4>
                        <p>{rule.body}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </div>

              <div className="guidelines-group">
                <div className="guidelines-group-label">HOUSE RULES (AFTER LOCATION REVEAL)</div>
                <div className="guidelines-list">
                  {houseRulesAfterReveal.map((rule) => (
                    <article className="guideline-item" key={rule.title}>
                      <span>{rule.number}</span>
                      <div>
                        <h4>{rule.title}</h4>
                        <p>{rule.body}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 7: Mint Cyan Pre-Footer Info Strip (Sponsors-style info band with faint smileys) */}
      <section className="prefooter-cyan" aria-label="Quick event summary">
        <SmileyPair className="prefooter-smileys" />
        <div className="section-wrap prefooter-grid">
          <div>
            <h4>EVENT DETAILS</h4>
            <p>SATURDAY, 19 DECEMBER 2026 · 8:00 PM – 2:00 AM (ENDS 20 DEC) · MALAD, MUMBAI</p>
          </div>
          <div>
            <h4>VENUE REVEAL POLICY</h4>
            <p>EXACT LOCATION REVEALED MONDAY, 14 DECEMBER (5 NIGHTS BEFORE) TO CONFIRMED GUESTS IN THE 2PEGDOWN HOOD</p>
          </div>
          <div>
            <h4>ENTRY &amp; ELIGIBILITY</h4>
            <p>₹{event.price} PER PERSON · NON-REFUNDABLE · 18+ ONLY · VALID PHOTO ID REQUIRED AT THE DOOR</p>
          </div>
        </div>
      </section>

      {/* Band 8: Black Footer + Massive Cropped Bottom Wordmark */}
      <footer className="site-footer">
        <div className="section-wrap footer-top-grid">
          <div className="footer-brand-col">
            <a className="wordmark-small" href="#top" aria-label="2pegdown top">
              <span className="wordmark-text">2PEGDOWN</span>
              <span className="wordmark-tag">MALAD</span>
            </a>
          </div>
          <div className="footer-meta-col">
            <strong>MALAD, MUMBAI</strong>
            <span>EXACT SPOT DROPS 14 DEC</span>
          </div>
          <div className="footer-meta-col">
            <strong>SAT 19 DEC 2026</strong>
            <span>8:00 PM – 2:00 AM</span>
          </div>
          <div className="footer-meta-col">
            <strong>CONNECT</strong>
            <div className="footer-links">
              {eventConfig.instagramUrl ? (
                <a href={eventConfig.instagramUrl} target="_blank" rel="noreferrer">
                  INSTAGRAM ↗
                </a>
              ) : (
                <span>INSTAGRAM HANDLE SOON</span>
              )}
              {eventConfig.whatsappUrl ? (
                <a href={eventConfig.whatsappUrl} target="_blank" rel="noreferrer">
                  WHATSAPP ↗
                </a>
              ) : (
                <span>WHATSAPP LINK SOON</span>
              )}
              <a href="/policy">HOUSE POLICY</a>
              <a href="/privacy">PRIVACY</a>
            </div>
          </div>
        </div>

        <div className="section-wrap footer-bottom-bar">
          <span>© 2026 2PEGDOWN · ALL NIGHT, NO NONSENSE.</span>
          <a className="footer-top-link" href="#top">
            BACK TO TOP ↑
          </a>
        </div>

        <div className="footer-cropped-wrap" aria-hidden="true">
          <FooterCroppedWordmark className="footer-cropped-svg" />
        </div>
      </footer>

      {/* Mobile Sticky Bottom CTA */}
      <a className="mobile-sticky-cta" href="#signup">
        I’M IN <span>· ₹{event.price}</span> <b>↗</b>
      </a>
    </main>
  );
}
