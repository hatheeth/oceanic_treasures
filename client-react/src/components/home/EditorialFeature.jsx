import { Link } from "react-router-dom";

export default function EditorialFeature() {
  return (
    <section className="w-full bg-[#F4EFE6] py-16 lg:py-24 px-6 lg:px-12">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
        <div className="w-full lg:w-1/2 relative aspect-[4/3] lg:aspect-square shadow-md">
          <img src="/hero.jpg" alt="Coastal bookshelf" className="absolute inset-0 w-full h-full object-cover" />
        </div>
        <div className="w-full lg:w-1/2 flex flex-col items-start">
          <p className="text-xs tracking-widest text-[#173F40] font-semibold uppercase mb-4">The Coastal Edit</p>
          <h2 className="text-4xl md:text-5xl font-serif text-[#173F40] leading-[1.15] mb-6">Make room<br />for a slower tide.</h2>
          <p className="text-base text-gray-600 max-w-md mb-8 leading-relaxed">
            A shell on the bedside. Sea glass on the shelf. 
            Small details that bring a little ocean calm to everyday living.
          </p>
          <Link to="/shop?collection=home-decor" className="group flex items-center gap-2 text-sm font-medium text-[#173F40] pb-1 border-b border-[#173F40] hover:text-teal-700 hover:border-teal-700 transition-colors">
            Explore home decor
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-3.5 h-3.5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}