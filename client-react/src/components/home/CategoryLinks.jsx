import { Link } from "react-router-dom";

const categories = [
  { id: "01", name: "Sea ornaments", href: "/ornaments" },
  { id: "02", name: "Shells & dishes", href: "/shells-dishes" },
  { id: "03", name: "Vases & accents", href: "/vases-accents" },
  { id: "04", name: "Gifts from the sea", href: "/gifts" },
];

export default function CategoryLinks() {
  return (
    <section className="w-full bg-[#F9F7F2] py-16 px-6 lg:px-12">
      <div className="mb-12">
        <h2 className="text-3xl lg:text-4xl font-serif text-[#173F40] mb-2">Find your coastal touch</h2>
        <p className="text-sm text-gray-500">From little keepsakes to statement pieces.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
        {categories.map((category) => (
          <Link key={category.id} to={category.href} className="group flex flex-col border-t border-gray-300 pt-4 hover:border-[#173F40] transition-colors duration-300">
            <div className="flex items-center justify-between w-full">
              <div className="flex items-baseline gap-4">
                <span className="text-xs text-gray-400 font-medium">{category.id}</span>
                <span className="text-base text-[#173F40] group-hover:text-teal-800 transition-colors">{category.name}</span>
              </div>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-[#173F40] group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-300">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
              </svg>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}