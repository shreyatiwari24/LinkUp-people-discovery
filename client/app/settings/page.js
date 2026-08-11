'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import api from '../../services/api';
import LoadingSkeleton from '../../components/LoadingSkeleton';

export default function SettingsPage() {
  const { isAuthenticated, loading } = useAuth();
  
  // Since we haven't implemented a GET route for not_interested users in backend,
  // we could just have a generic button that resets ALL "not interested" preferences.
  // This is a simplified approach for Phase 10.
  const [resetting, setResetting] = useState(false);
  const [message, setMessage] = useState('');

  const handleResetPreferences = async () => {
    setResetting(true);
    setMessage('');
    try {
      const res = await api.delete('/recommendations/not-interested/all');
      if (res.data.success) {
        setMessage(`Successfully reset ${res.data.data.deletedCount} skipped recommendations.`);
      }
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to reset preferences.');
    } finally {
      setResetting(false);
    }
  };

  if (loading || !isAuthenticated) {
    return <div className="max-w-4xl mx-auto mt-10"><LoadingSkeleton /></div>;
  }

  return (
    <div className="max-w-3xl mx-auto mt-8 px-4 pb-12">
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-primary-50 mb-8">
        <h1 className="text-2xl font-extrabold text-gray-900 flex items-center gap-2">
          <span className="text-3xl">⚙️</span> Settings
        </h1>
      </div>
      
      <div className="bg-white rounded-3xl shadow-sm border border-primary-50 p-8 hover:shadow-md hover:border-primary-100 transition-all">
        <div className="flex items-start gap-4 mb-6">
          <div className="w-12 h-12 bg-primary-50 rounded-2xl flex items-center justify-center flex-shrink-0">
            <span className="text-2xl">🔄</span>
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Recommendation Preferences</h2>
            <p className="text-gray-600 text-sm leading-relaxed">
              If you have skipped or marked people as "Not Interested" in your recommendations, 
              you can reset those preferences here to see them again.
            </p>
          </div>
        </div>
        
        {message && (
          <div className={`p-4 mb-6 text-sm font-medium rounded-xl ${message.includes('Failed') ? 'bg-red-50 text-red-700 border border-red-100' : 'bg-green-50 text-green-700 border border-green-100'}`}>
            {message}
          </div>
        )}

        <button 
          onClick={handleResetPreferences}
          disabled={resetting}
          className="px-6 py-3 border-2 border-gray-200 rounded-full text-sm font-bold text-gray-700 hover:bg-gray-50 hover:border-gray-300 disabled:opacity-50 transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
        >
          {resetting ? 'Resetting...' : 'Reset Skipped Recommendations'}
        </button>
      </div>
    </div>
  );
}
