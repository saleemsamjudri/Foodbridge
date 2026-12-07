import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { donationsAPI, requestsAPI, reportsAPI, resolveImageUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import PickupMap from '../components/PickupMap';
import {
  MapPin,
  Clock,
  ShieldCheck,
  Building,
  CheckCircle,
  AlertTriangle,
  Lock,
  Unlock,
  Phone,
  Mail,
  Calendar,
  Thermometer,
  ArrowLeft,
  Send,
  Flag,
  Share2
} from 'lucide-react';

const FoodDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isNGO, isVerifiedNGO } = useAuth();

  const [donation, setDonation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Request modal state
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestedQuantity, setRequestedQuantity] = useState('');
  const [requestMessage, setRequestMessage] = useState('');
  const [submittingRequest, setSubmittingRequest] = useState(false);
  const [requestSuccess, setRequestSuccess] = useState(false);
  const [requestError, setRequestError] = useState(null);

  // Report modal state
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('Safety / Hygiene Concern');
  const [reportDescription, setReportDescription] = useState('');
  const [submittingReport, setSubmittingReport] = useState(false);
  const [reportSuccess, setReportSuccess] = useState(false);

  const fetchDonation = async () => {
    try {
      const res = await donationsAPI.getById(id);
      if (res.data.success) {
        setDonation(res.data.data);
        setRequestedQuantity(res.data.data.quantity);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load food donation details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonation();
  }, [id]);

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    setSubmittingRequest(true);
    setRequestError(null);

    try {
      const res = await requestsAPI.create({
        donation_id: donation.id,
        requested_quantity: requestedQuantity,
        message: requestMessage
      });

      if (res.data.success) {
        setRequestSuccess(true);
        fetchDonation();
      }
    } catch (err) {
      setRequestError(err.response?.data?.message || 'Error submitting donation request.');
    } finally {
      setSubmittingRequest(false);
    }
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    setSubmittingReport(true);
    try {
      await reportsAPI.create({
        target_type: 'donation',
        target_id: donation.id,
        reason: reportReason,
        description: reportDescription
      });
      setReportSuccess(true);
    } catch (err) {
      alert(err.response?.data?.message || 'Error submitting report.');
    } finally {
      setSubmittingReport(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center">
        <div className="w-12 h-12 border-4 border-sage border-t-forest rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm font-semibold text-ink-muted">Loading donation details...</p>
      </div>
    );
  }

  if (error || !donation) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-accent-orange mx-auto" />
        <h2 className="font-heading font-bold text-2xl text-forest">Donation Listing Not Found</h2>
        <p className="text-xs text-ink-muted">{error || 'This listing may have been completed or removed.'}</p>
        <Link to="/browse" className="inline-block px-5 py-2.5 rounded-xl bg-forest text-white text-xs font-bold">
          Return to Browse Food
        </Link>
      </div>
    );
  }

  // Calculate deadline urgency
  const deadline = new Date(donation.collection_deadline);
  const now = new Date();
  const diffHours = (deadline - now) / (1000 * 60 * 60);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Back button */}
      <div>
        <Link
          to="/browse"
          className="inline-flex items-center space-x-1.5 text-xs font-bold text-ink-muted hover:text-forest transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Surplus Listings</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Left Column: Photograph, Details & Safety */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* Main Photo Container */}
          <div className="relative rounded-3xl overflow-hidden bg-cream aspect-[16/10] border border-surface-border shadow-subtle">
            <img
              src={resolveImageUrl(donation.image_path)}
              alt={donation.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80';
              }}
            />
            <div className="absolute top-4 left-4 flex gap-2">
              <span className="px-3.5 py-1.5 rounded-xl bg-forest/90 text-white backdrop-blur-md text-xs font-bold shadow-sm">
                {donation.category}
              </span>
              <span className="px-3.5 py-1.5 rounded-xl bg-white/90 text-forest backdrop-blur-md text-xs font-bold shadow-sm capitalize">
                Status: {donation.status}
              </span>
            </div>
          </div>

          {/* Description & Overview */}
          <div className="bg-white rounded-3xl p-8 border border-surface-border shadow-subtle space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-sage block">Surplus Food Listing</span>
              <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-forest mt-1">
                {donation.title}
              </h1>
            </div>

            <div className="prose prose-sm max-w-none text-ink/80 text-xs sm:text-sm leading-relaxed">
              <p>{donation.description}</p>
            </div>

            {/* Key Metadata Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-6 border-t border-surface-border">
              
              <div className="p-3.5 rounded-xl bg-cream border border-surface-border/60">
                <span className="text-[10px] uppercase font-bold text-ink-subtle block">Total Quantity</span>
                <span className="text-sm font-extrabold text-forest mt-0.5 block">
                  {Number(donation.quantity).toLocaleString()} {donation.unit}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-cream border border-surface-border/60">
                <span className="text-[10px] uppercase font-bold text-ink-subtle block">Storage Method</span>
                <span className="text-sm font-extrabold text-forest mt-0.5 block">
                  {donation.storage_condition}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-cream border border-surface-border/60">
                <span className="text-[10px] uppercase font-bold text-ink-subtle block">City / Area</span>
                <span className="text-sm font-extrabold text-forest mt-0.5 block">
                  {donation.city}
                </span>
              </div>

            </div>

            {/* Timestamps */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-ink-muted pt-2">
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-sage flex-shrink-0" />
                <span>
                  <strong>Prepared:</strong> {new Date(donation.preparation_datetime).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                </span>
              </div>

              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-accent-orange flex-shrink-0" />
                <span>
                  <strong>Deadline:</strong> {new Date(donation.collection_deadline).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                </span>
              </div>
            </div>

          </div>

          {/* Food Safety Declaration Section */}
          <div className="bg-sage-light/40 rounded-3xl p-8 border border-sage/40 space-y-4">
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-5 h-5 text-forest" />
              <h3 className="font-heading font-bold text-base text-forest">
                Verified Food Safety Declaration
              </h3>
            </div>

            <p className="text-xs text-ink-muted leading-relaxed">
              The donor has formally certified adherence to FoodBridge hygiene and safety standards prior to listing:
            </p>

            <ul className="space-y-2 text-xs text-forest/90 font-medium">
              <li className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-forest flex-shrink-0" />
                <span>Prepared in an authorized, commercially inspected kitchen facility.</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-forest flex-shrink-0" />
                <span>Maintained continuously at safe temperatures ({donation.storage_condition}).</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-forest flex-shrink-0" />
                <span>Food unserved, clean, and stored in sterile food-safe containers.</span>
              </li>
            </ul>

            <div className="pt-2 flex items-center justify-between">
              <span className="text-[10px] text-ink-subtle">
                Self-certified on {new Date(donation.created_at).toLocaleDateString()}
              </span>
              <button
                onClick={() => setShowReportModal(true)}
                className="text-[11px] text-red-700 hover:underline flex items-center space-x-1"
              >
                <Flag className="w-3 h-3" />
                <span>Report this listing for safety concerns</span>
              </button>
            </div>
          </div>

        </div>

        {/* Right Column: Pickup Location, Donor Details & Request CTA */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Action Card (Request or Status) */}
          <div className="bg-white rounded-3xl p-7 border border-surface-border shadow-subtle space-y-6">
            
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-ink-subtle block">Remaining Surplus</span>
                <span className="text-2xl font-extrabold text-forest">
                  {Number(donation.quantity).toLocaleString()} {donation.unit}
                </span>
              </div>
              <div className={`px-3 py-1 rounded-xl text-xs font-bold border ${
                diffHours < 12 ? 'bg-amber-50 text-amber-900 border-amber-200' : 'bg-sage-light text-forest border-sage/30'
              }`}>
                {diffHours < 0 ? 'Closed' : `Pickup in ${Math.max(1, Math.round(diffHours))}h`}
              </div>
            </div>

            {/* Existing user request status banner if applied */}
            {donation.user_request && (
              <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 space-y-1">
                <p className="font-bold flex items-center space-x-1">
                  <CheckCircle className="w-3.5 h-3.5 text-blue-700" />
                  <span>Your Request Status: {donation.user_request.status.toUpperCase()}</span>
                </p>
                <p className="text-[11px] text-blue-800">
                  {donation.user_request.status === 'accepted' 
                    ? 'Your request was accepted! Exact pickup address and donor contact are unlocked below.' 
                    : donation.user_request.status === 'pending'
                    ? 'Your request has been submitted and is awaiting donor review.'
                    : `Request status: ${donation.user_request.status}`}
                </p>
              </div>
            )}

            {/* Request Button Logic */}
            {donation.status !== 'available' && !donation.user_request ? (
              <div className="p-4 rounded-xl bg-gray-50 text-center text-xs text-ink-muted">
                This food listing is currently <strong>{donation.status}</strong> and cannot accept new requests.
              </div>
            ) : !isAuthenticated ? (
              <div className="space-y-3">
                <Link
                  to="/login"
                  className="w-full py-3.5 rounded-xl font-heading font-bold text-xs bg-forest text-white hover:bg-forest-dark text-center block shadow-subtle transition-all"
                >
                  Log In to Request Donation
                </Link>
                <p className="text-[11px] text-ink-muted text-center">
                  Only verified NGOs and community kitchens can request surplus food.
                </p>
              </div>
            ) : isNGO ? (
              isVerifiedNGO ? (
                <button
                  onClick={() => setShowRequestModal(true)}
                  disabled={donation.status !== 'available' || donation.user_request}
                  className={`w-full py-3.5 rounded-xl font-heading font-bold text-xs transition-all flex items-center justify-center space-x-2 ${
                    donation.user_request || donation.status !== 'available'
                      ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                      : 'bg-forest text-white hover:bg-forest-dark shadow-card hover:shadow-hover'
                  }`}
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {donation.user_request ? 'Request Already Submitted' : 'Request This Food Donation'}
                  </span>
                </button>
              ) : (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2 text-center">
                  <p className="font-bold">NGO Verification Required</p>
                  <p className="text-[11px] leading-relaxed">
                    Your NGO account is currently awaiting administrative approval. You can submit donation requests once your registration credentials are confirmed.
                  </p>
                </div>
              )
            ) : (
              <div className="p-4 rounded-xl bg-cream border border-surface-border text-center text-xs text-ink-muted">
                You are currently logged in as a <strong>Food Donor</strong>. Only recipient NGOs can request donations.
              </div>
            )}

          </div>

          {/* Pickup Address Security Box */}
          <div className="bg-white rounded-3xl p-7 border border-surface-border shadow-subtle space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold text-sm text-forest">Pickup Coordinates</h3>
              {donation.is_address_masked ? (
                <span className="inline-flex items-center space-x-1 text-[11px] font-bold text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                  <Lock className="w-3 h-3" />
                  <span>Private Address Protected</span>
                </span>
              ) : (
                <span className="inline-flex items-center space-x-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  <Unlock className="w-3 h-3" />
                  <span>Unlocked for Approved Recipient</span>
                </span>
              )}
            </div>

            {/* Interactive Leaflet Map */}
            <PickupMap
              city={donation.city}
              address={donation.pickup_address}
              isPrivate={donation.is_address_masked}
            />

            {/* Address display */}
            <div className="p-3.5 rounded-xl bg-cream border border-surface-border space-y-1">
              <div className="flex items-start space-x-2 text-xs">
                <MapPin className="w-4 h-4 text-forest flex-shrink-0 mt-0.5" />
                <span className="font-semibold text-ink">
                  {donation.pickup_address}
                </span>
              </div>
              {donation.is_address_masked && (
                <p className="text-[11px] text-ink-muted pl-6">
                  For donor privacy and safety, the full loading dock address is released exclusively to verified NGOs whose request is accepted.
                </p>
              )}
            </div>

            {/* Donor Contact info (only visible if unlocked) */}
            {!donation.is_address_masked && donation.donor_phone && (
              <div className="p-3.5 rounded-xl bg-sage-light/30 border border-sage/30 text-xs space-y-2">
                <p className="font-bold text-forest">Direct Handover Contact:</p>
                <div className="flex items-center space-x-2 text-ink">
                  <Phone className="w-3.5 h-3.5 text-sage" />
                  <span>{donation.donor_phone}</span>
                </div>
                {donation.donor_email && (
                  <div className="flex items-center space-x-2 text-ink">
                    <Mail className="w-3.5 h-3.5 text-sage" />
                    <span>{donation.donor_email}</span>
                  </div>
                )}
              </div>
            )}

          </div>

          {/* Donor Organization Profile Card */}
          <div className="bg-white rounded-3xl p-6 border border-surface-border shadow-subtle space-y-4">
            <h3 className="font-heading font-bold text-xs uppercase tracking-wider text-sage">
              Donor Organization
            </h3>

            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-2xl bg-forest text-cream flex items-center justify-center font-bold text-base flex-shrink-0">
                <Building className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <h4 className="font-heading font-bold text-sm text-forest truncate">
                  {donation.organization_name || donation.donor_name}
                </h4>
                <div className="flex items-center space-x-1.5 text-xs text-sage mt-0.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Verified Foodbridge Donor</span>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* REQUEST MODAL */}
      {showRequestModal && (
        <div className="fixed inset-0 bg-forest/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-hover border border-surface-border relative space-y-6">
            
            <div className="flex items-center justify-between border-b border-surface-border pb-4">
              <div>
                <h3 className="font-heading font-bold text-lg text-forest">
                  Request Food Donation
                </h3>
                <p className="text-xs text-ink-muted">
                  Submitting formal redistribution request to {donation.organization_name}
                </p>
              </div>
              <button
                onClick={() => setShowRequestModal(false)}
                className="text-ink-muted hover:text-forest text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {requestSuccess ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto">
                  <CheckCircle className="w-7 h-7" />
                </div>
                <h4 className="font-heading font-bold text-base text-forest">
                  Donation Request Submitted!
                </h4>
                <p className="text-xs text-ink-muted max-w-sm mx-auto">
                  The donor has been notified. When they accept your request, the exact loading dock address and scheduled pickup time will be confirmed.
                </p>
                <button
                  onClick={() => {
                    setShowRequestModal(false);
                    navigate('/ngo/requests');
                  }}
                  className="px-6 py-2.5 rounded-xl bg-forest text-white text-xs font-bold"
                >
                  Go to My Requests
                </button>
              </div>
            ) : (
              <form onSubmit={handleRequestSubmit} className="space-y-4">
                {requestError && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl">
                    {requestError}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-forest mb-1">
                    Requested Quantity (Max: {donation.quantity} {donation.unit})
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={donation.quantity}
                    value={requestedQuantity}
                    onChange={(e) => setRequestedQuantity(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 rounded-xl border border-surface-border text-xs focus:outline-none focus:border-forest"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-forest mb-1">
                    Message to Food Donor
                  </label>
                  <textarea
                    rows="3"
                    value={requestMessage}
                    onChange={(e) => setRequestMessage(e.target.value)}
                    placeholder="Briefly state your organization's beneficiary count, transport vehicle, and estimated arrival window..."
                    className="w-full px-4 py-2.5 rounded-xl border border-surface-border text-xs focus:outline-none focus:border-forest"
                    required
                  />
                </div>

                <div className="p-3 bg-cream rounded-xl border border-surface-border text-[11px] text-ink-muted">
                  <strong>Commitment:</strong> By requesting, you confirm your NGO possesses insulated containers and will collect the food before the deadline.
                </div>

                <div className="flex justify-end space-x-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowRequestModal(false)}
                    className="px-5 py-2.5 rounded-xl border border-surface-border text-xs font-bold text-ink hover:bg-cream"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingRequest}
                    className="px-6 py-2.5 rounded-xl bg-forest text-white text-xs font-bold hover:bg-forest-dark"
                  >
                    {submittingRequest ? 'Submitting...' : 'Confirm Request'}
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

      {/* REPORT MODAL */}
      {showReportModal && (
        <div className="fixed inset-0 bg-forest/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-hover border border-surface-border relative space-y-4">
            <h3 className="font-heading font-bold text-base text-forest">
              Submit Safety / Hygiene Report
            </h3>
            
            {reportSuccess ? (
              <div className="text-center py-4 space-y-2">
                <CheckCircle className="w-8 h-8 text-emerald-600 mx-auto" />
                <p className="text-xs font-bold text-forest">Report filed successfully.</p>
                <p className="text-[11px] text-ink-muted">Our safety committee will audit this listing.</p>
                <button
                  onClick={() => setShowReportModal(false)}
                  className="mt-2 px-4 py-2 bg-forest text-white text-xs rounded-xl"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleReportSubmit} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-ink-muted uppercase mb-1">Reason</label>
                  <select
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="w-full p-2 text-xs border rounded-lg"
                  >
                    <option value="Safety / Hygiene Concern">Safety / Hygiene Concern</option>
                    <option value="Expired Food Offered">Expired Food Offered</option>
                    <option value="Incorrect Quantity / Misrepresentation">Incorrect Quantity / Misrepresentation</option>
                    <option value="Suspicious Donor Behavior">Suspicious Donor Behavior</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-ink-muted uppercase mb-1">Details</label>
                  <textarea
                    rows="3"
                    value={reportDescription}
                    onChange={(e) => setReportDescription(e.target.value)}
                    required
                    placeholder="Provide specific details regarding the safety concern..."
                    className="w-full p-2 text-xs border rounded-lg"
                  />
                </div>

                <div className="flex justify-end space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowReportModal(false)}
                    className="px-4 py-2 text-xs border rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingReport}
                    className="px-4 py-2 text-xs bg-red-700 text-white rounded-lg font-bold"
                  >
                    {submittingReport ? 'Submitting...' : 'File Report'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
};

export default FoodDetailPage;
