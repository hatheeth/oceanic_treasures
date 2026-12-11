// src/pages/ShippingReturns.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import InfoPage, { Section, List, Todo } from "../components/InfoPage";

export default function ShippingReturns() {
  const [methods, setMethods] = useState([]);
  useEffect(() => {
    api("/shipping").then((d) => setMethods(d.methods)).catch(() => {});
  }, []);

  return (
    <InfoPage title="Shipping & returns" intro="Every piece is wrapped by hand and sent with care. Here's what to expect.">
      <Section title="Delivery">
        <List>
          {methods.length > 0 ? (
            methods.map((m) => (
              <li key={m.id}>
                {m.label} is ${m.price.toFixed(2)}, with an estimated delivery of {m.minDays} to {m.maxDays} days after dispatch.
              </li>
            ))
          ) : (
            <li>Delivery options and prices are shown at checkout.</li>
          )}
          <li>Taxes are added at checkout, and you'll see the full total before you place your order.</li>
          <li>We currently deliver to: <Todo>list the countries you ship to</Todo>.</li>
        </List>
      </Section>

      <Section title="Packaging">
        <p>
          Pearls, shells, glass and ceramics are delicate, so each piece is wrapped individually and packed to travel.
          <Todo>describe your packaging in a sentence or two</Todo>
        </p>
      </Section>

      <Section title="Tracking your order">
        <p>
          Check where your order is any time with your order number and email on the{" "}
          <Link to="/orders/lookup" className="underline underline-offset-2 text-[#173F40]">Track an order</Link> page.
        </p>
      </Section>

      <Section title="Changing or cancelling an order">
        <p>
          You can cancel online until we start preparing your order, while its status is "Confirmed". Once it moves to
          "Preparing", it can no longer be cancelled online, but get in touch and we'll do what we can.
        </p>
      </Section>

      <Section title="Returns">
        <List>
          <li>You can return an unused piece within <Todo>number of days</Todo> of delivery.</li>
          <li>Returned items must be in their original condition and packaging.</li>
          <li>Return shipping is paid by <Todo>you or the customer</Todo>.</li>
          <li>Refunds go back to your original payment method within <Todo>number of days</Todo> of us receiving the item.</li>
        </List>
      </Section>

      <Section title="Damaged or incorrect items">
        <p>
          If something arrives damaged, or isn't what you ordered, contact us within <Todo>number of days</Todo> with
          your order number and a photo, and we'll make it right.
        </p>
      </Section>
    </InfoPage>
  );
}