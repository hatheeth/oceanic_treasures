// src/pages/FAQs.jsx
import { Link } from "react-router-dom";
import InfoPage, { Todo } from "../components/InfoPage";

function Faq({ q, children }) {
  return (
    <details className="group border-b border-gray-200 py-4">
      <summary className="cursor-pointer list-none flex items-center justify-between gap-4 text-[#173F40] font-medium">
        <span>{q}</span>
        <span aria-hidden="true" className="text-xl transition-transform group-open:rotate-45">+</span>
      </summary>
      <div className="text-sm text-gray-600 leading-relaxed mt-3 flex flex-col gap-2">{children}</div>
    </details>
  );
}

const link = "underline underline-offset-2 text-[#173F40] hover:text-teal-700";

export default function FAQs() {
  return (
    <InfoPage title="FAQs" intro="Quick answers to the questions we hear most.">
      <div className="border-t border-gray-200">
        <Faq q="Do I need an account to order?">
          <p>No. You can check out as a guest with just your email and delivery address.</p>
        </Faq>
        <Faq q="How do I track my order?">
          <p>
            Use the <Link to="/orders/lookup" className={link}>Track an order</Link> page with your order number and the
            email you used at checkout.
          </p>
        </Faq>
        <Faq q="Can I cancel my order?">
          <p>
            Yes, until we start preparing it. While the status is "Confirmed", you can cancel from the Track an order
            page or your account. After that, please <Link to="/contact" className={link}>contact us</Link>.
          </p>
        </Faq>
        <Faq q="How long does delivery take?">
          <p>Standard delivery is estimated at 3 to 5 days after dispatch. Your exact estimate is shown on your order confirmation.</p>
        </Faq>
        <Faq q="Are pieces reserved while they're in my bag?">
          <p>
            No. Many pieces are limited, and a piece is reserved when you place your order. If something sells out while
            it's in your bag, it will be removed.
          </p>
        </Faq>
        <Faq q="Why do pieces look slightly different from the photos?">
          <p>Natural and handmade pieces vary in shade, shape and finish, and screens show colour differently. That's part of their character.</p>
        </Faq>
        <Faq q="What payment methods do you accept?">
          <p><Todo>list your accepted payment methods</Todo></p>
        </Faq>
        <Faq q="Do you ship internationally?">
          <p><Todo>say where you ship, and any extra duties or fees</Todo></p>
        </Faq>
        <Faq q="What if my order arrives damaged?">
          <p>
            Contact us with your order number and a photo, and we'll make it right. See{" "}
            <Link to="/shipping" className={link}>Shipping & returns</Link> for details.
          </p>
        </Faq>
        <Faq q="How do I look after my pieces?">
          <p>
            Each material has its own needs. Our <Link to="/care" className={link}>Product care</Link> guide covers
            ceramic, glass, brass, seagrass and more.
          </p>
        </Faq>
      </div>
    </InfoPage>
  );
}