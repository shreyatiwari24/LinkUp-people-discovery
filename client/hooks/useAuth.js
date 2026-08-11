'use client';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter, usePathname } from 'next/navigation';
import api from '../services/api';
import { setUser, setAuthError, setAuthLoading } from '../store/slices/authSlice';

export const useAuth = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, loading, token } = useSelector((state) => state.auth);

  useEffect(() => {
    const fetchUser = async () => {
      if (!token) {
        dispatch(setAuthLoading(false));
        return;
      }

      try {
        const res = await api.get('/auth/me');
        if (res.data.success) {
          dispatch(setUser(res.data.data.user));
        }
      } catch (err) {
        console.error('Auth error:', err);
        dispatch(setAuthError('Authentication failed'));
      }
    };

    if (!user && loading) {
      fetchUser();
    }
  }, [dispatch, user, loading, token]);

  // Protected route logic
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      // Add routes that don't need auth here
      const publicRoutes = ['/', '/login', '/register'];
      if (!publicRoutes.includes(pathname)) {
        router.push('/login');
      }
    }
  }, [isAuthenticated, loading, pathname, router]);

  return { user, isAuthenticated, loading };
};
