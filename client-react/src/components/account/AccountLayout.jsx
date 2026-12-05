// src/components/account/AccountLayout.jsx
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function AccountLayout() {
  const { user, logout } = useAuth();
  const pathname = useLocation().pathname;
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="w-full bg-[#F9F7F2] min-h-screen py-12 px-6 lg:px-12">
      <div className="max-w-7xl mx-auto">
        <div className="text-xs text-gray-500 mb-6 flex gap-2">
          <Link to="/" className="hover:text-[#173F40]">Home</Link>
          <span>/</span>
          <span className="text-[#173F40]">My account</span>
        </div>

        <div className="mb-12">
          <h1 className="text-4xl lg:text-5xl font-serif text-[#173F40] mb-2">Your treasures, past &amp; present.</h1>
          <p className="text-sm text-gray-500">A little home for everything you've found along the way.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Sidebar */}
          <div className="md:col-span-1">
            <p className="text-[10px] tracking-widest text-gray-500 uppercase mb-4">
              Hello, {user?.firstName || "Guest"}
            </p>
            <nav className="flex flex-col gap-1">
              <Link to="/account/orders" className={`px-3 py-2 text-sm transition-colors ${pathname === "/account/orders" ? "bg-[#E2EBE9] text-[#173F40] font-medium" : "text-gray-600 hover:bg-gray-100"}`}>My orders</Link>
              <Link to="/account/profile" className={`px-3 py-2 text-sm transition-colors ${pathname === "/account/profile" ? "bg-[#E2EBE9] text-[#173F40] font-medium" : "text-gray-600 hover:bg-gray-100"}`}>My profile</Link>
              <div className="my-4 border-t border-gray-200" />
              <button onClick={handleLogout} className="px-3 py-2 text-sm text-left text-gray-600 hover:text-red-600 transition-colors flex items-center gap-2">Sign out <span aria-hidden="true">↗</span></button>
            </nav>
          </div>

          {/* Main Content */}
          <div className="md:col-span-3">
            <Outlet /> {/* This is where the Orders or Profile page will render */}
          </div>
        </div>
      </div>
    </div>
  );
}