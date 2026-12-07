import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { donationsAPI } from '../../services/api';
import DashboardLayout from '../../layouts/DashboardLayout';
import { Package, PlusCircle, Clock, Trash2, Edit, ExternalLink, AlertCircle } from 'lucide-react';

const MyDonationsPage = () => {
  const [donations, setDonations] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const fetchMyDonations = async () => {
    setLoading(true);
    try {
      const res = await donationsAPI.getMy();
      if (res.data.success) {
        setDonations(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching my donations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyDonations();
  }, []);

  const handleCancel = async (id) => {
    if (window.confirm('Are you sure you want to cancel this donation listing?')) {
      try {
        await donationsAPI.delete(id);
        fetchMyDonations();
      } catch (err) {
        alert(err.response?.data?.message || 'Error cancelling donation.');
      }
    }
  };

  const filtered = donations.filter((d) => {
    if (statusFilter === 'all') return true;
    return d.status === statusFilter;
  });

  return (
    <DashboardLayout
      title="My Food Listings"
      subtitle="Manage your active, reserved, and completed surplus food postings."
    >
      <div className="space-y-6">
        
        {/* Controls */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-surface-border">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-ink-muted">Filter by Status:</span>
            <div className="flex flex-wrap gap-1">
              {['all', 'available', 'reserved', 'completed', 'cancelled'].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-colors ${
                    statusFilter === st
                      ? 'bg-forest text-white'
                      : 'bg-cream text-ink-muted hover:text-forest'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <Link
            to="/donor/add-donation"
            className="px-4 py-2 rounded-xl bg-forest text-white text-xs font-bold hover:bg-forest-dark flex items-center space-x-1.5 transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Donation</span>
          </Link>
        </div>

        {/* Listings Table */}
        <div className="bg-white rounded-3xl border border-surface-border shadow-subtle overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-xs text-ink-muted">Loading your listings...</div>
          ) : filtered.length === 0 ? (
            <div className="p-16 text-center space-y-3">
              <Package className="w-10 h-10 text-sage mx-auto" />
              <h3 className="font-heading font-bold text-base text-forest">No food listings found</h3>
              <p className="text-xs text-ink-muted">You have no listings matching this status.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-cream/60 border-b border-surface-border uppercase text-[10px] font-bold text-ink-muted tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Food Item</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Quantity</th>
                    <th className="px-6 py-4">Storage</th>
                    <th className="px-6 py-4">Deadline</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-border/60">
                  {filtered.map((item) => (
                    <tr key={item.id} className="hover:bg-cream/30 transition-colors">
                      <td className="px-6 py-4">
                        <Link
                          to={`/donations/${item.id}`}
                          className="font-bold text-forest hover:underline line-clamp-1 max-w-xs"
                        >
                          {item.title}
                        </Link>
                        <span className="text-[10px] text-ink-subtle block">Listed {new Date(item.created_at).toLocaleDateString()}</span>
                      </td>
                      <td className="px-6 py-4 text-ink-muted">{item.category}</td>
                      <td className="px-6 py-4 font-bold text-forest">
                        {item.quantity} {item.unit}
                      </td>
                      <td className="px-6 py-4 text-ink-muted">{item.storage_condition}</td>
                      <td className="px-6 py-4 text-ink-muted">
                        {new Date(item.collection_deadline).toLocaleString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full capitalize ${
                          item.status === 'available' ? 'bg-emerald-100 text-emerald-800' :
                          item.status === 'reserved' ? 'bg-blue-100 text-blue-800' :
                          item.status === 'completed' ? 'bg-gray-100 text-gray-700' : 'bg-red-100 text-red-800'
                        }`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <Link
                          to={`/donations/${item.id}`}
                          className="inline-flex p-1.5 rounded-lg text-ink-muted hover:text-forest hover:bg-cream"
                          title="View Details"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                        {item.status === 'available' && (
                          <button
                            onClick={() => handleCancel(item.id)}
                            className="inline-flex p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                            title="Cancel Listing"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </DashboardLayout>
  );
};

export default MyDonationsPage;
