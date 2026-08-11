'use client';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Link from 'next/link';
import { fetchConnections, fetchRequests, fetchSentRequests } from '../../store/slices/connectionSlice';
import { useAuth } from '../../hooks/useAuth';
import ConnectionButton from '../../components/ConnectionButton';
import LoadingSkeleton from '../../components/LoadingSkeleton';

export default function ConnectionsPage() {
  const [activeTab, setActiveTab] = useState('connections'); // connections, requests, sent
  const { isAuthenticated, loading: authLoading } = useAuth();
  const dispatch = useDispatch();
  const { connections, receivedRequests, sentRequests, loading } = useSelector((state) => state.connection);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchConnections());
      dispatch(fetchRequests());
      dispatch(fetchSentRequests());
    }
  }, [isAuthenticated, dispatch]);

  if (authLoading || (loading && connections.length === 0 && receivedRequests.length === 0)) {
    return <div className="max-w-4xl mx-auto mt-10"><LoadingSkeleton /></div>;
  }

  const renderUserCard = (item, type) => {
    const user = item.user;
    let initialStatus = null;
    if (type === 'connections') initialStatus = 'accepted';
    if (type === 'receivedRequests') initialStatus = 'pending_received';
    if (type === 'sentRequests') initialStatus = 'pending_sent';

    return (
      <div key={item._id} className="bg-white p-5 rounded-2xl shadow-sm border border-primary-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:shadow-md hover:border-primary-200 transition-all group">
        <div className="flex items-center space-x-4">
          <Link href={`/profile/${user._id}`}>
            <div className="w-14 h-14 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold overflow-hidden cursor-pointer border-2 border-transparent group-hover:border-primary-200 transition-all">
              {user.profileImage ? (
                <img src={user.profileImage} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                user.name.charAt(0).toUpperCase()
              )}
            </div>
          </Link>
          <div>
            <Link href={`/profile/${user._id}`}>
              <h3 className="text-base font-bold text-gray-900 cursor-pointer hover:text-primary-600 transition-colors">{user.name}</h3>
            </Link>
            <p className="text-sm text-gray-500 font-medium">{user.college || user.company || 'Member'}</p>
          </div>
        </div>
        <div className="w-full sm:w-auto">
          <ConnectionButton targetUserId={user._id} initialStatus={initialStatus} connectionId={item._id} />
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto mt-8 px-4 pb-12">
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-primary-50 mb-8">
        <h1 className="text-2xl font-extrabold text-gray-900 flex items-center gap-2 mb-6">
          <span className="text-3xl">🤝</span> Manage Connections
        </h1>
        
        {/* Tabs */}
        <div className="flex border-b border-gray-100 overflow-x-auto hide-scrollbar">
          <button 
            onClick={() => setActiveTab('connections')} 
            className={`py-3 px-6 text-sm font-bold border-b-2 whitespace-nowrap transition-colors ${activeTab === 'connections' ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:text-primary-500 hover:bg-primary-50/50'}`}
          >
            My Connections ({connections.length})
          </button>
          <button 
            onClick={() => setActiveTab('requests')} 
            className={`py-3 px-6 text-sm font-bold border-b-2 flex items-center whitespace-nowrap transition-colors ${activeTab === 'requests' ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:text-primary-500 hover:bg-primary-50/50'}`}
          >
            Received Requests 
            {receivedRequests.length > 0 && (
              <span className="ml-2 bg-primary-500 text-white py-0.5 px-2 rounded-full text-xs shadow-sm">{receivedRequests.length}</span>
            )}
          </button>
          <button 
            onClick={() => setActiveTab('sent')} 
            className={`py-3 px-6 text-sm font-bold border-b-2 whitespace-nowrap transition-colors ${activeTab === 'sent' ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:text-primary-500 hover:bg-primary-50/50'}`}
          >
            Sent Requests
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="space-y-4">
        {activeTab === 'connections' && (
          connections.length > 0 
            ? connections.map(c => renderUserCard(c, 'connections'))
            : <div className="text-center py-12 bg-white rounded-3xl border border-primary-50 text-gray-500 shadow-sm flex flex-col items-center"><span className="text-4xl mb-3">👋</span><span className="font-medium text-lg text-gray-700">You don't have any connections yet.</span><span className="text-sm mt-1">Start discovering people to connect with!</span></div>
        )}
        
        {activeTab === 'requests' && (
          receivedRequests.length > 0 
            ? receivedRequests.map(r => renderUserCard(r, 'receivedRequests'))
            : <div className="text-center py-12 bg-white rounded-3xl border border-primary-50 text-gray-500 shadow-sm flex flex-col items-center"><span className="text-4xl mb-3">📬</span><span className="font-medium text-lg text-gray-700">No pending requests.</span><span className="text-sm mt-1">You're all caught up!</span></div>
        )}
        
        {activeTab === 'sent' && (
          sentRequests.length > 0 
            ? sentRequests.map(s => renderUserCard(s, 'sentRequests'))
            : <div className="text-center py-12 bg-white rounded-3xl border border-primary-50 text-gray-500 shadow-sm flex flex-col items-center"><span className="text-4xl mb-3">✉️</span><span className="font-medium text-lg text-gray-700">You haven't sent any requests.</span></div>
        )}
      </div>
    </div>
  );
}
