'use client';

export default function SearchBar({ onSearch, initialValue = '' }) {
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSearch(e.target.search.value); }} className="w-full">
      <div className="relative group">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <svg className="h-5 w-5 text-gray-400 group-focus-within:text-primary-500 transition-colors" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
          </svg>
        </div>
        <input
          id="search"
          name="search"
          className="block w-full pl-11 pr-24 py-3 border border-gray-200 rounded-full leading-5 bg-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent sm:text-sm shadow-sm transition-all hover:shadow-md"
          placeholder="Search people by name..."
          type="search"
          defaultValue={initialValue}
        />
        <button type="submit" className="absolute inset-y-1.5 right-1.5 px-5 text-sm font-semibold text-white bg-primary-500 hover:bg-primary-600 rounded-full shadow-sm hover:shadow transition-all">
          Search
        </button>
      </div>
    </form>
  );
}
