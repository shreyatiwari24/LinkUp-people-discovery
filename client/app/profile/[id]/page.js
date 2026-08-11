'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import Link from 'next/link';
import { useAuth } from '../../../hooks/useAuth';
import api from '../../../services/api';
import { setProfileUser, setUserLoading, setUserError } from '../../../store/slices/userSlice';
import LoadingSkeleton from '../../../components/LoadingSkeleton';
import ConnectionButton from '../../../components/ConnectionButton';

export default function Profile() {
  const { id } = useParams();
  const router = useRouter();
  const dispatch = useDispatch();
  
  const { user: currentUser, isAuthenticated, loading: authLoading } = useAuth();
  const { profileUser, onlineUsers, loading: profileLoading, error } = useSelector((state) => state.user);

  const isOwnProfile = currentUser?._id === id;
  const isOnline = onlineUsers.includes(id);

  const [connectionPath, setConnectionPath] = useState(null);
  const [distanceLoading, setDistanceLoading] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState(null);
  const [connectionId, setConnectionId] = useState(null);
  const [mutualStats, setMutualStats] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      dispatch(setUserLoading());
      try {
        const res = await api.get(`/users/${id}`);
        if (res.data.success) {
          dispatch(setProfileUser(res.data.data.user));
        }
      } catch (err) {
        dispatch(setUserError(err.response?.data?.message || 'Failed to load profile'));
      }
    };

    const fetchDistance = async () => {
      setDistanceLoading(true);
      try {
        const res = await api.get(`/connections/distance/${id}`);
        if (res.data.success) {
          setConnectionPath(res.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch connection distance', err);
      } finally {
        setDistanceLoading(false);
      }
    };

    const fetchConnectionStatus = async () => {
      try {
        // Check accepted connections
        const connRes = await api.get('/connections');
        const accepted = connRes.data.data.results.find(
          c => c.user._id === id
        );
        if (accepted) {
          setConnectionStatus('accepted');
          setConnectionId(accepted._id);
          return;
        }

        // Check sent requests
        const sentRes = await api.get('/connections/sent');
        const sent = sentRes.data.data.results.find(
          c => c.user._id === id
        );
        if (sent) {
          setConnectionStatus('pending_sent');
          setConnectionId(sent._id);
          return;
        }

        // Check received requests
        const recvRes = await api.get('/connections/requests');
        const recv = recvRes.data.data.results.find(
          c => c.user._id === id
        );
        if (recv) {
          setConnectionStatus('pending_received');
          setConnectionId(recv._id);
          return;
        }

        setConnectionStatus(null);
        setConnectionId(null);
      } catch (err) {
        console.error('Failed to fetch connection status', err);
      }
    };

    const fetchMutualStats = async () => {
      try {
        const res = await api.get(`/users/${id}/mutual`);
        if (res.data.success) {
          setMutualStats(res.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch mutual stats', err);
      }
    };

    if (id && isAuthenticated) {
      fetchProfile();
      if (!isOwnProfile) {
        fetchDistance();
        fetchConnectionStatus();
        fetchMutualStats();
      }
    }
  }, [id, isAuthenticated, isOwnProfile, dispatch]);

  if (authLoading || profileLoading) {
    return <div className="max-w-4xl mx-auto mt-10"><LoadingSkeleton /></div>;
  }

  if (error || !profileUser) {
    return (
      <div className="max-w-4xl mx-auto mt-10 text-center">
        <h2 className="text-2xl font-bold text-gray-900">User not found</h2>
        <p className="mt-2 text-gray-600">{error}</p>
        <button onClick={() => router.push('/dashboard')} className="mt-4 text-primary-600 hover:underline">
          Return to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto mt-8 px-4">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {/* Header/Cover Area */}
        <div className="h-32 bg-gradient-to-r from-primary-400 to-primary-600"></div>
        
        <div className="px-8 pb-8">
          <div className="relative flex justify-between items-end -mt-16 mb-6">
            <div className="w-32 h-32 rounded-full border-4 border-white bg-white overflow-hidden shadow-sm">
              {profileUser.profileImage ? (
                <img src={profileUser.profileImage} alt={profileUser.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-500 text-3xl font-bold">
                  {profileUser.name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            
            <div className="mb-2">
              {isOwnProfile ? (
                <Link href="/profile/edit" className="bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 px-4 py-2 rounded-md text-sm font-medium transition-colors">
                  Edit Profile
                </Link>
              ) : (
                <ConnectionButton
                  targetUserId={id}
                  initialStatus={connectionStatus}
                  connectionId={connectionId}
                />
              )}
            </div>
          </div>

          <div className="mb-6">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">{profileUser.name}</h1>
              {isOnline ? (
                <span className="inline-flex items-center gap-1.5 py-0.5 px-2 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  <span className="w-2 h-2 rounded-full bg-green-500"></span>
                  Online
                </span>
              ) : (
                <span className="text-xs text-gray-500">
                  Last seen: {profileUser.lastSeen ? new Date(profileUser.lastSeen).toLocaleDateString() : 'A while ago'}
                </span>
              )}
            </div>
            {profileUser.bio && <p className="text-gray-600 mt-1">{profileUser.bio}</p>}
            
            <div className="flex flex-wrap gap-x-4 gap-y-2 mt-3 text-sm text-gray-500">
              {profileUser.college && (
                <div className="flex items-center">
                  <span className="mr-1">🎓</span> {profileUser.college}
                </div>
              )}
              {profileUser.company && (
                <div className="flex items-center">
                  <span className="mr-1">💼</span> {profileUser.company}
                </div>
              )}
              {profileUser.city && (
                <div className="flex items-center">
                  <span className="mr-1">📍</span> {profileUser.city}
                </div>
              )}
            </div>
          </div>

          {!isOwnProfile && mutualStats && (
            <div className="mb-6 bg-primary-50 rounded-lg p-4 border border-primary-100 shadow-sm shadow-primary-50">
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-700">
                <div className="flex items-center gap-1.5">
                  <span className="text-lg">👥</span> 
                  <span className="font-semibold text-primary-900">{mutualStats.mutualConnections.count}</span> Mutual connections
                </div>
                <span className="text-gray-300 hidden sm:inline">|</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-lg">🛠</span> 
                  <span className="font-semibold text-primary-900">{mutualStats.commonSkills.count}</span> Common skills
                </div>
                <span className="text-gray-300 hidden sm:inline">|</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-lg">💡</span> 
                  <span className="font-semibold text-primary-900">{mutualStats.commonInterests.count}</span> Common interests
                </div>
              </div>
            </div>
          )}

          <hr className="border-gray-100 my-6" />

          {/* Connection Path */}
          {!isOwnProfile && connectionPath && connectionPath.distance > 0 && (
            <div className="mb-8 bg-gray-50 rounded-lg p-4 border border-gray-100">
              <h3 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"></path></svg>
                {connectionPath.distance === 1 ? '1st-degree connection' : 
                 connectionPath.distance === 2 ? '2nd-degree connection' :
                 connectionPath.distance === 3 ? '3rd-degree connection' : 
                 `${connectionPath.distance}th-degree connection`}
              </h3>
              
              <div className="flex items-center flex-wrap gap-2 text-sm text-gray-600">
                {connectionPath.path.map((node, index) => (
                  <span key={node._id} className="flex items-center gap-2">
                    {index > 0 && <span className="text-gray-400">→</span>}
                    <Link href={`/profile/${node._id}`} className={`font-medium ${node._id === currentUser._id || node._id === id ? 'text-gray-900' : 'text-primary-600 hover:underline'}`}>
                      {node._id === currentUser._id ? 'You' : node.name.split(' ')[0]}
                    </Link>
                  </span>
                ))}
              </div>
            </div>
          )}

          {!isOwnProfile && connectionPath && connectionPath.distance === -1 && (
            <div className="mb-8 bg-gray-50 rounded-lg p-4 border border-gray-100">
              <p className="text-sm text-gray-500">Not within your extended network yet.</p>
            </div>
          )}

          {/* Sections */}
          <div className="space-y-8">
            {profileUser.experience && profileUser.experience.trim() !== '' && (
              <section>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Experience</h3>
                <p className="text-gray-700 whitespace-pre-wrap">{profileUser.experience}</p>
              </section>
            )}

            {((profileUser.skills && profileUser.skills.some(s => s.trim() !== '')) || 
              (profileUser.interests && profileUser.interests.some(i => i.trim() !== ''))) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {profileUser.skills && profileUser.skills.some(s => s.trim() !== '') && (
                  <section>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Skills</h3>
                    <div className="flex flex-wrap gap-2">
                      {profileUser.skills.filter(s => s.trim() !== '').map((skill, index) => (
                        <span key={index} className="bg-primary-50 text-primary-700 px-3 py-1 rounded-full text-sm font-medium">
                          {skill.trim()}
                        </span>
                      ))}
                    </div>
                  </section>
                )}

                {profileUser.interests && profileUser.interests.some(i => i.trim() !== '') && (
                  <section>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Interests</h3>
                    <div className="flex flex-wrap gap-2">
                      {profileUser.interests.filter(i => i.trim() !== '').map((interest, index) => (
                        <span key={index} className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm font-medium">
                          {interest.trim()}
                        </span>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
