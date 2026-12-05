import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main className="privacy-page">
      <Link href="/" className="privacy-back">← BACK TO 2PEGDOWN</Link>
      <p className="eyebrow">THE IMPORTANT BIT</p>
      <h1>PRIVACY<br /><em>NOTICE.</em></h1>
      <p>2pegdown collects the details you submit on the event form—such as your name, WhatsApp number, age, group size and any optional details—to manage your sign-up, contact you about the 19 December 2026 event and coordinate entry.</p>
      <p>Only the core 2pegdown team should have access to the sign-up list. We do not use your details for future-event marketing unless you tick the separate future-events option.</p>
      <p>You can request access to or deletion of your information by contacting the 2pegdown team through its official Instagram or WhatsApp contact. The team must add the confirmed contact details and a retention period to this notice before collecting real sign-ups.</p>
      <p>This is a launch draft, not a substitute for a reviewed privacy notice. The team should confirm the data-retention period and contact route before the page goes live.</p>
    </main>
  );
}
