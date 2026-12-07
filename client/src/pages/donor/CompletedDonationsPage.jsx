import React, { useState, useEffect } from 'react';
import { donationsAPI } from '../../services/api';
import DashboardLayout from '../../layouts/DashboardLayout';
import { CheckCircle2, TrendingUp, Calendar, MapPin, Award } from 'lucide-react';

const CompletedDonationsPage = () => {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCompleted = async () => {
      try {
        const res = await donationsAPI.getMy();
        if (res.data.success) {
          const completed = res.data.data.filter((d) => d.status === 'completed');
          setDonations(completed);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCompleted();
  }, []);

  const totalQuantity = donations.reduce((sum, d) => sum + Number(d.quantity || 0), 0);

  return (
    <DashboardLayout
      title="Completed Donations History"
      subtitle="Verified record of redistributed meals preventing landfill methane emissions."
    >
      <div className="space-y-6">
        
        {/* Impact Highlight Card */}
        <div className="bg-white p-6 rounded-3xl border border-surface-border shadow-subtle flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-base text-forest">Redistribution Milestone</h3>
              <p className="text-xs text-ink-muted">
                Your kitchen has successfully completed <strong>{donations.length}</strong> donation events.
              </p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[10px] uppercase font-bold text-ink-subtle block">Total Quantity Diverted</span>
            <span className="font-heading font-extrabold text-2xl text-forest">
              {totalQuantity.toLocaleString()} Units
            </span>
          </div>
        </div>

        {/* Completed Table */}
        <div className="bg-white rounded-3xl border border-surface-border shadow-subtle overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-xs text-ink-muted">Loading completed history...</div>
          ) : donations.length === 0 ? (
            <div className="p-16 text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-sage mx-auto" />
              <p className="text-xs font-bold text-forest">No completed donations yet</p>
              <p className="text-[11px] text-ink-muted">When pickups are completed and confirmed by recipients, they are archived here.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-cream/60 border-b border-surface-border uppercase text-[10px] font-bold text-ink-muted tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Food Item</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Redistributed Quantity</th>
                    <th className="px-6 py-4">Completed Date</th>
                    <th className="px-6 py-4 text-right">Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-border/60">
                  {donations.map((item) => (
                    <tr key={item.id} className="hover:bg-cream/30">
                      <td className="px-6 py-4 font-bold text-forest">{item.title}</td>
                      <td className="px-6 py-4 text-ink-muted">{item.category}</td>
                      <td className="px-6 py-4 font-bold text-forest">{item.quantity} {item.unit}</td>
                      <td className="px-6 py-4 text-ink-muted">{new Date(item.updated_at || item.created_at).toLocaleDateString()}</td>
                      <td className="px-6 py-4 text-right">
                        <span className="inline-flex items-center text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                          Handover Confirmed ✓
                        </span>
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

export default CompletedDonationsPage;
