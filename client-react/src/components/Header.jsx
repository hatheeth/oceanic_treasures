// src/components/Header.jsx
import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Header() {
  const { user } = useAuth();
  const { cartCount, isLoaded } = useCart();
  const navigate = useNavigate();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Smart sticky header state
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const lastScrollY = useRef(0);

  const searchInputRef = useRef(null);

  // Auto-focus when search opens
  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  // Handle scroll direction for smart sticky behavior
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      // Track whether user has scrolled down (used for shadow & /shop search toggle)
      setIsScrolled(currentScrollY > 180);

      // Keep header visible if search or mobile menu is open, or near top of page
      if (isSearchOpen || isMobileMenuOpen || currentScrollY < 80) {
        setIsHeaderVisible(true);
        lastScrollY.current = currentScrollY;
        return;
      }

      // Add a small 8px deadzone so micro-jitters don't flicker the header
      if (Math.abs(currentScrollY - lastScrollY.current) < 8) return;

      if (currentScrollY > lastScrollY.current) {
        // Scrolling down -> hide
        setIsHeaderVisible(false);
      } else {
        // Scrolling up -> reveal
        setIsHeaderVisible(true);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isSearchOpen, isMobileMenuOpen]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsSearchOpen(false);
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  return (
    <>
      <header
        className={`sticky top-0 w-full bg-[#F9F7F2]/95 backdrop-blur-sm border-b border-gray-200 py-5 px-6 lg:px-12 flex items-center justify-between z-40 transition-transform duration-300 ease-in-out ${isHeaderVisible ? "translate-y-0" : "-translate-y-full"
          } ${isScrolled ? "shadow-sm" : ""}`}
      >
        {/* Left side (Hamburger & Logo) */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsMobileMenuOpen(true)}
            className="lg:hidden text-[#173F40] hover:text-teal-700 transition-colors"
            aria-label="Open menu"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            </svg>
          </button>
          <Link to="/" className="hidden lg:block text-2xl lg:text-3xl font-serif text-[#173F40] font-semibold tracking-tight">
            Oceanic Treasures
          </Link>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-8">
          <Link to="/" className="text-sm text-gray-600 hover:text-[#173F40] transition-colors">Home</Link>
          <Link to="/shop" className="text-sm text-gray-600 hover:text-[#173F40] transition-colors">Shop all</Link>
          <Link to="/shop?collection=ornaments" className="text-sm text-gray-600 hover:text-[#173F40] transition-colors">Ornaments</Link>
          <Link to="/shop?collection=home-decor" className="text-sm text-gray-600 hover:text-[#173F40] transition-colors">Home décor</Link>
          <Link to="/shop?collection=gifts" className="text-sm text-gray-600 hover:text-[#173F40] transition-colors">Gifts</Link>
          <Link to="/shop?collection=dining" className="text-sm text-gray-600 hover:text-[#173F40] transition-colors">Dining</Link>
          
        </nav>

        {/* Right side (Search & Icons) */}
        <div className="flex items-center gap-5 text-[#173F40]">
          {/* Search Component */}
          <form onSubmit={handleSearch} className="flex items-center">
            <div
              className={`transition-all duration-300 ease-in-out overflow-hidden flex items-center ${isSearchOpen ? "w-48 lg:w-64 opacity-100 mr-2" : "w-0 opacity-0"
                }`}
            >
              <div className="relative w-full">
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search treasures..."
                  onBlur={() => {
                    if (!searchQuery) setIsSearchOpen(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      setIsSearchOpen(false);
                      setSearchQuery("");
                    }
                  }}
                  className="w-full bg-white border border-gray-300 rounded-full py-2 pl-9 pr-4 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-teal-800 shadow-sm"
                />
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                </svg>
              </div>
            </div>

            <button
              type={isSearchOpen ? "submit" : "button"}
              onClick={() => {
                if (!isSearchOpen) setIsSearchOpen(true);
              }}
              className="hover:text-teal-700 transition-all duration-300 w-5"
              aria-label="Search"
            >
              {isSearchOpen ? (
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                </svg>
              )}
            </button>
          </form>

          {/* User Icon */}
          <Link
            to={user ? "/account/orders" : "/login"}
            className="hover:text-teal-700 transition-colors flex items-center gap-2"
            aria-label="Account"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
            </svg>
            {!user && <span className="text-xs hidden lg:block">Guest</span>}
          </Link>

          {/* Cart Icon */}
          <Link
            to="/cart"
            className="flex items-center gap-1.5 hover:text-teal-700 transition-colors"
            aria-label="Cart"
          >

            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
            </svg>
            <span className="text-xs font-medium">{cartCount}</span>
          </Link>
        </div>
      </header>

      {/* --- MOBILE MENU OVERLAY (Moved outside <header> so transform doesn't clip fixed children) --- */}
      <div
        className={`fixed inset-0 bg-black/40 z-50 transition-opacity duration-300 lg:hidden ${isMobileMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
          }`}
        onClick={() => setIsMobileMenuOpen(false)}
      />

      {/* --- MOBILE SLIDE-OUT MENU --- */}
      <div
        className={`fixed top-0 left-0 h-full w-[80%] max-w-sm bg-[#F9F7F2] z-50 shadow-xl transform transition-transform duration-300 ease-in-out lg:hidden flex flex-col ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
      >
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="font-serif text-xl text-[#173F40] font-semibold">
            Oceanic Treasures
          </Link>
          <button onClick={() => setIsMobileMenuOpen(false)} className="text-gray-500 hover:text-[#173F40]" aria-label="Close menu">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <nav className="flex flex-col p-6 gap-6">
          <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="text-lg text-[#173F40] hover:text-teal-700 transition-colors">Home</Link>
          <Link to="/shop" onClick={() => setIsMobileMenuOpen(false)} className="text-lg text-[#173F40] hover:text-teal-700 transition-colors">Shop all</Link>
          <Link to="/ornaments" onClick={() => setIsMobileMenuOpen(false)} className="text-lg text-[#173F40] hover:text-teal-700 transition-colors">Ornaments</Link>
          <Link to="/home-decor" onClick={() => setIsMobileMenuOpen(false)} className="text-lg text-[#173F40] hover:text-teal-700 transition-colors">Home décor</Link>
          <Link to="/gifts" onClick={() => setIsMobileMenuOpen(false)} className="text-lg text-[#173F40] hover:text-teal-700 transition-colors">Gifts</Link>
          <Link to="/inspiration" onClick={() => setIsMobileMenuOpen(false)} className="text-lg text-[#173F40] hover:text-teal-700 transition-colors">Inspiration</Link>
        </nav>
      </div>
    </>
  );
}