import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { donationsAPI, requestsAPI } from '../../services/api';
import DashboardLayout from '../../layouts/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import {
  Search,
  Clock,
  CheckCircle2,
  Package,
  ShieldAlert,
  ShieldCheck,
  ArrowRight,
  MapPin,
  Truck
} from 'lucide-react';

const NGODashboard = () => {
  const { user, isVerifiedNGO } = useAuth();
  const [stats, setStats] = useState({
    availableNearby: 0,
    pendingRequests: 0,
    approvedPickups: 0,
    completedCollections: 0
  });
  const [requests, setRequests] = useState([]);
  const [availableListings, setAvailableListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNGOData = async () => {
      try {
        const [donationsRes, requestsRes] = await Promise.all([
          donationsAPI.getAll({ status: 'available', limit: 4 }),
          requestsAPI.getMy()
        ]);

        if (donationsRes.data.success) {
          setAvailableListings(donationsRes.data.data);
          setStats((prev) => ({ ...prev, availableNearby: donationsRes.data.pagination.total }));
        }

        if (requestsRes.data.success) {
          const reqs = requestsRes.data.data;
          setRequests(reqs.slice(0, 5));
          const pending = reqs.filter((r) => r.status === 'pending').length;
          const approved = reqs.filter((r) => r.status === 'accepted').length;
          const completed = reqs.filter((r) => r.status === 'completed').length;
          setStats((prev) => ({
            ...prev,
            pendingRequests: pending,
            approvedPickups: approved,
            completedCollections: completed
          }));
        }
      } catch (err) {
        console.error('Error loading NGO dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchNGOData();
  }, []);

  return (
    <DashboardLayout
      title="NGO Distribution Hub"
      subtitle="Discover local surplus food donations and track approved collection logistics."
    >
      <div className="space-y-8">
        
        {/* Verification Status Banner if not verified */}
        {!isVerifiedNGO && (
          <div className="bg-amber-50 border border-amber-200 rounded-3xl p-6 text-amber-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start space-x-3">
              <ShieldAlert className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="font-heading font-bold text-sm">Account Status: Pending Verification</h4>
                <p className="text-xs text-amber-800 leading-relaxed max-w-2xl">
                  Our administrative board is reviewing your registration documents ({user?.organization?.registration_number}). You are welcome to browse all surplus listings right now, and donation request permissions will unlock immediately upon verification.
                </p>
              </div>
            </div>
            <Link
              to="/profile"
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex-shrink-0"
            >
              View Application
            </Link>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          
          <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-subtle flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase text-ink-muted tracking-wider block">
                Available Surplus
              </span>
              <span className="font-heading font-extrabold text-2xl text-forest mt-1 block">
                {stats.availableNearby}
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-sage-light text-forest flex items-center justify-center">
              <Package className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-subtle flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase text-ink-muted tracking-wider block">
                Pending Requests
              </span>
              <span className="font-heading font-extrabold text-2xl text-accent-orange mt-1 block">
                {stats.pendingRequests}
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-accent-orange flex items-center justify-center">
              <Clock className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-subtle flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase text-ink-muted tracking-wider block">
                Approved Pickups
              </span>
              <span className="font-heading font-extrabold text-2xl text-emerald-700 mt-1 block">
                {stats.approvedPickups}
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Truck className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-subtle flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase text-ink-muted tracking-wider block">
                Completed Deliveries
              </span>
              <span className="font-heading font-extrabold text-2xl text-forest mt-1 block">
                {stats.completedCollections}
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-sage-light text-forest flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
          </div>

        </div>

        {/* Discovery CTA Banner */}
        <div className="bg-gradient-to-r from-forest to-sage text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-card">
          <div className="space-y-1">
            <h3 className="font-heading font-bold text-xl text-white">Find fresh surplus nutrition in your area</h3>
            <p className="text-xs text-sage-light max-w-xl">
              Commercial kitchens post newly prepared meals, fresh fruit crates, and baked goods with short collection windows.
            </p>
          </div>
          <Link
            to="/browse"
            className="px-6 py-3 rounded-xl bg-accent-orange hover:bg-accent-orangeHover text-white text-xs font-bold shadow-subtle flex items-center space-x-2 transition-all flex-shrink-0"
          >
            <Search className="w-4 h-4" />
            <span>Browse Surplus Food</span>
          </Link>
        </div>

        {/* Active Requests & Pickups Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Active Requests */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-surface-border shadow-subtle space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-heading font-bold text-base text-forest">My Submitted Requests</h3>
                <p className="text-xs text-ink-muted">Tracking acceptance status with food donors</p>
              </div>
              <Link to="/ngo/requests" className="text-xs font-bold text-sage hover:underline flex items-center">
                <span>View all</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Link>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2].map(i => <div key={i} className="h-16 bg-cream rounded-xl animate-pulse" />)}
              </div>
            ) : requests.length === 0 ? (
              <div className="p-8 text-center bg-cream/40 rounded-2xl border border-surface-border space-y-2">
                <Clock className="w-8 h-8 text-sage mx-auto" />
                <p className="text-xs font-bold text-forest">No requests submitted yet</p>
                <p className="text-[11px] text-ink-muted">Browse available listings to request food for your beneficiaries.</p>
              </div>
            ) : (
              <div className="divide-y divide-surface-border/60">
                {requests.map((r) => (
                  <div key={r.id} className="py-3.5 flex items-center justify-between">
                    <div className="space-y-0.5">
                      <h4 className="text-xs font-bold text-forest">
                        {r.donation_title}
                      </h4>
                      <p className="text-[11px] text-ink-muted">
                        Requested: {r.requested_quantity} {r.donation_unit} • {r.city}
                      </p>
                    </div>
                    <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full capitalize ${
                      r.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                      r.status === 'accepted' ? 'bg-emerald-100 text-emerald-800' :
                      r.status === 'completed' ? 'bg-gray-100 text-gray-700' : 'bg-red-100 text-red-800'
                    }`}>
                      {r.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Surplus Discovery Box */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-surface-border shadow-subtle space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-heading font-bold text-base text-forest">Recently Listed Surplus</h3>
                <p className="text-xs text-ink-muted">Immediate collection windows</p>
              </div>
              <Link to="/browse" className="text-xs font-bold text-sage hover:underline flex items-center">
                <span>Catalog</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Link>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2].map(i => <div key={i} className="h-16 bg-cream rounded-xl animate-pulse" />)}
              </div>
            ) : availableListings.length === 0 ? (
              <div className="p-8 text-center bg-cream/40 rounded-2xl border border-surface-border">
                <p className="text-xs text-ink-muted">No surplus listings at this moment.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {availableListings.map((item) => (
                  <Link
                    key={item.id}
                    to={`/donations/${item.id}`}
                    className="block p-3 rounded-xl bg-cream hover:bg-sage-light/30 border border-surface-border transition-colors text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-forest line-clamp-1">{item.title}</span>
                      <span className="text-[10px] font-bold text-forest bg-white px-2 py-0.5 rounded-md border border-surface-border">
                        {item.quantity} {item.unit}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-ink-muted">
                      <span>{item.category} • {item.city}</span>
                      <span className="text-amber-800 font-semibold">
                        Due {new Date(item.collection_deadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
    </DashboardLayout>
  );
};

export default NGODashboard;
