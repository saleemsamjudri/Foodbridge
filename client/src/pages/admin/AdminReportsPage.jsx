import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import DashboardLayout from '../../layouts/DashboardLayout';
import { AlertTriangle, CheckCircle2, XCircle, Clock, RefreshCw } from 'lucide-react';

const AdminReportsPage = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getReports();
      if (res.data.success) {
        setReports(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching admin reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleUpdateStatus = async (id, status) => {
    try {
      await adminAPI.updateReportStatus(id, { status });
      fetchReports();
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating report status.');
    }
  };

  return (
    <DashboardLayout
      title="Safety & Hygiene Reports"
      subtitle="Audit user-submitted concerns regarding food freshness, packaging, or donor conduct."
    >
      <div className="space-y-6">
        
        <div className="flex justify-end">
          <button
            onClick={fetchReports}
            className="p-2 text-sage hover:text-forest bg-white rounded-xl border border-surface-border"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-white rounded-3xl border border-surface-border shadow-subtle overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-xs text-ink-muted">Loading reports...</div>
          ) : reports.length === 0 ? (
            <div className="p-16 text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <p className="text-xs font-bold text-forest">No safety complaints or reports</p>
              <p className="text-[11px] text-ink-muted">Platform listings are currently clean and unflagged.</p>
            </div>
          ) : (
            <div className="divide-y divide-surface-border/60">
              {reports.map((rep) => (
                <div key={rep.id} className="p-6 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-red-100 text-red-800">
                        {rep.target_type} #{rep.target_id}
                      </span>
                      <h4 className="font-heading font-bold text-sm text-forest">{rep.reason}</h4>
                    </div>

                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                      rep.status === 'resolved' ? 'bg-emerald-100 text-emerald-800' :
                      rep.status === 'dismissed' ? 'bg-gray-100 text-gray-700' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {rep.status}
                    </span>
                  </div>

                  <p className="text-xs text-ink-muted bg-cream p-3 rounded-xl border border-surface-border/60">
                    "{rep.description}"
                  </p>

                  <div className="flex items-center justify-between text-[11px] text-ink-subtle pt-1">
                    <span>
                      Reported by: <strong>{rep.reporter_name || 'Community User'}</strong> ({rep.reporter_email || 'Verified'}) on {new Date(rep.created_at).toLocaleString()}
                    </span>

                    <div className="space-x-2">
                      {rep.status !== 'resolved' && (
                        <button
                          onClick={() => handleUpdateStatus(rep.id, 'resolved')}
                          className="px-3 py-1 rounded-lg bg-emerald-700 text-white font-bold hover:bg-emerald-800"
                        >
                          Mark Resolved
                        </button>
                      )}
                      {rep.status !== 'dismissed' && (
                        <button
                          onClick={() => handleUpdateStatus(rep.id, 'dismissed')}
                          className="px-3 py-1 rounded-lg border border-surface-border text-ink-muted font-bold hover:bg-cream"
                        >
                          Dismiss
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </DashboardLayout>
  );
};

export default AdminReportsPage;
