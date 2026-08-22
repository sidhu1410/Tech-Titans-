import React from 'react';
import { SUPPORTED_LANGUAGES } from '../data/translations';
import { LanguageCode } from '../types';
import { Languages, ArrowRight, ShieldCheck, Check } from 'lucide-react';

interface LanguageSelectorScreenProps {
  currentLanguage: LanguageCode;
  onSelectLanguage: (lang: LanguageCode) => void;
  onProceed: () => void;
}

export const LanguageSelectorScreen: React.FC<LanguageSelectorScreenProps> = ({
  currentLanguage,
  onSelectLanguage,
  onProceed,
}) => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-850 to-slate-900 text-white flex flex-col justify-between p-4 sm:p-6 lg:p-8 relative overflow-hidden">
      {/* Background Decorative Rings */}
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <header className="max-w-4xl mx-auto w-full pt-4 sm:pt-8 text-center relative z-10">
        <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs sm:text-sm font-semibold tracking-wide mb-4 shadow-sm">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          GOVERNMENT CIVIC ACTION PORTAL • भारत सरकार
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-3 font-outfit">
          नागरिक सेवा <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">• Nagarik Seva</span>
        </h1>
        
        <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto font-normal">
          Smart Municipal Issue Reporting, GPS-Verified Evidence & Transparent Citizen Resolution
        </p>
      </header>

      {/* Main Language Grid */}
      <main className="max-w-4xl mx-auto w-full my-8 relative z-10">
        <div className="bg-slate-800/80 backdrop-blur-xl border border-slate-700/80 rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-2xl">
          <div className="flex items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-700">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                <Languages className="w-6 h-6 text-emerald-400" />
                Select Your Language / अपनी भाषा चुनें
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Choose your preferred language for forms, map tracking, and municipal notifications
              </p>
            </div>
          </div>

          {/* Grid of 9 Indian Languages */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-4">
            {SUPPORTED_LANGUAGES.map((lang) => {
              const isSelected = currentLanguage === lang.code;
              return (
                <button
                  key={lang.code}
                  id={`lang-btn-${lang.code}`}
                  type="button"
                  onClick={() => onSelectLanguage(lang.code)}
                  className={`group relative p-4 rounded-xl text-left border-2 transition-all duration-200 flex flex-col justify-between min-h-[90px] ${
                    isSelected
                      ? 'bg-emerald-950/40 border-emerald-400 shadow-lg shadow-emerald-950/50 scale-[1.02]'
                      : 'bg-slate-900/60 border-slate-700/80 hover:border-slate-500 hover:bg-slate-900/90'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className={`text-xl sm:text-2xl font-bold tracking-normal ${isSelected ? 'text-emerald-300' : 'text-white'}`}>
                      {lang.nativeName}
                    </span>
                    {isSelected && (
                      <div className="w-6 h-6 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center font-bold">
                        <Check className="w-4 h-4 stroke-[3]" />
                      </div>
                    )}
                  </div>

                  <div className="mt-2 flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-medium">{lang.englishName}</span>
                    <span className="text-[11px] text-slate-500 group-hover:text-slate-400 transition-colors">
                      {lang.region}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Action CTA */}
          <div className="mt-8 pt-6 border-t border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-slate-400 text-center sm:text-left">
              🔒 GPS-Encrypted Civic Safety Network • Response SLA within 2h for Category 1 Perils
            </div>

            <button
              id="proceed-to-login-btn"
              type="button"
              onClick={onProceed}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-base shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all transform active:scale-95 cursor-pointer"
            >
              <span>Continue to Portal</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center text-xs text-slate-400 max-w-4xl mx-auto w-full pb-4">
        Nagarik Seva Municipal Corporation Platform • Smart Civic Reporting System
      </footer>
    </div>
  );
};
