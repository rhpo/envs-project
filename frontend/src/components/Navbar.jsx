import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

const NavigationBar = () => {
  const [authenticated, setAuthenticated] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  // Check authentication state
  useEffect(() => {
    const verifyAuth = () => {
      const token = localStorage.getItem("token");
      setAuthenticated(!!token);
    };

    verifyAuth();
    window.addEventListener("storage", verifyAuth);
    return () => window.removeEventListener("storage", verifyAuth);
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("userEmail");
    setAuthenticated(false);
    navigate("/");
  };

  return (
    <header className="bg-white shadow-lg fixed top-0 left-0 right-0 z-50">
      <div className="max-w-7xl mx-auto flex justify-between items-center px-6 py-3">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl font-extrabold text-sky-600">RAHIM TRAVEL!</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8 text-gray-700">
          <Link to="/" className="hover:text-sky-600 transition">Home</Link>
          <Link to="/destinations" className="hover:text-sky-600 transition">Destinations</Link>
          <Link to="/about" className="hover:text-sky-600 transition">About</Link>

          {authenticated ? (
            <>
              <Link to="/dashboard" className="hover:text-sky-600 transition">Dashboard</Link>
              <button
                onClick={logout}
                className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
              >
                Log Out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-sky-600 transition">Login</Link>
              <Link
                to="/register"
                className="bg-sky-600 text-white px-5 py-2 rounded-lg hover:bg-sky-700 transition"
              >
                Sign Up
              </Link>
            </>
          )}
        </nav>

        {/* Mobile Toggle */}
        <button
          onClick={() => setMenuOpen((prev) => !prev)}
          className="md:hidden text-gray-700 focus:outline-none"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
        >
          {menuOpen ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-gray-50 shadow-inner border-t border-gray-200">
          <div className="flex flex-col space-y-2 p-4 text-gray-700">
            <Link to="/" onClick={() => setMenuOpen(false)} className="hover:text-sky-600">Home</Link>
            <Link to="/destinations" onClick={() => setMenuOpen(false)} className="hover:text-sky-600">Destinations</Link>
            <Link to="/guide" onClick={() => setMenuOpen(false)} className="hover:text-sky-600">Travel Guide</Link>
            <Link to="/about" onClick={() => setMenuOpen(false)} className="hover:text-sky-600">About</Link>
            <Link to="/support" onClick={() => setMenuOpen(false)} className="hover:text-sky-600">Support</Link>
            <Link to="/faq" onClick={() => setMenuOpen(false)} className="hover:text-sky-600">FAQ</Link>

            {authenticated ? (
              <>
                <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="hover:text-sky-600">Dashboard</Link>
                <button
                  onClick={() => {
                    logout();
                    setMenuOpen(false);
                  }}
                  className="w-full bg-red-500 text-white py-2 rounded-lg hover:bg-red-600 transition"
                >
                  Log Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMenuOpen(false)} className="hover:text-sky-600">Login</Link>
                <Link
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className="block text-center bg-sky-600 text-white py-2 rounded-lg hover:bg-sky-700 transition"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default NavigationBar;
