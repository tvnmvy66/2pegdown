import Link from "next/link";
import { houseRulesAfterReveal, websiteHouseGuidelines } from "@/lib/guidelines";

export default function PolicyContent() {
  return (
    <main className="privacy-page">
      <div className="policy-wrap">
        <Link href="/" className="privacy-back">
          ← BACK TO 2PEGDOWN
        </Link>
        <p className="eyebrow">THE IMPORTANT BIT</p>
        <h1>
          PRIVACY &amp;
          <br />
          <em>HOUSE POLICY.</em>
        </h1>

        <section className="policy-card">
          <span className="tape-badge">PRIVACY NOTICE</span>
          <p>
            2pegdown collects the details you submit on the event form—such as your name, WhatsApp number, age, group
            size and any optional details—to manage your sign-up, contact you about the 19 December 2026 event and
            coordinate entry.
          </p>
          <p>
            Only the core 2pegdown team should have access to the sign-up list. We do not use your details for
            future-event marketing unless you tick the separate future-events option.
          </p>
          <p>
            You can request access to or deletion of your information by contacting the 2pegdown team through its
            official Instagram or WhatsApp contact. The team must add the confirmed contact details and a retention
            period to this notice before collecting real sign-ups.
          </p>
          <p>
            This is a launch draft, not a substitute for a reviewed privacy notice. The team should confirm the
            data-retention period and contact route before the page goes live.
          </p>
        </section>

        <section className="policy-card" id="website-guidelines">
          <span className="tape-badge">WEBSITE HOUSE GUIDELINES</span>
          <h2>WHAT YOU AGREE TO BEFORE SIGNING UP</h2>
          <div className="policy-rules-list">
            {websiteHouseGuidelines.map((item) => (
              <article className="policy-rule-item" key={item.title}>
                <span>{item.number}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="policy-card" id="house-rules">
          <span className="tape-badge">HOUSE RULES (AFTER LOCATION REVEAL)</span>
          <h2>AT THE DOOR &amp; INSIDE THE ROOM</h2>
          <div className="policy-rules-list">
            {houseRulesAfterReveal.map((item) => (
              <article className="policy-rule-item" key={item.title}>
                <span>{item.number}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
