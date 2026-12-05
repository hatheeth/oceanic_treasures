import { Link } from "react-router-dom";

export default function Hero() {
  return (
    <section className="w-full bg-[#E2EBE9] flex flex-col lg:flex-row min-h-[600px] lg:h-[80vh]">
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-8 py-16 lg:px-20 xl:px-28">
        <p className="text-xs tracking-widest text-[#173F40] font-medium uppercase mb-6">
          Sea-Inspired. Home-Loved.
        </p>
        <h1 className="text-5xl md:text-6xl lg:text-7xl font-serif text-[#173F40] leading-[1.1] mb-6">
          A little sea.<br />A lot of soul.
        </h1>
        <p className="text-base text-gray-600 max-w-md mb-10 leading-relaxed">
          Bring the calm of the coast home with sea-themed ornaments, 
          thoughtful accents, and gifts to treasure.
        </p>
        <Link 
          to="/shop" 
          className="inline-flex items-center justify-center gap-2 bg-[#173F40] text-white text-sm font-medium px-8 py-4 rounded-sm w-fit hover:bg-teal-900 transition-colors"
        >
          Explore the collection
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
          </svg>
        </Link>
        <p className="hidden lg:block text-xs text-gray-500 mt-24">
          For your favourite corners. And your favourite people.
        </p>
      </div>
      <div className="w-full lg:w-1/2 relative min-h-[400px] lg:min-h-full">
        {/* Replace with your actual image path */}
        <img src="/hero.jpg" alt="Coastal home decor" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute bottom-8 left-8 bg-white px-4 py-2 text-xs text-[#173F40] font-medium shadow-sm">
          Objects with an ocean state of mind.
        </div>
      </div>
    </section>
  );
}