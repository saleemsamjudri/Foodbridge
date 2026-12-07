import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationDropdown from '../components/NotificationDropdown';
import { Menu, X, HeartHandshake, ShieldCheck, User, LogOut, LayoutDashboard, PlusCircle, Sparkles } from 'lucide-react';

const Navbar = () => {
  const { user, isAuthenticated, logout, isDonor, isNGO, isAdmin } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  const getDashboardLink = () => {
    if (isAdmin) return '/admin';
    if (isDonor) return '/donor';
    if (isNGO) return '/ngo';
    return '/';
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-surface-border transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo & Tagline */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-11 h-11 rounded-xl bg-forest flex items-center justify-center text-white shadow-subtle group-hover:bg-sage transition-colors">
              <HeartHandshake className="w-6 h-6 text-cream" />
            </div>
            <div>
              <span className="font-heading font-extrabold text-2xl tracking-tight text-forest block leading-none">
                FoodBridge
              </span>
              <span className="text-[10px] uppercase font-semibold tracking-wider text-sage block mt-1">
                Good Food. Shared Hope.
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link
              to="/"
              className={`text-sm font-semibold transition-colors ${
                isActive('/') ? 'text-forest border-b-2 border-forest pb-1' : 'text-ink-muted hover:text-forest'
              }`}
            >
              Home
            </Link>
            <Link
              to="/browse"
              className={`text-sm font-semibold transition-colors ${
                isActive('/browse') ? 'text-forest border-b-2 border-forest pb-1' : 'text-ink-muted hover:text-forest'
              }`}
            >
              Browse Food
            </Link>
            <Link
              to="/how-it-works"
              className={`text-sm font-semibold transition-colors ${
                isActive('/how-it-works') ? 'text-forest border-b-2 border-forest pb-1' : 'text-ink-muted hover:text-forest'
              }`}
            >
              How It Works
            </Link>
            <Link
              to="/safety"
              className={`text-sm font-semibold transition-colors ${
                isActive('/safety') ? 'text-forest border-b-2 border-forest pb-1' : 'text-ink-muted hover:text-forest'
              }`}
            >
              Food Safety
            </Link>
            <Link
              to="/about"
              className={`text-sm font-semibold transition-colors ${
                isActive('/about') ? 'text-forest border-b-2 border-forest pb-1' : 'text-ink-muted hover:text-forest'
              }`}
            >
              About Us
            </Link>
          </nav>

          {/* Right Action / Auth Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <NotificationDropdown />

                <Link
                  to={getDashboardLink()}
                  className="inline-flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold bg-sage-light text-forest hover:bg-sage/20 transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>
                    {isAdmin ? 'Admin Console' : isDonor ? 'Donor Dashboard' : 'NGO Dashboard'}
                  </span>
                </Link>

                {isDonor && (
                  <Link
                    to="/donor/add-donation"
                    className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-accent-orange text-white hover:bg-accent-orangeHover shadow-subtle transition-all"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Donate Food</span>
                  </Link>
                )}

                <div className="relative group">
                  <button className="flex items-center space-x-2 pl-2 text-ink hover:text-forest">
                    <div className="w-9 h-9 rounded-full bg-cream border border-surface-border flex items-center justify-center font-bold text-forest text-xs">
                      {user?.full_name?.charAt(0) || 'U'}
                    </div>
                  </button>

                  {/* Dropdown Menu */}
                  <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-hover border border-surface-border py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                    <div className="px-4 py-2 border-b border-surface-border/60">
                      <p className="text-xs font-bold text-forest truncate">{user?.full_name}</p>
                      <p className="text-[11px] text-ink-muted capitalize">
                        {user?.role} • {user?.account_status}
                      </p>
                    </div>
                    <Link
                      to="/profile"
                      className="flex items-center space-x-2 px-4 py-2 text-xs text-ink hover:bg-cream transition-colors"
                    >
                      <User className="w-3.5 h-3.5 text-sage" />
                      <span>Account Profile</span>
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left flex items-center space-x-2 px-4 py-2 text-xs text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-semibold text-forest hover:text-sage transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-semibold rounded-lg border border-forest text-forest hover:bg-forest hover:text-white transition-all"
                >
                  Register
                </Link>
                <Link
                  to="/register?role=donor"
                  className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-forest text-white hover:bg-sage shadow-subtle transition-all"
                >
                  <PlusCircle className="w-4 h-4 text-cream" />
                  <span>Donate Food</span>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Hamburger */}
          <div className="flex md:hidden items-center space-x-2">
            {isAuthenticated && <NotificationDropdown />}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-forest hover:bg-cream rounded-lg focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-surface-border bg-white px-4 pt-3 pb-6 space-y-3">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-base font-semibold text-ink hover:bg-cream rounded-lg"
          >
            Home
          </Link>
          <Link
            to="/browse"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-base font-semibold text-ink hover:bg-cream rounded-lg"
          >
            Browse Food
          </Link>
          <Link
            to="/how-it-works"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-base font-semibold text-ink hover:bg-cream rounded-lg"
          >
            How It Works
          </Link>
          <Link
            to="/safety"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-base font-semibold text-ink hover:bg-cream rounded-lg"
          >
            Food Safety Guidelines
          </Link>
          <Link
            to="/about"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-base font-semibold text-ink hover:bg-cream rounded-lg"
          >
            About Us
          </Link>

          <div className="pt-4 border-t border-surface-border">
            {isAuthenticated ? (
              <div className="space-y-2">
                <Link
                  to={getDashboardLink()}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full py-2.5 px-4 text-center rounded-lg font-semibold bg-sage-light text-forest"
                >
                  Go to Dashboard
                </Link>
                {isDonor && (
                  <Link
                    to="/donor/add-donation"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block w-full py-2.5 px-4 text-center rounded-lg font-semibold bg-accent-orange text-white"
                  >
                    + Donate Surplus Food
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="block w-full py-2.5 px-4 text-center rounded-lg font-semibold text-red-600 border border-red-200 hover:bg-red-50"
                >
                  Log Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 px-4 text-center rounded-lg font-semibold border border-forest text-forest"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 px-4 text-center rounded-lg font-semibold bg-forest text-white"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
