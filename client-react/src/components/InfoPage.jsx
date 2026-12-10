// src/components/InfoPage.jsx
import { Link } from "react-router-dom";

// Highlights text you still have to fill in or confirm. Search the project for "<Todo" before launch.
export function Todo({ children }) {
  return <mark className="bg-amber-100 text-amber-900 px-1 rounded-sm">[{children}]</mark>;
}

export function Section({ title, children }) {
  return (
    <section className="mb-10">
      <h2 className="text-2xl font-serif text-[#173F40] mb-3">{title}</h2>
      <div className="text-sm text-gray-600 leading-relaxed flex flex-col gap-3">{children}</div>
    </section>
  );
}

export const List = ({ children }) => <ul className="list-disc pl-5 flex flex-col gap-1.5">{children}</ul>;

export default function InfoPage({ title, intro, children }) {
  return (
    <main className="w-full bg-[#F9F7F2] min-h-screen py-12 px-6 lg:px-12">
      <div className="max-w-3xl mx-auto">
        <p className="text-xs text-gray-500 mb-6">
          <Link to="/" className="hover:text-[#173F40]">Home</Link> / {title}
        </p>
        <h1 className="text-4xl lg:text-5xl font-serif text-[#173F40] mb-3">{title}</h1>
        {intro && <p className="text-sm text-gray-600 mb-10 max-w-xl">{intro}</p>}
        {children}
        <div className="bg-[#E2EBE9] p-6 rounded-sm mt-12">
          <h3 className="text-lg font-serif text-[#173F40] mb-1">Thoughtfully chosen. Carefully sent.</h3>
          <p className="text-sm text-gray-600 mb-3">Still have a question? We're happy to help.</p>
          <Link to="/contact" className="text-xs text-[#173F40] underline underline-offset-4 hover:text-teal-700">
            Contact us ↗
          </Link>
        </div>
      </div>
    </main>
  );
}