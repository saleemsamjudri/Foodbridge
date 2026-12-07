import React from 'react';
import { ShieldCheck, AlertCircle, Thermometer, Clock, CheckCircle2, Flag } from 'lucide-react';
import { Link } from 'react-router-dom';

const SafetyStandardsPage = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
      
      {/* Title */}
      <div className="text-center space-y-3 max-w-3xl mx-auto">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 text-xs font-bold uppercase tracking-wider">
          <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
          <span>Strict Quality Protocols</span>
        </div>
        <h1 className="font-heading font-extrabold text-4xl text-forest">
          Food Safety & Redistribution Standards
        </h1>
        <p className="text-sm text-ink-muted leading-relaxed">
          FoodBridge does not automatically assume food is safe. We enforce rigorous donor declarations, thermal control protocols, explicit collection deadlines, and community incident reporting.
        </p>
      </div>

      {/* 4 Pillars of Safety */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        <div className="p-8 rounded-3xl bg-white border border-surface-border shadow-subtle space-y-3">
          <div className="w-10 h-10 rounded-xl bg-forest text-cream flex items-center justify-center">
            <Thermometer className="w-5 h-5" />
          </div>
          <h3 className="font-heading font-bold text-base text-forest">1. Thermal Chain Maintenance</h3>
          <p className="text-xs text-ink-muted leading-relaxed">
            Cooked surplus meals must be maintained above 60°C (140°F) in insulated stainless hotel carriers, or chilled immediately below 4°C (40°F) within 2 hours of preparation. Ambient storage is prohibited for perishable animal proteins.
          </p>
        </div>

        <div className="p-8 rounded-3xl bg-white border border-surface-border shadow-subtle space-y-3">
          <div className="w-10 h-10 rounded-xl bg-forest text-cream flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
          <h3 className="font-heading font-bold text-base text-forest">2. Finite Collection Deadlines</h3>
          <p className="text-xs text-ink-muted leading-relaxed">
            Every listed donation carries an enforced collection deadline. Listings that reach their expiry window without scheduled collection are automatically archived to protect end recipients.
          </p>
        </div>

        <div className="p-8 rounded-3xl bg-white border border-surface-border shadow-subtle space-y-3">
          <div className="w-10 h-10 rounded-xl bg-forest text-cream flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <h3 className="font-heading font-bold text-base text-forest">3. Mandatory Donor Self-Certification</h3>
          <p className="text-xs text-ink-muted leading-relaxed">
            Donors must explicitly certify that food was prepared in an inspected commercial kitchen, unserved from guest plates, and packaged in food-grade sealed materials before a listing can go live.
          </p>
        </div>

        <div className="p-8 rounded-3xl bg-white border border-surface-border shadow-subtle space-y-3">
          <div className="w-10 h-10 rounded-xl bg-forest text-cream flex items-center justify-center">
            <Flag className="w-5 h-5" />
          </div>
          <h3 className="font-heading font-bold text-base text-forest">4. Community Incident Reporting</h3>
          <p className="text-xs text-ink-muted leading-relaxed">
            Every user has access to a one-click incident reporting system. Reports regarding sensory changes, sub-par temperatures, or misrepresentation trigger immediate administrative audits and suspension.
          </p>
        </div>

      </div>

      {/* Recipient NGO Inspection Guide */}
      <div className="bg-sage-light/40 rounded-3xl p-8 sm:p-10 border border-sage/40 space-y-4">
        <h3 className="font-heading font-bold text-xl text-forest">
          NGO On-Site Inspection Protocol
        </h3>
        <p className="text-xs text-ink-muted leading-relaxed">
          Recipient NGO representatives must conduct an on-site sensory inspection prior to signing handover confirmation:
        </p>

        <ul className="space-y-2 text-xs text-forest/90">
          <li className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-forest flex-shrink-0" />
            <span>Check that outer packaging and container seals are unbroken and clean.</span>
          </li>
          <li className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-forest flex-shrink-0" />
            <span>Verify temperature with an infrared probe (Cold below 4°C, Hot above 60°C).</span>
          </li>
          <li className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-forest flex-shrink-0" />
            <span>Do not accept food with altered aroma, off-colors, or signs of cross-contamination.</span>
          </li>
        </ul>
      </div>

    </div>
  );
};

export default SafetyStandardsPage;
