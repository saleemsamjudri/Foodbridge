import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { donationsAPI } from '../../services/api';
import DashboardLayout from '../../layouts/DashboardLayout';
import {
  PlusCircle,
  Upload,
  AlertCircle,
  CheckCircle,
  ShieldCheck,
  Calendar,
  Clock,
  MapPin,
  Image as ImageIcon
} from 'lucide-react';

const AddDonationPage = () => {
  const navigate = useNavigate();

  // Helper to format ISO datetime-local string
  const getMinDatetime = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  };

  const getDefaultDeadline = () => {
    const future = new Date(Date.now() + 24 * 60 * 60 * 1000);
    future.setMinutes(future.getMinutes() - future.getTimezoneOffset());
    return future.toISOString().slice(0, 16);
  };

  const [formData, setFormData] = useState({
    title: '',
    category: 'Cooked meals',
    description: '',
    quantity: '',
    unit: 'Servings',
    preparation_datetime: getMinDatetime(),
    storage_condition: 'Insulated warm',
    collection_deadline: getDefaultDeadline(),
    pickup_address: '',
    city: 'Bengaluru',
    safety_declaration: false
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const categories = ['Cooked meals', 'Fruits', 'Vegetables', 'Bakery', 'Packaged food', 'Other'];
  const units = ['Servings', 'Kilograms', 'Packets'];
  const storageConditions = ['Room temperature', 'Refrigerated', 'Frozen', 'Insulated warm'];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
        setError('Only JPEG, PNG, or WEBP images are supported.');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError('Image file must be under 5MB.');
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setError(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Validation
    const qty = parseFloat(formData.quantity);
    if (isNaN(qty) || qty <= 0) {
      setError('Please provide a valid surplus food quantity greater than 0.');
      setLoading(false);
      return;
    }

    const deadline = new Date(formData.collection_deadline);
    if (deadline <= new Date()) {
      setError('Collection deadline must be a future date and time.');
      setLoading(false);
      return;
    }

    if (!formData.safety_declaration) {
      setError('You must confirm the Food Safety & Hygiene Declaration before publishing.');
      setLoading(false);
      return;
    }

    try {
      const data = new FormData();
      Object.keys(formData).forEach((key) => {
        data.append(key, formData[key]);
      });

      if (imageFile) {
        data.append('image', imageFile);
      }

      const res = await donationsAPI.create(data);
      if (res.data.success) {
        navigate('/donor/my-donations');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error publishing food donation.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout
      title="Publish Surplus Food Listing"
      subtitle="Provide accurate quantities, temperature storage conditions, and collection deadlines."
    >
      <div className="max-w-4xl mx-auto">
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-8 sm:p-10 border border-surface-border shadow-card space-y-8">
          
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Section 1: Food Overview */}
          <div className="space-y-4">
            <h3 className="font-heading font-bold text-base text-forest border-b border-surface-border pb-2">
              1. Food Description & Category
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-forest mb-1">
                  Food Listing Title *
                </label>
                <input
                  type="text"
                  name="title"
                  required
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. Basmati Rice Pilaf & Roasted Seasonal Vegetables"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border text-xs focus:outline-none focus:border-forest"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-forest mb-1">Category *</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border text-xs bg-white focus:outline-none focus:border-forest"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-forest mb-1">
                Detailed Description & Allergens / Ingredients *
              </label>
              <textarea
                name="description"
                rows="3"
                required
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe preparation context, packaging method, ingredients, allergen warnings, or dietary notes (vegan, gluten-free)..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border text-xs focus:outline-none focus:border-forest"
              />
            </div>
          </div>

          {/* Section 2: Quantity & Storage */}
          <div className="space-y-4">
            <h3 className="font-heading font-bold text-base text-forest border-b border-surface-border pb-2">
              2. Quantity & Temperature Control
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-forest mb-1">Quantity *</label>
                <input
                  type="number"
                  name="quantity"
                  required
                  min="0.5"
                  step="0.5"
                  value={formData.quantity}
                  onChange={handleChange}
                  placeholder="e.g. 50"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border text-xs focus:outline-none focus:border-forest"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-forest mb-1">Unit of Measure *</label>
                <select
                  name="unit"
                  value={formData.unit}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border text-xs bg-white focus:outline-none focus:border-forest"
                >
                  {units.map((u) => (
                    <option key={u} value={u}>{u}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-forest mb-1">Storage Condition *</label>
                <select
                  name="storage_condition"
                  value={formData.storage_condition}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border text-xs bg-white focus:outline-none focus:border-forest"
                >
                  {storageConditions.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-forest mb-1">
                  Preparation Date & Time *
                </label>
                <input
                  type="datetime-local"
                  name="preparation_datetime"
                  required
                  value={formData.preparation_datetime}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border text-xs focus:outline-none focus:border-forest"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-forest mb-1">
                  Collection Deadline (Expiry) *
                </label>
                <input
                  type="datetime-local"
                  name="collection_deadline"
                  required
                  min={getMinDatetime()}
                  value={formData.collection_deadline}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border text-xs focus:outline-none focus:border-forest"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Pickup Location */}
          <div className="space-y-4">
            <h3 className="font-heading font-bold text-base text-forest border-b border-surface-border pb-2">
              3. Pickup Location & Address
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-forest mb-1">
                  Precise Pickup Address & Receiving Gate *
                </label>
                <input
                  type="text"
                  name="pickup_address"
                  required
                  value={formData.pickup_address}
                  onChange={handleChange}
                  placeholder="e.g. 742 Evergreen Blvd, Service Dock B, Call Marcus upon arrival"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-surface-border text-xs focus:outline-none focus:border-forest"
                />
                <span className="text-[11px] text-ink-muted mt-1 block">
                  🔒 Kept strictly private until you approve an NGO's collection request.
                </span>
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
          </div>

          {/* Section 4: Food Photograph */}
          <div className="space-y-3">
            <h3 className="font-heading font-bold text-base text-forest border-b border-surface-border pb-2">
              4. Food Photograph
            </h3>
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <label className="flex items-center space-x-2 px-5 py-3 rounded-xl border-2 border-dashed border-sage/60 hover:border-forest cursor-pointer bg-cream/40 transition-colors">
                <Upload className="w-4 h-4 text-forest" />
                <span className="text-xs font-bold text-forest">Upload Food Photo</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>

              {imagePreview ? (
                <div className="relative w-24 h-20 rounded-xl overflow-hidden border border-surface-border">
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => { setImageFile(null); setImagePreview(null); }}
                    className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-0.5 text-[10px]"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <span className="text-[11px] text-ink-muted">
                  Optional. If omitted, high-resolution authentic {formData.category} photography will be displayed.
                </span>
              )}
            </div>
          </div>

          {/* Section 5: Mandatory Food Safety Declaration */}
          <div className="p-6 rounded-2xl bg-sage-light/40 border border-sage/40 space-y-3">
            <div className="flex items-start space-x-3">
              <input
                type="checkbox"
                id="safety_declaration"
                name="safety_declaration"
                required
                checked={formData.safety_declaration}
                onChange={handleChange}
                className="mt-1 w-4 h-4 rounded text-forest focus:ring-forest border-surface-border"
              />
              <label htmlFor="safety_declaration" className="text-xs text-forest/90 leading-relaxed cursor-pointer">
                <strong>Mandatory Food Safety Declaration:</strong> I certify that this surplus food was prepared under licensed hygienic standards, unadulterated, kept continuously at designated storage temperatures, and is suitable for human consumption before the stated collection deadline.
              </label>
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex items-center justify-end space-x-4 pt-4 border-t border-surface-border">
            <button
              type="button"
              onClick={() => navigate('/donor/my-donations')}
              className="px-6 py-2.5 rounded-xl border border-surface-border text-xs font-bold text-ink hover:bg-cream"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-3 rounded-xl bg-forest text-white text-xs font-bold hover:bg-forest-dark shadow-subtle flex items-center space-x-2"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{loading ? 'Publishing...' : 'Publish Food Donation'}</span>
            </button>
          </div>

        </form>
      </div>
    </DashboardLayout>
  );
};

export default AddDonationPage;
