// src/pages/admin/AdminLogin.jsx
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { user, loading, login, logout } = useAuth();

  // Already signed in as admin? Skip the form.
  useEffect(() => {
    if (!loading && user?.role === "admin") {
      navigate("/admin", { replace: true });
    }
  }, [loading, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const signedIn = await login(email, password);

      if (signedIn.role !== "admin") {
        // A customer account must not stay signed in through the admin form
        await logout();
        setError("This account doesn't have admin access.");
        setIsLoading(false);
        return;
      }

      navigate("/admin");
    } catch (err) {
      // e.g. "Incorrect email or password" or "Too many requests, try again later"
      setError(err.message || "Something went wrong. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#F9F7F2] flex items-center justify-center px-6">
      <div className="w-full max-w-md bg-white p-8 rounded-sm border border-gray-200 shadow-sm">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-serif text-[#173F40] mb-2">Admin Portal</h1>
          <p className="text-sm text-gray-500">Sign in to manage your store.</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 text-xs p-3 rounded-sm mb-4 border border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-700">Email address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@oceanictreasures.com"
              className="w-full border border-gray-300 rounded-sm px-3 py-2.5 text-sm focus:outline-none focus:border-[#173F40]"
              autoComplete="username"
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-700">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full border border-gray-300 rounded-sm px-3 py-2.5 text-sm focus:outline-none focus:border-[#173F40]"
              autoComplete="current-password"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className={`mt-4 w-full text-white text-sm font-medium py-3 transition-colors flex justify-center items-center gap-2 ${
              isLoading ? "bg-[#173F40]/70 cursor-not-allowed" : "bg-[#173F40] hover:bg-teal-900"
            }`}
          >
            {isLoading ? "Signing in..." : "Sign in to Admin"}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-gray-500">
          <Link to="/" className="hover:text-[#173F40] underline underline-offset-4">
            Return to storefront
          </Link>
        </div>
      </div>
    </div>
  );
}