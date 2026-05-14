import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, Bell, BarChart2, LogOut,
  Sun, Moon, Plane, ChevronLeft, ChevronRight,
  ClipboardList, Settings, ShieldCheck, MessageSquare
} from 'lucide-react';
import { useState } from 'react';
import { useTheme } from '../context/ThemeContext';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/leads', icon: Users, label: 'Leads' },
  { to: '/followups', icon: MessageSquare, label: 'Follow-Ups' },
  { to: '/reminders', icon: Bell, label: 'Reminders' },
  { to: '/reports', icon: BarChart2, label: 'Reports', adminOnly: true },
  { to: '/team', icon: ShieldCheck, label: 'Team', adminOnly: true },
];

export default function Sidebar({ isOpen, onClose }) {
  const [collapsed, setCollapsed] = useState(false);
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const userString = localStorage.getItem('user');
  const user = userString ? JSON.parse(userString) : null;
  const isAdmin = user?.role === 'ADMIN';

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <>
      {/* Mobile Backdrop */}
      <div
        className={`
          fixed inset-0 bg-gray-900/60 backdrop-blur-md z-40 transition-opacity duration-500 md:hidden
          ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}
        `}
        onClick={onClose}
      />

      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex flex-col h-screen
          md:relative md:translate-x-0
          ${collapsed ? 'md:w-20' : 'md:w-72'}
          ${isOpen ? 'translate-x-0 w-72' : '-translate-x-full w-72 md:translate-x-0'}
          bg-white dark:bg-gray-950
          border-r border-gray-100 dark:border-gray-800
          transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]
          shadow-2xl md:shadow-none
        `}
      >
        {/* Collapse toggle button - Hidden on mobile */}
        <button
          onClick={() => setCollapsed(p => !p)}
          className="
            absolute -right-4 top-10 z-50
            hidden md:flex
            w-8 h-8 rounded-xl
            bg-white dark:bg-gray-900
            border border-gray-100 dark:border-gray-700
            items-center justify-center
            text-gray-400 dark:text-gray-500
            hover:text-indigo-600 dark:hover:text-indigo-400
            shadow-xl shadow-indigo-100 dark:shadow-none
            transition-all duration-300 hover:scale-110
          "
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>

        {/* Logo Section */}
        <Link
          to="/dashboard"
          className={`flex items-center gap-4 px-6 py-6 transition-all hover:opacity-80 active:scale-95 ${collapsed ? 'md:justify-center' : ''}`}
        >
          <div className="relative flex-shrink-0">
            <div className="absolute inset-0 bg-indigo-500 blur-lg opacity-40 animate-pulse" />
            <div className="relative w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-purple-700 flex items-center justify-center shadow-lg shadow-indigo-200 dark:shadow-none">
              <Plane size={22} className="text-white transform -rotate-12" />
            </div>
          </div>
          {(!collapsed || isOpen) && (
            <div className="min-w-0">
              <h1 className="text-lg font-black text-gray-900 dark:text-white leading-tight tracking-tight ">Travel<span className="text-indigo-600">CRM</span></h1>
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500  tracking-widest">Active System</p>
              </div>
            </div>
          )}
        </Link>

        {/* Navigation Section */}
        <nav className="flex-1 px-4 py-4 space-y-2 overflow-y-auto custom-scrollbar">
          {navItems
            .filter(item => !item.adminOnly || isAdmin)
            .map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) => `
                flex items-center gap-4 px-4 py-3.5 rounded-2xl
                font-bold text-sm
                transition-all duration-300
                group relative overflow-hidden
                ${isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 dark:shadow-none'
                    : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-900 hover:text-indigo-600 dark:hover:text-indigo-400'
                  }
                ${collapsed ? 'md:justify-center' : ''}
              `}
              >
                {({ isActive }) => (
                  <>
                    <Icon size={20} className="flex-shrink-0 relative z-10" />
                    {(!collapsed || isOpen) && <span className="relative z-10">{label}</span>}

                    {/* Active Indicator */}
                    {isActive && (
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-white opacity-40 z-20" />
                    )}

                    {collapsed && !isOpen && (
                      <div className="
                      absolute left-[calc(100%+16px)] px-3 py-2 rounded-xl
                      bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-xs font-bold
                      whitespace-nowrap opacity-0 group-hover:opacity-100 translate-x-[-10px] group-hover:translate-x-0
                      pointer-events-none transition-all duration-300
                      shadow-2xl z-50
                    ">
                        {label}
                        <div className="absolute left-[-4px] top-1/2 -translate-y-1/2 w-2 h-2 bg-gray-900 dark:bg-white rotate-45" />
                      </div>
                    )}
                  </>
                )}
              </NavLink>
            ))}
        </nav>

        {/* Bottom Section */}
        <div className="px-4 py-6 mt-auto border-t border-gray-50 dark:border-gray-900 space-y-2">
          {/* User Preview for Collapsed Sidebar */}
          {collapsed && !isOpen && (
            <div className="flex justify-center py-2">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold border border-indigo-100 dark:border-indigo-800">
                A
              </div>
            </div>
          )}

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className={`
              w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl
              text-sm font-bold
              text-gray-500 dark:text-gray-400
              hover:bg-gray-50 dark:hover:bg-gray-900
              hover:text-indigo-600 dark:hover:text-indigo-400
              transition-all duration-300
              ${collapsed ? 'md:justify-center' : ''}
            `}
          >
            {isDark ? (
              <Sun size={20} className="flex-shrink-0 text-amber-500" />
            ) : (
              <Moon size={20} className="flex-shrink-0 text-indigo-500" />
            )}
            {(!collapsed || isOpen) && (
              <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
            )}
          </button>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className={`
              w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl
              text-sm font-bold
              text-rose-500
              hover:bg-rose-50 dark:hover:bg-rose-900/20
              transition-all duration-300
              ${collapsed ? 'md:justify-center' : ''}
            `}
          >
            <LogOut size={20} className="flex-shrink-0" />
            {(!collapsed || isOpen) && <span>Sign Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
