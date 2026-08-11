'use client';
import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';
import api from '../services/api';
import { fetchConnections, fetchRequests, fetchSentRequests } from '../store/slices/connectionSlice';

export default function ConnectionButton({ targetUserId, initialStatus = null, connectionId = null }) {
  const { connections, sentRequests, receivedRequests } = useSelector((state) => state.connection);

  const [status, setStatus] = useState(initialStatus); // null, 'pending_sent', 'pending_received', 'accepted'
  const [connId, setConnId] = useState(connectionId);
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();

  useEffect(() => {
    if (initialStatus) {
      setStatus(initialStatus);
      setConnId(connectionId);
    } else {
      const isConnected = connections.find(c => c.user._id === targetUserId);
      if (isConnected) {
        setStatus('accepted');
        setConnId(isConnected._id);
        return;
      }
      
      const hasSent = sentRequests.find(c => c.user._id === targetUserId);
      if (hasSent) {
        setStatus('pending_sent');
        setConnId(hasSent._id);
        return;
      }

      const hasReceived = receivedRequests.find(c => c.user._id === targetUserId);
      if (hasReceived) {
        setStatus('pending_received');
        setConnId(hasReceived._id);
        return;
      }
      
      setStatus(null);
      setConnId(null);
    }
  }, [targetUserId, initialStatus, connectionId, connections, sentRequests, receivedRequests]);


  const handleAction = async (actionType) => {
    setLoading(true);
    try {
      if (actionType === 'send') {
        const res = await api.post(`/connections/${targetUserId}`);
        setStatus('pending_sent');
        setConnId(res.data.data.connection._id);
        dispatch(fetchSentRequests());
        toast.success('Connection request sent');
      } else if (actionType === 'accept') {
        await api.patch(`/connections/${connId}/accept`);
        setStatus('accepted');
        dispatch(fetchRequests());
        dispatch(fetchConnections());
        toast.success('Connection accepted');
      } else if (actionType === 'reject') {
        await api.patch(`/connections/${connId}/reject`);
        setStatus(null);
        setConnId(null);
        dispatch(fetchRequests());
        toast.success('Connection request rejected');
      } else if (actionType === 'remove' || actionType === 'cancel') {
        await api.delete(`/connections/${connId}`);
        setStatus(null);
        setConnId(null);
        if (actionType === 'remove') {
          dispatch(fetchConnections());
          toast.success('Connection removed');
        }
        if (actionType === 'cancel') {
          dispatch(fetchSentRequests());
          toast.success('Connection request cancelled');
        }
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Action failed');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <button disabled className="px-5 py-2 bg-gray-100 text-gray-400 rounded-full text-sm font-semibold w-full sm:w-auto">Wait...</button>;
  }

  switch (status) {
    case 'accepted':
      return (
        <button onClick={() => handleAction('remove')} className="px-5 py-2 border-2 border-gray-200 text-gray-600 bg-white hover:bg-red-50 hover:text-red-600 hover:border-red-200 rounded-full text-sm font-semibold transition-all w-full sm:w-auto">
          Withdraw Connection
        </button>
      );
    case 'pending_sent':
      return (
        <button onClick={() => handleAction('cancel')} className="px-5 py-2 border-2 border-gray-200 text-gray-600 bg-gray-50 hover:bg-gray-100 hover:text-gray-800 rounded-full text-sm font-semibold transition-all w-full sm:w-auto">
          Cancel Request
        </button>
      );
    case 'pending_received':
      return (
        <div className="flex space-x-2 w-full sm:w-auto">
          <button onClick={() => handleAction('accept')} className="flex-1 sm:flex-none px-5 py-2 bg-primary-500 text-white hover:bg-primary-600 hover:shadow-md hover:shadow-primary-200 rounded-full text-sm font-semibold transition-all">
            Accept
          </button>
          <button onClick={() => handleAction('reject')} className="flex-1 sm:flex-none px-5 py-2 border-2 border-gray-200 text-gray-600 bg-white hover:bg-gray-50 rounded-full text-sm font-semibold transition-all">
            Reject
          </button>
        </div>
      );
    default:
      return (
        <button onClick={() => handleAction('send')} className="px-5 py-2 bg-primary-500 text-white hover:bg-primary-600 hover:shadow-md hover:shadow-primary-200 rounded-full text-sm font-semibold transition-all w-full sm:w-auto">
          Connect
        </button>
      );
  }
}
