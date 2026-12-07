import React, { useState, useEffect } from 'react';
import { notificationsAPI } from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { Bell, Check, Clock, CheckCheck, Trash2 } from 'lucide-react';

const NotificationsPage = () => {
  const { isDonor, isNGO, isAdmin } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const res = await notificationsAPI.getAll();
      if (res.data.success) {
        setNotifications(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await notificationsAPI.markAsRead(id);
      fetchAll();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationsAPI.markAllAsRead();
      fetchAll();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <DashboardLayout
      title="Notifications Center"
      subtitle="Activity alerts, request updates, scheduled collection milestones, and verification messages."
    >
      <div className="max-w-4xl space-y-6">
        
        {/* Actions Bar */}
        <div className="bg-white p-4 rounded-2xl border border-surface-border flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Bell className="w-4 h-4 text-forest" />
            <span className="text-xs font-bold text-forest">
              Total Notifications: {notifications.length}
            </span>
          </div>

          {notifications.some((n) => !n.is_read) && (
            <button
              onClick={handleMarkAllRead}
              className="px-4 py-1.5 rounded-lg bg-sage-light text-forest text-xs font-bold hover:bg-sage/20 flex items-center space-x-1.5 transition-colors"
            >
              <CheckCheck className="w-4 h-4" />
              <span>Mark all as read</span>
            </button>
          )}
        </div>

        {/* Notifications List */}
        <div className="bg-white rounded-3xl border border-surface-border shadow-subtle overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-xs text-ink-muted">Loading notifications...</div>
          ) : notifications.length === 0 ? (
            <div className="p-16 text-center space-y-2">
              <Bell className="w-10 h-10 text-sage mx-auto" />
              <p className="text-xs font-bold text-forest">No notifications right now</p>
              <p className="text-[11px] text-ink-muted">When requests or pickups update, you will receive alerts here.</p>
            </div>
          ) : (
            <div className="divide-y divide-surface-border/60">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-6 transition-colors flex items-start justify-between gap-4 ${
                    !n.is_read ? 'bg-sage-light/25' : 'hover:bg-cream/30'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center space-x-2">
                      <h4 className="font-heading font-bold text-sm text-forest">{n.title}</h4>
                      {!n.is_read && (
                        <span className="w-2 h-2 rounded-full bg-accent-orange" />
                      )}
                    </div>
                    <p className="text-xs text-ink/80 leading-relaxed">{n.message}</p>
                    <span className="text-[11px] text-ink-subtle flex items-center space-x-1 pt-1">
                      <Clock className="w-3 h-3" />
                      <span>{new Date(n.created_at).toLocaleString()}</span>
                    </span>
                  </div>

                  {!n.is_read && (
                    <button
                      onClick={() => handleMarkAsRead(n.id)}
                      className="text-xs text-sage font-bold hover:underline flex-shrink-0"
                    >
                      Mark read
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </DashboardLayout>
  );
};

export default NotificationsPage;
