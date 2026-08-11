'use client';
import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '../../hooks/useAuth';
import api from '../../services/api';
import SearchBar from '../../components/SearchBar';
import FilterPanel from '../../components/FilterPanel';
import ConnectionButton from '../../components/ConnectionButton';
import LoadingSkeleton from '../../components/LoadingSkeleton';

export default function DiscoverPage() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({});
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, totalResults: 0 });

  const fetchResults = useCallback(async (q = searchQuery, f = filters, page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      if (q) params.append('q', q);
      Object.entries(f).forEach(([key, val]) => {
        if (val) params.append(key, val);
      });

      // We'll call the search API. Later we can add a separate recommendation API call here.
      const res = await api.get(`/users/search?${params.toString()}`);
      if (res.data.success) {
        setResults(res.data.data.results);
        setPagination({
          page: res.data.data.currentPage,
          totalPages: res.data.data.totalPages,
          totalResults: res.data.data.totalResults
        });
      }
    } catch (error) {
      console.error('Failed to fetch search results', error);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, filters]);

  // Initial load
  useEffect(() => {
    if (isAuthenticated) {
      fetchResults('', {}, 1);
    }
  }, [isAuthenticated, fetchResults]);

  const handleSearch = (query) => {
    setSearchQuery(query);
    fetchResults(query, filters, 1);
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    fetchResults(searchQuery, newFilters, 1);
  };

  const handlePageChange = (newPage) => {
    if (newPage > 0 && newPage <= pagination.totalPages) {
      fetchResults(searchQuery, filters, newPage);
    }
  };

  if (authLoading) return <div className="max-w-4xl mx-auto mt-10"><LoadingSkeleton /></div>;

  return (
    <div className="max-w-7xl mx-auto mt-8 px-4 pb-12">
      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Left Sidebar - Filters */}
        <div className="w-full md:w-1/4">
          <FilterPanel onFilterChange={handleFilterChange} currentFilters={filters} />
        </div>
        
        {/* Main Content */}
        <div className="w-full md:w-3/4">
          <div className="mb-8">
            <SearchBar onSearch={handleSearch} initialValue={searchQuery} />
          </div>
          
          <div className="mb-6 flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-primary-50">
            <h2 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
              <span className="text-2xl">🌍</span> Discover People
            </h2>
            <span className="text-sm font-semibold bg-primary-50 text-primary-600 px-3 py-1 rounded-full">{pagination.totalResults} results</span>
          </div>

          {loading ? (
            <div className="space-y-4">
              <LoadingSkeleton />
              <LoadingSkeleton />
              <LoadingSkeleton />
            </div>
          ) : results.length > 0 ? (
            <div className="space-y-4">
              {results.map((user) => (
                <div key={user._id} className="bg-white p-6 rounded-2xl shadow-sm border border-primary-100 hover:shadow-md hover:border-primary-200 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 group">
                  <div className="flex items-center space-x-5">
                    <Link href={`/profile/${user._id}`}>
                      <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold overflow-hidden cursor-pointer border-2 border-transparent group-hover:border-primary-200 transition-all">
                        {user.profileImage ? (
                          <img src={user.profileImage} alt={user.name} className="w-full h-full object-cover" />
                        ) : (
                          user.name.charAt(0).toUpperCase()
                        )}
                      </div>
                    </Link>
                    <div>
                      <Link href={`/profile/${user._id}`}>
                        <h3 className="text-lg font-bold text-gray-900 cursor-pointer hover:text-primary-600 transition-colors">{user.name}</h3>
                      </Link>
                      <p className="text-sm text-gray-600 mt-0.5">{user.bio || 'Member'}</p>
                      <div className="text-xs font-medium text-gray-500 mt-2 flex flex-wrap gap-2">
                        {user.college && <span className="bg-gray-50 px-2 py-1 rounded-md border border-gray-100">🎓 {user.college}</span>}
                        {user.company && <span className="bg-gray-50 px-2 py-1 rounded-md border border-gray-100">💼 {user.company}</span>}
                        {user.city && <span className="bg-gray-50 px-2 py-1 rounded-md border border-gray-100">📍 {user.city}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="w-full sm:w-auto">
                    <ConnectionButton targetUserId={user._id} />
                  </div>
                </div>
              ))}
              
              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="flex justify-center mt-10 space-x-2">
                  <button 
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={pagination.page === 1}
                    className="px-4 py-2 border-2 border-gray-200 rounded-full text-sm font-semibold hover:bg-gray-50 hover:border-gray-300 disabled:opacity-50 disabled:hover:bg-transparent transition-all"
                  >
                    Previous
                  </button>
                  <span className="px-4 py-2 text-sm font-bold text-primary-600 bg-primary-50 rounded-full">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <button 
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={pagination.page === pagination.totalPages}
                    className="px-4 py-2 border-2 border-gray-200 rounded-full text-sm font-semibold hover:bg-gray-50 hover:border-gray-300 disabled:opacity-50 disabled:hover:bg-transparent transition-all"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white p-12 rounded-3xl shadow-sm border border-primary-50 text-center flex flex-col items-center">
              <span className="text-5xl mb-4">🔍</span>
              <h3 className="text-xl font-bold text-gray-900">No people found</h3>
              <p className="text-gray-500 mt-2">Try adjusting your search or filters to find more connections.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
