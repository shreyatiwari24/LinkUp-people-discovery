'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { useAuth } from '../../../hooks/useAuth';
import api from '../../../services/api';
import { setUser } from '../../../store/slices/authSlice';
import LoadingSkeleton from '../../../components/LoadingSkeleton';

export default function EditProfile() {
  const { user, loading, isAuthenticated } = useAuth();
  const router = useRouter();
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    college: '',
    company: '',
    city: '',
    experience: '',
    profileImage: '',
    skills: '',
    interests: '',
  });
  
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        bio: user.bio || '',
        college: user.college || '',
        company: user.company || '',
        city: user.city || '',
        experience: user.experience || '',
        profileImage: user.profileImage || '',
        skills: user.skills ? user.skills.join(', ') : '',
        interests: user.interests ? user.interests.join(', ') : '',
      });
    }
  }, [user]);

  if (loading || !isAuthenticated) {
    return <div className="max-w-4xl mx-auto mt-10"><LoadingSkeleton /></div>;
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setError('');
    setSuccess('');

    try {
      // Convert comma separated strings to arrays
      const skillsArray = formData.skills.split(',').map(s => s.trim()).filter(s => s);
      const interestsArray = formData.interests.split(',').map(i => i.trim()).filter(i => i);

      const dataToSubmit = {
        ...formData,
        skills: skillsArray,
        interests: interestsArray,
      };

      const res = await api.patch('/users/me', dataToSubmit);
      
      if (res.data.success) {
        dispatch(setUser(res.data.data.user));
        setSuccess('Profile updated successfully!');
        setTimeout(() => {
          router.push(`/profile/${user._id}`);
        }, 1500);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto mt-8 px-4 pb-12">
      <div className="bg-white rounded-3xl shadow-sm border border-primary-50 p-8 hover:shadow-md hover:border-primary-100 transition-all">
        <h1 className="text-2xl font-extrabold text-gray-900 mb-8 flex items-center gap-2">
          <span className="text-3xl">✏️</span> Edit Profile
        </h1>
        
        {error && <div className="bg-red-50 border border-red-100 text-red-700 font-medium p-4 rounded-xl mb-6">{error}</div>}
        {success && <div className="bg-green-50 border border-green-100 text-green-700 font-medium p-4 rounded-xl mb-6">{success}</div>}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Name</label>
              <input type="text" name="name" value={formData.name} onChange={handleChange} required
                className="block w-full rounded-xl border-gray-200 shadow-sm focus:border-transparent focus:ring-2 focus:ring-primary-500 px-4 py-3 border bg-gray-50/50 hover:bg-white transition-colors" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Profile Image URL</label>
              <input type="url" name="profileImage" value={formData.profileImage} onChange={handleChange}
                className="block w-full rounded-xl border-gray-200 shadow-sm focus:border-transparent focus:ring-2 focus:ring-primary-500 px-4 py-3 border bg-gray-50/50 hover:bg-white transition-colors" placeholder="https://..." />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Bio</label>
            <textarea name="bio" rows="3" value={formData.bio} onChange={handleChange}
              className="block w-full rounded-xl border-gray-200 shadow-sm focus:border-transparent focus:ring-2 focus:ring-primary-500 px-4 py-3 border bg-gray-50/50 hover:bg-white transition-colors" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">College</label>
              <input type="text" name="college" value={formData.college} onChange={handleChange}
                className="block w-full rounded-xl border-gray-200 shadow-sm focus:border-transparent focus:ring-2 focus:ring-primary-500 px-4 py-3 border bg-gray-50/50 hover:bg-white transition-colors" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Company</label>
              <input type="text" name="company" value={formData.company} onChange={handleChange}
                className="block w-full rounded-xl border-gray-200 shadow-sm focus:border-transparent focus:ring-2 focus:ring-primary-500 px-4 py-3 border bg-gray-50/50 hover:bg-white transition-colors" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">City</label>
              <input type="text" name="city" value={formData.city} onChange={handleChange}
                className="block w-full rounded-xl border-gray-200 shadow-sm focus:border-transparent focus:ring-2 focus:ring-primary-500 px-4 py-3 border bg-gray-50/50 hover:bg-white transition-colors" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Experience</label>
            <textarea name="experience" rows="3" value={formData.experience} onChange={handleChange}
              className="block w-full rounded-xl border-gray-200 shadow-sm focus:border-transparent focus:ring-2 focus:ring-primary-500 px-4 py-3 border bg-gray-50/50 hover:bg-white transition-colors" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Skills (comma separated)</label>
            <input type="text" name="skills" value={formData.skills} onChange={handleChange}
              className="block w-full rounded-xl border-gray-200 shadow-sm focus:border-transparent focus:ring-2 focus:ring-primary-500 px-4 py-3 border bg-gray-50/50 hover:bg-white transition-colors" placeholder="React, Node.js, C++" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Interests (comma separated)</label>
            <input type="text" name="interests" value={formData.interests} onChange={handleChange}
              className="block w-full rounded-xl border-gray-200 shadow-sm focus:border-transparent focus:ring-2 focus:ring-primary-500 px-4 py-3 border bg-gray-50/50 hover:bg-white transition-colors" placeholder="DSA, Web Development" />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" onClick={() => router.back()} className="px-6 py-3 border-2 border-gray-200 rounded-full text-sm font-bold text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all">
              Cancel
            </button>
            <button type="submit" disabled={isSaving} className={`px-6 py-3 border border-transparent rounded-full shadow-sm text-sm font-bold text-white transition-all ${isSaving ? 'bg-primary-300' : 'bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 shadow-md shadow-primary-500/30'} focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transform hover:scale-[1.02]`}>
              {isSaving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
