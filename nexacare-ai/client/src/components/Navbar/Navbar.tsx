import { HeartPulse } from "lucide-react";

function Navbar() {
  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg shadow-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <HeartPulse className="h-8 w-8 text-blue-600" />
          <h1 className="text-2xl font-bold text-blue-700">NexaCare AI</h1>
        </div>

        {/* Menu */}
        <ul className="hidden gap-8 font-medium text-gray-700 md:flex">
          <li className="cursor-pointer hover:text-blue-600 transition">
            Home
          </li>

          <li className="cursor-pointer hover:text-blue-600 transition">
            Services
          </li>

          <li className="cursor-pointer hover:text-blue-600 transition">
            Doctors
          </li>

          <li className="cursor-pointer hover:text-blue-600 transition">
            Contact
          </li>
        </ul>

        {/* Buttons */}
        <div className="flex gap-3">
          <button className="rounded-xl border border-blue-600 px-5 py-2 font-semibold text-blue-600 transition hover:bg-blue-50">
            Login
          </button>

          <button className="rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2 font-semibold text-white shadow-lg transition hover:scale-105">
            Sign Up
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
