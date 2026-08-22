import React, { useState } from 'react';
import {
  Complaint,
  LanguageCode,
  PriorityCategory,
  Volunteer,
  ComplaintStatus,
} from '../types';
import { translations } from '../data/translations';
import { MUNICIPAL_ZONES, CIVIC_DEPARTMENTS, SEED_VOLUNTEERS } from '../data/civicRules';
import { calculateDistanceMeters } from '../services/crowdAnalysis';
import { InteractiveMap } from './InteractiveMap';
import {
  Building2,
  MapPin,
  AlertOctagon,
  AlertTriangle,
  Info,
  Filter,
  CheckCircle2,
  Clock,
  UserCheck,
  Flame,
  ArrowUpDown,
  Search,
  ShieldCheck,
  Send,
  Eye,
  Check,
  X,
  Compass,
  HardHat,
} from 'lucide-react';

interface AuthorityPortalProps {
  currentLanguage: LanguageCode;
  complaints: Complaint[];
  volunteers: Volunteer[];
  onOverridePriority: (complaintId: string, newPriority: PriorityCategory, reason: string) => void;
  onAssignVolunteer: (complaintId: string, volunteerId: string) => void;
  onVerifyResolution: (complaintId: string, isApproved: boolean) => void;
  onUpdateStatus: (complaintId: string, newStatus: ComplaintStatus) => void;
  userZone?: string;
}

export const AuthorityPortal: React.FC<AuthorityPortalProps> = ({
  currentLanguage,
  complaints,
  volunteers = SEED_VOLUNTEERS,
  onOverridePriority,
  onAssignVolunteer,
  onVerifyResolution,
  onUpdateStatus,
  userZone = 'South Municipal Zone',
}) => {
  const t = translations[currentLanguage] || translations.en;

  const [selectedZone, setSelectedZone] = useState<string>(userZone || 'All Zones');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'map' | 'list' | 'analytics'>('map');

  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(complaints[0] || null);

  // Priority Override Modal State
  const [showOverrideModal, setShowOverrideModal] = useState(false);
  const [overridePriorityTarget, setOverridePriorityTarget] = useState<PriorityCategory>('category_1');
  const [overrideReason, setOverrideReason] = useState('Increased risk to pedestrians due to high waterlogging in active school zone.');

  // Volunteer Assignment Modal State
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedVolunteerId, setSelectedVolunteerId] = useState<string>(volunteers[0]?.id || 'vol-101');

  // Filter complaints by jurisdiction & criteria
  const filteredComplaints = complaints.filter((comp) => {
    const matchesZone = selectedZone === 'All Zones' || comp.location.zone === selectedZone;
    const matchesPriority = priorityFilter === 'all' || comp.finalPriority === priorityFilter;
    const matchesStatus = statusFilter === 'all' || comp.status === statusFilter;
    const matchesDept = departmentFilter === 'all' || comp.departmentId === departmentFilter;
    const matchesSearch =
      comp.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      comp.issueTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      comp.location.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      comp.location.ward.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesZone && matchesPriority && matchesStatus && matchesDept && matchesSearch;
  });

  // Calculate Metrics
  const totalInJurisdiction = complaints.filter((c) => selectedZone === 'All Zones' || c.location.zone === selectedZone).length;
  const criticalCat1Count = complaints.filter((c) => (selectedZone === 'All Zones' || c.location.zone === selectedZone) && c.finalPriority === 'category_1' && c.status !== 'closed').length;
  const pendingVerificationCount = complaints.filter((c) => (selectedZone === 'All Zones' || c.location.zone === selectedZone) && c.status === 'resolved').length;
  const avgCrowdImpact = Math.round(complaints.reduce((acc, c) => acc + c.crowdImpactScore, 0) / (complaints.length || 1));

  // Handle Priority Override Submission
  const handleSavePriorityOverride = () => {
    if (!selectedComplaint) return;
    onOverridePriority(selectedComplaint.id, overridePriorityTarget, overrideReason);
    setShowOverrideModal(false);
  };

  // Handle Volunteer Assignment Submission
  const handleSaveVolunteerAssignment = () => {
    if (!selectedComplaint || !selectedVolunteerId) return;
    onAssignVolunteer(selectedComplaint.id, selectedVolunteerId);
    setShowAssignModal(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header & Jurisdiction Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 rounded-3xl p-6 text-white shadow-xl">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 font-mono text-xs font-bold mb-2">
            <Building2 className="w-4 h-4 text-blue-400" />
            MUNICIPAL JURISDICTION COMMAND CENTER
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-outfit">
            {t.authTitle || 'Municipal Authority Dashboard'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Real-time GIS triage, crowd cluster response, SLA enforcement, and resolution verification
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Zone Selector */}
          <div>
            <label className="block text-[11px] font-mono text-slate-400 uppercase mb-1">
              Active Jurisdiction
            </label>
            <select
              value={selectedZone}
              onChange={(e) => setSelectedZone(e.target.value)}
              className="bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white font-bold focus:outline-none focus:border-blue-400"
            >
              <option value="All Zones">All Municipal Zones (HQ)</option>
              {MUNICIPAL_ZONES.map((z) => (
                <option key={z.id} value={z.name}>
                  {z.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Analytics KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <div className="text-xs font-bold text-slate-500 uppercase">Total in Jurisdiction</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-outfit mt-1">
            {totalInJurisdiction}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Active complaints</div>
        </div>

        <div className="bg-rose-50 rounded-2xl p-4 border border-rose-200 shadow-sm">
          <div className="text-xs font-bold text-rose-700 uppercase flex items-center gap-1">
            <AlertOctagon className="w-3.5 h-3.5 text-rose-600" />
            Cat 1 Life-Threatening
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-rose-700 font-outfit mt-1">
            {criticalCat1Count}
          </div>
          <div className="text-[11px] text-rose-600 font-semibold mt-1">SLA ~2 Hours Active</div>
        </div>

        <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-200 shadow-sm">
          <div className="text-xs font-bold text-emerald-700 uppercase flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Pending Verification
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700 font-outfit mt-1">
            {pendingVerificationCount}
          </div>
          <div className="text-[11px] text-emerald-600 mt-1">Field proof submitted</div>
        </div>

        <div className="bg-amber-50 rounded-2xl p-4 border border-amber-200 shadow-sm">
          <div className="text-xs font-bold text-amber-800 uppercase flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-amber-600" />
            Avg Crowd Score
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-amber-800 font-outfit mt-1">
            {avgCrowdImpact}/100
          </div>
          <div className="text-[11px] text-amber-700 mt-1">Cluster density rating</div>
        </div>
      </div>

      {/* Filter Bar & View Tabs */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search ID, issue, ward..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-blue-500 w-48"
            />
          </div>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-700 font-semibold focus:outline-none"
          >
            <option value="all">All Priorities</option>
            <option value="category_1">Category 1 (Critical)</option>
            <option value="category_2">Category 2 (High)</option>
            <option value="category_3">Category 3 (General)</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-700 font-semibold focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="submitted">Submitted</option>
            <option value="under_review">Under Review</option>
            <option value="assigned">Assigned</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
            <option value="reopened">Reopened</option>
          </select>

          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-700 font-semibold focus:outline-none"
          >
            <option value="all">All Departments</option>
            {CIVIC_DEPARTMENTS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setActiveTab('map')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'map' ? 'bg-blue-600 text-white shadow' : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            GIS Live Map
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('list')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'list' ? 'bg-blue-600 text-white shadow' : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            List & Triage ({filteredComplaints.length})
          </button>
        </div>
      </div>

      {/* Main Authority Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: GIS Map or Complaint List */}
        <div className="lg:col-span-2 space-y-4">
          {activeTab === 'map' ? (
            <div className="bg-white rounded-3xl p-4 border border-slate-200 shadow-md">
              <div className="flex items-center justify-between gap-4 mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-rose-600 animate-ping" />
                  <span className="text-xs font-bold text-slate-800">
                    Live GIS Incidents Map ({filteredComplaints.length} active in zone)
                  </span>
                </div>

                <div className="flex items-center gap-2 text-[11px]">
                  <span className="flex items-center gap-1 font-semibold text-rose-700">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-600" /> Cat 1
                  </span>
                  <span className="flex items-center gap-1 font-semibold text-amber-700">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Cat 2
                  </span>
                  <span className="flex items-center gap-1 font-semibold text-blue-700">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-600" /> Cat 3
                  </span>
                </div>
              </div>

              <div className="h-[520px] rounded-2xl overflow-hidden border border-slate-200">
                <InteractiveMap
                  center={selectedComplaint ? selectedComplaint.location.coordinates : { lat: 12.9348, lng: 77.6256 }}
                  zoom={13}
                  complaints={filteredComplaints}
                  selectedComplaintId={selectedComplaint?.id}
                  onSelectComplaint={(c) => setSelectedComplaint(c)}
                  className="w-full h-full"
                />
              </div>
            </div>
          ) : (
            /* Table/List View */
            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-md space-y-3">
              <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                Jurisdiction Complaints Queue ({filteredComplaints.length})
              </h2>

              <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
                {filteredComplaints.map((comp) => {
                  const isSelected = selectedComplaint?.id === comp.id;
                  let priorityPill = 'bg-blue-100 text-blue-800 border-blue-200';
                  if (comp.finalPriority === 'category_1') priorityPill = 'bg-rose-100 text-rose-800 border-rose-200 font-extrabold';
                  else if (comp.finalPriority === 'category_2') priorityPill = 'bg-amber-100 text-amber-800 border-amber-200 font-bold';

                  return (
                    <div
                      key={comp.id}
                      onClick={() => setSelectedComplaint(comp)}
                      className={`p-4 rounded-2xl cursor-pointer transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isSelected
                          ? 'bg-blue-50/80 border-2 border-blue-500 shadow-sm'
                          : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-blue-900">{comp.id}</span>
                          <span className={`text-[10px] uppercase px-2 py-0.5 rounded border ${priorityPill}`}>
                            {comp.finalPriority.replace('_', ' ')}
                          </span>
                          <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium">
                            {comp.status}
                          </span>
                        </div>
                        <h3 className="font-bold text-sm text-slate-900">{comp.issueTitle}</h3>
                        <p className="text-xs text-slate-500 truncate max-w-md">{comp.location.address}</p>
                      </div>

                      <div className="flex items-center sm:flex-col sm:items-end justify-between text-xs text-slate-600 gap-1 shrink-0">
                        <span className="font-bold text-slate-900">{comp.location.ward}</span>
                        <span className="text-[11px] text-amber-700 font-semibold">
                          🔥 Crowd: {comp.crowdImpactScore}/100
                        </span>
                        <span className="font-mono text-[10px] text-slate-400">
                          {new Date(comp.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right 1 Col: Selected Complaint Action & Triage Card */}
        <div className="space-y-4">
          {selectedComplaint ? (
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-md space-y-5">
              {/* Header */}
              <div className="pb-4 border-b border-slate-100">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="font-mono font-extrabold text-sm text-blue-800">
                    {selectedComplaint.id}
                  </span>
                  <span className="text-xs font-bold bg-blue-100 text-blue-900 px-2.5 py-0.5 rounded-full">
                    {selectedComplaint.status.toUpperCase()}
                  </span>
                </div>
                <h3 className="font-bold text-lg text-slate-900 leading-snug">
                  {selectedComplaint.issueTitle}
                </h3>
                <p className="text-xs text-slate-500 mt-1">{selectedComplaint.location.address}</p>
              </div>

              {/* Live Photo preview */}
              <div className="rounded-2xl overflow-hidden bg-slate-900 relative">
                <div className="aspect-[16/10] w-full bg-black">
                  <img
                    src={selectedComplaint.photoUrl}
                    alt="Citizen GPS Photo"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-2.5 bg-slate-900/95 text-[11px] text-slate-300 flex items-center justify-between font-mono">
                  <span>GPS: {selectedComplaint.location.coordinates.lat.toFixed(4)}, {selectedComplaint.location.coordinates.lng.toFixed(4)}</span>
                  <span className="text-emerald-400 font-bold">✓ Geotagged</span>
                </div>
              </div>

              {/* Complaint Description */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs space-y-1">
                <span className="font-bold text-slate-700 uppercase text-[10px]">Citizen Statement:</span>
                <p className="text-slate-800 italic leading-relaxed">"{selectedComplaint.description}"</p>
                <div className="text-[11px] text-slate-500 pt-1">
                  Reported by: <strong>{selectedComplaint.citizenInfo.name}</strong> ({selectedComplaint.citizenInfo.phone})
                </div>
              </div>

              {/* Priority & Crowd Impact Row */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <div className="text-[10px] uppercase font-bold text-slate-500 mb-0.5">Current Priority</div>
                  <div className={`text-xs font-extrabold uppercase ${selectedComplaint.finalPriority === 'category_1' ? 'text-rose-700' : 'text-amber-700'}`}>
                    {selectedComplaint.finalPriority.replace('_', ' ')}
                  </div>
                  {selectedComplaint.authorityOverriddenPriority && (
                    <div className="text-[9px] text-blue-600 font-bold mt-1">
                      (Authority Overridden)
                    </div>
                  )}
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <div className="text-[10px] uppercase font-bold text-slate-500 mb-0.5">Crowd Score</div>
                  <div className="text-xs font-extrabold text-purple-700">
                    {selectedComplaint.crowdImpactScore}/100
                  </div>
                  <div className="text-[10px] text-slate-500">
                    {selectedComplaint.duplicateCount} nearby reports
                  </div>
                </div>
              </div>

              {/* Authority Actions Toolset */}
              <div className="space-y-2.5 pt-2 border-t border-slate-100">
                <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Authority Management Tools
                </div>

                {/* 1. Priority Override Action */}
                <button
                  type="button"
                  onClick={() => {
                    setOverridePriorityTarget(selectedComplaint.finalPriority === 'category_1' ? 'category_2' : 'category_1');
                    setShowOverrideModal(true);
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ArrowUpDown className="w-4 h-4 text-blue-600" />
                  <span>{t.authOverridePriority || 'Override Priority Level'}</span>
                </button>

                {/* 2. Assign Field Worker / Volunteer */}
                <button
                  type="button"
                  onClick={() => setShowAssignModal(true)}
                  className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <HardHat className="w-4 h-4" />
                  <span>
                    {selectedComplaint.assignedVolunteer
                      ? `Reassign (${selectedComplaint.assignedVolunteer.name.split(' ')[0]})`
                      : t.authAssignWorker || 'Assign Field Worker / Volunteer'}
                  </span>
                </button>

                {/* 3. Verify Field Resolution Proof (If Resolved) */}
                {selectedComplaint.resolutionProof && selectedComplaint.status === 'resolved' && (
                  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-300 space-y-2">
                    <div className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Field Work Completed - Review Required
                    </div>
                    <p className="text-[11px] text-emerald-800">
                      Notes: {selectedComplaint.resolutionProof.notes}
                    </p>
                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onVerifyResolution(selectedComplaint.id, true)}
                        className="flex-1 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                      >
                        ✓ {t.authApproveClose || 'Approve & Notify Citizen'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onVerifyResolution(selectedComplaint.id, false)}
                        className="py-2 px-3 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-800 text-xs font-bold cursor-pointer"
                      >
                        ✕ Reject
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-8 text-center text-slate-400">
              Select a complaint from the list or map.
            </div>
          )}
        </div>
      </div>

      {/* ===================== AUTHORITY PRIORITY OVERRIDE MODAL ===================== */}
      {showOverrideModal && selectedComplaint && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center">
                <ArrowUpDown className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900">Authority Priority Override</h3>
                <p className="text-xs text-slate-500">
                  Reclassifying will immediately update the SLA clock and notify the reporting citizen.
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-2">
                Select New Target Priority
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setOverridePriorityTarget('category_1')}
                  className={`p-3 rounded-xl border-2 text-xs font-bold text-center ${
                    overridePriorityTarget === 'category_1'
                      ? 'bg-rose-50 border-rose-500 text-rose-800'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  Cat 1 (Critical 2h)
                </button>
                <button
                  type="button"
                  onClick={() => setOverridePriorityTarget('category_2')}
                  className={`p-3 rounded-xl border-2 text-xs font-bold text-center ${
                    overridePriorityTarget === 'category_2'
                      ? 'bg-amber-50 border-amber-500 text-amber-800'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  Cat 2 (High 48h)
                </button>
                <button
                  type="button"
                  onClick={() => setOverridePriorityTarget('category_3')}
                  className={`p-3 rounded-xl border-2 text-xs font-bold text-center ${
                    overridePriorityTarget === 'category_3'
                      ? 'bg-blue-50 border-blue-500 text-blue-800'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  Cat 3 (General)
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                {t.authOverrideReasonLabel || 'Reason for Priority Reclassification (Citizen will be notified):'}
              </label>
              <textarea
                rows={3}
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                placeholder="State the technical or safety justification..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowOverrideModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSavePriorityOverride}
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md cursor-pointer"
              >
                Save & Dispatch Notification
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================== VOLUNTEER ASSIGNMENT MODAL ===================== */}
      {showAssignModal && selectedComplaint && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center">
                <HardHat className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900">
                  Assign Field Worker / Volunteer
                </h3>
                <p className="text-xs text-slate-500">
                  Ranked by proximity to GPS coordinates, availability, and specialty match.
                </p>
              </div>
            </div>

            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {volunteers.map((vol) => {
                const distanceMeters = calculateDistanceMeters(
                  selectedComplaint.location.coordinates,
                  vol.currentCoords
                );
                const distanceKm = (distanceMeters / 1000).toFixed(1);
                const isSelected = selectedVolunteerId === vol.id;

                return (
                  <div
                    key={vol.id}
                    onClick={() => setSelectedVolunteerId(vol.id)}
                    className={`cursor-pointer p-3.5 rounded-xl border-2 transition-all flex items-center justify-between ${
                      isSelected
                        ? 'bg-blue-50 border-blue-500 shadow-sm'
                        : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-xs text-slate-900">{vol.name}</div>
                      <div className="text-[11px] text-blue-700 font-semibold">{vol.specialty}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        Active Tasks: <strong>{vol.activeTasks}</strong> • Rating: ★{vol.rating} ({vol.completedTasks} completed)
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-mono font-bold text-emerald-700 block">
                        ~{distanceKm} km away
                      </span>
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">
                        {vol.available ? 'Available' : 'Busy'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAssignModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveVolunteerAssignment}
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md cursor-pointer"
              >
                Confirm Assignment & SMS Task
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
