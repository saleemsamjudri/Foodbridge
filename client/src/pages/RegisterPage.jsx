import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HeartHandshake, Building, Utensils, ShieldCheck, AlertCircle, ArrowRight } from 'lucide-react';

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [role, setRole] = useState(searchParams.get('role') === 'donor' ? 'donor' : 'ngo');
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    confirm_password: '',
    organization_name: '',
    registration_number: '',
    organization_type: '',
    address: '',
    city: 'Bengaluru'
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const r = searchParams.get('role');
    if (r === 'donor' || r === 'ngo') {
      setRole(r);
    }
  }, [searchParams]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (formData.password !== formData.confirm_password) {
      setError('Passwords do not match.');
      setLoading(false);
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      setLoading(false);
      return;
    }

    if (role === 'ngo' && !formData.registration_number.trim()) {
      setError('NGO registration number (Charity / Trust / Darpan ID) is required for verification.');
      setLoading(false);
      return;
    }

    try {
      const payload = {
        ...formData,
        role
      };

      const res = await register(payload);
      if (res.success) {
        if (role === 'donor') navigate('/donor');
        else navigate('/ngo');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[90vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-2xl w-full bg-white rounded-3xl p-8 sm:p-12 border border-surface-border shadow-card space-y-8">
        
        {/* Title */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-forest text-cream flex items-center justify-center mx-auto shadow-subtle">
            <HeartHandshake className="w-6 h-6" />
          </div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-forest">
            Join the FoodBridge Network
          </h1>
          <p className="text-xs text-ink-muted max-w-md mx-auto">
            Choose your account type to redistribute surplus meals or receive nutrition for communities.
          </p>
        </div>

        {/* Role Selection Tabs */}
        <div className="grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setRole('donor')}
            className={`p-4 rounded-2xl border text-left transition-all ${
              role === 'donor'
                ? 'bg-sage-light/50 border-forest text-forest ring-1 ring-forest'
                : 'bg-white border-surface-border text-ink-muted hover:bg-cream'
            }`}
          >
            <div className="flex items-center space-x-2 mb-1">
              <Utensils className="w-4 h-4 text-forest" />
              <span className="font-heading font-bold text-sm text-forest">Surplus Food Donor</span>
            </div>
            <p className="text-[11px] text-ink-muted">Restaurants, Hotels, Hostels, Banquet Catering</p>
          </button>

          <button
            type="button"
            onClick={() => setRole('ngo')}
            className={`p-4 rounded-2xl border text-left transition-all ${
              role === 'ngo'
                ? 'bg-sage-light/50 border-forest text-forest ring-1 ring-forest'
                : 'bg-white border-surface-border text-ink-muted hover:bg-cream'
            }`}
          >
            <div className="flex items-center space-x-2 mb-1">
              <Building className="w-4 h-4 text-forest" />
              <span className="font-heading font-bold text-sm text-forest">Recipient NGO / Kitchen</span>
            </div>
            <p className="text-[11px] text-ink-muted">Shelters, Community Kitchens, Food Pantries</p>
          </button>
        </div>

        {/* Verification Alert for NGO */}
        {role === 'ngo' && (
          <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs flex items-start space-x-2">
            <ShieldCheck className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <span className="leading-relaxed">
              <strong>Official NGO Verification:</strong> Registered NGOs undergo manual credential verification by administrators before food requests are activated to maintain safety and compliance.
            </span>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-forest mb-1">Full Contact Name *</label>
              <input
                type="text"
                name="full_name"
                required
                value={formData.full_name}
                onChange={handleChange}
                placeholder="e.g. Marcus Vance"
                className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border text-xs focus:outline-none focus:border-forest"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-forest mb-1">Official Email Address *</label>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="contact@organization.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border text-xs focus:outline-none focus:border-forest"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-forest mb-1">Phone Number *</label>
              <input
                type="tel"
                name="phone"
                required
                value={formData.phone}
                onChange={handleChange}
                placeholder="+1 (555) 012-3456"
                className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border text-xs focus:outline-none focus:border-forest"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-forest mb-1">City *</label>
              <input
                type="text"
                name="city"
                required
                value={formData.city}
                onChange={handleChange}
                placeholder="San Francisco"
                className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border text-xs focus:outline-none focus:border-forest"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-forest mb-1">
                {role === 'donor' ? 'Business / Restaurant Name' : 'NGO / Charity Name *'}
              </label>
              <input
                type="text"
                name="organization_name"
                required
                value={formData.organization_name}
                onChange={handleChange}
                placeholder={role === 'donor' ? 'Grand Regency Banquet' : 'Hope Community Kitchen'}
                className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border text-xs focus:outline-none focus:border-forest"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-forest mb-1">
                {role === 'donor' ? 'Establishment Type' : 'NGO Registration Number (Govt/501c3) *'}
              </label>
              <input
                type="text"
                name={role === 'donor' ? 'organization_type' : 'registration_number'}
                required
                value={role === 'donor' ? formData.organization_type : formData.registration_number}
                onChange={handleChange}
                placeholder={role === 'donor' ? 'Hotel, Banquet, Bakery, Catering' : 'e.g. 501C3-9923841'}
                className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border text-xs focus:outline-none focus:border-forest"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-forest mb-1">Physical Address *</label>
            <input
              type="text"
              name="address"
              required
              value={formData.address}
              onChange={handleChange}
              placeholder="Full street address and building number"
              className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border text-xs focus:outline-none focus:border-forest"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-forest mb-1">Password (Min 8 chars) *</label>
              <input
                type="password"
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border text-xs focus:outline-none focus:border-forest"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-forest mb-1">Confirm Password *</label>
              <input
                type="password"
                name="confirm_password"
                required
                value={formData.confirm_password}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border text-xs focus:outline-none focus:border-forest"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-heading font-bold text-xs bg-forest text-white hover:bg-forest-dark transition-all duration-200 shadow-subtle flex items-center justify-center space-x-2"
            >
              <span>{loading ? 'Creating Account...' : `Register as ${role === 'donor' ? 'Food Donor' : 'Recipient NGO'}`}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>

        {/* Footer Link */}
        <div className="text-center text-xs text-ink-muted">
          Already registered?{' '}
          <Link to="/login" className="font-bold text-forest hover:underline">
            Sign In here
          </Link>
        </div>

      </div>
    </div>
  );
};

export default RegisterPage;
