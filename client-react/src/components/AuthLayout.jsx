// src/components/AuthLayout.jsx
export default function AuthLayout({ children, quoteText }) {
  return (
    <div className="w-full bg-[#F9F7F2] min-h-screen flex flex-col lg:flex-row">
      
      {/* Left Side: Image + Quote (Hidden on mobile) */}
      <div className="hidden lg:flex w-full lg:w-1/2 p-6 lg:p-12 items-center justify-center">
        <div className="w-full max-w-md flex flex-col rounded-sm overflow-hidden bg-[#E2EBE9]">
          
          {/* Image */}
          <div className="relative w-full h-[400px]">
            <img 
              src="loginHero.jpg" 
              alt="Coastal decor" 
              className="absolute inset-0 w-full h-full object-cover"
            />
          </div>

          {/* Quote Box */}
          <div className="p-8 md:p-10">
            <p className="text-xs tracking-widest text-teal-800 mb-3 uppercase font-medium">
              Sea-Inspired, Home-Loved.
            </p>
            <h2 className="text-3xl md:text-4xl font-serif text-[#173F40] mb-4 leading-tight">
              {quoteText}
            </h2>
            <p className="text-sm text-[#173F40]/80 leading-relaxed">
              Save your favourite finds, keep track of your orders, 
              and make your next visit feel a little more like home.
            </p>
          </div>
        </div>
      </div>

      {/* Right Side: The Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 lg:p-12 bg-white">
        <div className="w-full max-w-md">
          {children}
        </div>
      </div>

    </div>
  );
}