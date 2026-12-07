import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import DashboardLayout from '../../layouts/DashboardLayout';
import {
  Users,
  Building,
  Package,
  FileCheck,
  AlertTriangle,
  TrendingUp,
  Award,
  ArrowRight
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

const COLORS = ['#183D32', '#36765B', '#E99A55', '#D99B26', '#87A330', '#5B8266'];

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await adminAPI.getDashboard();
        if (res.data.success) {
          setData(res.data);
        }
      } catch (err) {
        console.error('Error loading admin dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Platform Administration Console" subtitle="System Analytics & Verification Center">
        <div className="p-16 text-center text-xs text-ink-muted">Loading system metrics...</div>
      </DashboardLayout>
    );
  }

  const { stats, categoryData, monthlyData } = data || {};

  return (
    <DashboardLayout
      title="Platform Administration Console"
      subtitle="Overview of registered users, pending NGO verifications, food redirection volume, and safety reports."
    >
      <div className="space-y-8">
        
        {/* KPI Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          
          <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-subtle flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase text-ink-muted tracking-wider block">
                Total Users
              </span>
              <span className="font-heading font-extrabold text-2xl text-forest mt-1 block">
                {stats?.totalUsers || 0}
              </span>
              <span className="text-[10px] text-ink-subtle">
                {stats?.totalDonors} Donors • {stats?.totalNGOs} NGOs
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-sage-light text-forest flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-subtle flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase text-ink-muted tracking-wider block">
                Pending Verifications
              </span>
              <span className="font-heading font-extrabold text-2xl text-accent-orange mt-1 block">
                {stats?.pendingVerifications || 0}
              </span>
              <Link to="/admin/verifications" className="text-[10px] text-accent-orange font-bold hover:underline">
                Review applications →
              </Link>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-accent-orange flex items-center justify-center">
              <FileCheck className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-subtle flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase text-ink-muted tracking-wider block">
                Completed Rescues
              </span>
              <span className="font-heading font-extrabold text-2xl text-forest mt-1 block">
                {stats?.completedDonations || 0}
              </span>
              <span className="text-[10px] text-ink-subtle">
                {stats?.activeDonations} active listings
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-sage-light text-forest flex items-center justify-center">
              <Package className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-subtle flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase text-ink-muted tracking-wider block">
                Safety Reports
              </span>
              <span className="font-heading font-extrabold text-2xl text-red-600 mt-1 block">
                {stats?.pendingReports || 0}
              </span>
              <Link to="/admin/reports" className="text-[10px] text-red-600 font-bold hover:underline">
                Audit complaints →
              </Link>
            </div>
            <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
          </div>

        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Monthly Trend Bar Chart */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-surface-border shadow-subtle space-y-4">
            <div>
              <h3 className="font-heading font-bold text-base text-forest">
                Monthly Food Rescue Volume (Kg)
              </h3>
              <p className="text-xs text-ink-muted">Redistributed nutritional weight over the last 6 months</p>
            </div>

            <div className="h-64 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData || []}>
                  <XAxis dataKey="month" stroke="#737B74" fontSize={11} />
                  <YAxis stroke="#737B74" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '12px',
                      border: '1px solid #E7E9E3',
                      fontSize: '12px'
                    }}
                  />
                  <Bar dataKey="foodKg" fill="#183D32" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Categories Pie Chart */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-surface-border shadow-subtle space-y-4">
            <div>
              <h3 className="font-heading font-bold text-base text-forest">
                Donations by Category
              </h3>
              <p className="text-xs text-ink-muted">Distribution of surplus food types listed</p>
            </div>

            <div className="h-64 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData || []}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="count"
                  >
                    {(categoryData || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '12px',
                      border: '1px solid #E7E9E3',
                      fontSize: '12px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="flex flex-wrap justify-center gap-2 pt-2">
              {(categoryData || []).map((cat, index) => (
                <div key={cat.name} className="flex items-center space-x-1.5 text-[11px] text-ink-muted">
                  <div
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  />
                  <span>{cat.name} ({cat.count})</span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Admin Quick Action Hub */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link
            to="/admin/verifications"
            className="p-6 rounded-2xl bg-white border border-surface-border hover:border-forest transition-colors shadow-subtle group space-y-2 block"
          >
            <div className="flex items-center justify-between">
              <FileCheck className="w-5 h-5 text-forest" />
              <ArrowRight className="w-4 h-4 text-ink-muted group-hover:translate-x-1 transition-transform" />
            </div>
            <h4 className="font-heading font-bold text-sm text-forest">NGO Verification Center</h4>
            <p className="text-xs text-ink-muted">Approve or reject organization registration documents.</p>
          </Link>

          <Link
            to="/admin/users"
            className="p-6 rounded-2xl bg-white border border-surface-border hover:border-forest transition-colors shadow-subtle group space-y-2 block"
          >
            <div className="flex items-center justify-between">
              <Users className="w-5 h-5 text-forest" />
              <ArrowRight className="w-4 h-4 text-ink-muted group-hover:translate-x-1 transition-transform" />
            </div>
            <h4 className="font-heading font-bold text-sm text-forest">User Governance</h4>
            <p className="text-xs text-ink-muted">Inspect registered accounts and toggle suspension states.</p>
          </Link>

          <Link
            to="/admin/donations"
            className="p-6 rounded-2xl bg-white border border-surface-border hover:border-forest transition-colors shadow-subtle group space-y-2 block"
          >
            <div className="flex items-center justify-between">
              <Package className="w-5 h-5 text-forest" />
              <ArrowRight className="w-4 h-4 text-ink-muted group-hover:translate-x-1 transition-transform" />
            </div>
            <h4 className="font-heading font-bold text-sm text-forest">Platform Listings Audit</h4>
            <p className="text-xs text-ink-muted">Inspect, moderate, or remove reported surplus items.</p>
          </Link>
        </div>

      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
