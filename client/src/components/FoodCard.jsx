import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Clock, PackageCheck, AlertCircle, Sparkles } from 'lucide-react';
import { resolveImageUrl } from '../services/api';

const FoodCard = ({ donation }) => {
  if (!donation) return null;

  // Calculate time remaining until collection deadline
  const getDeadlineStatus = (deadlineStr) => {
    const deadline = new Date(deadlineStr);
    const now = new Date();
    const diffHours = (deadline - now) / (1000 * 60 * 60);

    if (diffHours < 0) {
      return { text: 'Expired', isUrgent: true, color: 'text-red-700 bg-red-50 border-red-200' };
    }
    if (diffHours < 12) {
      return { text: `Due in ${Math.round(diffHours)}h`, isUrgent: true, color: 'text-amber-800 bg-amber-50 border-amber-200 animate-pulse' };
    }
    if (diffHours < 24) {
      return { text: 'Due Today', isUrgent: false, color: 'text-amber-700 bg-amber-50 border-amber-200' };
    }
    const days = Math.round(diffHours / 24);
    return { text: `Due in ${days}d`, isUrgent: false, color: 'text-forest bg-sage-light border-sage/40' };
  };

  const deadlineInfo = getDeadlineStatus(donation.collection_deadline);

  // Status badge styling
  const getStatusBadge = (status) => {
    switch (status) {
      case 'available':
        return <span className="px-2.5 py-1 text-[11px] font-bold rounded-full bg-emerald-100 text-emerald-800">Available</span>;
      case 'reserved':
        return <span className="px-2.5 py-1 text-[11px] font-bold rounded-full bg-blue-100 text-blue-800">Reserved</span>;
      case 'completed':
        return <span className="px-2.5 py-1 text-[11px] font-bold rounded-full bg-gray-100 text-gray-700">Completed</span>;
      default:
        return <span className="px-2.5 py-1 text-[11px] font-bold rounded-full bg-amber-100 text-amber-800 capitalize">{status}</span>;
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-surface-border shadow-subtle hover:shadow-hover transition-all duration-300 flex flex-col overflow-hidden group">
      
      {/* Food Photograph & Badges */}
      <div className="relative aspect-[16/10] overflow-hidden bg-cream">
        <img
          src={resolveImageUrl(donation.image_path)}
          alt={donation.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80';
          }}
        />
        
        {/* Category tag */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="px-3 py-1 text-xs font-semibold rounded-lg bg-forest/90 text-white backdrop-blur-sm shadow-sm">
            {donation.category}
          </span>
        </div>

        {/* Status badge */}
        <div className="absolute top-3 right-3">
          {getStatusBadge(donation.status)}
        </div>

        {/* Storage condition pill */}
        <div className="absolute bottom-3 left-3">
          <span className="px-2.5 py-1 text-[11px] font-medium rounded-md bg-white/95 text-forest backdrop-blur-sm border border-surface-border shadow-xs">
            ❄️ {donation.storage_condition}
          </span>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Organization & City */}
          <div className="flex items-center justify-between text-xs text-ink-muted mb-2">
            <span className="font-semibold text-forest truncate max-w-[60%]">
              {donation.organization_name || 'Verified Donor'}
            </span>
            <span className="flex items-center space-x-1 flex-shrink-0">
              <MapPin className="w-3.5 h-3.5 text-sage" />
              <span>{donation.city}</span>
            </span>
          </div>

          {/* Food Title */}
          <h3 className="font-heading font-bold text-base text-ink line-clamp-1 group-hover:text-forest transition-colors">
            {donation.title}
          </h3>

          {/* Description snippet */}
          <p className="text-xs text-ink-muted mt-1.5 line-clamp-2 leading-relaxed">
            {donation.description}
          </p>
        </div>

        {/* Bottom Details & Action */}
        <div className="mt-5 pt-4 border-t border-surface-border">
          <div className="flex items-center justify-between mb-3">
            <div>
              <span className="text-[10px] uppercase font-bold text-ink-subtle block">Quantity</span>
              <span className="text-sm font-extrabold text-forest">
                {Number(donation.quantity).toLocaleString()} {donation.unit}
              </span>
            </div>

            {/* Collection deadline badge */}
            <div className={`px-2.5 py-1 rounded-lg text-xs font-semibold border flex items-center space-x-1 ${deadlineInfo.color}`}>
              <Clock className="w-3 h-3" />
              <span>{deadlineInfo.text}</span>
            </div>
          </div>

          <Link
            to={`/donations/${donation.id}`}
            className="w-full inline-flex items-center justify-center py-2.5 px-4 rounded-xl text-xs font-bold bg-cream border border-sage/30 text-forest hover:bg-forest hover:text-white transition-all duration-200"
          >
            <span>View Donation Details</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default FoodCard;
