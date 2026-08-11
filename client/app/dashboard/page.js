'use client';
import { useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useDispatch, useSelector } from 'react-redux';
import Link from 'next/link';
import LoadingSkeleton from '../../components/LoadingSkeleton';
import ConnectionButton from '../../components/ConnectionButton';
import api from '../../services/api';
import { fetchRecommendations, removeRecommendation } from '../../store/slices/recommendationSlice';
import { fetchRequests, fetchConnections } from '../../store/slices/connectionSlice';

export default function Dashboard() {
  const { user, loading, isAuthenticated } = useAuth();
  const dispatch = useDispatch();
  
  const { recommendations, loading: recLoading } = useSelector(state => state.recommendation);
  const { receivedRequests, connections } = useSelector(state => state.connection);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchRecommendations());
      dispatch(fetchRequests());
      dispatch(fetchConnections());
    }
  }, [isAuthenticated, dispatch]);

  const handleNotInterested = async (targetUserId) => {
    try {
      await api.post(`/recommendations/${targetUserId}/not-interested`);
      dispatch(removeRecommendation(targetUserId));
    } catch (err) {
      console.error('Failed to mark not interested', err);
    }
  };

  if (loading || !isAuthenticated) {
    return (
      <div className="max-w-2xl mx-auto mt-10">
        <LoadingSkeleton />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto mt-6 px-4 pb-12">
      {/* Profile Summary Banner */}
      <div className="bg-white rounded-2xl shadow-sm border border-primary-100 p-6 mb-6 flex flex-col sm:flex-row items-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary-50 rounded-full -mr-16 -mt-16 blur-2xl"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-primary-100 rounded-full -ml-12 -mb-12 blur-xl opacity-50"></div>
        
        <div className="w-20 h-20 rounded-full bg-primary-100 border-4 border-white shadow-sm flex items-center justify-center text-primary-700 font-bold text-2xl overflow-hidden flex-shrink-0 z-10">
          {user?.profileImage ? (
            <img src={user.profileImage} alt={user?.name} className="w-full h-full object-cover" />
          ) : (
            user?.name?.charAt(0).toUpperCase()
          )}
        </div>
        
        <div className="text-center sm:text-left z-10">
          <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.name.split(' ')[0]}!</h1>
          <p className="text-gray-600 mt-1">{user?.college || user?.company || 'Ready to connect?'}</p>
          <div className="flex items-center gap-4 mt-3 justify-center sm:justify-start">
            <Link href="/connections" className="text-sm font-medium text-gray-700 hover:text-primary-600">
              <span className="text-primary-600 font-bold mr-1">{connections.length}</span> Connections
            </Link>
            <span className="text-gray-300">|</span>
            <Link href="/connections" className="text-sm font-medium text-gray-700 hover:text-primary-600">
              <span className="text-primary-600 font-bold mr-1">{receivedRequests.length}</span> Requests
            </Link>
          </div>
        </div>
      </div>

      {/* Pending Requests Inline Banner */}
      {receivedRequests.length > 0 && (
        <div className="bg-primary-50 rounded-xl border border-primary-100 p-4 mb-6 shadow-sm">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-sm font-semibold text-primary-900">Pending Requests</h3>
            <Link href="/connections" className="text-xs text-primary-600 hover:underline font-medium">View all</Link>
          </div>
          <div className="space-y-3">
            {receivedRequests.slice(0, 2).map(req => (
              <div key={req._id} className="flex items-center justify-between gap-3 bg-white p-3 rounded-lg border border-primary-50 shadow-sm">
                <Link href={`/profile/${req.user._id}`} className="flex items-center gap-3 overflow-hidden flex-grow">
                  <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 flex-shrink-0 font-bold">
                    {req.user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="truncate">
                    <p className="text-sm font-semibold text-gray-900 truncate">{req.user.name}</p>
                    <p className="text-xs text-gray-500 truncate">{req.user.college || req.user.city || 'LinkUp Member'}</p>
                  </div>
                </Link>
                <ConnectionButton targetUserId={req.user._id} connectionId={req._id} initialStatus="pending_received" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Connections Row */}
      {connections.length > 0 && (
        <div className="mb-8">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-sm font-semibold text-gray-700">Recent Connections</h3>
            <Link href="/connections" className="text-xs text-primary-600 hover:underline font-medium">See all</Link>
          </div>
          <div className="flex overflow-x-auto pb-2 gap-3 hide-scrollbar">
            {connections.slice(0, 8).map(conn => (
              <Link key={conn._id} href={`/profile/${conn.user._id}`} title={conn.user.name} className="flex-shrink-0 flex flex-col items-center gap-1 w-16">
                <div className="w-14 h-14 rounded-full bg-white border-2 border-primary-100 p-0.5 flex items-center justify-center shadow-sm hover:border-primary-400 transition-colors">
                  <div className="w-full h-full rounded-full bg-primary-50 flex items-center justify-center text-primary-700 font-bold overflow-hidden">
                    {conn.user.profileImage ? (
                      <img src={conn.user.profileImage} alt={conn.user.name} className="w-full h-full object-cover" />
                    ) : (
                      conn.user.name.charAt(0).toUpperCase()
                    )}
                  </div>
                </div>
                <span className="text-xs text-gray-600 truncate w-full text-center">{conn.user.name.split(' ')[0]}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Main Feed: People You May Know */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <span>✨</span> People You May Know
        </h2>
        
        {recLoading ? (
          <div className="space-y-4">
            <LoadingSkeleton />
            <LoadingSkeleton />
          </div>
        ) : recommendations.length > 0 ? (
          <div className="space-y-5">
            {recommendations.map((rec) => (
              <div key={rec.user._id} className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-primary-200 transition-all">
                <div className="flex flex-col sm:flex-row gap-4 items-start">
                  <Link href={`/profile/${rec.user._id}`} className="flex-shrink-0 self-center sm:self-start">
                    <div className="w-20 h-20 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-xl overflow-hidden cursor-pointer shadow-sm border-2 border-white ring-1 ring-gray-100">
                      {rec.user.profileImage ? (
                        <img src={rec.user.profileImage} alt={rec.user.name} className="w-full h-full object-cover" />
                      ) : (
                        rec.user.name.charAt(0).toUpperCase()
                      )}
                    </div>
                  </Link>
                  
                  <div className="flex-grow text-center sm:text-left">
                    <Link href={`/profile/${rec.user._id}`}>
                      <h3 className="font-bold text-lg text-gray-900 hover:text-primary-600">{rec.user.name}</h3>
                    </Link>
                    <p className="text-sm text-gray-600 mt-0.5 line-clamp-2">{rec.user.bio || rec.user.college || 'LinkUp Member'}</p>
                    
                    <div className="mt-3 flex flex-wrap gap-2 justify-center sm:justify-start">
                      {rec.matchPercentage && (
                        <span className="text-xs bg-primary-50 text-primary-700 border border-primary-200 px-2.5 py-1 rounded-full font-semibold">
                          {rec.matchPercentage}% Match
                        </span>
                      )}
                      {rec.matchDetails?.slice(0, 3).map((detail, idx) => (
                        <span key={idx} className="text-xs bg-gray-50 text-gray-600 border border-gray-200 px-2.5 py-1 rounded-full flex items-center gap-1">
                          {detail.factor.includes('Connection') ? '👥' : detail.factor.includes('Skill') ? '🛠' : detail.factor.includes('Interest') ? '💡' : '📍'} 
                          {detail.value?.length || detail.value} {detail.factor}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                
                <div className="mt-5 pt-4 border-t border-gray-100 flex gap-3">
                  <div className="flex-grow">
                    <ConnectionButton targetUserId={rec.user._id} />
                  </div>
                  <button 
                    onClick={() => handleNotInterested(rec.user._id)}
                    className="px-4 py-2 border border-gray-200 text-gray-500 bg-white hover:bg-gray-50 hover:text-gray-700 rounded-full text-sm font-semibold transition-colors flex-shrink-0"
                  >
                    Skip
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-gray-500 text-center py-12 bg-white rounded-2xl border border-gray-200 shadow-sm">
            <div className="text-4xl mb-3">🔍</div>
            <p className="font-medium text-gray-900">No new recommendations right now.</p>
            <p className="text-sm mt-1 text-gray-500">Update your profile skills and interests to get better matches.</p>
            <Link href="/profile/edit" className="inline-block mt-4 px-6 py-2 bg-primary-50 text-primary-700 rounded-full text-sm font-semibold hover:bg-primary-100 transition-colors">
              Update Profile
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
