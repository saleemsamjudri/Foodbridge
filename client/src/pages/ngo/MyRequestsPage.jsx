import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { requestsAPI } from '../../services/api';
import DashboardLayout from '../../layouts/DashboardLayout';
import { Clock, CheckCircle2, XCircle, AlertCircle, ArrowRight, ExternalLink } from 'lucide-react';

const MyRequestsPage = () => {
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await requestsAPI.getMy();
      if (res.data.success) {
        setRequests(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching NGO requests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleCancel = async (id) => {
    if (window.confirm('Are you sure you want to cancel this pending request?')) {
      try {
        await requestsAPI.updateStatus(id, { status: 'cancelled' });
        fetchRequests();
      } catch (err) {
        alert(err.response?.data?.message || 'Error cancelling request.');
      }
    }
  };

  const filtered = requests.filter((r) => {
    if (filter === 'all') return true;
    return r.status === filter;
  });

  return (
    <DashboardLayout
      title="My Food Requests"
      subtitle="Track donor approval status and access pickup instructions for accepted surplus meals."
    >
      <div className="space-y-6">
        
        {/* Status Filter Pills */}
        <div className="bg-white p-4 rounded-2xl border border-surface-border flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-ink-muted">Filter:</span>
            <div className="flex flex-wrap gap-1">
              {['all', 'pending', 'accepted', 'completed', 'rejected'].map((st) => (
                <button
                  key={st}
                  onClick={() => setFilter(st)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-colors ${
                    filter === st ? 'bg-forest text-white' : 'bg-cream text-ink-muted hover:text-forest'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
          <Link
            to="/browse"
            className="text-xs font-bold text-forest hover:text-sage flex items-center space-x-1"
          >
            <span>Browse More Surplus</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Requests Container */}
        {loading ? (
          <div className="bg-white rounded-3xl p-12 text-center text-xs text-ink-muted border border-surface-border">
            Loading your requests...
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center border border-surface-border space-y-3">
            <Clock className="w-12 h-12 text-sage mx-auto" />
            <h3 className="font-heading font-bold text-lg text-forest">No requests found</h3>
            <p className="text-xs text-ink-muted max-w-sm mx-auto">
              You currently have no food donation requests matching this status filter.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((r) => (
              <div
                key={r.id}
                className="bg-white rounded-2xl p-6 border border-surface-border shadow-subtle flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center space-x-3">
                    <span className="font-heading font-bold text-base text-forest">
                      {r.donation_title}
                    </span>
                    <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full capitalize ${
                      r.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                      r.status === 'accepted' ? 'bg-emerald-100 text-emerald-800' :
                      r.status === 'completed' ? 'bg-gray-100 text-gray-700' : 'bg-red-100 text-red-800'
                    }`}>
                      {r.status}
                    </span>
                  </div>

                  <p className="text-xs text-ink-muted">
                    Requested: <strong className="text-forest">{r.requested_quantity} {r.donation_unit}</strong> • Donor: {r.donor_name || 'Verified Kitchen'} • {r.city}
                  </p>

                  {r.message && (
                    <p className="text-xs text-ink-muted italic bg-cream p-2.5 rounded-lg border border-surface-border/60">
                      "{r.message}"
                    </p>
                  )}

                  <span className="text-[10px] text-ink-subtle block">
                    Requested on {new Date(r.created_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                  </span>
                </div>

                <div className="flex items-center space-x-3 flex-shrink-0 w-full md:w-auto justify-end">
                  <Link
                    to={`/donations/${r.donation_id}`}
                    className="px-3.5 py-2 rounded-xl border border-surface-border text-xs font-semibold hover:bg-cream"
                  >
                    View Listing
                  </Link>

                  {r.status === 'pending' && (
                    <button
                      onClick={() => handleCancel(r.id)}
                      className="px-3.5 py-2 rounded-xl border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50"
                    >
                      Cancel Request
                    </button>
                  )}

                  {r.status === 'accepted' && (
                    <Link
                      to="/ngo/pickups"
                      className="px-4 py-2 rounded-xl bg-forest text-white text-xs font-bold hover:bg-forest-dark shadow-subtle flex items-center space-x-1"
                    >
                      <span>View Pickup Details</span>
                      <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </DashboardLayout>
  );
};

export default MyRequestsPage;
