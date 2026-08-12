import { HeartPulse } from "lucide-react";
import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 text-2xl font-bold text-blue-600"
        >
          <HeartPulse size={34} />
          <span>NexaCare AI</span>
        </Link>

        {/* Menu */}
        <ul className="hidden items-center gap-8 font-medium text-gray-700 md:flex">
          <li>
            <Link to="/" className="transition hover:text-blue-600">
              Home
            </Link>
          </li>

          <li>
            <a href="/#services" className="transition hover:text-blue-600">
              Services
            </a>
          </li>

          <li>
            <a href="/#doctors" className="transition hover:text-blue-600">
              Doctors
            </a>
          </li>

          <li>
            <a href="/#contact" className="transition hover:text-blue-600">
              Contact
            </a>
          </li>
        </ul>

        {/* Buttons */}
        <div className="flex gap-3">
          <Link
            to="/login"
            className="rounded-xl border border-blue-600 px-5 py-2 font-semibold text-blue-600 transition hover:bg-blue-50"
          >
            Login
          </Link>

          <Link
            to="/register"
            className="rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2 font-semibold text-white shadow-lg transition hover:scale-105"
          >
            Sign Up
          </Link>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
