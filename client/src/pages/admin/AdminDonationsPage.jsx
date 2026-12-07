import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { donationsAPI } from '../../services/api';
import DashboardLayout from '../../layouts/DashboardLayout';
import { Package, Trash2, ExternalLink, RefreshCw } from 'lucide-react';

const AdminDonationsPage = () => {
  const [donations, setDonations] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const fetchDonations = async () => {
    setLoading(true);
    try {
      const res = await donationsAPI.getAll({ status: filter, limit: 50 });
      if (res.data.success) {
        setDonations(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching admin donations audit:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonations();
  }, [filter]);

  const handleCancel = async (id) => {
    if (window.confirm('Are you sure you want to cancel this donation listing as an administrator?')) {
      try {
        await donationsAPI.delete(id);
        fetchDonations();
      } catch (err) {
        alert(err.response?.data?.message || 'Error cancelling listing.');
      }
    }
  };

  return (
    <DashboardLayout
      title="Platform Food Listings Audit"
      subtitle="Comprehensive overview of all surplus food published by establishments across the network."
    >
      <div className="space-y-6">
        
        {/* Status Filters */}
        <div className="bg-white p-4 rounded-2xl border border-surface-border flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-ink-muted">Status:</span>
            <div className="flex space-x-1">
              {['all', 'available', 'reserved', 'completed', 'cancelled'].map((st) => (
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

          <button onClick={fetchDonations} className="p-1.5 text-sage hover:text-forest">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* Audit Table */}
        <div className="bg-white rounded-3xl border border-surface-border shadow-subtle overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-xs text-ink-muted">Auditing listings...</div>
          ) : donations.length === 0 ? (
            <div className="p-16 text-center space-y-2">
              <Package className="w-10 h-10 text-sage mx-auto" />
              <p className="text-xs font-bold text-forest">No donations found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-cream/60 border-b border-surface-border uppercase text-[10px] font-bold text-ink-muted tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Title & Description</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Quantity</th>
                    <th className="px-6 py-4">City</th>
                    <th className="px-6 py-4">Deadline</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-border/60">
                  {donations.map((item) => (
                    <tr key={item.id} className="hover:bg-cream/30">
                      <td className="px-6 py-4">
                        <Link to={`/donations/${item.id}`} className="font-bold text-forest hover:underline line-clamp-1">
                          {item.title}
                        </Link>
                        <span className="text-[10px] text-ink-muted line-clamp-1">{item.description}</span>
                      </td>
                      <td className="px-6 py-4 text-ink-muted">{item.category}</td>
                      <td className="px-6 py-4 font-bold text-forest">{item.quantity} {item.unit}</td>
                      <td className="px-6 py-4 text-ink-muted">{item.city}</td>
                      <td className="px-6 py-4 text-ink-muted">
                        {new Date(item.collection_deadline).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full capitalize ${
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
                          className="inline-flex p-1.5 rounded-lg text-ink-muted hover:text-forest"
                          title="View"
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

export default AdminDonationsPage;
