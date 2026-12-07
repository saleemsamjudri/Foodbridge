import React from 'react';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';
import { User, Building, ShieldCheck, Mail, Phone, MapPin, Calendar, CheckCircle } from 'lucide-react';

const ProfilePage = () => {
  const { user } = useAuth();
  const org = user?.organization;

  return (
    <DashboardLayout
      title="Organization & User Profile"
      subtitle="View your verified registration credentials and security credentials."
    >
      <div className="max-w-4xl space-y-8">
        
        {/* User Card */}
        <div className="bg-white rounded-3xl p-8 border border-surface-border shadow-subtle space-y-6">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-2xl bg-forest text-cream font-heading font-bold text-2xl flex items-center justify-center">
              {user?.full_name?.charAt(0) || 'U'}
            </div>
            <div>
              <h2 className="font-heading font-extrabold text-xl text-forest">{user?.full_name}</h2>
              <div className="flex items-center space-x-2 mt-1">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sage-light text-forest capitalize">
                  {user?.role} Account
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold capitalize ${
                  user?.account_status === 'verified' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                }`}>
                  Status: {user?.account_status}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-surface-border text-xs">
            <div className="flex items-center space-x-3 p-3 rounded-xl bg-cream">
              <Mail className="w-4 h-4 text-sage" />
              <div>
                <span className="text-[10px] text-ink-subtle uppercase block font-bold">Email Address</span>
                <span className="font-semibold text-ink">{user?.email}</span>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-3 rounded-xl bg-cream">
              <Phone className="w-4 h-4 text-sage" />
              <div>
                <span className="text-[10px] text-ink-subtle uppercase block font-bold">Direct Telephone</span>
                <span className="font-semibold text-ink">{user?.phone}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Organization Card */}
        {org && (
          <div className="bg-white rounded-3xl p-8 border border-surface-border shadow-subtle space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-sage-light text-forest flex items-center justify-center">
                  <Building className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-base text-forest">{org.organization_name}</h3>
                  <span className="text-xs text-ink-muted">{org.organization_type}</span>
                </div>
              </div>

              <span className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${
                org.verification_status === 'verified'
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
              }`}>
                {org.verification_status === 'verified' ? 'Verified NGO ✓' : 'Verification In Review'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs">
              <div className="p-3.5 rounded-xl bg-cream space-y-1">
                <span className="text-[10px] uppercase font-bold text-ink-subtle block">
                  Registration / Credential Number
                </span>
                <code className="text-xs font-mono font-bold text-forest">
                  {org.registration_number}
                </code>
              </div>

              <div className="p-3.5 rounded-xl bg-cream space-y-1">
                <span className="text-[10px] uppercase font-bold text-ink-subtle block">
                  Operating City
                </span>
                <span className="text-xs font-bold text-forest">
                  {org.city}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-cream text-xs space-y-1">
              <span className="text-[10px] uppercase font-bold text-ink-subtle block">
                Physical Address
              </span>
              <span className="font-semibold text-ink">
                {org.address}
              </span>
            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
};

export default ProfilePage;
