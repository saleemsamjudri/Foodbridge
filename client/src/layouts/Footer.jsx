import React from 'react';
import { Link } from 'react-router-dom';
import { HeartHandshake, ShieldCheck, Mail, MapPin, Phone, ArrowUpRight } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-forest text-cream border-t border-forest-light mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          
          {/* Brand Info */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-cream flex items-center justify-center text-forest">
                <HeartHandshake className="w-6 h-6 text-forest" />
              </div>
              <div>
                <span className="font-heading font-bold text-xl text-white block">FoodBridge</span>
                <span className="text-[10px] tracking-wider uppercase text-sage-light block">Redistribution Network</span>
              </div>
            </div>
            <p className="text-xs text-cream/80 leading-relaxed">
              Empowering food businesses, banquet halls, and hostels to redistribute surplus meals to verified local NGOs and community kitchens.
            </p>
            <div className="flex items-center space-x-2 pt-2">
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-semibold bg-forest-light text-sage-light border border-sage/30">
                🌱 UN SDG 2 & 12 Aligned
              </span>
            </div>
          </div>

          {/* Quick Platform Links */}
          <div className="space-y-3">
            <h4 className="font-heading font-bold text-sm text-white tracking-wide uppercase">Platform</h4>
            <ul className="space-y-2 text-xs text-cream/70">
              <li>
                <Link to="/browse" className="hover:text-accent-orange transition-colors">
                  Browse Surplus Food
                </Link>
              </li>
              <li>
                <Link to="/register?role=donor" className="hover:text-accent-orange transition-colors">
                  Become a Food Donor
                </Link>
              </li>
              <li>
                <Link to="/register?role=ngo" className="hover:text-accent-orange transition-colors">
                  Register as an NGO
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-accent-orange transition-colors">
                  Redistribution Workflow
                </Link>
              </li>
            </ul>
          </div>

          {/* Trust & Standards */}
          <div className="space-y-3">
            <h4 className="font-heading font-bold text-sm text-white tracking-wide uppercase">Safety & Standards</h4>
            <ul className="space-y-2 text-xs text-cream/70">
              <li>
                <Link to="/safety" className="hover:text-accent-orange transition-colors">
                  Food Safety Declarations
                </Link>
              </li>
              <li>
                <Link to="/safety#hygiene" className="hover:text-accent-orange transition-colors">
                  Thermal Packaging Protocols
                </Link>
              </li>
              <li>
                <Link to="/safety#verification" className="hover:text-accent-orange transition-colors">
                  NGO Verification Guidelines
                </Link>
              </li>
              <li>
                <Link to="/about#innovation" className="hover:text-accent-orange transition-colors">
                  Design Thinking Case Study
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Support */}
          <div className="space-y-3">
            <h4 className="font-heading font-bold text-sm text-white tracking-wide uppercase">Reach Out</h4>
            <div className="space-y-2 text-xs text-cream/70">
              <div className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-accent-orange" />
                <span>support@foodbridge.org</span>
              </div>
              <div className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-accent-orange" />
                <span>+91 (080) 4567-FOOD (3663)</span>
              </div>
              <div className="flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-accent-orange" />
                <span>Bengaluru, Karnataka, India</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-forest-light/60 flex flex-col sm:flex-row items-center justify-between text-[11px] text-cream/60">
          <p>© {new Date().getFullYear()} FoodBridge Platform. Academic Innovation & Design Thinking Project.</p>
          <div className="flex items-center space-x-6 mt-4 sm:mt-0">
            <Link to="/safety" className="hover:underline">Hygiene Disclaimers</Link>
            <Link to="/about" className="hover:underline">Privacy Policy</Link>
            <Link to="/how-it-works" className="hover:underline">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
