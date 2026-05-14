import { Bell, Search, User, ChevronDown, Menu, MapPin, Globe } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Navbar({ title = 'Dashboard', onMenuClick }) {
  const [showProfile, setShowProfile] = useState(false);
  const navigate = useNavigate();
  const userString = localStorage.getItem('user');
  const user = (userString && userString !== 'undefined') ? JSON.parse(userString) : { name: 'Admin User', role: 'admin' };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <header className="
      sticky top-0 z-30
      bg-white/80 dark:bg-gray-950/80 backdrop-blur-xl
      border-b border-gray-100 dark:border-gray-900
      px-6 py-4
      flex items-center justify-between
      transition-all duration-300
    ">
      {/* Left section: Menu + Title */}
      <div className="flex items-center gap-5">
        <button
          onClick={onMenuClick}
          className="p-2.5 -ml-2 md:hidden text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-900 rounded-xl transition-all active:scale-95"
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>

        <div className="hidden sm:block">
          <div className="flex items-center gap-2 text-[10px] font-black text-indigo-600 dark:text-indigo-400  tracking-[0.2em] mb-0.5">
            <Globe size={10} />
            Global CRM
          </div>
          <h2 className="text-xl font-black text-gray-900 dark:text-white tracking-tight">{title}</h2>
        </div>
      </div>

      {/* Middle: Search Bar (Desktop) */}
      {/* <div className="hidden lg:flex flex-1 max-w-xl mx-12">
        <div className="relative w-full group">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
          <input
            type="text"
            placeholder="Search leads, destinations, or bookings..."
            className="w-full bg-gray-50 dark:bg-gray-900 border-none rounded-2xl pl-12 pr-4 py-3 text-sm text-gray-700 dark:text-gray-300 outline-none ring-2 ring-transparent focus:ring-indigo-500/20 focus:bg-white dark:focus:bg-gray-800 transition-all placeholder:text-gray-400 font-medium"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 px-2 py-1 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-lg text-[10px] font-bold text-gray-400 ">
            ⌘ K
          </div>
        </div>
      </div> */}

      {/* Right Actions */}
      <div className="flex items-center gap-3 md:gap-5">
        {/* Mobile Search Icon
        <button className="lg:hidden p-2.5 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-900 rounded-xl transition-all">
          <Search size={20} />
        </button> */}

        {/* Notifications */}
        <button
          onClick={() => navigate('/reminders')}
          className="group relative w-11 h-11 flex items-center justify-center rounded-xl bg-gray-50 dark:bg-gray-900 text-gray-500 dark:text-gray-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all border border-transparent hover:border-indigo-100 dark:hover:border-indigo-900"
        >
          <Bell size={20} className="group-hover:rotate-12 transition-transform" />
          <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 rounded-full bg-rose-500 ring-4 ring-white dark:ring-gray-950 animate-pulse" />
        </button>

        {/* Divider */}
        <div className="hidden sm:block w-[1px] h-8 bg-gray-100 dark:bg-gray-800 mx-1" />

        {/* User Profile */}
        <div className="relative">
          <button
            onClick={() => setShowProfile(p => !p)}
            className={`
              flex items-center gap-3 p-1.5 pr-3 rounded-2xl transition-all duration-300
              ${showProfile ? 'bg-indigo-50 dark:bg-indigo-900/30 ring-1 ring-indigo-100 dark:ring-indigo-900' : 'hover:bg-gray-50 dark:hover:bg-gray-900'}
            `}
          >
            <div className="relative">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-black shadow-lg shadow-indigo-200 dark:shadow-none">
                {user?.name?.[0]?.toUpperCase() || 'A'}
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-gray-950 rounded-full" />
            </div>
            <div className="hidden md:block text-left">
              <p className="text-xs font-black text-gray-900 dark:text-white leading-tight">{user?.name || 'Admin'}</p>
              <p className="text-[10px] font-bold text-gray-400  tracking-tighter">{user?.role || 'admin'}</p>
            </div>
            <ChevronDown size={14} className={`text-gray-400 transition-transform duration-300 ${showProfile ? 'rotate-180' : ''}`} />
          </button>

          {showProfile && (
            <>
              {/* Backdrop for closing */}
              <div className="fixed inset-0 z-40" onClick={() => setShowProfile(false)} />

              <div className="
                absolute right-0 top-full mt-3 w-56
                bg-white dark:bg-gray-950
                border border-gray-100 dark:border-gray-900
                rounded-2xl shadow-2xl shadow-indigo-100 dark:shadow-none
                py-2 z-50 animate-in fade-in zoom-in-95 duration-200
              ">
                <div className="px-4 py-3 border-b border-gray-50 dark:border-gray-900 mb-1">
                  <p className="text-sm font-black text-gray-900 dark:text-white">{user?.name}</p>
                  <p className="text-xs font-bold text-gray-400 ">{user?.role}</p>
                </div>

                <button className="w-full text-left px-4 py-2.5 text-sm font-bold text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-900 hover:text-indigo-600 transition-colors">
                  Profile Settings
                </button>
                <button className="w-full text-left px-4 py-2.5 text-sm font-bold text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-900 hover:text-indigo-600 transition-colors">
                  System Settings
                </button>

                <div className="h-[1px] bg-gray-50 dark:bg-gray-900 my-1" />

                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2.5 text-sm font-black text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors"
                >
                  Sign Out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
