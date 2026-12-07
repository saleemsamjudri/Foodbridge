import React from 'react';
import { Link } from 'react-router-dom';
import {
  Utensils,
  Building,
  CheckCircle2,
  Clock,
  Truck,
  ShieldCheck,
  Lock,
  ArrowRight
} from 'lucide-react';

const HowItWorksPage = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
      
      {/* Title */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <span className="text-xs font-bold uppercase tracking-wider text-sage">End-to-End Workflow</span>
        <h1 className="font-heading font-extrabold text-4xl text-forest">
          How FoodBridge Coordinates Redistribution
        </h1>
        <p className="text-sm text-ink-muted leading-relaxed">
          A secure, auditable, and transparent 5-phase protocol ensuring wholesome surplus meals reach communities promptly and safely.
        </p>
      </div>

      {/* Side by side flows: Donor vs NGO */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        
        {/* Donor Flow */}
        <div className="bg-white rounded-3xl p-8 border border-surface-border shadow-card space-y-6">
          <div className="flex items-center space-x-3 pb-4 border-b border-surface-border">
            <div className="w-10 h-10 rounded-xl bg-forest text-cream flex items-center justify-center">
              <Utensils className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-lg text-forest">For Food Donors</h3>
              <p className="text-xs text-ink-muted">Restaurants, Banquets, Hostels, Catering</p>
            </div>
          </div>

          <div className="space-y-5 text-xs text-ink-muted">
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 rounded-full bg-sage-light text-forest font-bold flex items-center justify-center flex-shrink-0">
                1
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-forest">List Surplus Food</h4>
                <p className="leading-relaxed">
                  Log in, specify food category, servings or kg, temperature storage condition, and set an absolute collection deadline.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 rounded-full bg-sage-light text-forest font-bold flex items-center justify-center flex-shrink-0">
                2
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-forest">Certify Safety Declaration</h4>
                <p className="leading-relaxed">
                  Confirm the hygiene protocol checklist ensuring unadulterated preparation and appropriate temperature maintenance.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 rounded-full bg-sage-light text-forest font-bold flex items-center justify-center flex-shrink-0">
                3
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-forest">Review NGO Requests</h4>
                <p className="leading-relaxed">
                  When a verified NGO requests your food, inspect their beneficiary scale and accept with scheduled pickup window.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 rounded-full bg-sage-light text-forest font-bold flex items-center justify-center flex-shrink-0">
                4
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-forest">Handover & Confirmation</h4>
                <p className="leading-relaxed">
                  Release food at loading dock to NGO van driver. Handover confirmation updates your kitchen's sustainability score.
                </p>
              </div>
            </div>
          </div>

          <Link
            to="/register?role=donor"
            className="w-full py-3 rounded-xl bg-forest text-white text-xs font-bold text-center block hover:bg-forest-dark"
          >
            Register as a Food Donor
          </Link>
        </div>

        {/* NGO Flow */}
        <div className="bg-white rounded-3xl p-8 border border-surface-border shadow-card space-y-6">
          <div className="flex items-center space-x-3 pb-4 border-b border-surface-border">
            <div className="w-10 h-10 rounded-xl bg-forest text-cream flex items-center justify-center">
              <Building className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-lg text-forest">For Recipient NGOs</h3>
              <p className="text-xs text-ink-muted">Registered Shelters, Pantries, Kitchens</p>
            </div>
          </div>

          <div className="space-y-5 text-xs text-ink-muted">
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 rounded-full bg-sage-light text-forest font-bold flex items-center justify-center flex-shrink-0">
                1
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-forest">Register & Verify Credentials</h4>
                <p className="leading-relaxed">
                  Provide official registration number (501c3 / Charity Trust) to receive administrative approval to request meals.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 rounded-full bg-sage-light text-forest font-bold flex items-center justify-center flex-shrink-0">
                2
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-forest">Browse Live Local Surplus</h4>
                <p className="leading-relaxed">
                  Filter by category, distance, and collection deadline to discover surplus food matching your kitchen's capacity.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 rounded-full bg-sage-light text-forest font-bold flex items-center justify-center flex-shrink-0">
                3
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-forest">Submit Request</h4>
                <p className="leading-relaxed">
                  Specify exact quantity required and coordinate arrival window directly with the donor kitchen manager.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 rounded-full bg-sage-light text-forest font-bold flex items-center justify-center flex-shrink-0">
                4
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-forest">Collect in Thermal Transport</h4>
                <p className="leading-relaxed">
                  Arrive with sanitized thermal insulation containers. Confirm receipt in app to complete the distribution chain.
                </p>
              </div>
            </div>
          </div>

          <Link
            to="/register?role=ngo"
            className="w-full py-3 rounded-xl bg-accent-orange text-white text-xs font-bold text-center block hover:bg-accent-orangeHover"
          >
            Apply for NGO Verification
          </Link>
        </div>

      </div>

    </div>
  );
};

export default HowItWorksPage;
