'use client';
import Link from 'next/link';
import { useAuth } from '../hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function LandingPage() {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, router]);

  if (loading) return null;

  return (
    <div className="bg-transparent rounded-lg overflow-hidden">
      <div className="relative pt-24 pb-32 flex content-center items-center justify-center min-h-[75vh] overflow-hidden rounded-3xl mx-4 mt-4 bg-gradient-to-br from-primary-50 via-white to-primary-100 shadow-sm border border-primary-100">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-200 rounded-full -mr-20 -mt-20 blur-3xl opacity-30"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-primary-300 rounded-full -ml-20 -mb-20 blur-3xl opacity-20"></div>
        
        <div className="container relative mx-auto px-4 z-10">
          <div className="items-center flex flex-wrap">
            <div className="w-full lg:w-8/12 px-4 ml-auto mr-auto text-center">
              <div>
                <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight tracking-tight">
                  Find people.<br/>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-primary-400">Build connections.</span>
                </h1>
                <p className="mt-6 text-lg md:text-xl text-gray-600 max-w-2xl mx-auto">
                  Discover people based on shared skills, interests, education and connections. Join LinkUp to grow your professional and academic network.
                </p>
                <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
                  <Link href="/register" className="bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 text-white font-bold py-3.5 px-8 rounded-full shadow-lg shadow-primary-500/30 transition-all hover:scale-105">
                    Get Started
                  </Link>
                  <Link href="/login" className="bg-white hover:bg-primary-50 text-gray-800 font-bold py-3.5 px-8 rounded-full border border-gray-200 shadow-sm transition-all hover:scale-105">
                    Login
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="py-20 bg-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="p-8 bg-white rounded-3xl shadow-sm border border-primary-100 hover:shadow-md hover:border-primary-200 transition-all group">
              <div className="w-16 h-16 mx-auto bg-primary-50 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <span className="text-3xl">🔍</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Discover</h3>
              <p className="text-gray-600">Find people with similar skills, interests, and educational backgrounds.</p>
            </div>
            <div className="p-8 bg-white rounded-3xl shadow-sm border border-primary-100 hover:shadow-md hover:border-primary-200 transition-all group">
              <div className="w-16 h-16 mx-auto bg-primary-50 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <span className="text-3xl">🤝</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Connect</h3>
              <p className="text-gray-600">Build meaningful connections and expand your professional network.</p>
            </div>
            <div className="p-8 bg-white rounded-3xl shadow-sm border border-primary-100 hover:shadow-md hover:border-primary-200 transition-all group">
              <div className="w-16 h-16 mx-auto bg-primary-50 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <span className="text-3xl">📈</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Grow</h3>
              <p className="text-gray-600">See how you're connected to others through mutual connections.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
