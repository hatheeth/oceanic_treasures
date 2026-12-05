// src/components/admin/AdminLayout.jsx
import { useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function AdminLayout() {
  const pathname = useLocation().pathname;
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/admin/login");
    } catch (err) {
      console.error(err);
    }
  };

  const closeSidebar = () => setIsSidebarOpen(false);

  return (
    <div className="flex h-screen bg-[#F9F7F2] overflow-hidden relative">
      
      {/* --- MOBILE OVERLAY --- */}
      {isSidebarOpen && (
        <div 
          onClick={closeSidebar}
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
        />
      )}

      {/* --- SIDEBAR --- */}
      <aside 
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-[#173F40] text-white flex flex-col flex-shrink-0 transform transition-transform duration-300 ease-in-out
          ${isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        <div className="p-6 flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-serif leading-tight mb-1">Oceanic<br />Treasures</h1>
            <p className="text-[10px] tracking-widest text-white/50 uppercase">Store Admin</p>
          </div>
          {/* Close button (Mobile only) */}
          <button onClick={closeSidebar} className="lg:hidden text-white/70 hover:text-white">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <nav className="flex-1 px-4 mt-4 flex flex-col gap-1">
          <Link onClick={closeSidebar} to="/admin" className={`px-4 py-3 text-sm font-medium rounded-sm transition-colors ${pathname === "/admin" ? "bg-white/10" : "text-white/70 hover:bg-white/5 hover:text-white"}`}>Analytics</Link>
          <Link onClick={closeSidebar} to="/admin/products" className={`px-4 py-3 text-sm font-medium rounded-sm transition-colors ${pathname === "/admin/products" ? "bg-white/10" : "text-white/70 hover:bg-white/5 hover:text-white"}`}>Products</Link>
          <Link onClick={closeSidebar} to="/admin/orders" className={`px-4 py-3 text-sm font-medium rounded-sm transition-colors ${pathname === "/admin/orders" ? "bg-white/10" : "text-white/70 hover:bg-white/5 hover:text-white"}`}>Orders</Link>
          
        </nav>

        <div className="p-4 border-t border-white/10 flex flex-col gap-2">
          <Link to="/" className="text-xs text-white/60 hover:text-white flex items-center gap-1">Visit storefront <span aria-hidden="true">↗</span></Link>
          <button onClick={handleLogout} className="text-xs text-white/60 hover:text-white text-left">Sign out</button>
        </div>
      </aside>

      {/* --- MAIN CONTENT AREA --- */}
      <main className="flex-1 flex flex-col h-full overflow-hidden min-w-0">
        
        {/* TOP BAR */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-8 flex-shrink-0">
          <div className="flex items-center gap-3">
            {/* Hamburger (Mobile only) */}
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden text-gray-600 hover:text-[#173F40]"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              </svg>
            </button>

            <div className="text-xs text-gray-500 flex items-center gap-2 truncate">
              <span className="hidden sm:inline">Workspace</span>
              <span className="hidden sm:inline">/</span>
              <span className="text-[#173F40] font-medium truncate">
                {pathname === "/admin" ? "Analytics" : pathname.split("/").pop()}
              </span>
            </div>
          </div>
          
          <div className="text-xs text-gray-500 hidden sm:block">
            Oceanic Treasures · <span className="text-[#173F40] font-medium">Admin</span>
          </div>
        </header>

        {/* SCROLLABLE PAGE CONTENT */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-8">
          <Outlet />
        </div>
      </main>

    </div>
  );
}