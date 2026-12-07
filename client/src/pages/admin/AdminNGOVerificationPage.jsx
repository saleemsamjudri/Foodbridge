import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import DashboardLayout from '../../layouts/DashboardLayout';
import { FileCheck, ShieldCheck, XCircle, CheckCircle2, Building, AlertCircle, RefreshCw } from 'lucide-react';

const AdminNGOVerificationPage = () => {
  const [orgs, setOrgs] = useState([]);
  const [filter, setFilter] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);

  const fetchOrganizations = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getOrganizations({ status: filter });
      if (res.data.success) {
        setOrgs(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching organizations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrganizations();
  }, [filter]);

  const handleVerify = async (id, status) => {
    const actionText = status === 'verified' ? 'approve and verify' : 'reject';
    if (window.confirm(`Are you sure you want to ${actionText} this NGO registration?`)) {
      setActionId(id);
      try {
        const res = await adminAPI.verifyOrganization(id, { verification_status: status });
        if (res.data.success) {
          fetchOrganizations();
        }
      } catch (err) {
        alert(err.response?.data?.message || 'Error updating organization verification.');
      } finally {
        setActionId(null);
      }
    }
  };

  return (
    <DashboardLayout
      title="NGO Verification Center"
      subtitle="Review nonprofit registrations and govern access to surplus food requests."
    >
      <div className="space-y-6">
        
        {/* Filter Bar */}
        <div className="bg-white p-4 rounded-2xl border border-surface-border flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-ink-muted">Verification Status:</span>
            <div className="flex space-x-1">
              {['pending', 'verified', 'rejected', 'all'].map((st) => (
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

          <button
            onClick={fetchOrganizations}
            className="p-1.5 text-sage hover:text-forest"
            title="Refresh list"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* Organizations Table */}
        <div className="bg-white rounded-3xl border border-surface-border shadow-subtle overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-xs text-ink-muted">Loading NGO records...</div>
          ) : orgs.length === 0 ? (
            <div className="p-16 text-center space-y-2">
              <FileCheck className="w-10 h-10 text-sage mx-auto" />
              <h3 className="font-heading font-bold text-base text-forest">No organizations found</h3>
              <p className="text-xs text-ink-muted">There are currently no NGO registrations with status "{filter}".</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-cream/60 border-b border-surface-border uppercase text-[10px] font-bold text-ink-muted tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Organization Name</th>
                    <th className="px-6 py-4">Registration #</th>
                    <th className="px-6 py-4">Type</th>
                    <th className="px-6 py-4">Location</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Administrative Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-border/60">
                  {orgs.map((org) => (
                    <tr key={org.id} className="hover:bg-cream/30 transition-colors">
                      <td className="px-6 py-4 font-bold text-forest">
                        {org.organization_name}
                      </td>
                      <td className="px-6 py-4">
                        <code className="text-[11px] bg-cream px-2 py-0.5 rounded border border-surface-border font-mono text-forest">
                          {org.registration_number}
                        </code>
                      </td>
                      <td className="px-6 py-4 text-ink-muted">{org.organization_type}</td>
                      <td className="px-6 py-4 text-ink-muted">
                        {org.address}, {org.city}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full capitalize ${
                          org.verification_status === 'verified'
                            ? 'bg-emerald-100 text-emerald-800'
                            : org.verification_status === 'pending'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {org.verification_status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        {org.verification_status !== 'verified' && (
                          <button
                            onClick={() => handleVerify(org.id, 'verified')}
                            disabled={actionId === org.id}
                            className="px-3 py-1.5 rounded-lg bg-forest text-white text-xs font-bold hover:bg-forest-dark transition-colors inline-flex items-center space-x-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Verify NGO</span>
                          </button>
                        )}
                        {org.verification_status !== 'rejected' && (
                          <button
                            onClick={() => handleVerify(org.id, 'rejected')}
                            disabled={actionId === org.id}
                            className="px-3 py-1.5 rounded-lg border border-red-200 text-red-600 text-xs font-bold hover:bg-red-50 transition-colors inline-flex items-center space-x-1"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reject</span>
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

export default AdminNGOVerificationPage;
