import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { donationsAPI } from '../services/api';
import FoodCard from '../components/FoodCard';
import {
  ArrowRight,
  ShieldCheck,
  HeartHandshake,
  Clock,
  Sparkles,
  Leaf,
  Users,
  CheckCircle,
  Truck,
  Building2,
  UtensilsCrossed,
  AlertCircle
} from 'lucide-react';

const HomePage = () => {
  const [stats, setStats] = useState(null);
  const [featuredDonations, setFeaturedDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, donationsRes] = await Promise.all([
          donationsAPI.getImpactStats(),
          donationsAPI.getAll({ status: 'available', limit: 3 })
        ]);

        if (statsRes.data.success) {
          setStats(statsRes.data.stats);
        }
        if (donationsRes.data.success) {
          setFeaturedDonations(donationsRes.data.data);
        }
      } catch (err) {
        console.error('Failed to load homepage data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="space-y-20 pb-16">
      
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-cream pt-12 pb-20 border-b border-surface-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Editorial Copy */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-sage-light text-forest text-xs font-bold tracking-wide uppercase">
                <Leaf className="w-3.5 h-3.5 text-sage" />
                <span>Food Surplus Redistribution Platform</span>
              </div>

              <h1 className="font-heading font-extrabold text-4xl sm:text-5xl lg:text-6xl text-forest tracking-tight leading-[1.1]">
                Good Food Deserves a Second Chance.
              </h1>

              <p className="text-base sm:text-lg text-ink-muted leading-relaxed max-w-xl">
                Connect surplus food with organizations that can redistribute it to communities in need. Make every donation count.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-3 sm:space-y-0 sm:space-x-4 pt-4">
                <Link
                  to="/browse"
                  className="inline-flex items-center justify-center px-7 py-3.5 rounded-xl font-heading font-bold text-sm bg-forest text-white hover:bg-forest-dark shadow-card hover:shadow-hover transition-all duration-200 group"
                >
                  <span>Explore Food Donations</span>
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Link>

                <Link
                  to="/register?role=donor"
                  className="inline-flex items-center justify-center px-7 py-3.5 rounded-xl font-heading font-bold text-sm bg-white border border-forest text-forest hover:bg-cream transition-all duration-200"
                >
                  <span>Donate Surplus Food</span>
                </Link>
              </div>

              {/* Trust badges */}
              <div className="pt-8 border-t border-surface-border/80 flex flex-wrap items-center gap-6 text-xs text-ink-muted">
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-4 h-4 text-forest" />
                  <span>100% Verified Recipient NGOs</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-forest" />
                  <span>Strict Safety & Time Deadlines</span>
                </div>
                <div className="flex items-center space-x-2">
                  <HeartHandshake className="w-4 h-4 text-forest" />
                  <span>Zero-Fee Community Network</span>
                </div>
              </div>
            </div>

            {/* Right Authentic Hero Image */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-3xl overflow-hidden shadow-hover border-4 border-white aspect-[4/5] bg-surface-secondary">
                <img
                  src="https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1000&q=80"
                  alt="Volunteers packaging nutritious meals for community redistribution"
                  className="w-full h-full object-cover"
                />
                
                {/* Floating pill badge */}
                <div className="absolute bottom-5 left-5 right-5 bg-white/95 backdrop-blur-md p-4 rounded-2xl border border-surface-border shadow-card">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-sage-light flex items-center justify-center text-forest flex-shrink-0">
                      <Sparkles className="w-5 h-5 text-sage" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-forest">Direct Community Kitchen Link</p>
                      <p className="text-[11px] text-ink-muted">Surplus prepared meals delivered within hours of service.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. IMPACT STATISTICS (Calculated from real DB) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-forest rounded-3xl p-8 sm:p-12 text-cream shadow-card relative overflow-hidden">
          <div className="relative z-10 grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-forest-light/60">
            
            <div className="space-y-1 pt-4 md:pt-0">
              <span className="font-heading font-extrabold text-3xl sm:text-4xl text-white">
                {stats?.totalCompletedDonations?.toLocaleString() ?? '0'}
              </span>
              <p className="text-xs font-semibold uppercase tracking-wider text-sage-light">
                Completed Donations
              </p>
            </div>

            <div className="space-y-1 pt-4 md:pt-0">
              <span className="font-heading font-extrabold text-3xl sm:text-4xl text-accent-orange">
                {stats?.totalMealsDistributed?.toLocaleString() ?? '0'}
              </span>
              <p className="text-xs font-semibold uppercase tracking-wider text-sage-light">
                Meals Redistributed
              </p>
            </div>

            <div className="space-y-1 pt-4 md:pt-0">
              <span className="font-heading font-extrabold text-3xl sm:text-4xl text-white">
                {stats?.verifiedNGOs?.toLocaleString() ?? '0'}
              </span>
              <p className="text-xs font-semibold uppercase tracking-wider text-sage-light">
                Verified Recipient NGOs
              </p>
            </div>

            <div className="space-y-1 pt-4 md:pt-0">
              <span className="font-heading font-extrabold text-3xl sm:text-4xl text-white">
                {stats?.activeDonors?.toLocaleString() ?? '0'}
              </span>
              <p className="text-xs font-semibold uppercase tracking-wider text-sage-light">
                Active Food Donors
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* 3. HOW FOODBRIDGE WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-sage">Seamless Process</span>
          <h2 className="font-heading font-extrabold text-3xl sm:text-4xl text-forest">
            How FoodBridge Works
          </h2>
          <p className="text-sm text-ink-muted">
            A secure, closed-loop coordination system connecting commercial surplus with verified humanitarian kitchens.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          
          <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-subtle hover:border-sage transition-colors space-y-4">
            <div className="w-12 h-12 rounded-xl bg-sage-light text-forest flex items-center justify-center font-heading font-bold text-lg">
              01
            </div>
            <h3 className="font-heading font-bold text-base text-forest">Donor Posts Surplus</h3>
            <p className="text-xs text-ink-muted leading-relaxed">
              Restaurants, banquets or hostels list unconsumed food with quantity, temperature conditions, and collection deadline.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-subtle hover:border-sage transition-colors space-y-4">
            <div className="w-12 h-12 rounded-xl bg-sage-light text-forest flex items-center justify-center font-heading font-bold text-lg">
              02
            </div>
            <h3 className="font-heading font-bold text-base text-forest">Verified NGO Discovers</h3>
            <p className="text-xs text-ink-muted leading-relaxed">
              Approved community organizations browse local listings and submit a formal collection request with required quantity.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-subtle hover:border-sage transition-colors space-y-4">
            <div className="w-12 h-12 rounded-xl bg-sage-light text-forest flex items-center justify-center font-heading font-bold text-lg">
              03
            </div>
            <h3 className="font-heading font-bold text-base text-forest">Donor Accepts Request</h3>
            <p className="text-xs text-ink-muted leading-relaxed">
              The food donor reviews NGO credentials and accepts the request. Private pickup location details are securely unlocked.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-subtle hover:border-sage transition-colors space-y-4">
            <div className="w-12 h-12 rounded-xl bg-sage-light text-forest flex items-center justify-center font-heading font-bold text-lg">
              04
            </div>
            <h3 className="font-heading font-bold text-base text-forest">Pickup & Handover</h3>
            <p className="text-xs text-ink-muted leading-relaxed">
              NGO collects the food safely in thermal bags. Both donor and recipient confirm collection, updating platform impact metrics.
            </p>
          </div>

        </div>
      </section>

      {/* 4. FEATURED FOOD DONATIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-sage">Active Opportunities</span>
            <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-forest mt-1">
              Featured Food Donations
            </h2>
            <p className="text-xs text-ink-muted mt-1">
              Surplus nutrition currently available for collection by verified organizations.
            </p>
          </div>

          <Link
            to="/browse"
            className="inline-flex items-center text-xs font-bold text-forest hover:text-sage transition-colors"
          >
            <span>View All Available Food</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 bg-white rounded-2xl animate-pulse border border-surface-border" />
            ))}
          </div>
        ) : featuredDonations.length === 0 ? (
          <div className="bg-white rounded-2xl border border-surface-border p-12 text-center space-y-3">
            <UtensilsCrossed className="w-10 h-10 text-sage mx-auto" />
            <h3 className="font-heading font-bold text-base text-forest">No Active Listings Right Now</h3>
            <p className="text-xs text-ink-muted max-w-md mx-auto">
              All surplus donations have been safely redistributed or completed. Check back shortly or list new surplus food.
            </p>
            <div className="pt-2">
              <Link
                to="/register?role=donor"
                className="inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold bg-forest text-white hover:bg-forest-dark"
              >
                List a Food Donation
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredDonations.map((donation) => (
              <FoodCard key={donation.id} donation={donation} />
            ))}
          </div>
        )}
      </section>

      {/* 5. WHY FOODBRIDGE */}
      <section className="bg-sage-light/40 py-16 border-y border-surface-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-sage">The FoodBridge Difference</span>
            <h2 className="font-heading font-extrabold text-3xl text-forest">
              Engineered for Trust and Accountability
            </h2>
            <p className="text-xs text-ink-muted">
              Unlike informal messaging groups, FoodBridge is designed with verifiable governance and strict audit trails.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            
            <div className="bg-white p-6 rounded-2xl border border-surface-border space-y-3">
              <div className="w-10 h-10 rounded-xl bg-forest text-cream flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h4 className="font-heading font-bold text-base text-forest">Verified NGO Network Only</h4>
              <p className="text-xs text-ink-muted leading-relaxed">
                Only registered charities, non-profits, and authorized shelters can request food. Registration credentials are reviewed before access is granted.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-surface-border space-y-3">
              <div className="w-10 h-10 rounded-xl bg-forest text-cream flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <h4 className="font-heading font-bold text-base text-forest">Strict Time-To-Consume Limits</h4>
              <p className="text-xs text-ink-muted leading-relaxed">
                Every listing specifies preparation timestamp and an absolute collection deadline. Listings automatically expire once safety windows close.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-surface-border space-y-3">
              <div className="w-10 h-10 rounded-xl bg-forest text-cream flex items-center justify-center">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <h4 className="font-heading font-bold text-base text-forest">Address Privacy Protection</h4>
              <p className="text-xs text-ink-muted leading-relaxed">
                Exact kitchen loading dock addresses and donor direct contact numbers remain hidden from public search until an authorized request is approved.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* 6. FOOD SAFETY DECLARATION CALLOUT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-surface-border p-8 sm:p-12 shadow-subtle grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-bold border border-amber-200">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Hygiene & Safety First</span>
            </div>
            <h3 className="font-heading font-extrabold text-2xl sm:text-3xl text-forest">
              Mandatory Food Safety Declarations
            </h3>
            <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
              FoodBridge does not automatically assume food is safe. Donors must certify preparation hygiene, temperature conditions, and uncompromised storage before listing. Recipient NGOs inspect food upon pickup.
            </p>
            <div className="pt-2">
              <Link
                to="/safety"
                className="inline-flex items-center text-xs font-bold text-forest hover:text-sage transition-colors underline"
              >
                Read our complete Food Safety & Reporting Protocols →
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4 bg-cream p-6 rounded-2xl border border-surface-border space-y-3 text-xs text-ink-muted">
            <p className="font-bold text-forest">Verified Quality Standards:</p>
            <ul className="space-y-2">
              <li className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-forest flex-shrink-0" />
                <span>Stainless insulated containers for warm meals</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-forest flex-shrink-0" />
                <span>Cold-chain refrigeration for fresh produce</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-forest flex-shrink-0" />
                <span>Immediate pickup coordination via tracked timeline</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 7. CALL TO ACTION BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-forest to-sage rounded-3xl p-8 sm:p-14 text-white shadow-card flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl">
            <h3 className="font-heading font-extrabold text-3xl sm:text-4xl text-white">
              Ready to reduce waste in your city?
            </h3>
            <p className="text-xs sm:text-sm text-sage-light leading-relaxed">
              Join dozens of restaurants, banquets, university hostels, and shelters transforming surplus meals into shared hope today.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <Link
              to="/register?role=donor"
              className="px-6 py-3.5 rounded-xl font-heading font-bold text-xs bg-white text-forest hover:bg-cream text-center shadow-subtle transition-all"
            >
              Sign Up as a Donor
            </Link>
            <Link
              to="/register?role=ngo"
              className="px-6 py-3.5 rounded-xl font-heading font-bold text-xs bg-accent-orange text-white hover:bg-accent-orangeHover text-center shadow-subtle transition-all"
            >
              Register as an NGO
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
};

export default HomePage;
