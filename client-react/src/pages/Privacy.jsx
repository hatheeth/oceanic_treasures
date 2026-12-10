// src/pages/Privacy.jsx
import InfoPage, { Section, List } from "../components/InfoPage";

export default function Privacy() {
  return (
    <InfoPage
      title="Privacy policy"
      intro={<>Last updated December 10, 2026. This page explains what information Oceanic Treasures collects, why, and what you can do about it.</>}
    >
      <Section title="Who we are">
        <p>
          Oceanic Treasures is run by Oceanic Treasures Studio (Pvt) Ltd, 42 Galle Road, Colombo 03, Sri Lanka. You can reach us at{" "}
          hello@oceanictreasures.example.com.
        </p>
      </Section>

      <Section title="What we collect">
        <List>
          <li>Your name, email address, delivery address and, if you give it, phone number, when you place an order.</li>
          <li>Your order details, such as items, totals and status.</li>
          <li>If you create an account: your name, email and a securely scrambled (hashed) password, and an optional saved address.</li>
          <li>Messages you send us through the contact form.</li>
        </List>
      </Section>

      <Section title="How we use it">
        <List>
          <li>To process, deliver and support your order, including emailing your order confirmation.</li>
          <li>To keep your account secure and let you view your orders.</li>
          <li>To meet our legal and tax obligations.</li>
        </List>
      </Section>

      <Section title="Cookies and local storage">
        <List>
          <li>A sign-in cookie keeps you logged in (up to 7 days). It isn't readable by scripts on the page.</li>
          <li>A short-lived cookie (2 hours) lets you view the order you just placed, even as a guest.</li>
          <li>Your bag is stored in your browser's local storage, on your own device.</li>
          <li>We don't currently use advertising or third-party analytics cookies.</li>
        </List>
      </Section>

      <Section title="Who we share it with">
        <p>We only share what is needed to run the shop, with providers acting on our behalf:</p>
        <List>
          <li>Payments: Stripe (or PayHere for local LKR transactions).</li>
          <li>Email delivery: Resend.</li>
          <li>Hosting and database: Vercel, Render and MongoDB Atlas.</li>
          <li>Delivery: Domex / DHL Express.</li>
        </List>
        <p>We don't sell your personal information.</p>
      </Section>

      <Section title="How long we keep it">
        <p>We keep order records for 5 years to comply with local tax and accounting rules. You can ask us to delete your account at any time.</p>
      </Section>

      <Section title="Your choices">
        <p>
          You can ask to see, correct or delete the personal information we hold about you by contacting us at{" "}
          hello@oceanictreasures.example.com. Under applicable data protection laws (including Sri Lanka's Personal Data Protection Act), you also have the right to withdraw consent or object to certain processing of your personal data.
        </p>
      </Section>

      <Section title="Changes to this policy">
        <p>If we change this policy, we'll update the date at the top of this page.</p>
      </Section>
    </InfoPage>
  );
}