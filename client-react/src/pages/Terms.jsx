// src/pages/Terms.jsx
import { Link } from "react-router-dom";
import InfoPage, { Section, List, Todo } from "../components/InfoPage";

export default function Terms() {
  return (
    <InfoPage
      title="Terms of service"
      intro={<>Last updated <Todo>date</Todo>. By using this website and placing an order, you agree to these terms.</>}
    >
      <Section title="About these terms">
        <p>
          This website is operated by <Todo>business or owner name</Todo>. In these terms, "we" and "us" mean Oceanic
          Treasures, and "you" means the person using the site.
        </p>
      </Section>

      <Section title="Orders">
        <List>
          <li>When you place an order, you're offering to buy the items. Your order is confirmed when you see the confirmation page and receive our confirmation email.</li>
          <li>Many of our pieces are limited in quantity. If an item is no longer available, we'll let you know and cancel that part of your order.</li>
          <li>We may refuse or cancel an order, for example if there is a pricing error or we can't verify your details.</li>
        </List>
      </Section>

      <Section title="Prices and payment">
        <List>
          <li>Prices are shown in USD. Shipping and taxes are added at checkout.</li>
          <li>Payment is taken when you place your order, through <Todo>payment provider</Todo>.</li>
        </List>
      </Section>

      <Section title="Delivery, cancellations and returns">
        <p>
          These are explained on our <Link to="/shipping" className="underline underline-offset-2 text-[#173F40]">Shipping & returns</Link>{" "}
          page, which forms part of these terms.
        </p>
      </Section>

      <Section title="Product descriptions">
        <p>
          We take care to describe and photograph each piece accurately. Natural and handmade items vary slightly in
          colour, shape and finish, and screens display colours differently.
        </p>
      </Section>

      <Section title="Your account">
        <p>
          If you create an account, keep your password private. You're responsible for activity on your account. You can
          ask us to close it at any time.
        </p>
      </Section>

      <Section title="Our content">
        <p>
          The photos, text and design on this site belong to us or our suppliers. Please don't copy or reuse them without
          permission.
        </p>
      </Section>

      <Section title="Liability">
        <p><Todo>limits of liability, as advised for your country. Have this checked by a qualified person</Todo></p>
      </Section>

      <Section title="Governing law">
        <p>These terms are governed by the laws of <Todo>country or state</Todo>.</p>
      </Section>

      <Section title="Contact">
        <p>
          Questions about these terms? <Link to="/contact" className="underline underline-offset-2 text-[#173F40]">Contact us</Link>.
        </p>
      </Section>
    </InfoPage>
  );
}