import React, { useState, useEffect } from 'react';
import { requestsAPI, pickupsAPI } from '../../services/api';
import DashboardLayout from '../../layouts/DashboardLayout';
import PickupMap from '../../components/PickupMap';
import {
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  Mail,
  Truck,
  Building,
  AlertCircle,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';

const ApprovedPickupsPage = () => {
  const [pickups, setPickups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmingId, setConfirmingId] = useState(null);

  const fetchPickups = async () => {
    setLoading(true);
    try {
      const res = await requestsAPI.getMy();
      if (res.data.success) {
        // Filter for accepted or completed requests that have pickup details
        const approved = res.data.data.filter((r) => ['accepted', 'completed'].includes(r.status));
        setPickups(approved);
      }
    } catch (err) {
      console.error('Error fetching pickups:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPickups();
  }, []);

  const handleConfirmCollection = async (pickupId, requestId) => {
    if (!pickupId) {
      alert('Pickup record is being generated. Please refresh in a moment.');
      return;
    }

    if (window.confirm('Confirm that your NGO representative has arrived, inspected the food quality, and safely received the items into clean thermal transport containers?')) {
      setConfirmingId(pickupId);
      try {
        const res = await pickupsAPI.updateStatus(pickupId, {
          status: 'completed',
          notes: 'Handover verified and safely collected by NGO transport.'
        });

        if (res.data.success) {
          fetchPickups();
        }
      } catch (err) {
        alert(err.response?.data?.message || 'Error confirming collection.');
      } finally {
        setConfirmingId(null);
      }
    }
  };

  return (
    <DashboardLayout
      title="Approved Pickups & Logistics"
      subtitle="Authorized access to donor gate instructions, contact numbers, and handover confirmation."
    >
      <div className="space-y-8">
        
        {loading ? (
          <div className="bg-white rounded-3xl p-12 text-center text-xs text-ink-muted border border-surface-border">
            Loading scheduled pickups...
          </div>
        ) : pickups.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center border border-surface-border space-y-3">
            <Truck className="w-12 h-12 text-sage mx-auto" />
            <h3 className="font-heading font-bold text-lg text-forest">No active pickups scheduled</h3>
            <p className="text-xs text-ink-muted max-w-sm mx-auto">
              When a food donor accepts your donation request, the unlocked loading dock address and arrival instructions will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {pickups.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-3xl border border-surface-border shadow-subtle p-6 sm:p-8 space-y-6"
              >
                {/* Header */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-surface-border gap-2">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-sage tracking-wider block">
                      Approved Collection Event
                    </span>
                    <h3 className="font-heading font-extrabold text-xl text-forest mt-0.5">
                      {item.donation_title}
                    </h3>
                  </div>

                  <span className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${
                    item.status === 'completed'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    Status: {item.status === 'completed' ? 'Collected & Completed ✓' : 'Pickup Scheduled'}
                  </span>
                </div>

                {/* 5-Step Visual Timeline */}
                <div className="bg-cream p-5 rounded-2xl border border-surface-border/60">
                  <span className="text-[10px] font-bold text-ink-muted uppercase tracking-wider block mb-3">
                    Redistribution Progress Lifecycle
                  </span>
                  <div className="grid grid-cols-5 text-center text-[11px] font-semibold gap-2">
                    
                    <div className="space-y-1">
                      <div className="w-7 h-7 mx-auto rounded-full bg-forest text-white flex items-center justify-center text-xs">
                        ✓
                      </div>
                      <span className="text-forest block">1. Requested</span>
                    </div>

                    <div className="space-y-1">
                      <div className="w-7 h-7 mx-auto rounded-full bg-forest text-white flex items-center justify-center text-xs">
                        ✓
                      </div>
                      <span className="text-forest block">2. Accepted</span>
                    </div>

                    <div className="space-y-1">
                      <div className="w-7 h-7 mx-auto rounded-full bg-forest text-white flex items-center justify-center text-xs">
                        ✓
                      </div>
                      <span className="text-forest block">3. Scheduled</span>
                    </div>

                    <div className="space-y-1">
                      <div className={`w-7 h-7 mx-auto rounded-full flex items-center justify-center text-xs ${
                        item.status === 'completed' ? 'bg-forest text-white' : 'bg-accent-orange text-white animate-pulse'
                      }`}>
                        {item.status === 'completed' ? '✓' : '4'}
                      </div>
                      <span className={item.status === 'completed' ? 'text-forest block' : 'text-accent-orange font-bold block'}>
                        4. Collected
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className={`w-7 h-7 mx-auto rounded-full flex items-center justify-center text-xs ${
                        item.status === 'completed' ? 'bg-emerald-700 text-white' : 'bg-gray-200 text-gray-500'
                      }`}>
                        {item.status === 'completed' ? '✓' : '5'}
                      </div>
                      <span className={item.status === 'completed' ? 'text-emerald-800 font-bold block' : 'text-gray-400 block'}>
                        5. Completed
                      </span>
                    </div>

                  </div>
                </div>

                {/* Logistics & Address Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  
                  {/* Left Column: Unlocked Address & Contact */}
                  <div className="lg:col-span-7 space-y-4">
                    
                    {/* Unlocked Address Alert */}
                    <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-1">
                      <div className="flex items-center space-x-2 text-xs font-bold text-emerald-900">
                        <ShieldCheck className="w-4 h-4 text-emerald-700" />
                        <span>Authorized Pickup Coordinates Unlocked</span>
                      </div>
                      <p className="text-xs font-semibold text-ink pt-1 flex items-start space-x-2">
                        <MapPin className="w-4 h-4 text-forest flex-shrink-0 mt-0.5" />
                        <span>{item.pickup_address}</span>
                      </p>
                    </div>

                    {/* Donor Contact Card */}
                    <div className="p-4 rounded-2xl bg-cream border border-surface-border text-xs space-y-2">
                      <span className="text-[10px] uppercase font-bold text-ink-muted block">
                        Kitchen Dispatch & Donor Contact
                      </span>
                      <p className="font-bold text-forest">{item.donor_name || 'Donor Kitchen Manager'}</p>
                      
                      <div className="flex flex-wrap gap-4 text-ink pt-1">
                        {item.donor_phone && (
                          <div className="flex items-center space-x-1.5">
                            <Phone className="w-3.5 h-3.5 text-sage" />
                            <a href={`tel:${item.donor_phone}`} className="font-semibold text-forest hover:underline">
                              {item.donor_phone}
                            </a>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Scheduled Timetable */}
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="p-3.5 rounded-xl bg-white border border-surface-border">
                        <span className="text-[10px] uppercase font-bold text-ink-muted block">Quantity</span>
                        <span className="font-extrabold text-forest mt-0.5 block">
                          {item.requested_quantity} {item.donation_unit}
                        </span>
                      </div>

                      <div className="p-3.5 rounded-xl bg-white border border-surface-border">
                        <span className="text-[10px] uppercase font-bold text-ink-muted block">Scheduled Arrival</span>
                        <span className="font-extrabold text-forest mt-0.5 block">
                          {item.scheduled_at 
                            ? new Date(item.scheduled_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                            : 'Immediate Window'}
                        </span>
                      </div>
                    </div>

                  </div>

                  {/* Right Column: Interactive Map Preview */}
                  <div className="lg:col-span-5">
                    <PickupMap
                      city={item.city}
                      address={item.pickup_address}
                      isPrivate={false}
                    />
                  </div>

                </div>

                {/* Footer Action */}
                <div className="pt-4 border-t border-surface-border flex items-center justify-between">
                  <span className="text-xs text-ink-muted">
                    {item.status === 'completed'
                      ? 'Handover completed and verified.'
                      : 'Please inspect thermal packaging upon physical arrival before confirming receipt.'}
                  </span>

                  {item.status === 'accepted' && (
                    <button
                      onClick={() => handleConfirmCollection(item.pickup_id, item.id)}
                      disabled={confirmingId === item.pickup_id}
                      className="px-6 py-2.5 rounded-xl bg-forest text-white text-xs font-bold hover:bg-forest-dark shadow-subtle flex items-center space-x-2"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{confirmingId === item.pickup_id ? 'Confirming...' : 'Confirm Food Collected / Received'}</span>
                    </button>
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

export default ApprovedPickupsPage;
