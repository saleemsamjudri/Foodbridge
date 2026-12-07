import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { donationsAPI, requestsAPI } from '../../services/api';
import DashboardLayout from '../../layouts/DashboardLayout';
import {
  Package,
  PlusCircle,
  Clock,
  CheckCircle2,
  Inbox,
  AlertCircle,
  ArrowRight,
  TrendingUp,
  MapPin
} from 'lucide-react';

const DonorDashboard = () => {
  const [stats, setStats] = useState({
    totalDonations: 0,
    activeDonations: 0,
    completedDonations: 0,
    pendingRequests: 0,
    totalRescuedQuantity: 0
  });
  const [recentDonations, setRecentDonations] = useState([]);
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDonorData = async () => {
      try {
        const [donationsRes, requestsRes] = await Promise.all([
          donationsAPI.getMy(),
          requestsAPI.getMy()
        ]);

        if (donationsRes.data.success) {
          setStats(donationsRes.data.stats);
          setRecentDonations(donationsRes.data.data.slice(0, 5));
        }

        if (requestsRes.data.success) {
          setIncomingRequests(requestsRes.data.data.slice(0, 5));
        }
      } catch (err) {
        console.error('Failed to load donor dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDonorData();
  }, []);

  return (
    <DashboardLayout
      title="Donor Management Console"
      subtitle="Track your surplus food donations, coordinate with verified NGOs, and view community impact."
    >
      <div className="space-y-8">
        
        {/* Top KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          
          <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-subtle flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase text-ink-muted tracking-wider block">
                Total Listings
              </span>
              <span className="font-heading font-extrabold text-2xl text-forest mt-1 block">
                {stats.totalDonations}
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-sage-light text-forest flex items-center justify-center">
              <Package className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-subtle flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase text-ink-muted tracking-wider block">
                Active Surplus
              </span>
              <span className="font-heading font-extrabold text-2xl text-emerald-700 mt-1 block">
                {stats.activeDonations}
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Clock className="w-6 h-6" />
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
              <Inbox className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-subtle flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase text-ink-muted tracking-wider block">
                Rescued Food Units
              </span>
              <span className="font-heading font-extrabold text-2xl text-forest mt-1 block">
                {stats.totalRescuedQuantity}
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-sage-light text-forest flex items-center justify-center">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>

        </div>

        {/* Quick Action Banner */}
        <div className="bg-gradient-to-r from-forest to-sage text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-card">
          <div className="space-y-1">
            <h3 className="font-heading font-bold text-xl text-white">Have unconsumed food from today's kitchen?</h3>
            <p className="text-xs text-sage-light max-w-xl">
              Post available quantities within 60 minutes of service to connect with local NGOs equipped with thermal transport.
            </p>
          </div>
          <Link
            to="/donor/add-donation"
            className="px-6 py-3 rounded-xl bg-accent-orange hover:bg-accent-orangeHover text-white text-xs font-bold shadow-subtle flex items-center space-x-2 transition-all flex-shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            <span>List Surplus Food</span>
          </Link>
        </div>

        {/* Recent Donation Activity Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Recent Listings */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-surface-border shadow-subtle space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-heading font-bold text-base text-forest">Recent Food Listings</h3>
                <p className="text-xs text-ink-muted">Your latest active and fulfilled surplus posts</p>
              </div>
              <Link to="/donor/my-donations" className="text-xs font-bold text-sage hover:underline flex items-center">
                <span>View all</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Link>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-16 bg-cream rounded-xl animate-pulse" />
                ))}
              </div>
            ) : recentDonations.length === 0 ? (
              <div className="p-8 text-center bg-cream/40 rounded-2xl border border-surface-border space-y-2">
                <Package className="w-8 h-8 text-sage mx-auto" />
                <p className="text-xs font-bold text-forest">No donations posted yet</p>
                <p className="text-[11px] text-ink-muted">List your first surplus meal to start preventing food waste.</p>
              </div>
            ) : (
              <div className="divide-y divide-surface-border/60">
                {recentDonations.map((item) => (
                  <div key={item.id} className="py-3.5 flex items-center justify-between">
                    <div className="space-y-0.5">
                      <h4 className="text-xs font-bold text-forest hover:underline">
                        <Link to={`/donations/${item.id}`}>{item.title}</Link>
                      </h4>
                      <p className="text-[11px] text-ink-muted">
                        {item.quantity} {item.unit} • {item.category} • Deadline: {new Date(item.collection_deadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full capitalize ${
                      item.status === 'available' ? 'bg-emerald-100 text-emerald-800' :
                      item.status === 'reserved' ? 'bg-blue-100 text-blue-800' :
                      item.status === 'completed' ? 'bg-gray-100 text-gray-700' : 'bg-red-100 text-red-800'
                    }`}>
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Incoming NGO Requests Preview */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-surface-border shadow-subtle space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-heading font-bold text-base text-forest">Incoming Requests</h3>
                <p className="text-xs text-ink-muted">From verified community organizations</p>
              </div>
              <Link to="/donor/requests" className="text-xs font-bold text-sage hover:underline flex items-center">
                <span>Manage</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Link>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2].map(i => (
                  <div key={i} className="h-20 bg-cream rounded-xl animate-pulse" />
                ))}
              </div>
            ) : incomingRequests.length === 0 ? (
              <div className="p-8 text-center bg-cream/40 rounded-2xl border border-surface-border space-y-2">
                <Inbox className="w-8 h-8 text-sage mx-auto" />
                <p className="text-xs font-bold text-forest">No incoming requests</p>
                <p className="text-[11px] text-ink-muted">When verified NGOs request your listings, they will appear here.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {incomingRequests.map((req) => (
                  <div key={req.id} className="p-3.5 rounded-xl bg-cream border border-surface-border text-xs space-y-2">
                    <div className="flex items-start justify-between">
                      <span className="font-bold text-forest">{req.ngo_name || 'Community NGO'}</span>
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full capitalize ${
                        req.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                        req.status === 'accepted' ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {req.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-ink-muted line-clamp-1">
                      Requested: {req.requested_quantity} {req.donation_unit} of "{req.donation_title}"
                    </p>
                    <div className="pt-1 flex justify-end">
                      <Link
                        to="/donor/requests"
                        className="text-[11px] font-bold text-forest hover:text-sage underline"
                      >
                        Review & Coordinate →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
    </DashboardLayout>
  );
};

export default DonorDashboard;
