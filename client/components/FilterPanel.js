'use client';
import { useState } from 'react';

export default function FilterPanel({ onFilterChange, currentFilters = {} }) {
  const [filters, setFilters] = useState({
    college: currentFilters.college || '',
    company: currentFilters.company || '',
    city: currentFilters.city || '',
    skill: currentFilters.skill || '',
    interest: currentFilters.interest || ''
  });

  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleApply = () => {
    // Only pass non-empty filters
    const activeFilters = Object.fromEntries(Object.entries(filters).filter(([_, v]) => v !== ''));
    onFilterChange(activeFilters);
  };

  const handleClear = () => {
    const cleared = { college: '', company: '', city: '', skill: '', interest: '' };
    setFilters(cleared);
    onFilterChange({});
  };

  return (
    <div className="bg-white p-5 rounded-2xl shadow-sm border border-primary-100">
      <div className="flex items-center gap-2 mb-5">
        <span className="text-xl">🎛️</span>
        <h3 className="text-lg font-bold text-gray-900">Filters</h3>
      </div>
      
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">College</label>
          <input type="text" name="college" value={filters.college} onChange={handleChange} placeholder="e.g. MMMUT" className="w-full text-sm rounded-xl border-gray-200 shadow-sm focus:border-transparent focus:ring-2 focus:ring-primary-500 px-3.5 py-2 border bg-gray-50/50 hover:bg-white transition-colors" />
        </div>
        
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">Company</label>
          <input type="text" name="company" value={filters.company} onChange={handleChange} placeholder="e.g. Google" className="w-full text-sm rounded-xl border-gray-200 shadow-sm focus:border-transparent focus:ring-2 focus:ring-primary-500 px-3.5 py-2 border bg-gray-50/50 hover:bg-white transition-colors" />
        </div>
        
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">City</label>
          <input type="text" name="city" value={filters.city} onChange={handleChange} placeholder="e.g. Gorakhpur" className="w-full text-sm rounded-xl border-gray-200 shadow-sm focus:border-transparent focus:ring-2 focus:ring-primary-500 px-3.5 py-2 border bg-gray-50/50 hover:bg-white transition-colors" />
        </div>
        
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">Skill</label>
          <input type="text" name="skill" value={filters.skill} onChange={handleChange} placeholder="e.g. React" className="w-full text-sm rounded-xl border-gray-200 shadow-sm focus:border-transparent focus:ring-2 focus:ring-primary-500 px-3.5 py-2 border bg-gray-50/50 hover:bg-white transition-colors" />
        </div>
        
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">Interest</label>
          <input type="text" name="interest" value={filters.interest} onChange={handleChange} placeholder="e.g. Web Development" className="w-full text-sm rounded-xl border-gray-200 shadow-sm focus:border-transparent focus:ring-2 focus:ring-primary-500 px-3.5 py-2 border bg-gray-50/50 hover:bg-white transition-colors" />
        </div>
      </div>
      
      <div className="mt-6 flex flex-col gap-2">
        <button onClick={handleApply} className="w-full bg-primary-500 text-white text-sm font-bold py-2.5 rounded-full hover:bg-primary-600 shadow-sm hover:shadow transition-all">
          Apply Filters
        </button>
        <button onClick={handleClear} className="w-full bg-white text-gray-600 border-2 border-gray-100 text-sm font-semibold py-2 rounded-full hover:bg-gray-50 hover:text-gray-800 transition-all">
          Clear
        </button>
      </div>
    </div>
  );
}
