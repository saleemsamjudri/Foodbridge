import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import DashboardLayout from '../../layouts/DashboardLayout';
import { Users, Search, ShieldAlert, ShieldCheck, UserX, UserCheck, RefreshCw } from 'lucide-react';

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getUsers({ role: roleFilter, search });
      if (res.data.success) {
        setUsers(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [roleFilter]);

  const handleStatusChange = async (id, newStatus) => {
    const action = newStatus === 'suspended' ? 'suspend' : 'restore';
    if (window.confirm(`Are you sure you want to ${action} this user's account access?`)) {
      try {
        await adminAPI.updateUserStatus(id, { account_status: newStatus });
        fetchUsers();
      } catch (err) {
        alert(err.response?.data?.message || 'Error updating user status.');
      }
    }
  };

  return (
    <DashboardLayout
      title="User Account Governance"
      subtitle="Manage registered donor establishments, NGO personnel, and administrative accounts."
    >
      <div className="space-y-6">
        
        {/* Controls */}
        <div className="bg-white p-4 rounded-2xl border border-surface-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-ink-muted">Filter Role:</span>
            <div className="flex space-x-1">
              {['all', 'donor', 'ngo', 'admin'].map((r) => (
                <button
                  key={r}
                  onClick={() => setRoleFilter(r)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-colors ${
                    roleFilter === r ? 'bg-forest text-white' : 'bg-cream text-ink-muted hover:text-forest'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); fetchUsers(); }}
            className="flex items-center space-x-2 w-full sm:w-72"
          >
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
              <input
                type="text"
                placeholder="Search user name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-surface-border text-xs focus:outline-none focus:border-forest"
              />
            </div>
            <button
              type="submit"
              className="px-3 py-1.5 rounded-lg bg-forest text-white text-xs font-bold"
            >
              Search
            </button>
          </form>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-3xl border border-surface-border shadow-subtle overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-xs text-ink-muted">Loading user accounts...</div>
          ) : users.length === 0 ? (
            <div className="p-16 text-center space-y-2">
              <Users className="w-10 h-10 text-sage mx-auto" />
              <p className="text-xs font-bold text-forest">No accounts found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-cream/60 border-b border-surface-border uppercase text-[10px] font-bold text-ink-muted tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Full Name & Email</th>
                    <th className="px-6 py-4">Role</th>
                    <th className="px-6 py-4">Organization</th>
                    <th className="px-6 py-4">Phone</th>
                    <th className="px-6 py-4">Account Status</th>
                    <th className="px-6 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-border/60">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-cream/30">
                      <td className="px-6 py-4">
                        <span className="font-bold text-forest block">{u.full_name}</span>
                        <span className="text-[11px] text-ink-muted block">{u.email}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold capitalize bg-cream border border-surface-border text-forest">
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-ink-muted">
                        {u.organization_name || 'Independent / Personal'}
                      </td>
                      <td className="px-6 py-4 text-ink-muted">{u.phone}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full capitalize ${
                          u.account_status === 'verified'
                            ? 'bg-emerald-100 text-emerald-800'
                            : u.account_status === 'suspended'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {u.account_status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {u.role !== 'admin' && (
                          u.account_status === 'suspended' ? (
                            <button
                              onClick={() => handleStatusChange(u.id, 'verified')}
                              className="px-3 py-1 rounded-lg border border-emerald-300 text-emerald-800 text-xs font-bold hover:bg-emerald-50"
                            >
                              Restore Access
                            </button>
                          ) : (
                            <button
                              onClick={() => handleStatusChange(u.id, 'suspended')}
                              className="px-3 py-1 rounded-lg border border-red-200 text-red-600 text-xs font-bold hover:bg-red-50"
                            >
                              Suspend
                            </button>
                          )
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </DashboardLayout>
  );
};

export default AdminUsersPage;
