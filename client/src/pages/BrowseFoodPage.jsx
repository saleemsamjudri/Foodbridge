import React, { useState, useEffect } from 'react';
import { donationsAPI } from '../services/api';
import FoodCard from '../components/FoodCard';
import { Search, Filter, SlidersHorizontal, ArrowUpDown, RefreshCw, UtensilsCrossed } from 'lucide-react';

const BrowseFoodPage = () => {
  const [donations, setDonations] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 9, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  // Filters state
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [city, setCity] = useState('all');
  const [storage, setStorage] = useState('all');
  const [status, setStatus] = useState('available');
  const [sort, setSort] = useState('newest');

  const categories = ['all', 'Cooked meals', 'Fruits', 'Vegetables', 'Bakery', 'Packaged food', 'Other'];
  const cities = ['all', 'Bengaluru', 'Mumbai', 'Delhi NCR', 'Hyderabad', 'Pune', 'Chennai', 'Kolkata'];
  const storageConditions = ['all', 'Room temperature', 'Refrigerated', 'Frozen', 'Insulated warm'];

  const fetchDonations = async (page = 1) => {
    setLoading(true);
    try {
      const res = await donationsAPI.getAll({
        search,
        category,
        city,
        storage,
        status,
        sort,
        page,
        limit: 9
      });

      if (res.data.success) {
        setDonations(res.data.data);
        setPagination(res.data.pagination);
      }
    } catch (err) {
      console.error('Error fetching donations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonations(1);
  }, [category, city, storage, status, sort]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchDonations(1);
  };

  const handleResetFilters = () => {
    setSearch('');
    setCategory('all');
    setCity('all');
    setStorage('all');
    setStatus('available');
    setSort('newest');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Page Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center space-x-1 text-xs font-bold uppercase tracking-wider text-sage">
          <span>Surplus Redistribution</span>
        </div>
        <h1 className="font-heading font-extrabold text-3xl sm:text-4xl text-forest">
          Browse Surplus Food Listings
        </h1>
        <p className="text-sm text-ink-muted max-w-2xl">
          Discover available, high-quality surplus meals, fresh produce, and bakery goods donated by local hospitality and catering organizations.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-5 rounded-2xl border border-surface-border shadow-subtle space-y-4">
        
        {/* Search input */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by food name, description, or keyword..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-surface-border text-xs focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest transition-all"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-forest text-white text-xs font-bold hover:bg-forest-dark transition-colors flex items-center space-x-1.5"
          >
            <span>Search</span>
          </button>
        </form>

        {/* Filter Row */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2 border-t border-surface-border/60">
          
          {/* Category Filter */}
          <div>
            <label className="block text-[11px] font-bold text-ink-muted uppercase mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full py-2 px-3 rounded-lg border border-surface-border text-xs bg-white text-ink focus:outline-none focus:border-forest"
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c === 'all' ? 'All Categories' : c}</option>
              ))}
            </select>
          </div>

          {/* City Filter */}
          <div>
            <label className="block text-[11px] font-bold text-ink-muted uppercase mb-1">City</label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full py-2 px-3 rounded-lg border border-surface-border text-xs bg-white text-ink focus:outline-none focus:border-forest"
            >
              {cities.map((c) => (
                <option key={c} value={c}>{c === 'all' ? 'All Cities' : c}</option>
              ))}
            </select>
          </div>

          {/* Storage Condition */}
          <div>
            <label className="block text-[11px] font-bold text-ink-muted uppercase mb-1">Storage Condition</label>
            <select
              value={storage}
              onChange={(e) => setStorage(e.target.value)}
              className="w-full py-2 px-3 rounded-lg border border-surface-border text-xs bg-white text-ink focus:outline-none focus:border-forest"
            >
              {storageConditions.map((s) => (
                <option key={s} value={s}>{s === 'all' ? 'All Storage' : s}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-[11px] font-bold text-ink-muted uppercase mb-1">Availability</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full py-2 px-3 rounded-lg border border-surface-border text-xs bg-white text-ink focus:outline-none focus:border-forest"
            >
              <option value="available">Available Now</option>
              <option value="reserved">Reserved</option>
              <option value="completed">Completed</option>
              <option value="all">All Statuses</option>
            </select>
          </div>

          {/* Sorting */}
          <div>
            <label className="block text-[11px] font-bold text-ink-muted uppercase mb-1">Sort By</label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full py-2 px-3 rounded-lg border border-surface-border text-xs bg-white text-ink focus:outline-none focus:border-forest"
            >
              <option value="newest">Recently Listed</option>
              <option value="deadline_asc">Closing Soonest</option>
              <option value="quantity_desc">Highest Quantity</option>
            </select>
          </div>

        </div>

        {/* Clear Filters row */}
        <div className="flex items-center justify-between text-xs pt-1">
          <span className="text-ink-muted font-medium">
            Found <strong>{pagination.total}</strong> surplus food listings
          </span>
          <button
            onClick={handleResetFilters}
            className="text-sage hover:text-forest flex items-center space-x-1 underline font-semibold"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Reset Filters</span>
          </button>
        </div>
      </div>

      {/* Food Listings Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-96 bg-white rounded-2xl animate-pulse border border-surface-border" />
          ))}
        </div>
      ) : donations.length === 0 ? (
        <div className="bg-white rounded-2xl border border-surface-border p-16 text-center space-y-4">
          <UtensilsCrossed className="w-12 h-12 text-sage mx-auto" />
          <h3 className="font-heading font-bold text-lg text-forest">No food listings found</h3>
          <p className="text-xs text-ink-muted max-w-md mx-auto">
            We couldn't find any donations matching your chosen filter criteria. Try adjusting your city, category, or search term.
          </p>
          <button
            onClick={handleResetFilters}
            className="px-5 py-2.5 rounded-xl bg-forest text-white text-xs font-bold hover:bg-forest-dark"
          >
            Show All Available Food
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {donations.map((donation) => (
            <FoodCard key={donation.id} donation={donation} />
          ))}
        </div>
      )}

      {/* Pagination Bar */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center space-x-2 pt-6">
          {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => fetchDonations(p)}
              className={`w-9 h-9 rounded-xl text-xs font-bold transition-colors ${
                pagination.page === p
                  ? 'bg-forest text-white shadow-subtle'
                  : 'bg-white border border-surface-border text-ink hover:bg-cream'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}

    </div>
  );
};

export default BrowseFoodPage;
