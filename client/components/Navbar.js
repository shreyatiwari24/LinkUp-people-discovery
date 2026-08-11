'use client';
import Link from 'next/link';
import { useSelector, useDispatch } from 'react-redux';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { logoutSuccess } from '../store/slices/authSlice';
import { fetchNotifications } from '../store/slices/notificationSlice';

export default function Navbar() {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { unreadCount } = useSelector((state) => state.notification);
  const dispatch = useDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchNotifications());
    }
  }, [isAuthenticated, dispatch]);

  const handleLogout = () => {
    dispatch(logoutSuccess());
    router.push('/login');
    setIsMobileMenuOpen(false);
  };

  const isActive = (path) => pathname === path;

  const NavLink = ({ href, children, badge }) => (
    <Link 
      href={href} 
      onClick={() => setIsMobileMenuOpen(false)}
      className={`relative inline-flex items-center px-1 pt-1 border-b-2 text-sm font-semibold transition-colors ${
        isActive(href) 
          ? 'border-primary-500 text-primary-600' 
          : 'border-transparent text-gray-500 hover:border-primary-200 hover:text-primary-500'
      }`}
    >
      {children}
      {badge > 0 && (
        <span className="absolute top-2 -right-3 inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-primary-500 rounded-full shadow-sm">
          {badge}
        </span>
      )}
    </Link>
  );

  const MobileNavLink = ({ href, children, badge }) => (
    <Link 
      href={href} 
      onClick={() => setIsMobileMenuOpen(false)}
      className={`block pl-3 pr-4 py-2 border-l-4 text-base font-medium ${
        isActive(href)
          ? 'bg-primary-50 border-primary-500 text-primary-700'
          : 'border-transparent text-gray-500 hover:bg-gray-50 hover:border-primary-200 hover:text-primary-600'
      } flex justify-between items-center`}
    >
      {children}
      {badge > 0 && (
        <span className="inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white bg-primary-500 rounded-full">
          {badge}
        </span>
      )}
    </Link>
  );

  return (
    <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-primary-100 shadow-sm shadow-primary-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <div className="flex-shrink-0 flex items-center">
              <Link href={isAuthenticated ? '/dashboard' : '/'} className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-primary-400 bg-clip-text text-transparent tracking-tight">
                LinkUp
              </Link>
            </div>
            {isAuthenticated && (
              <div className="hidden sm:ml-8 sm:flex sm:space-x-8">
                <NavLink href="/dashboard">Dashboard</NavLink>
                <NavLink href="/discover">Discover</NavLink>
                <NavLink href="/connections">Connections</NavLink>
                <NavLink href="/notifications" badge={unreadCount}>Notifications</NavLink>
              </div>
            )}
          </div>
          
          <div className="hidden sm:ml-6 sm:flex sm:items-center">
            {isAuthenticated ? (
              <div className="flex items-center space-x-6">
                <Link href={`/profile/${user?._id}`} className="flex items-center gap-2 group">
                  <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold overflow-hidden border border-primary-200 group-hover:border-primary-400 transition-colors">
                    {user?.profileImage ? (
                      <img src={user.profileImage} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      user?.name?.charAt(0).toUpperCase()
                    )}
                  </div>
                  <span className="text-sm font-semibold text-gray-700 group-hover:text-primary-600 transition-colors">
                    {user?.name?.split(' ')[0]}
                  </span>
                </Link>
                <Link href="/settings" className="text-gray-400 hover:text-primary-500 transition-colors" title="Settings">
                  ⚙️
                </Link>
                <button
                  onClick={handleLogout}
                  className="bg-white border-2 border-gray-200 text-gray-600 hover:bg-gray-50 hover:text-gray-900 px-4 py-1.5 rounded-full text-sm font-semibold transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link href="/login" className="text-sm font-semibold text-gray-600 hover:text-primary-600 transition-colors">
                  Login
                </Link>
                <Link href="/register" className="bg-primary-500 hover:bg-primary-600 hover:shadow-md hover:shadow-primary-200 text-white px-5 py-2 rounded-full text-sm font-semibold transition-all">
                  Sign up
                </Link>
              </div>
            )}
          </div>
          
          {/* Mobile menu button */}
          <div className="flex items-center sm:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-primary-500 hover:bg-primary-50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500 transition-colors"
            >
              <span className="sr-only">Open main menu</span>
              {isMobileMenuOpen ? (
                <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isMobileMenuOpen && (
        <div className="sm:hidden bg-white border-b border-primary-100">
          {isAuthenticated ? (
            <>
              <div className="pt-2 pb-3 space-y-1">
                <MobileNavLink href="/dashboard">Dashboard</MobileNavLink>
                <MobileNavLink href="/discover">Discover</MobileNavLink>
                <MobileNavLink href="/connections">Connections</MobileNavLink>
                <MobileNavLink href="/notifications" badge={unreadCount}>Notifications</MobileNavLink>
              </div>
              <div className="pt-4 pb-3 border-t border-gray-100">
                <div className="flex items-center px-4 mb-3">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold overflow-hidden border border-primary-200">
                      {user?.profileImage ? (
                        <img src={user.profileImage} alt={user.name} className="w-full h-full object-cover" />
                      ) : (
                        user?.name?.charAt(0).toUpperCase()
                      )}
                    </div>
                  </div>
                  <div className="ml-3">
                    <div className="text-base font-semibold text-gray-800">{user?.name}</div>
                    <div className="text-sm font-medium text-gray-500">{user?.email}</div>
                  </div>
                </div>
                <div className="mt-3 space-y-1">
                  <Link href={`/profile/${user?._id}`} onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-2 text-base font-medium text-gray-500 hover:text-primary-800 hover:bg-primary-50">
                    Your Profile
                  </Link>
                  <Link href="/settings" onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-2 text-base font-medium text-gray-500 hover:text-primary-800 hover:bg-primary-50">
                    Settings
                  </Link>
                  <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-base font-medium text-gray-500 hover:text-red-800 hover:bg-red-50">
                    Logout
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="pt-2 pb-3 space-y-1">
              <Link href="/login" onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-2 text-base font-medium text-gray-500 hover:text-primary-800 hover:bg-primary-50">
                Login
              </Link>
              <Link href="/register" onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-2 text-base font-medium text-gray-500 hover:text-primary-800 hover:bg-primary-50">
                Sign up
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
