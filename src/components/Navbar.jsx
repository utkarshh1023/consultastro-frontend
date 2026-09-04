import React from "react";
import { Link, NavLink } from "react-router-dom";

function Navbar() {
  const [menuOpen, setMenuOpen] = React.useState(false);

  const navLinkClass = ({ isActive }) =>
        "relative font-medium tracking-[0.12em] uppercase text-[11px] transition-all duration-300 " +
        (isActive ? "text-[#f3d27a]" : "text-slate-200/85 hover:text-[#f3d27a]");
  return (
    <nav className="sticky top-0 z-50 border-b border-white/10 bg-[#090d17]/80 backdrop-blur-xl shadow-[0_10px_30px_rgba(0,0,0,0.15)]">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex h-20 items-center justify-between">
          <Link to="/" className="group flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#f3d27a]/60 bg-gradient-to-br from-[#f6d98d] via-[#e7b95c] to-[#7c5b1a] text-lg text-[#110d09] shadow-[0_10px_25px_rgba(243,210,122,0.45)] transition-transform duration-300 group-hover:rotate-12">
              ✦
            </span>
            <span className="bg-gradient-to-r from-[#f3d27a] via-[#f8e6b4] to-[#d58d2b] bg-clip-text text-2xl font-serif font-semibold tracking-wide text-transparent sm:text-[1.8rem]">
              ConsultAstro
            </span>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            <NavLink to="/" className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/services" className={navLinkClass}>
              Services
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              About
            </NavLink>
            <NavLink to="/articles" className={navLinkClass}>
              Articles
            </NavLink>
            <NavLink to="/courses" className={navLinkClass}>
              Courses
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Contact
            </NavLink>

            <Link
              to="/admin/login"
              className="rounded-lg bg-gradient-to-r from-[#f2c76d] to-[#f7e4a9] px-5 py-2.5 text-sm font-semibold text-[#110e0b] shadow-[0_12px_30px_rgba(242,199,109,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(242,199,109,0.45)]"
            >
              Admin Login
            </Link>
          </div>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-md p-2 text-[#f3d27a] transition-colors duration-300 hover:bg-white/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f3d27a]/70 md:hidden"
            aria-label="Toggle menu"
          >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {menuOpen && (
          <div className="flex flex-col gap-4 border-t border-white/10 pb-6 pt-4 md:hidden">
            <NavLink to="/" onClick={() => setMenuOpen(false)} className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/services" onClick={() => setMenuOpen(false)} className={navLinkClass}>
              Services
            </NavLink>
            <NavLink to="/about" onClick={() => setMenuOpen(false)} className={navLinkClass}>
              About
            </NavLink>
            <NavLink to="/articles" onClick={() => setMenuOpen(false)} className={navLinkClass}>
              Articles
            </NavLink>
            <NavLink to="/courses" onClick={() => setMenuOpen(false)} className={navLinkClass}>
              Courses
            </NavLink>
            <NavLink to="/contact" onClick={() => setMenuOpen(false)} className={navLinkClass}>
              Contact
            </NavLink>
            <Link
              to="/admin/login"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg bg-gradient-to-r from-[#f2c76d] to-[#f7e4a9] px-5 py-3 text-center text-sm font-semibold text-[#110e0b]"
            >
              Admin Login
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;