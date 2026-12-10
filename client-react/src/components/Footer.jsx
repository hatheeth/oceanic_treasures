// src/components/Footer.jsx
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="w-full bg-[#1F3F3D] text-white pt-10 pb-6 px-5 md:pt-16 md:pb-8 lg:px-12">
      <div className="max-w-7xl mx-auto">

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-8 lg:gap-12 mb-8 md:mb-16">

          <div className="col-span-2">
            <Link to="/" className="text-2xl md:text-3xl font-serif font-semibold tracking-tight mb-2 md:mb-3 block">
              Oceanic Treasures
            </Link>
            <p className="text-sm text-gray-300">
              Sea-inspired objects. Everyday joy.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-medium mb-3 md:mb-4">Explore</h4>
            <ul className="flex flex-col gap-2.5 md:gap-3 text-sm text-gray-300">
              <li><Link to="/shop" className="hover:text-white transition-colors">Shop all</Link></li>
              <li><Link to="/shop?collection=ornaments" className="hover:text-white transition-colors">Ornaments</Link></li>
              <li><Link to="/shop?collection=home-decor" className="hover:text-white transition-colors">Home décor</Link></li>
              <li><Link to="/shop?collection=gifts" className="hover:text-white transition-colors">Gifts</Link></li>
              <li><Link to="/shop?collection=dining" className="hover:text-white transition-colors">Dining</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-medium mb-3 md:mb-4">Need a hand?</h4>
            <ul className="flex flex-col gap-2.5 md:gap-3 text-sm text-gray-300">
              <li><Link to="/orders/lookup" className="hover:text-white transition-colors">Track Your Order</Link></li>
              <li><Link to="/shipping" className="hover:text-white transition-colors">Shipping & returns</Link></li>
              <li><Link to="/care" className="hover:text-white transition-colors">Product care</Link></li>
              <li><Link to="/faqs" className="hover:text-white transition-colors">FAQs</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/20 pt-5 md:pt-6 flex flex-col items-start md:flex-row md:items-center justify-between gap-3 md:gap-4 text-xs text-gray-400">

          <div className="flex items-center gap-4">
            <span>&copy; Oceanic Treasures</span>
            <div className="flex items-center gap-3">
              <a href="#" aria-label="Instagram" className="hover:opacity-70 transition-opacity">
                <img src="/icons/insta.png" alt="Instagram" className="w-4 h-4" />
              </a>
              <a href="#" aria-label="Facebook" className="hover:opacity-70 transition-opacity">
                <img src="/icons/face.png" alt="Facebook" className="w-4 h-4" />
              </a>
              <a href="#" aria-label="Pinterest" className="hover:opacity-70 transition-opacity">
                <img src="/icons/whats.png" alt="Pinterest" className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="flex items-center gap-5 md:gap-6">
            <Link to="/privacy" className="hover:text-white transition-colors">Privacy policy</Link>
            <Link to="/terms" className="hover:text-white transition-colors">Terms of service</Link>
          </div>
        </div>

      </div>
    </footer>
  );
}