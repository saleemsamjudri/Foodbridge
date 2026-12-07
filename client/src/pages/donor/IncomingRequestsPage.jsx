import React, { useState, useEffect } from 'react';
import { requestsAPI } from '../../services/api';
import DashboardLayout from '../../layouts/DashboardLayout';
import { Inbox, CheckCircle, XCircle, Clock, Building, Calendar, Phone, AlertCircle } from 'lucide-react';

const IncomingRequestsPage = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  // Accept modal state
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [scheduledAt, setScheduledAt] = useState('');
  const [pickupNotes, setPickupNotes] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await requestsAPI.getMy();
      if (res.data.success) {
        setRequests(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching incoming requests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const openAcceptModal = (req) => {
    setSelectedRequest(req);
    // default scheduled pickup time: 3 hours from now
    const d = new Date(Date.now() + 3 * 60 * 60 * 1000);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    setScheduledAt(d.toISOString().slice(0, 16));
    setPickupNotes('Please arrive with clean thermal insulated boxes. Ring bell at dock door.');
  };

  const handleAcceptSubmit = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const res = await requestsAPI.updateStatus(selectedRequest.id, {
        status: 'accepted',
        scheduled_at: scheduledAt,
        pickup_notes: pickupNotes
      });
      if (res.data.success) {
        setSelectedRequest(null);
        fetchRequests();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error accepting request.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (id) => {
    if (window.confirm('Are you sure you want to decline this request?')) {
      try {
        await requestsAPI.updateStatus(id, { status: 'rejected' });
        fetchRequests();
      } catch (err) {
        alert(err.response?.data?.message || 'Error rejecting request.');
      }
    }
  };

  return (
    <DashboardLayout
      title="Incoming NGO Requests"
      subtitle="Review collection requests from verified charitable organizations and coordinate pickups."
    >
      <div className="space-y-6">
        
        {loading ? (
          <div className="bg-white rounded-3xl p-12 text-center text-xs text-ink-muted border border-surface-border">
            Loading incoming requests...
          </div>
        ) : requests.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center border border-surface-border space-y-3">
            <Inbox className="w-12 h-12 text-sage mx-auto" />
            <h3 className="font-heading font-bold text-lg text-forest">No incoming requests right now</h3>
            <p className="text-xs text-ink-muted max-w-sm mx-auto">
              When a verified NGO requests one of your available food listings, you can review and approve it here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((req) => (
              <div
                key={req.id}
                className="bg-white rounded-2xl p-6 border border-surface-border shadow-subtle flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
              >
                {/* Request Details */}
                <div className="space-y-2 flex-1">
                  <div className="flex items-center space-x-3">
                    <span className="font-heading font-bold text-base text-forest">
                      {req.ngo_name || 'Community Organization'}
                    </span>
                    <span className="text-[11px] font-semibold text-sage bg-sage-light px-2.5 py-0.5 rounded-full">
                      Reg: {req.registration_number || 'Verified'}
                    </span>
                    <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full capitalize ${
                      req.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                      req.status === 'accepted' ? 'bg-emerald-100 text-emerald-800' :
                      req.status === 'completed' ? 'bg-gray-100 text-gray-700' : 'bg-red-100 text-red-800'
                    }`}>
                      {req.status}
                    </span>
                  </div>

                  <p className="text-xs text-ink font-semibold">
                    Requested: <span className="text-forest font-bold">{req.requested_quantity} {req.donation_unit}</span> of "{req.donation_title}"
                  </p>

                  {req.message && (
                    <p className="text-xs text-ink-muted italic bg-cream p-3 rounded-xl border border-surface-border/60">
                      "{req.message}"
                    </p>
                  )}

                  <div className="flex items-center space-x-4 text-[11px] text-ink-subtle">
                    <span>Submitted {new Date(req.created_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</span>
                    {req.scheduled_at && (
                      <span className="font-bold text-forest">
                        Scheduled Pickup: {new Date(req.scheduled_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center space-x-2 flex-shrink-0 w-full md:w-auto justify-end">
                  {req.status === 'pending' && (
                    <>
                      <button
                        onClick={() => openAcceptModal(req)}
                        className="px-4 py-2 rounded-xl bg-forest text-white text-xs font-bold hover:bg-forest-dark flex items-center space-x-1.5 shadow-subtle"
                      >
                        <CheckCircle className="w-4 h-4" />
                        <span>Accept & Coordinate</span>
                      </button>
                      <button
                        onClick={() => handleReject(req.id)}
                        className="px-4 py-2 rounded-xl border border-red-200 text-red-600 text-xs font-bold hover:bg-red-50"
                      >
                        Decline
                      </button>
                    </>
                  )}

                  {req.status === 'accepted' && (
                    <div className="text-right">
                      <span className="text-xs font-bold text-emerald-800 block">Accepted & Scheduled</span>
                      <span className="text-[11px] text-ink-muted block">Awaiting recipient collection</span>
                    </div>
                  )}

                  {req.status === 'completed' && (
                    <span className="text-xs font-bold text-gray-600">Collection Completed ✓</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ACCEPT & SCHEDULE MODAL */}
        {selectedRequest && (
          <div className="fixed inset-0 bg-forest/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-hover border border-surface-border space-y-6">
              <div className="flex items-center justify-between border-b border-surface-border pb-3">
                <h3 className="font-heading font-bold text-lg text-forest">
                  Accept Request & Schedule Pickup
                </h3>
                <button
                  onClick={() => setSelectedRequest(null)}
                  className="text-ink-muted hover:text-forest"
                >
                  ✕
                </button>
              </div>

              <div className="p-4 bg-cream rounded-xl text-xs space-y-1">
                <p><strong>Recipient NGO:</strong> {selectedRequest.ngo_name}</p>
                <p><strong>Food Item:</strong> {selectedRequest.donation_title}</p>
                <p><strong>Quantity:</strong> {selectedRequest.requested_quantity} {selectedRequest.donation_unit}</p>
              </div>

              <form onSubmit={handleAcceptSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-forest mb-1">
                    Scheduled Pickup Date & Time *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border text-xs focus:outline-none focus:border-forest"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-forest mb-1">
                    Pickup Instructions & Gate Details
                  </label>
                  <textarea
                    rows="3"
                    value={pickupNotes}
                    onChange={(e) => setPickupNotes(e.target.value)}
                    placeholder="Provide dock door number, contact person name on duty, parking guidance..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border text-xs focus:outline-none focus:border-forest"
                  />
                </div>

                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-900">
                  🔒 Accepting this request will officially mark this donation as <strong>Reserved</strong> and securely disclose your full pickup address and contact details to this NGO.
                </div>

                <div className="flex justify-end space-x-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedRequest(null)}
                    className="px-5 py-2 rounded-xl border text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="px-6 py-2 rounded-xl bg-forest text-white text-xs font-bold hover:bg-forest-dark"
                  >
                    {actionLoading ? 'Scheduling...' : 'Confirm Acceptance'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
};

export default IncomingRequestsPage;
