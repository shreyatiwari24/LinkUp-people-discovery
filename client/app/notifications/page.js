'use client';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Link from 'next/link';
import { fetchNotifications, markAsRead, markAllAsRead } from '../../store/slices/notificationSlice';
import { useAuth } from '../../hooks/useAuth';
import LoadingSkeleton from '../../components/LoadingSkeleton';

export default function NotificationsPage() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const dispatch = useDispatch();
  const { notifications, unreadCount, loading } = useSelector((state) => state.notification);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchNotifications());
    }
  }, [isAuthenticated, dispatch]);

  const handleMarkAllRead = () => {
    if (unreadCount > 0) {
      dispatch(markAllAsRead());
    }
  };

  const handleNotificationClick = (notification) => {
    if (!notification.read) {
      dispatch(markAsRead(notification._id));
    }
  };

  if (authLoading || (loading && notifications.length === 0)) {
    return <div className="max-w-3xl mx-auto mt-10"><LoadingSkeleton /></div>;
  }

  return (
    <div className="max-w-3xl mx-auto mt-8 px-4 pb-12">
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-primary-50 mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-extrabold text-gray-900 flex items-center gap-2">
          <span className="text-3xl">🔔</span> Notifications
        </h1>
        {unreadCount > 0 && (
          <button 
            onClick={handleMarkAllRead}
            className="text-sm font-bold text-primary-600 bg-primary-50 hover:bg-primary-100 px-4 py-2 rounded-full transition-colors shadow-sm"
          >
            Mark all as read
          </button>
        )}
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-primary-50 overflow-hidden">
        {notifications.length > 0 ? (
          <div className="divide-y divide-primary-50">
            {notifications.map((notification) => (
              <div 
                key={notification._id} 
                onClick={() => handleNotificationClick(notification)}
                className={`p-5 sm:px-8 hover:bg-gray-50 transition-colors cursor-pointer flex gap-4 group ${!notification.read ? 'bg-primary-50/40 border-l-4 border-l-primary-500' : 'border-l-4 border-l-transparent'}`}
              >
                <Link href={`/profile/${notification.sender._id}`} onClick={(e) => e.stopPropagation()}>
                  <div className="w-14 h-14 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold overflow-hidden flex-shrink-0 border-2 border-transparent group-hover:border-primary-200 transition-all">
                    {notification.sender.profileImage ? (
                      <img src={notification.sender.profileImage} alt={notification.sender.name} className="w-full h-full object-cover" />
                    ) : (
                      notification.sender.name.charAt(0).toUpperCase()
                    )}
                  </div>
                </Link>
                <div className="flex-grow pt-1">
                  <p className="text-sm text-gray-800 leading-relaxed">
                    <Link href={`/profile/${notification.sender._id}`} onClick={(e) => e.stopPropagation()} className="font-bold hover:text-primary-600 transition-colors">
                      {notification.sender.name}
                    </Link>{' '}
                    {notification.message}
                  </p>
                  <p className="text-xs font-medium text-gray-500 mt-1.5 flex items-center gap-1">
                    <span>🕒</span> {new Date(notification.createdAt).toLocaleDateString()} at {new Date(notification.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </p>
                </div>
                {!notification.read && (
                  <div className="flex-shrink-0 flex items-center justify-center">
                    <div className="w-3 h-3 bg-primary-500 rounded-full shadow-sm shadow-primary-200"></div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="p-16 text-center flex flex-col items-center">
            <span className="text-6xl mb-4 text-gray-200">📭</span>
            <p className="text-gray-500 font-medium text-lg">You don't have any notifications.</p>
          </div>
        )}
      </div>
    </div>
  );
}
