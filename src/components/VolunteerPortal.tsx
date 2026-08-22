import React, { useState } from 'react';
import { Complaint, LanguageCode, LocationCoords } from '../types';
import { translations } from '../data/translations';
import { CameraCapture } from './CameraCapture';
import { InteractiveMap } from './InteractiveMap';
import {
  HardHat,
  MapPin,
  Clock,
  CheckCircle2,
  Navigation,
  Camera,
  Play,
  FileCheck,
  AlertOctagon,
  AlertTriangle,
  Phone,
  User,
} from 'lucide-react';

interface VolunteerPortalProps {
  currentLanguage: LanguageCode;
  complaints: Complaint[];
  volunteerName?: string;
  onStartWork: (complaintId: string) => void;
  onSubmitResolutionProof: (
    complaintId: string,
    proofPhotoUrl: string,
    notes: string,
    materialsUsed?: string
  ) => void;
}

export const VolunteerPortal: React.FC<VolunteerPortalProps> = ({
  currentLanguage,
  complaints,
  volunteerName = 'Ramesh Kumar (Ward Junior Engineer)',
  onStartWork,
  onSubmitResolutionProof,
}) => {
  const t = translations[currentLanguage] || translations.en;

  // Filter tasks assigned or available for rapid response
  const assignedTasks = complaints.filter(
    (c) => c.status === 'assigned' || c.status === 'in_progress' || c.status === 'reopened'
  );

  const [selectedTask, setSelectedTask] = useState<Complaint | null>(assignedTasks[0] || null);

  // Resolution Capture State
  const [showResolutionModal, setShowResolutionModal] = useState(false);
  const [resolutionPhotoUrl, setResolutionPhotoUrl] = useState<string | null>(null);
  const [resolutionNotes, setResolutionNotes] = useState(
    'Replaced broken chamber with reinforced steel casting lid. Tested load bearing for heavy traffic.'
  );
  const [materialsUsed, setMaterialsUsed] = useState('1x Heavy Duty 500kg Cast Iron Lid + Quick-Set Concrete');

  const handlePhotoCaptured = (dataUrl: string) => {
    setResolutionPhotoUrl(dataUrl);
  };

  const handleFinalResolutionSubmit = () => {
    if (!selectedTask || !resolutionPhotoUrl) {
      alert('Please capture a live after-fix photo proof before completing.');
      return;
    }

    onSubmitResolutionProof(
      selectedTask.id,
      resolutionPhotoUrl,
      resolutionNotes,
      materialsUsed
    );

    setShowResolutionModal(false);
    setResolutionPhotoUrl(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-slate-900 rounded-3xl p-6 text-white border border-amber-500/30 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 font-mono text-xs font-bold mb-2 border border-amber-400/30">
            <HardHat className="w-4 h-4 text-amber-400" />
            FIELD DISPATCH & RESOLUTION UNIT
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-outfit">
            {t.navVolunteerTasks || 'Field Worker & Volunteer Operations'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Logged in as: <strong className="text-amber-300">{volunteerName}</strong> • Rapid Response Unit
          </p>
        </div>

        <div className="bg-slate-800/90 border border-slate-700 rounded-2xl p-3.5 text-xs flex items-center gap-4">
          <div>
            <div className="text-slate-400">Assigned Tasks</div>
            <div className="text-xl font-bold text-amber-400 font-mono">{assignedTasks.length}</div>
          </div>
          <div className="border-l border-slate-700 pl-4">
            <div className="text-slate-400">Status</div>
            <div className="text-emerald-400 font-bold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              On Ground Duty
            </div>
          </div>
        </div>
      </div>

      {/* Task Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col: Task Queue */}
        <div className="space-y-3">
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
            Assigned Work Orders ({assignedTasks.length})
          </h2>

          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
            {assignedTasks.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center text-slate-400 border border-slate-200">
                No pending work orders in your queue. Great job!
              </div>
            ) : (
              assignedTasks.map((task) => {
                const isSelected = selectedTask?.id === task.id;
                let priorityBorder = 'border-slate-200';
                if (task.finalPriority === 'category_1') priorityBorder = 'border-rose-300 bg-rose-50/40';

                return (
                  <div
                    key={task.id}
                    onClick={() => setSelectedTask(task)}
                    className={`cursor-pointer p-4 rounded-2xl border-2 transition-all ${
                      isSelected
                        ? 'bg-white border-amber-500 shadow-md ring-2 ring-amber-200'
                        : `bg-white hover:border-slate-300 ${priorityBorder}`
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-mono font-bold text-amber-900">{task.id}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${task.finalPriority === 'category_1' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}`}>
                        {task.finalPriority.replace('_', ' ')}
                      </span>
                    </div>

                    <h3 className="font-bold text-sm text-slate-900 mb-1 leading-snug">
                      {task.issueTitle}
                    </h3>
                    <p className="text-xs text-slate-500 truncate mb-2">{task.location.address}</p>

                    <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-100 text-slate-600">
                      <span className="font-semibold text-slate-700">{task.location.ward}</span>
                      <span className="font-bold text-amber-800 uppercase">{task.status}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right 2 Cols: Active Work Order Details & Proof Submission */}
        <div className="lg:col-span-2 space-y-4">
          {selectedTask ? (
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-md space-y-6">
              {/* Top Banner */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono font-bold text-amber-800">{selectedTask.id}</span>
                    <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-semibold">
                      {selectedTask.departmentName}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">{selectedTask.issueTitle}</h2>
                </div>

                <div className="flex items-center gap-2">
                  {selectedTask.status === 'assigned' && (
                    <button
                      type="button"
                      onClick={() => onStartWork(selectedTask.id)}
                      className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow flex items-center gap-1.5 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Start On-Site Work</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setShowResolutionModal(true)}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow flex items-center gap-1.5 cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Upload Resolution Proof</span>
                  </button>
                </div>
              </div>

              {/* Navigation & Site Coordinates Map */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Location Card */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-500 uppercase">Site Location</span>
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${selectedTask.location.coordinates.lat},${selectedTask.location.coordinates.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-700 font-bold flex items-center gap-1 hover:underline"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      GPS Navigation
                    </a>
                  </div>
                  <div className="text-sm font-bold text-slate-900">{selectedTask.location.address}</div>
                  <div className="text-slate-600">
                    Landmark: <strong>{selectedTask.location.landmark || 'Identified via GPS pin'}</strong>
                  </div>
                  <div className="font-mono text-slate-500 pt-1 border-t border-slate-200">
                    Coordinates: {selectedTask.location.coordinates.lat.toFixed(5)}, {selectedTask.location.coordinates.lng.toFixed(5)}
                  </div>
                </div>

                {/* Citizen Contact */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
                  <div className="font-bold text-slate-500 uppercase">Citizen & Hazard Notes</div>
                  <div className="text-slate-900 font-semibold italic">"{selectedTask.description}"</div>
                  <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-slate-700">
                    <span>Reported by: <b>{selectedTask.citizenInfo.name}</b></span>
                    <span className="text-emerald-700 font-mono font-bold">{selectedTask.citizenInfo.phone}</span>
                  </div>
                </div>
              </div>

              {/* Before Photo Display */}
              <div>
                <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                  Citizen Problem Photograph (Before State)
                </h3>
                <div className="max-w-md rounded-2xl overflow-hidden bg-slate-900 border border-slate-800">
                  <img
                    src={selectedTask.photoUrl}
                    alt="Problem Evidence"
                    className="w-full aspect-[16/10] object-cover"
                  />
                  <div className="p-2.5 bg-slate-900 text-xs text-slate-300 flex items-center justify-between font-mono">
                    <span>GPS Stamp Verified</span>
                    <span className="text-amber-400">Incident Scene</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-12 text-center text-slate-400 border border-slate-200">
              Select an assigned task from the left list.
            </div>
          )}
        </div>
      </div>

      {/* ===================== RESOLUTION PROOF UPLOAD MODAL ===================== */}
      {showResolutionModal && selectedTask && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-100 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900">
                    Capture Live Resolution Evidence
                  </h3>
                  <p className="text-xs text-slate-500">
                    Photograph the repaired site with GPS lock to verify work completion.
                  </p>
                </div>
              </div>
            </div>

            {/* Live Camera for Resolution */}
            <CameraCapture
              onCapture={handlePhotoCaptured}
              currentCoords={selectedTask.location.coordinates}
              issueCategoryTitle={`Resolution Proof: ${selectedTask.issueTitle}`}
              langStrings={t}
            />

            {/* Work Summary Form */}
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Resolution Notes & Technical Action Taken *
                </label>
                <textarea
                  rows={2}
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Materials / Equipment Consumed
                </label>
                <input
                  type="text"
                  value={materialsUsed}
                  onChange={(e) => setMaterialsUsed(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowResolutionModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleFinalResolutionSubmit}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md cursor-pointer"
              >
                ✓ Submit Proof & Mark Resolved
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
