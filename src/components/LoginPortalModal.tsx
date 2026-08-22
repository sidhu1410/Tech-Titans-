import React, { useState } from 'react';
import { UserRole, LanguageCode } from '../types';
import { translations } from '../data/translations';
import { 
  Users, 
  Building2, 
  HardHat, 
  ArrowRight, 
  ShieldCheck, 
  MapPin, 
  Phone, 
  BadgeCheck, 
  Languages 
} from 'lucide-react';

interface LoginPortalProps {
  currentLanguage: LanguageCode;
  onSelectRole: (role: UserRole, userProfile?: any) => void;
  onChangeLanguageClick: () => void;
}

export const LoginPortal: React.FC<LoginPortalProps> = ({
  currentLanguage,
  onSelectRole,
  onChangeLanguageClick,
}) => {
  const t = translations[currentLanguage] || translations.en;
  
  const [selectedRole, setSelectedRole] = useState<UserRole>('citizen');
  const [phoneNumber, setPhoneNumber] = useState('9845012345');
  const [citizenName, setCitizenName] = useState('Sunil Rao');
  const [authorityZone, setAuthorityZone] = useState('South Municipal Zone');
  const [officerDesignation, setOfficerDesignation] = useState('Er. Rajesh Varma (Executive Engineer)');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedRole === 'citizen') {
      onSelectRole('citizen', {
        name: citizenName,
        phone: phoneNumber,
        citizenId: 'CIT-7819',
      });
    } else if (selectedRole === 'authority') {
      onSelectRole('authority', {
        name: officerDesignation,
        zone: authorityZone,
        department: 'Municipal Operations & GIS Triage',
      });
    } else {
      onSelectRole('volunteer', {
        id: 'vol-101',
        name: 'Ramesh Kumar (Ward Junior Engineer)',
        zone: 'South Municipal Zone',
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col justify-between p-4 sm:p-6 lg:p-8 relative">
      {/* Background Glow */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-full max-w-4xl h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Navbar */}
      <header className="max-w-5xl mx-auto w-full flex items-center justify-between py-2 border-b border-slate-800 relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-slate-950 font-black text-lg shadow-md">
            N
          </div>
          <div>
            <span className="font-extrabold text-lg text-white font-outfit">Nagarik Seva</span>
            <span className="text-[11px] text-emerald-400 block -mt-1 font-medium">Civic Action Portal</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onChangeLanguageClick}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-300 text-xs font-semibold border border-slate-700 transition-colors cursor-pointer"
        >
          <Languages className="w-4 h-4 text-emerald-400" />
          <span>{currentLanguage.toUpperCase()}</span>
          <span className="text-slate-400">Change</span>
        </button>
      </header>

      {/* Main Portal Selection Card */}
      <main className="max-w-4xl mx-auto w-full my-auto py-8 relative z-10">
        <div className="text-center mb-8">
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white mb-2 font-outfit">
            {t.loginTitle || 'Select Access Portal'}
          </h1>
          <p className="text-slate-400 text-sm sm:text-base max-w-xl mx-auto">
            {t.loginSubtitle || 'Choose your role to access civic reporting or municipal administration'}
          </p>
        </div>

        {/* 3 Portal Selection Tabs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {/* 1. Citizen Login */}
          <div
            id="role-card-citizen"
            onClick={() => setSelectedRole('citizen')}
            className={`cursor-pointer p-5 rounded-2xl border-2 transition-all flex flex-col justify-between ${
              selectedRole === 'citizen'
                ? 'bg-emerald-950/40 border-emerald-400 shadow-xl shadow-emerald-950/40 scale-[1.02]'
                : 'bg-slate-800/60 border-slate-700 hover:border-slate-500 hover:bg-slate-800/90'
            }`}
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4">
                <Users className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-white mb-1.5">{t.citizenLogin}</h2>
              <p className="text-xs text-slate-300 leading-relaxed">{t.citizenLoginDesc}</p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-700/50 flex items-center justify-between text-xs font-semibold">
              <span className={selectedRole === 'citizen' ? 'text-emerald-400' : 'text-slate-400'}>
                Citizen Access
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            </div>
          </div>

          {/* 2. Authority Login */}
          <div
            id="role-card-authority"
            onClick={() => setSelectedRole('authority')}
            className={`cursor-pointer p-5 rounded-2xl border-2 transition-all flex flex-col justify-between ${
              selectedRole === 'authority'
                ? 'bg-blue-950/40 border-blue-400 shadow-xl shadow-blue-950/40 scale-[1.02]'
                : 'bg-slate-800/60 border-slate-700 hover:border-slate-500 hover:bg-slate-800/90'
            }`}
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center mb-4">
                <Building2 className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-white mb-1.5">{t.authorityLogin}</h2>
              <p className="text-xs text-slate-300 leading-relaxed">{t.authorityLoginDesc}</p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-700/50 flex items-center justify-between text-xs font-semibold">
              <span className={selectedRole === 'authority' ? 'text-blue-400' : 'text-slate-400'}>
                Municipal Officers
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-blue-400" />
            </div>
          </div>

          {/* 3. Field Volunteer Login */}
          <div
            id="role-card-volunteer"
            onClick={() => setSelectedRole('volunteer')}
            className={`cursor-pointer p-5 rounded-2xl border-2 transition-all flex flex-col justify-between ${
              selectedRole === 'volunteer'
                ? 'bg-amber-950/40 border-amber-400 shadow-xl shadow-amber-950/40 scale-[1.02]'
                : 'bg-slate-800/60 border-slate-700 hover:border-slate-500 hover:bg-slate-800/90'
            }`}
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center mb-4">
                <HardHat className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-white mb-1.5">{t.volunteerLogin}</h2>
              <p className="text-xs text-slate-300 leading-relaxed">{t.volunteerLoginDesc}</p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-700/50 flex items-center justify-between text-xs font-semibold">
              <span className={selectedRole === 'volunteer' ? 'text-amber-400' : 'text-slate-400'}>
                Field Resolution Team
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            </div>
          </div>
        </div>

        {/* Credentials Form */}
        <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-6 sm:p-8 shadow-xl max-w-xl mx-auto">
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            {selectedRole === 'citizen' && (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                    Citizen Name
                  </label>
                  <input
                    type="text"
                    value={citizenName}
                    onChange={(e) => setCitizenName(e.target.value)}
                    required
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                    Mobile Phone Number (OTP Verified)
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-3.5 text-slate-400 text-sm font-semibold">+91</span>
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      required
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-14 pr-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>
                </div>
              </>
            )}

            {selectedRole === 'authority' && (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                    Officer Designation & ID
                  </label>
                  <input
                    type="text"
                    value={officerDesignation}
                    onChange={(e) => setOfficerDesignation(e.target.value)}
                    required
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                    Assigned Municipal Zone / Jurisdiction
                  </label>
                  <select
                    value={authorityZone}
                    onChange={(e) => setAuthorityZone(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-colors"
                  >
                    <option value="South Municipal Zone">South Municipal Zone (Indiranagar / Koramangala)</option>
                    <option value="North Municipal Zone">North Municipal Zone (Malleshwaram / Sadar)</option>
                    <option value="Central Zone">Central Zone (MG Road / Connaught Place)</option>
                    <option value="East Municipal Zone">East Municipal Zone (Whitefield / Mayur Vihar)</option>
                    <option value="All Zones">All Municipal Jurisdictions (Super Commissioner)</option>
                  </select>
                </div>
              </>
            )}

            {selectedRole === 'volunteer' && (
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                  Assigned Field Technician
                </label>
                <div className="bg-slate-900 border border-slate-700 rounded-xl p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
                    RK
                  </div>
                  <div>
                    <div className="font-bold text-white text-sm">Ramesh Kumar (Junior Engineer)</div>
                    <div className="text-xs text-amber-400">South Zone Rapid Response Team</div>
                  </div>
                </div>
              </div>
            )}

            <button
              id="login-submit-btn"
              type="submit"
              className={`w-full py-3.5 px-6 rounded-xl font-bold text-sm shadow-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
                selectedRole === 'citizen'
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/20'
                  : selectedRole === 'authority'
                  ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-500/20'
                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20'
              }`}
            >
              <span>{t.loginAs || 'Proceed as'} {selectedRole.toUpperCase()}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Shortcut */}
          <div className="mt-6 pt-4 border-t border-slate-700 text-center">
            <span className="text-xs text-slate-400 block mb-2">{t.demoQuickLogin || 'Quick Demo Switch'}:</span>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => onSelectRole('citizen', { name: 'Sunil Rao', phone: '9845012345', citizenId: 'CIT-7819' })}
                className="text-xs px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-750 text-emerald-300 font-semibold border border-slate-700"
              >
                Citizen
              </button>
              <button
                type="button"
                onClick={() => onSelectRole('authority', { name: 'Er. Rajesh Varma', zone: 'South Municipal Zone' })}
                className="text-xs px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-750 text-blue-300 font-semibold border border-slate-700"
              >
                Municipal Authority
              </button>
              <button
                type="button"
                onClick={() => onSelectRole('volunteer', { id: 'vol-101', name: 'Ramesh Kumar' })}
                className="text-xs px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-750 text-amber-300 font-semibold border border-slate-700"
              >
                Field Volunteer
              </button>
            </div>
          </div>
        </div>
      </main>

      <footer className="text-center text-xs text-slate-400 max-w-4xl mx-auto w-full pt-4">
        Unified Municipal Grievance & SLA Tracking Protocol
      </footer>
    </div>
  );
};
