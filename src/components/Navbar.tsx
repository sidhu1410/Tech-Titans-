import React, { useState } from 'react';
import { UserRole, LanguageCode, AppNotification } from '../types';
import { translations, SUPPORTED_LANGUAGES } from '../data/translations';
import {
  Bell,
  Languages,
  Shield,
  PhoneCall,
  User,
  Building2,
  HardHat,
  PlusCircle,
  Clock,
  Compass,
  CheckCircle,
  AlertTriangle,
  X,
} from 'lucide-react';

interface NavbarProps {
  currentRole: UserRole;
  currentLanguage: LanguageCode;
  activeTab: 'report' | 'track' | 'authority' | 'volunteer';
  onTabChange: (tab: 'report' | 'track' | 'authority' | 'volunteer') => void;
  onRoleChange: (role: UserRole) => void;
  onLanguageChange: (lang: LanguageCode) => void;
  notifications: AppNotification[];
  onMarkNotificationRead: (id: string) => void;
  onSelectNotificationComplaint?: (complaintId: string) => void;
  userProfile?: any;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRole,
  currentLanguage,
  activeTab,
  onTabChange,
  onRoleChange,
  onLanguageChange,
  notifications,
  onMarkNotificationRead,
  onSelectNotificationComplaint,
  userProfile,
}) => {
  const t = translations[currentLanguage] || translations.en;
  const [showNotifications, setShowNotifications] = useState(false);
  const [showLangDropdown, setShowLangDropdown] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Emergency Ticker */}
        <div className="py-1.5 border-b border-slate-800/80 flex items-center justify-between text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
            </span>
            <span className="font-semibold text-rose-300">Municipal 24x7 Emergency Grid</span>
            <span className="hidden sm:inline text-slate-500">•</span>
            <span className="hidden sm:inline text-slate-400">Category 1 Critical Response SLA: ~2 Hours</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-amber-400 font-bold">
              <PhoneCall className="w-3.5 h-3.5" />
              <span>{t.navEmergency || 'Helpline: 112 / 1916'}</span>
            </div>

            {/* Language Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowLangDropdown(!showLangDropdown)}
                className="flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-xs font-medium transition-colors"
              >
                <Languages className="w-3.5 h-3.5 text-emerald-400" />
                <span>{SUPPORTED_LANGUAGES.find((l) => l.code === currentLanguage)?.nativeName || 'Language'}</span>
              </button>

              {showLangDropdown && (
                <div className="absolute right-0 mt-1 w-48 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl py-1 z-50">
                  <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase border-b border-slate-700">
                    Select Language
                  </div>
                  <div className="max-h-60 overflow-y-auto">
                    {SUPPORTED_LANGUAGES.map((lang) => (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => {
                          onLanguageChange(lang.code);
                          setShowLangDropdown(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-700 transition-colors ${
                          currentLanguage === lang.code ? 'text-emerald-400 font-bold bg-slate-700/50' : 'text-slate-200'
                        }`}
                      >
                        <span>{lang.nativeName}</span>
                        <span className="text-[10px] text-slate-400">{lang.englishName}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Navbar */}
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onTabChange(currentRole === 'authority' ? 'authority' : currentRole === 'volunteer' ? 'volunteer' : 'report')}
              className="flex items-center gap-2.5 text-left group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-slate-950 font-black text-xl shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform">
                N
              </div>
              <div>
                <span className="text-xl font-extrabold tracking-tight text-white font-outfit block leading-tight">
                  {t.appTitle || 'Nagarik Seva'}
                </span>
                <span className="text-[11px] text-emerald-400 font-medium tracking-wide">
                  CIVIC GRIEVANCE & GIS RESOLUTION
                </span>
              </div>
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-800/80 p-1 rounded-xl border border-slate-700/80">
            {/* Citizen Options */}
            <button
              id="nav-tab-report"
              type="button"
              onClick={() => onTabChange('report')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'report'
                  ? 'bg-emerald-500 text-slate-950 shadow-md'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700'
              }`}
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>{t.navReportIssue || 'Report Issue'}</span>
            </button>

            <button
              id="nav-tab-track"
              type="button"
              onClick={() => onTabChange('track')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'track'
                  ? 'bg-emerald-500 text-slate-950 shadow-md'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{t.navTrackComplaints || 'Track My Complaints'}</span>
            </button>

            {/* Authority View */}
            <button
              id="nav-tab-authority"
              type="button"
              onClick={() => onTabChange('authority')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'authority'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 text-blue-400" />
              <span>{t.navAuthorityDashboard || 'Authority Portal'}</span>
            </button>

            {/* Field Volunteer View */}
            <button
              id="nav-tab-volunteer"
              type="button"
              onClick={() => onTabChange('volunteer')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'volunteer'
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700'
              }`}
            >
              <HardHat className="w-3.5 h-3.5" />
              <span>{t.navVolunteerTasks || 'Field Tasks'}</span>
            </button>
          </nav>

          {/* Right Actions: Role Selector & Notifications */}
          <div className="flex items-center gap-2.5">
            {/* Notification Bell */}
            <div className="relative">
              <button
                id="notifications-bell-btn"
                type="button"
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-rose-500 text-white font-bold text-[10px] w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Popover */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl py-2 z-50">
                  <div className="px-4 py-2 border-b border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-emerald-400" />
                      <span className="font-bold text-sm text-white">Live Civic Updates</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowNotifications(false)}
                      className="text-slate-400 hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-800">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-400">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <div
                          key={notif.id}
                          onClick={() => {
                            onMarkNotificationRead(notif.id);
                            if (onSelectNotificationComplaint && notif.complaintId) {
                              onSelectNotificationComplaint(notif.complaintId);
                              setShowNotifications(false);
                            }
                          }}
                          className={`p-3.5 text-left cursor-pointer transition-colors hover:bg-slate-800 ${
                            !notif.read ? 'bg-slate-800/60 border-l-4 border-emerald-400' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="font-bold text-white">{notif.title}</span>
                            <span className="text-[10px] font-mono text-slate-400">
                              {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed mb-1.5">
                            {notif.message}
                          </p>
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-mono text-emerald-400 font-bold">{notif.complaintId}</span>
                            <span className="text-slate-500 text-[10px]">Click to view file</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Active Role Indicator / Quick Role Switch */}
            <div className="flex items-center gap-1 bg-slate-800/90 border border-slate-700 rounded-xl p-1 text-xs">
              <button
                type="button"
                onClick={() => onRoleChange('citizen')}
                title="Switch to Citizen View"
                className={`px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1 transition-colors ${
                  currentRole === 'citizen'
                    ? 'bg-emerald-500 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <User className="w-3 h-3" />
                <span className="hidden sm:inline">Citizen</span>
              </button>

              <button
                type="button"
                onClick={() => onRoleChange('authority')}
                title="Switch to Authority View"
                className={`px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1 transition-colors ${
                  currentRole === 'authority'
                    ? 'bg-blue-600 text-white font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Building2 className="w-3 h-3" />
                <span className="hidden sm:inline">Officer</span>
              </button>

              <button
                type="button"
                onClick={() => onRoleChange('volunteer')}
                title="Switch to Field Worker View"
                className={`px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1 transition-colors ${
                  currentRole === 'volunteer'
                    ? 'bg-amber-500 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <HardHat className="w-3 h-3" />
                <span className="hidden sm:inline">Field</span>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Sub-Nav Tab Bar */}
        <div className="flex md:hidden items-center justify-around py-2 border-t border-slate-800 text-xs font-semibold">
          <button
            type="button"
            onClick={() => onTabChange('report')}
            className={`flex items-center gap-1 py-1 px-2 rounded-lg ${
              activeTab === 'report' ? 'text-emerald-400 bg-emerald-950/50' : 'text-slate-400'
            }`}
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Report</span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange('track')}
            className={`flex items-center gap-1 py-1 px-2 rounded-lg ${
              activeTab === 'track' ? 'text-emerald-400 bg-emerald-950/50' : 'text-slate-400'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Track</span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange('authority')}
            className={`flex items-center gap-1 py-1 px-2 rounded-lg ${
              activeTab === 'authority' ? 'text-blue-400 bg-blue-950/50' : 'text-slate-400'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Authority</span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange('volunteer')}
            className={`flex items-center gap-1 py-1 px-2 rounded-lg ${
              activeTab === 'volunteer' ? 'text-amber-400 bg-amber-950/50' : 'text-slate-400'
            }`}
          >
            <HardHat className="w-3.5 h-3.5" />
            <span>Field</span>
          </button>
        </div>
      </div>
    </header>
  );
};
