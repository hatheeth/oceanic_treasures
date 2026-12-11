// src/pages/Signup.jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AuthLayout from "../components/AuthLayout";

export default function Signup() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      await register(formData);
      navigate("/account/orders");
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout quoteText="Make room for a little coastal calm.">
      
      {/* Header */}
      <div className="mb-8">
        <p className="text-xs tracking-widest text-gray-500 uppercase mb-2">
          Your Oceanic Treasure Account
        </p>
        <h1 className="text-4xl font-serif text-[#173F40] mb-3">
          Join our little coast.
        </h1>
        <p className="text-sm text-gray-600">
          A home for your favourites, and the treasures to come.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 text-xs p-3 rounded-sm mb-4 border border-red-200">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        
        {/* Name Row */}
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">First name</label>
            <input
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              placeholder="First name"
              className="w-full border border-gray-300 rounded-sm px-3 py-2.5 text-sm focus:outline-none focus:border-teal-800 focus:ring-1 focus:ring-teal-800"
              required
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">Last name</label>
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              placeholder="Last name"
              className="w-full border border-gray-300 rounded-sm px-3 py-2.5 text-sm focus:outline-none focus:border-teal-800 focus:ring-1 focus:ring-teal-800"
              required
            />
          </div>
        </div>

        {/* Email */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700">Email address</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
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
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Create a password"
              className="w-full border border-gray-300 rounded-sm px-3 py-2.5 pr-16 text-sm focus:outline-none focus:border-teal-800 focus:ring-1 focus:ring-teal-800"
              required
              minLength={8}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500 hover:text-[#173F40] font-medium"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          <p className="text-[10px] text-gray-500 mt-1">Use at least 8 characters, including a number.</p>
        </div>

        {/* Newsletter Checkbox */}
        <label className="flex items-start gap-3 mt-2 cursor-pointer">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 rounded-sm border-gray-300 accent-teal-800 focus:ring-teal-800 shrink-0"
          />
          <span className="text-xs text-gray-600 leading-tight">
            Send me new finds, gift ideas, and a little coastal inspiration. (optional)
          </span>
        </label>

        {/* Terms text */}
        <p className="text-[10px] text-gray-500 mt-2">
          By creating an account, you agree to our <Link to="/terms" className="underline text-gray-700">Terms of service</Link> and acknowledge our <Link to="/privacy" className="underline text-gray-700">Privacy policy</Link>.
        </p>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className={`mt-2 w-full text-white text-sm font-medium py-3.5 transition-colors flex items-center justify-center gap-2 rounded-sm ${
            isLoading ? "bg-[#173F40]/70 cursor-not-allowed" : "bg-[#173F40] hover:bg-teal-900"
          }`}
        >
          {isLoading ? "Creating account..." : <>Create account <span aria-hidden="true">&rarr;</span></>}
        </button>
      </form>

      {/* Footer Link */}
      <div className="mt-6 text-center text-xs text-gray-600">
        Already have an account?{" "}
        <Link to="/login" className="text-[#173F40] underline underline-offset-4 hover:text-teal-700 font-medium">
          Log in
        </Link>
      </div>

      <div className="mt-3   text-center text-xs text-gray-600">
        Continue As a Guest{" "}
        <Link to="/" className="text-[#173F40] underline underline-offset-4 hover:text-teal-700 font-medium">
          Click Here
        </Link>
      </div>

    </AuthLayout>
  );
}