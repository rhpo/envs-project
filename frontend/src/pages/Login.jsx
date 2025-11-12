import { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useSEO, SEO_PAGES } from "../hooks/useSEO";
import { API_CONFIG } from "../utils/constants";
import { showSuccess, showError } from "../utils/toast";

const Login = () => {
  useSEO(SEO_PAGES.login);
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.email || !form.password) {
      setError("Please fill in both fields.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${API_CONFIG.BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Login failed.");
      if (!data.data?.token || !data.data?.user) throw new Error("Invalid response from server.");

      localStorage.setItem("token", data.data.token);
      localStorage.setItem("user", JSON.stringify(data.data.user));
      localStorage.setItem("userEmail", data.data.user.email);

      showSuccess("Welcome back! Redirecting...");
      window.dispatchEvent(new Event("storage"));

      setTimeout(() => (window.location.href = "/dashboard"), 1000);
    } catch (err) {
      showError(err.message || "Login failed.");
      setError(err.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-100 to-slate-200">
      <Navbar />

      <main className="flex-grow flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md backdrop-blur-md bg-white/70 shadow-2xl rounded-2xl border border-slate-200 p-8">
          <h1 className="text-3xl font-extrabold text-center text-sky-700 mb-6">Sign in to Your Account</h1>
          <p className="text-center text-gray-500 mb-8">
            Access your dashboard and explore new destinations.
          </p>

          {error && (
            <div
              id="login-error"
              role="alert"
              aria-live="assertive"
              className="bg-red-50 border border-red-400 text-red-600 px-4 py-3 rounded-xl mb-6 text-sm"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                disabled={loading}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-3 focus:ring-2 focus:ring-sky-400 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                disabled={loading}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-3 focus:ring-2 focus:ring-sky-400 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  id="remember-me"
                  className="rounded border-gray-300 focus:ring-sky-400"
                />
                <span className="text-gray-600">Remember me</span>
              </label>
              <a
                href="#"
                className="text-sky-600 hover:text-sky-800 font-medium"
              >
                Forgot password?
              </a>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-sky-600 text-white py-3 rounded-lg font-semibold hover:bg-sky-700 transition focus:ring-2 focus:ring-offset-2 focus:ring-sky-400 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-busy={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="my-8 text-center text-gray-500 relative">
            <span className="bg-white px-4 relative z-10">or continue with</span>
            <div className="border-t border-gray-300 absolute top-1/2 left-0 w-full"></div>
          </div>

          <div className="flex justify-center gap-4">
            <button
              type="button"
              className="flex items-center justify-center gap-2 w-1/2 bg-white border border-gray-300 py-2 rounded-lg hover:bg-gray-50 transition"
            >
              Google
            </button>
            <button
              type="button"
              className="flex items-center justify-center gap-2 w-1/2 bg-white border border-gray-300 py-2 rounded-lg hover:bg-gray-50 transition"
            >
              GitHub
            </button>
          </div>

          <p className="mt-8 text-center text-gray-600">
            Don’t have an account?{" "}
            <Link
              to="/signup"
              className="text-sky-600 hover:text-sky-800 font-medium"
            >
              Create one
            </Link>
          </p>

          <p className="mt-4 text-xs text-center text-gray-400">
            By signing in, you agree to our{" "}
            <a href="#" className="text-sky-500 hover:text-sky-700">
              Terms
            </a>{" "}
            and{" "}
            <a href="#" className="text-sky-500 hover:text-sky-700">
              Privacy Policy
            </a>
            .
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Login;
