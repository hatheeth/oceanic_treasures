// src/pages/Login.jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AuthLayout from "../components/AuthLayout";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const user = await login(email, password);
      if (user.role === 'admin') {
        navigate("/admin");
      } else {
        navigate("/account/orders");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout quoteText="A little sea. A lot of soul.">
      
      {/* Header */}
      <div className="mb-8">
        <p className="text-xs tracking-widest text-gray-500 uppercase mb-2">
          Your Oceanic Treasure Account
        </p>
        <h1 className="text-4xl font-serif text-[#173F40] mb-3">
          Welcome back.
        </h1>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 text-xs p-3 rounded-sm mb-4 border border-red-200">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {/* Email */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700">Email address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full border border-gray-300 rounded-sm px-3 py-2.5 text-sm focus:outline-none focus:border-teal-800 focus:ring-1 focus:ring-teal-800"
            required
          />
        </div>

        {/* Password */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700">Password</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full border border-gray-300 rounded-sm px-3 py-2.5 pr-16 text-sm focus:outline-none focus:border-teal-800 focus:ring-1 focus:ring-teal-800"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500 hover:text-[#173F40] font-medium"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        {/* Remember Me & Forgot Password */}
        <div className="flex items-center justify-between mt-1">
          <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer">
            <input 
              type="checkbox" 
              className="h-4 w-4 rounded-sm border-gray-300 accent-teal-800 focus:ring-teal-800" 
            />
            Remember me
          </label>
          <Link to="/forgot-password" className="text-xs text-gray-500 hover:text-[#173F40] underline underline-offset-2">
            Forgot password?
          </Link>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className={`mt-2 w-full text-white text-sm font-medium py-3.5 transition-colors flex items-center justify-center gap-2 rounded-sm ${
            isLoading ? "bg-[#173F40]/70 cursor-not-allowed" : "bg-[#173F40] hover:bg-teal-900"
          }`}
        >
          {isLoading ? "Logging in..." : <>Log in <span aria-hidden="true">&rarr;</span></>}
        </button>
      </form>

      {/* Footer Links */}
      <div className="mt-6 text-center text-xs text-gray-600">
        New to Oceanic Treasures?{" "}
        <Link to="/signup" className="text-[#173F40] underline underline-offset-4 hover:text-teal-700 font-medium">
          Create an account
        </Link>
      </div>

      <div className="mt-4   text-center text-xs text-gray-600">
        Continue As a Guest{" "}
        <Link to="/" className="text-[#173F40] underline underline-offset-4 hover:text-teal-700 font-medium">
          Click Here
        </Link>
      </div>

      {/* Bottom Editorial Text */}
      <div className="mt-10 pt-6 border-t border-gray-200">
        <h3 className="text-lg font-serif text-[#173F40] mb-2">Your own little corner of the coast.</h3>
        <p className="text-xs text-gray-500 leading-relaxed">
          Save your favourites, view past orders, and enjoy a smoother checkout next time.
        </p>
      </div>



    </AuthLayout>
  );
}