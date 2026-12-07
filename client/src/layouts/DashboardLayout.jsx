import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationDropdown from '../components/NotificationDropdown';
import {
  LayoutDashboard,
  PlusCircle,
  Package,
  Inbox,
  CheckCircle2,
  Clock,
  Bell,
  User,
  LogOut,
  ShieldAlert,
  ShieldCheck,
  Search,
  Building,
  Users,
  FileCheck,
  AlertTriangle,
  Menu,
  X,
  ChevronRight,
  ExternalLink
} from 'lucide-react';

const DashboardLayout = ({ children, title, subtitle }) => {
  const { user, isDonor, isNGO, isAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // Donor Navigation Links
  const donorNav = [
    { name: 'Overview', path: '/donor', icon: LayoutDashboard },
    { name: 'Add Donation', path: '/donor/add-donation', icon: PlusCircle },
    { name: 'My Donations', path: '/donor/my-donations', icon: Package },
    { name: 'Incoming Requests', path: '/donor/requests', icon: Inbox },
    { name: 'Completed Donations', path: '/donor/completed', icon: CheckCircle2 },
    { name: 'Notifications', path: '/notifications', icon: Bell },
    { name: 'Organization Profile', path: '/profile', icon: User }
  ];

  // NGO Navigation Links
  const ngoNav = [
    { name: 'Overview', path: '/ngo', icon: LayoutDashboard },
    { name: 'Browse Donations', path: '/browse', icon: Search },
    { name: 'My Requests', path: '/ngo/requests', icon: Clock },
    { name: 'Approved Pickups', path: '/ngo/pickups', icon: CheckCircle2 },
    { name: 'Notifications', path: '/notifications', icon: Bell },
    { name: 'Organization Profile', path: '/profile', icon: Building }
  ];

  // Admin Navigation Links
  const adminNav = [
    { name: 'Overview & Stats', path: '/admin', icon: LayoutDashboard },
    { name: 'NGO Verification', path: '/admin/verifications', icon: FileCheck },
    { name: 'User Management', path: '/admin/users', icon: Users },
    { name: 'Donation Audit', path: '/admin/donations', icon: Package },
    { name: 'Safety Reports', path: '/admin/reports', icon: AlertTriangle },
    { name: 'Notifications', path: '/notifications', icon: Bell },
    { name: 'Admin Profile', path: '/profile', icon: User }
  ];

  const currentNav = isAdmin ? adminNav : isDonor ? donorNav : ngoNav;

  return (
    <div className="min-h-screen bg-cream flex flex-col md:flex-row">
      
      {/* Mobile Top Header */}
      <div className="md:hidden bg-white border-b border-surface-border px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-1.5 text-forest hover:bg-cream rounded-lg"
          >
            <Menu className="w-6 h-6" />
          </button>
          <span className="font-heading font-bold text-lg text-forest">FoodBridge</span>
        </div>
        <div className="flex items-center space-x-3">
          <NotificationDropdown />
          <div className="w-8 h-8 rounded-full bg-forest text-cream flex items-center justify-center font-bold text-xs">
            {user?.full_name?.charAt(0) || 'U'}
          </div>
        </div>
      </div>

      {/* Sidebar Overlay (Mobile) */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-forest/40 backdrop-blur-sm z-50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        className={`fixed md:sticky top-0 h-screen w-72 bg-white border-r border-surface-border z-50 flex flex-col justify-between transition-transform duration-200 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Brand header */}
          <div className="p-6 border-b border-surface-border flex items-center justify-between">
            <Link to="/" className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-forest flex items-center justify-center text-white">
                <span className="font-heading font-extrabold text-lg text-cream">FB</span>
              </div>
              <div>
                <span className="font-heading font-extrabold text-xl tracking-tight text-forest block leading-none">
                  FoodBridge
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-sage block mt-1">
                  {isAdmin ? 'Admin Console' : isDonor ? 'Donor Portal' : 'NGO Hub'}
                </span>
              </div>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="md:hidden text-ink-muted hover:text-forest"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* User profile capsule in sidebar */}
          <div className="px-5 py-4 mx-4 mt-4 rounded-xl bg-cream border border-surface-border">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-forest text-white font-bold flex items-center justify-center text-sm flex-shrink-0">
                {user?.full_name?.charAt(0) || 'U'}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-forest truncate">{user?.full_name}</p>
                <p className="text-[11px] text-ink-muted truncate">
                  {user?.organization?.organization_name || user?.email}
                </p>
                <div className="mt-1 flex items-center space-x-1">
                  {user?.account_status === 'verified' ? (
                    <span className="inline-flex items-center text-[10px] font-semibold text-sage">
                      <ShieldCheck className="w-3 h-3 mr-0.5 text-sage" /> Verified
                    </span>
                  ) : (
                    <span className="inline-flex items-center text-[10px] font-semibold text-accent-gold">
                      <Clock className="w-3 h-3 mr-0.5" /> Pending Verification
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="flex-1 px-4 py-5 space-y-1.5 overflow-y-auto">
            {currentNav.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                    active
                      ? 'bg-forest text-white shadow-subtle'
                      : 'text-ink-muted hover:text-forest hover:bg-cream'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Icon className={`w-4 h-4 ${active ? 'text-cream' : 'text-sage'}`} />
                    <span>{item.name}</span>
                  </div>
                  {active && <ChevronRight className="w-3.5 h-3.5 text-cream/70" />}
                </Link>
              );
            })}
          </nav>

          {/* Sidebar Footer with Logout & Public Site Link */}
          <div className="p-4 border-t border-surface-border space-y-2">
            <Link
              to="/"
              className="flex items-center space-x-2 px-3 py-2 text-xs font-medium text-ink-muted hover:text-forest rounded-lg hover:bg-cream"
            >
              <ExternalLink className="w-4 h-4 text-sage" />
              <span>Back to Public Website</span>
            </Link>
            <button
              onClick={handleLogout}
              className="w-full flex items-center space-x-2 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 flex flex-col">
        
        {/* NGO Verification Warning Banner */}
        {isNGO && user?.account_status !== 'verified' && (
          <div className="bg-amber-50 border-b border-amber-200 px-6 py-3.5 flex items-center justify-between text-amber-900 text-xs">
            <div className="flex items-center space-x-2">
              <ShieldAlert className="w-4 h-4 text-amber-600 flex-shrink-0" />
              <span>
                <strong>Verification Pending:</strong> Your NGO profile is under administrative review. You can browse surplus listings now, and will be able to submit food requests immediately upon approval.
              </span>
            </div>
            <Link to="/profile" className="underline font-semibold hover:text-amber-950 flex-shrink-0 pl-2">
              Review Credentials
            </Link>
          </div>
        )}

        {/* Dashboard Topbar (Desktop) */}
        <div className="hidden md:flex items-center justify-between bg-white border-b border-surface-border px-8 py-5">
          <div>
            <h1 className="font-heading font-extrabold text-2xl text-forest">{title}</h1>
            {subtitle && <p className="text-xs text-ink-muted mt-1">{subtitle}</p>}
          </div>

          <div className="flex items-center space-x-4">
            <NotificationDropdown />
            <div className="h-6 w-[1px] bg-surface-border" />
            <div className="flex items-center space-x-3 text-right">
              <div>
                <p className="text-xs font-bold text-forest">{user?.full_name}</p>
                <p className="text-[11px] text-ink-muted capitalize">{user?.role} Account</p>
              </div>
              <div className="w-9 h-9 rounded-full bg-forest text-cream flex items-center justify-center font-bold text-sm">
                {user?.full_name?.charAt(0) || 'U'}
              </div>
            </div>
          </div>
        </div>

        {/* Page Content Container */}
        <div className="p-4 sm:p-6 lg:p-8 flex-1">
          {children}
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
