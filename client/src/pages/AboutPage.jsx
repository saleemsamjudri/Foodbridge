import React from 'react';
import { HeartHandshake, Leaf, ShieldCheck, Target, Users, BookOpen } from 'lucide-react';

const AboutPage = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
      
      {/* Header */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-sage-light text-forest text-xs font-bold uppercase tracking-wider">
          <Leaf className="w-3.5 h-3.5 text-sage" />
          <span>Innovation & Design Thinking</span>
        </div>
        <h1 className="font-heading font-extrabold text-4xl sm:text-5xl text-forest tracking-tight">
          Good Food. Shared Hope. Less Waste.
        </h1>
        <p className="text-base text-ink-muted leading-relaxed">
          FoodBridge was engineered as a Computer Science Engineering Innovation and Design Thinking project to tackle the catastrophic mismatch between urban food waste and food insecurity.
        </p>
      </div>

      {/* Problem & Solution Story */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
        <div className="space-y-4 text-xs sm:text-sm text-ink-muted leading-relaxed">
          <h2 className="font-heading font-bold text-2xl text-forest">
            The Innovation Journey
          </h2>
          <p>
            In metropolitan hubs, catering facilities, hotel banquets, and university hostels produce substantial quantities of wholesome, safe surplus meals every evening. Simultaneously, community kitchens and shelters face continuous shortfalls in nutritious food.
          </p>
          <p>
            Existing solutions rely on ad-hoc phone calls or informal group chats lacking auditability, leading to mismatched quantities, delayed pickups, and spoiled food.
          </p>
          <p className="font-semibold text-forest">
            FoodBridge solves this with a structured, closed-loop coordination engine featuring role verification, live countdown alerts, privacy protection, and transparent collection confirmations.
          </p>
        </div>

        <div className="rounded-3xl overflow-hidden border border-surface-border shadow-card aspect-[4/3] bg-cream">
          <img
            src="https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=800&q=80"
            alt="Community volunteers organizing food donations"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* UN Sustainable Development Goals */}
      <div className="bg-forest text-cream rounded-3xl p-8 sm:p-12 shadow-card space-y-6">
        <h2 className="font-heading font-bold text-2xl text-white text-center">
          Aligned with UN Sustainable Development Goals
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
          <div className="p-6 rounded-2xl bg-forest-light border border-sage/30 space-y-2">
            <span className="text-accent-orange font-bold text-xs uppercase tracking-wider block">Goal 2</span>
            <h3 className="font-heading font-bold text-lg text-white">Zero Hunger</h3>
            <p className="text-xs text-cream/80 leading-relaxed">
              Redirecting fresh, chef-prepared nutrition directly to registered shelters and community kitchens serving vulnerable individuals and families.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-forest-light border border-sage/30 space-y-2">
            <span className="text-accent-orange font-bold text-xs uppercase tracking-wider block">Goal 12</span>
            <h3 className="font-heading font-bold text-lg text-white">Responsible Consumption</h3>
            <p className="text-xs text-cream/80 leading-relaxed">
              Halving per-capita food waste across commercial hospitality and catering supply chains to eliminate organic matter from municipal landfills.
            </p>
          </div>
        </div>
      </div>

      {/* Design Thinking Stages */}
      <div className="space-y-8">
        <div className="text-center space-y-2">
          <h2 className="font-heading font-bold text-3xl text-forest">Design Thinking Methodology</h2>
          <p className="text-xs text-ink-muted">How user research transformed into production engineering</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-white border border-surface-border shadow-subtle space-y-3">
            <div className="w-8 h-8 rounded-lg bg-sage-light text-forest flex items-center justify-center font-bold text-xs">
              01
            </div>
            <h4 className="font-heading font-bold text-sm text-forest">Empathize & Define</h4>
            <p className="text-xs text-ink-muted leading-relaxed">
              Interviews with banquet chefs and shelter coordinators uncovered that donors fear liability, while NGOs struggle with uncertain timing and privacy.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-surface-border shadow-subtle space-y-3">
            <div className="w-8 h-8 rounded-lg bg-sage-light text-forest flex items-center justify-center font-bold text-xs">
              02
            </div>
            <h4 className="font-heading font-bold text-sm text-forest">Ideate & Prototype</h4>
            <p className="text-xs text-ink-muted leading-relaxed">
              Developed mandatory food safety checklists, private pickup address masking until request approval, and real-time lifecycle tracking.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-surface-border shadow-subtle space-y-3">
            <div className="w-8 h-8 rounded-lg bg-sage-light text-forest flex items-center justify-center font-bold text-xs">
              03
            </div>
            <h4 className="font-heading font-bold text-sm text-forest">Implement & Test</h4>
            <p className="text-xs text-ink-muted leading-relaxed">
              Constructed full-stack React + Express + MySQL architecture with JWT security, role gates, and live impact calculation.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
};

export default AboutPage;
