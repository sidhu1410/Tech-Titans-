import React, { useState, useEffect } from 'react';
import {
  Complaint,
  IssueDefinition,
  LanguageCode,
  LocationCoords,
  LocationInfo,
  PriorityCategory,
} from '../types';
import { translations } from '../data/translations';
import {
  CIVIC_DEPARTMENTS,
  ISSUE_DEFINITIONS,
  MUNICIPAL_ZONES,
  validateCivicPriority,
} from '../data/civicRules';
import { analyzeCrowdImpact } from '../services/crowdAnalysis';
import { CameraCapture } from './CameraCapture';
import { InteractiveMap } from './InteractiveMap';
import confetti from 'canvas-confetti';
import {
  Camera,
  MapPin,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Zap,
  Info,
  Search,
  ArrowRight,
  Flame,
  User,
  Phone,
  AlertOctagon,
  Building,
  RefreshCw,
  ThumbsUp,
  ThumbsDown,
  ExternalLink,
  Sparkles,
} from 'lucide-react';

interface CitizenPortalProps {
  currentLanguage: LanguageCode;
  complaints: Complaint[];
  onSubmitComplaint: (newComplaint: Complaint) => void;
  onCitizenConfirmResolution: (complaintId: string, isConfirmed: boolean, feedbackText?: string) => void;
  initialTab?: 'report' | 'track';
  preSelectedComplaintId?: string | null;
  userProfile?: { name: string; phone: string; citizenId: string };
}

export const CitizenPortal: React.FC<CitizenPortalProps> = ({
  currentLanguage,
  complaints,
  onSubmitComplaint,
  onCitizenConfirmResolution,
  initialTab = 'report',
  preSelectedComplaintId,
  userProfile,
}) => {
  const t = translations[currentLanguage] || translations.en;

  const [activeSubView, setActiveSubView] = useState<'report' | 'track'>(initialTab);
  const [selectedIssueId, setSelectedIssueId] = useState<string>('open_manhole');
  const [selectedPriority, setSelectedPriority] = useState<PriorityCategory>('category_1');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartmentFilter, setSelectedDepartmentFilter] = useState<string>('all');

  // Severity context flags
  const [contextFlags, setContextFlags] = useState({
    nearSchoolOrHospital: false,
    causedAccidents: false,
    blockingEmergencyVehicles: false,
    liveVoltageOrGasLeak: false,
    monsoonFloodRisk: false,
  });

  // Camera & Evidence
  const [capturedPhotoUrl, setCapturedPhotoUrl] = useState<string | null>(null);

  // GPS Coordinates & Location
  const [currentCoords, setCurrentCoords] = useState<LocationCoords>({
    lat: 12.9348,
    lng: 77.6256,
    accuracy: 4.5,
  });
  const [locationDetails, setLocationDetails] = useState<LocationInfo>({
    address: '14th Main Road, Near National Public School, 4th Block',
    landmark: 'Opposite Coffee Day Junction',
    ward: 'Ward 21 - Koramangala / Saket',
    zone: 'South Municipal Zone',
    city: 'Bengaluru',
    pincode: '560034',
    coordinates: { lat: 12.9348, lng: 77.6256 },
  });

  const [isLocationConfirmed, setIsLocationConfirmed] = useState(false);
  const [showLocationConfirmModal, setShowLocationConfirmModal] = useState(false);

  // Description & Citizen info
  const [description, setDescription] = useState('');
  const [citizenName, setCitizenName] = useState(userProfile?.name || 'Sunil Rao');
  const [citizenPhone, setCitizenPhone] = useState(userProfile?.phone || '+91 98450 77123');
  const [isAnonymous, setIsAnonymous] = useState(false);

  // Submission State
  const [submittedComplaint, setSubmittedComplaint] = useState<Complaint | null>(null);
  const [trackedComplaintId, setTrackedComplaintId] = useState<string | null>(preSelectedComplaintId || null);

  // Reopen modal state
  const [reopenReasonText, setReopenReasonText] = useState('');
  const [showReopenModalForId, setShowReopenModalForId] = useState<string | null>(null);

  // Update tracked complaint ID if prop changes
  useEffect(() => {
    if (preSelectedComplaintId) {
      setTrackedComplaintId(preSelectedComplaintId);
      setActiveSubView('track');
    }
  }, [preSelectedComplaintId]);

  // Acquire real GPS if available
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const newCoords = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: Math.round(pos.coords.accuracy || 5),
          };
          setCurrentCoords(newCoords);
          setLocationDetails((prev) => ({
            ...prev,
            coordinates: newCoords,
          }));
        },
        (err) => {
          console.warn('Geolocation acquisition error or permission denied:', err.message);
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    }
  }, []);

  // Update selected issue definition
  const currentIssue = ISSUE_DEFINITIONS.find((i) => i.id === selectedIssueId) || ISSUE_DEFINITIONS[0];

  // Run Intelligent Priority Validation
  const validationResult = validateCivicPriority(selectedIssueId, selectedPriority, contextFlags);

  // Run Crowd Impact Analysis
  const crowdAnalysis = analyzeCrowdImpact(
    currentCoords,
    selectedIssueId,
    validationResult.recommendedPriority,
    complaints,
    contextFlags
  );

  // Filter issues
  const filteredIssues = ISSUE_DEFINITIONS.filter((issue) => {
    const matchesDept = selectedDepartmentFilter === 'all' || issue.departmentId === selectedDepartmentFilter;
    const matchesSearch =
      issue.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.keywords.some((k) => k.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesDept && matchesSearch;
  });

  // Handle live photo capture
  const handlePhotoCaptured = (dataUrl: string, coords: LocationCoords) => {
    setCapturedPhotoUrl(dataUrl);
    setCurrentCoords(coords);
    setLocationDetails((prev) => ({
      ...prev,
      coordinates: coords,
    }));
    setShowLocationConfirmModal(true);
  };

  // Handle map pin drag/click in location confirmation
  const handleMapPinRelocate = (newCoords: LocationCoords) => {
    setCurrentCoords(newCoords);
    setLocationDetails((prev) => ({
      ...prev,
      coordinates: newCoords,
      address: `Near Geo-pin (${newCoords.lat.toFixed(5)}, ${newCoords.lng.toFixed(5)})`,
    }));
  };

  // Handle form submission
  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();

    if (!capturedPhotoUrl) {
      alert('Please capture a live GPS-stamped photograph of the civic problem before submitting.');
      return;
    }

    if (!isLocationConfirmed) {
      setShowLocationConfirmModal(true);
      return;
    }

    if (!description.trim()) {
      alert('Please add a brief description of the problem.');
      return;
    }

    // Determine target municipal zone and ward from coordinates
    const detectedZone = locationDetails.zone || 'South Municipal Zone';
    const detectedWard = locationDetails.ward || 'Ward 21 - Koramangala';

    const newId = `CIVIC-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const newComplaintRecord: Complaint = {
      id: newId,
      issueId: selectedIssueId,
      issueTitle: currentIssue.name,
      departmentId: currentIssue.departmentId,
      departmentName: currentIssue.departmentName,
      citizenSelectedPriority: selectedPriority,
      validatedPriority: validationResult.recommendedPriority,
      finalPriority: validationResult.recommendedPriority,
      priorityMismatchDetected: !validationResult.isValid,
      priorityMismatchMessage: validationResult.mismatchReason,
      severityContextFlags: contextFlags,
      photoUrl: capturedPhotoUrl,
      location: {
        ...locationDetails,
        coordinates: currentCoords,
        zone: detectedZone,
        ward: detectedWard,
      },
      description: description.trim(),
      timestamp: new Date().toISOString(),
      status: 'submitted',
      crowdImpactScore: crowdAnalysis.score,
      duplicateCount: crowdAnalysis.duplicateCount,
      linkedComplaintIds: crowdAnalysis.nearbyComplaints.slice(0, 3).map((c) => c.id),
      citizenInfo: {
        name: isAnonymous ? 'Anonymous Citizen' : citizenName,
        phone: citizenPhone,
        isAnonymous: isAnonymous,
        citizenId: userProfile?.citizenId || 'CIT-USER',
      },
      assignedAuthority: {
        department: currentIssue.departmentName,
        zone: detectedZone,
        ward: detectedWard,
        officerName: 'Triage Desk (Pending Engineer Assignment)',
      },
      timeline: [
        {
          id: `t-${Date.now()}`,
          status: 'submitted',
          title: 'Complaint Registered with Live GPS Coordinates',
          description: `Captured at ${locationDetails.address}. Priority validated as ${validationResult.recommendedPriority.toUpperCase().replace('_', ' ')}.`,
          timestamp: new Date().toISOString(),
          actor: isAnonymous ? 'Anonymous Citizen' : citizenName,
          role: 'citizen',
        },
      ],
    };

    onSubmitComplaint(newComplaintRecord);
    setSubmittedComplaint(newComplaintRecord);
    setTrackedComplaintId(newId);

    // Confetti effect
    try {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
      });
    } catch (_) {}
  };

  const currentTrackedComplaint = complaints.find((c) => c.id === trackedComplaintId) || complaints[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Sub-view Switcher (Report New vs Track Existing) */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-outfit">
            {activeSubView === 'report' ? t.navReportIssue : t.navTrackComplaints}
          </h1>
          <p className="text-sm text-slate-600">
            {activeSubView === 'report'
              ? 'Report civic hazards with live GPS evidence and real-time validation'
              : 'Monitor real-time progress, SLA clock, and inspect resolution proof'}
          </p>
        </div>

        <div className="flex items-center bg-slate-200/80 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => {
              setActiveSubView('report');
              setSubmittedComplaint(null);
            }}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeSubView === 'report'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-700 hover:text-slate-950'
            }`}
          >
            + New Complaint
          </button>
          <button
            type="button"
            onClick={() => setActiveSubView('track')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeSubView === 'track'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-700 hover:text-slate-950'
            }`}
          >
            Track Status ({complaints.length})
          </button>
        </div>
      </div>

      {/* ===================== VIEW 1: REPORT COMPLAINT ===================== */}
      {activeSubView === 'report' && (
        <>
          {submittedComplaint ? (
            /* Post-Submission Success Card */
            <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-xl max-w-2xl mx-auto text-center">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <h2 className="text-2xl font-bold text-slate-900 mb-2">
                {t.successTitle || 'Complaint Submitted Successfully!'}
              </h2>
              <p className="text-slate-600 text-sm mb-6">
                Your civic issue has been stamped with live GPS coordinates and dispatched to the{' '}
                <strong className="text-slate-800">{submittedComplaint.departmentName}</strong> in{' '}
                <strong className="text-slate-800">{submittedComplaint.location.zone}</strong>.
              </p>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 mb-6">
                <div className="text-xs uppercase font-bold tracking-wider text-slate-500 mb-1">
                  {t.complaintIdText || 'Your Complaint Tracking ID'}
                </div>
                <div className="text-2xl sm:text-3xl font-mono font-extrabold text-emerald-700">
                  {submittedComplaint.id}
                </div>
                <div className="mt-2 flex items-center justify-center gap-3 text-xs text-slate-600">
                  <span>Priority: <b className="text-slate-800 uppercase">{submittedComplaint.finalPriority.replace('_', ' ')}</b></span>
                  <span>•</span>
                  <span>Crowd Score: <b className="text-emerald-700">{submittedComplaint.crowdImpactScore}/100</b></span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  type="button"
                  onClick={() => {
                    setTrackedComplaintId(submittedComplaint.id);
                    setActiveSubView('track');
                  }}
                  className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Clock className="w-4 h-4" />
                  <span>Track Real-Time Status</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedComplaint(null);
                    setCapturedPhotoUrl(null);
                    setDescription('');
                    setIsLocationConfirmed(false);
                  }}
                  className="px-6 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm cursor-pointer"
                >
                  Report Another Issue
                </button>
              </div>
            </div>
          ) : (
            /* Multi-Section Reporting Form */
            <form onSubmit={handleSubmitForm} className="space-y-8">
              {/* Step 1: Select Civic Issue Category */}
              <section className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 pb-4 border-b border-slate-100">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <span className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-black">
                        1
                      </span>
                      {t.stepCategory || '1. Select Civic Issue'}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Choose the specific civic malfunction or infrastructure hazard
                    </p>
                  </div>

                  {/* Search and Dept filter */}
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        placeholder="Search issue..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:border-emerald-500 w-44"
                      />
                    </div>

                    <select
                      value={selectedDepartmentFilter}
                      onChange={(e) => setSelectedDepartmentFilter(e.target.value)}
                      className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 font-medium focus:outline-none"
                    >
                      <option value="all">All Departments</option>
                      {CIVIC_DEPARTMENTS.map((dept) => (
                        <option key={dept.id} value={dept.id}>
                          {dept.name.split(' ')[0]} {dept.name.split(' ')[1]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Issue Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredIssues.map((issue) => {
                    const isSelected = selectedIssueId === issue.id;
                    let priorityBadgeClass = 'bg-blue-50 text-blue-700 border-blue-200';
                    if (issue.defaultPriority === 'category_1') {
                      priorityBadgeClass = 'bg-rose-50 text-rose-700 border-rose-200 font-bold';
                    } else if (issue.defaultPriority === 'category_2') {
                      priorityBadgeClass = 'bg-amber-50 text-amber-700 border-amber-200';
                    }

                    return (
                      <div
                        key={issue.id}
                        id={`issue-option-${issue.id}`}
                        onClick={() => {
                          setSelectedIssueId(issue.id);
                          setSelectedPriority(issue.defaultPriority);
                        }}
                        className={`cursor-pointer p-4 rounded-xl border-2 transition-all flex flex-col justify-between ${
                          isSelected
                            ? 'bg-emerald-50/50 border-emerald-600 shadow-md scale-[1.01]'
                            : 'bg-slate-50/50 border-slate-200 hover:border-slate-300 hover:bg-white'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <span className="font-bold text-sm text-slate-900 leading-snug">
                              {issue.name}
                            </span>
                            <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded border shrink-0 ${priorityBadgeClass}`}>
                              {issue.defaultPriority.replace('_', ' ')}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 line-clamp-2 mb-3">
                            {issue.description}
                          </p>
                        </div>

                        <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-200/60 text-slate-500">
                          <span className="truncate">{issue.departmentName.split(' ')[0]}</span>
                          <span className="font-medium text-slate-700">SLA: {issue.expectedResolution}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Step 2: Select Priority & Intelligent Validation */}
              <section className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-sm">
                <div className="mb-4 pb-3 border-b border-slate-100">
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <span className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-black">
                      2
                    </span>
                    {t.stepPriority || '2. Select Priority & System Validation'}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Select the severity category. Our intelligent rules engine verifies if the issue meets the criteria.
                  </p>
                </div>

                {/* 3 Priority Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  {/* Category 1 */}
                  <div
                    onClick={() => setSelectedPriority('category_1')}
                    className={`cursor-pointer p-4 rounded-xl border-2 transition-all ${
                      selectedPriority === 'category_1'
                        ? 'bg-rose-50 border-rose-500 shadow-md ring-2 ring-rose-200'
                        : 'bg-slate-50 border-slate-200 hover:border-rose-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-sm text-rose-900 flex items-center gap-1.5">
                        <AlertOctagon className="w-4 h-4 text-rose-600" />
                        Category 1
                      </span>
                      <span className="text-[10px] font-bold bg-rose-200 text-rose-900 px-2 py-0.5 rounded-full">
                        ~2 Hrs SLA
                      </span>
                    </div>
                    <p className="font-bold text-xs text-slate-900 mb-1">Critical / Life-Threatening</p>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      Immediate danger to human life (open manholes, live wires, flash floods, structural collapse).
                    </p>
                  </div>

                  {/* Category 2 */}
                  <div
                    onClick={() => setSelectedPriority('category_2')}
                    className={`cursor-pointer p-4 rounded-xl border-2 transition-all ${
                      selectedPriority === 'category_2'
                        ? 'bg-amber-50 border-amber-500 shadow-md ring-2 ring-amber-200'
                        : 'bg-slate-50 border-slate-200 hover:border-amber-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-sm text-amber-900 flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                        Category 2
                      </span>
                      <span className="text-[10px] font-bold bg-amber-200 text-amber-900 px-2 py-0.5 rounded-full">
                        48-72 Hrs
                      </span>
                    </div>
                    <p className="font-bold text-xs text-slate-900 mb-1">High Priority / Short-Term</p>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      Serious daily disruptions (large potholes, dark streetlights, choked sewage, garbage piles).
                    </p>
                  </div>

                  {/* Category 3 */}
                  <div
                    onClick={() => setSelectedPriority('category_3')}
                    className={`cursor-pointer p-4 rounded-xl border-2 transition-all ${
                      selectedPriority === 'category_3'
                        ? 'bg-blue-50 border-blue-500 shadow-md ring-2 ring-blue-200'
                        : 'bg-slate-50 border-slate-200 hover:border-blue-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-sm text-blue-900 flex items-center gap-1.5">
                        <Info className="w-4 h-4 text-blue-600" />
                        Category 3
                      </span>
                      <span className="text-[10px] font-bold bg-blue-200 text-blue-900 px-2 py-0.5 rounded-full">
                        2-4 Weeks
                      </span>
                    </div>
                    <p className="font-bold text-xs text-slate-900 mb-1">General / Long-Term</p>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      Maintenance, parks, long-term drainage upgrades, encroachments, signboards.
                    </p>
                  </div>
                </div>

                {/* Priority Mismatch Warning Banner */}
                {!validationResult.isValid && (
                  <div className="bg-amber-50 border-2 border-amber-400 rounded-xl p-4 mb-4 text-amber-900">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <h3 className="font-bold text-sm mb-1">{t.priorityMismatchWarning || 'Priority Mismatch Detected'}</h3>
                        <p className="text-xs leading-relaxed mb-3">
                          {validationResult.mismatchReason}
                        </p>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedPriority(validationResult.recommendedPriority)}
                            className="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow cursor-pointer"
                          >
                            ✓ {t.acceptSuggestedPriority || 'Switch to Suggested Priority'} ({validationResult.recommendedPriority.toUpperCase().replace('_', ' ')})
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Contextual Escalation Checkboxes */}
                <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200">
                  <div className="text-xs font-bold text-slate-700 mb-2 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                    Declare Specific Hazard Context (Allows Legitimate Priority Escalation):
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={contextFlags.nearSchoolOrHospital}
                        onChange={(e) => setContextFlags({ ...contextFlags, nearSchoolOrHospital: e.target.checked })}
                        className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                      />
                      <span>{t.nearSchoolOrHospital || 'Located near School, Hospital, or Busy Bus Station'}</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={contextFlags.causedAccidents}
                        onChange={(e) => setContextFlags({ ...contextFlags, causedAccidents: e.target.checked })}
                        className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                      />
                      <span>{t.causedAccidents || 'Has already caused physical injury or vehicle accident'}</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={contextFlags.blockingEmergencyVehicles}
                        onChange={(e) => setContextFlags({ ...contextFlags, blockingEmergencyVehicles: e.target.checked })}
                        className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                      />
                      <span>{t.blockingEmergencyVehicles || 'Completely blocking ambulances or fire department vehicles'}</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={contextFlags.liveVoltageOrGasLeak}
                        onChange={(e) => setContextFlags({ ...contextFlags, liveVoltageOrGasLeak: e.target.checked })}
                        className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                      />
                      <span>{t.liveVoltageOrGasLeak || 'Exposed high voltage sparking or noxious chemical fumes'}</span>
                    </label>
                  </div>
                </div>
              </section>

              {/* Step 3: Live GPS-Enabled Camera Capture */}
              <section className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-sm">
                <div className="mb-4 pb-3 border-b border-slate-100">
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <span className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-black">
                      3
                    </span>
                    {t.stepCamera || '3. Live GPS Camera Evidence'}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Live camera capture only. Photographs are automatically stamped with GPS coordinates, date, and time.
                  </p>
                </div>

                <div className="max-w-2xl mx-auto">
                  <CameraCapture
                    onCapture={handlePhotoCaptured}
                    currentCoords={currentCoords}
                    issueCategoryTitle={currentIssue.name}
                    langStrings={t}
                  />
                </div>
              </section>

              {/* Step 4: GPS Location & Administrative Jurisdiction Map */}
              <section className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between gap-4 mb-4 pb-3 border-b border-slate-100">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <span className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-black">
                        4
                      </span>
                      {t.stepLocation || '4. Detected GPS Location & Administrative Ward'}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Confirm the incident location on the interactive map to dispatch to the correct zonal authority
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowLocationConfirmModal(true)}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-xs flex items-center gap-1.5 hover:bg-emerald-100 transition-colors cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{isLocationConfirmed ? '✓ Location Confirmed' : 'Verify Location'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                  {/* Location Info Box */}
                  <div className="space-y-3">
                    <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2">
                      <div className="text-xs text-slate-500 uppercase font-bold">Detected Address</div>
                      <div className="text-sm font-bold text-slate-900 leading-snug">
                        {locationDetails.address}
                      </div>

                      <div className="pt-2 border-t border-slate-200 text-xs text-slate-600 space-y-1">
                        <div>
                          <span className="font-semibold text-slate-700">Ward: </span>
                          <span className="text-emerald-700 font-bold">{locationDetails.ward}</span>
                        </div>
                        <div>
                          <span className="font-semibold text-slate-700">Zone: </span>
                          <span>{locationDetails.zone}</span>
                        </div>
                        <div className="font-mono text-[11px] text-slate-500">
                          {currentCoords.lat.toFixed(6)}° N, {currentCoords.lng.toFixed(6)}° E
                        </div>
                      </div>
                    </div>

                    <div className="bg-emerald-50 rounded-xl p-3.5 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      <span>
                        Automatic Jurisdiction: Assigned to <strong>{currentIssue.departmentName}</strong> in{' '}
                        <strong>{locationDetails.zone}</strong>.
                      </span>
                    </div>
                  </div>

                  {/* Interactive Map View */}
                  <div className="lg:col-span-2 h-64 sm:h-72 rounded-2xl overflow-hidden border border-slate-200 shadow-inner">
                    <InteractiveMap
                      center={currentCoords}
                      zoom={15}
                      complaints={complaints}
                      isPinSelectable={true}
                      onPinChange={handleMapPinRelocate}
                      className="w-full h-full"
                    />
                  </div>
                </div>
              </section>

              {/* Step 5: Description & Citizen Info */}
              <section className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-sm">
                <div className="mb-4 pb-3 border-b border-slate-100">
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <span className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-black">
                      5
                    </span>
                    {t.stepDescription || '5. Detailed Description & Citizen Info'}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Help field workers locate and resolve the issue quickly with clear descriptions
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      {t.descriptionLabel || 'Describe the Problem in Detail'} *
                    </label>
                    <textarea
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder={t.descriptionPlaceholder || 'Please mention what happened, exact landmark, how long the issue has persisted, and how many residents are affected...'}
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-sm text-slate-900 focus:outline-none focus:border-emerald-500 focus:bg-white transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        {t.citizenName || 'Your Full Name'}
                      </label>
                      <input
                        type="text"
                        value={citizenName}
                        onChange={(e) => setCitizenName(e.target.value)}
                        disabled={isAnonymous}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 disabled:opacity-50"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        {t.citizenPhone || 'Mobile Number (for SMS & Resolution OTP)'}
                      </label>
                      <input
                        type="tel"
                        value={citizenPhone}
                        onChange={(e) => setCitizenPhone(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900"
                      />
                    </div>
                  </div>

                  <label className="flex items-center gap-2 cursor-pointer pt-2">
                    <input
                      type="checkbox"
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                    />
                    <span className="text-xs text-slate-600 font-medium">
                      {t.anonymousReport || 'Keep my identity anonymous from public records'}
                    </span>
                  </label>
                </div>
              </section>

              {/* Step 6: Crowd Impact Score Preview */}
              <section className="bg-gradient-to-r from-slate-900 to-slate-850 rounded-2xl sm:rounded-3xl p-5 sm:p-7 text-white shadow-xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-mono text-xs font-bold mb-2">
                      <Flame className="w-3.5 h-3.5 text-amber-400" />
                      CROWD-BASED IMPACT ANALYSIS
                    </div>
                    <h3 className="text-xl font-bold text-white mb-1">
                      Crowd Impact Score: <span className="text-emerald-400">{crowdAnalysis.score}/100</span> ({crowdAnalysis.impactLevel})
                    </h3>
                    <p className="text-xs text-slate-300 max-w-xl">
                      {crowdAnalysis.summary}
                    </p>
                  </div>

                  <div className="text-right sm:text-right shrink-0">
                    <div className="text-xs text-slate-400">Response SLA</div>
                    <div className="text-xl font-extrabold text-amber-300 font-mono">
                      {currentIssue.expectedResolution}
                    </div>
                  </div>
                </div>
              </section>

              {/* Final Submit Button */}
              <div className="flex items-center justify-end gap-4 pt-2">
                <button
                  id="final-submit-complaint-btn"
                  type="submit"
                  className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-extrabold text-base shadow-xl shadow-emerald-600/30 flex items-center justify-center gap-2 transition-all transform active:scale-95 cursor-pointer"
                >
                  <ShieldCheck className="w-5 h-5" />
                  <span>{t.stepSubmit || 'Submit Verified Civic Complaint'}</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </form>
          )}
        </>
      )}

      {/* ===================== VIEW 2: TRACK MY COMPLAINTS ===================== */}
      {activeSubView === 'track' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: List of Complaints */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wider">
              My Reported Issues ({complaints.length})
            </h2>

            <div className="space-y-3 max-h-[700px] overflow-y-auto pr-1">
              {complaints.map((comp) => {
                const isSelected = comp.id === currentTrackedComplaint?.id;
                let statusBadge = 'bg-slate-100 text-slate-700 border-slate-300';
                if (comp.status === 'resolved') statusBadge = 'bg-emerald-100 text-emerald-800 border-emerald-300 font-bold';
                else if (comp.status === 'in_progress' || comp.status === 'assigned') statusBadge = 'bg-amber-100 text-amber-800 border-amber-300';
                else if (comp.status === 'reopened') statusBadge = 'bg-rose-100 text-rose-800 border-rose-300 font-bold';

                return (
                  <div
                    key={comp.id}
                    id={`track-item-${comp.id}`}
                    onClick={() => setTrackedComplaintId(comp.id)}
                    className={`cursor-pointer p-4 rounded-2xl border-2 transition-all ${
                      isSelected
                        ? 'bg-white border-emerald-500 shadow-md ring-2 ring-emerald-100'
                        : 'bg-white/80 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-mono font-bold text-emerald-800">{comp.id}</span>
                      <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${statusBadge}`}>
                        {comp.status.replace('_', ' ')}
                      </span>
                    </div>

                    <h3 className="font-bold text-sm text-slate-900 mb-1 leading-snug">
                      {comp.issueTitle}
                    </h3>
                    <p className="text-xs text-slate-500 truncate mb-2">{comp.location.address}</p>

                    <div className="flex items-center justify-between text-[11px] text-slate-600 pt-2 border-t border-slate-100">
                      <span>Priority: <b className="uppercase">{comp.finalPriority.replace('_', ' ')}</b></span>
                      <span className="font-mono text-slate-400">
                        {new Date(comp.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Full Tracking Details & Timeline & Citizen Confirmation */}
          <div className="lg:col-span-2 space-y-6">
            {currentTrackedComplaint ? (
              <div className="bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-md space-y-6">
                {/* Header info */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono font-extrabold text-base text-emerald-700">
                        {currentTrackedComplaint.id}
                      </span>
                      <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium">
                        {currentTrackedComplaint.departmentName}
                      </span>
                    </div>
                    <h2 className="text-xl font-bold text-slate-900">
                      {currentTrackedComplaint.issueTitle}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs bg-emerald-50 text-emerald-800 font-bold px-3 py-1.5 rounded-full border border-emerald-200">
                      {currentTrackedComplaint.location.ward}
                    </span>
                  </div>
                </div>

                {/* Status Pipeline Progress Bar */}
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                    Complaint Lifecycle Pipeline
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs font-semibold">
                    {[
                      { status: 'submitted', label: '1. Submitted' },
                      { status: 'under_review', label: '2. Under Review' },
                      { status: 'assigned', label: '3. Assigned' },
                      { status: 'in_progress', label: '4. In Progress' },
                      { status: 'resolved', label: '5. Resolved' },
                    ].map((step, idx) => {
                      const statusesOrder = ['submitted', 'under_review', 'assigned', 'in_progress', 'resolved', 'closed'];
                      const currentIndex = statusesOrder.indexOf(currentTrackedComplaint.status);
                      const stepIndex = statusesOrder.indexOf(step.status);
                      const isComplete = currentIndex >= stepIndex;
                      const isCurrent = currentTrackedComplaint.status === step.status;

                      return (
                        <div
                          key={idx}
                          className={`p-2 rounded-xl border transition-all ${
                            isCurrent
                              ? 'bg-emerald-600 text-white border-emerald-600 font-bold shadow'
                              : isComplete
                              ? 'bg-emerald-100 text-emerald-900 border-emerald-200'
                              : 'bg-white text-slate-400 border-slate-200'
                          }`}
                        >
                          {step.label}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Evidence Comparison: Before vs After (If Resolved) */}
                <div>
                  <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-3">
                    Geotagged Visual Evidence
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Before Photo */}
                    <div className="bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 text-white relative">
                      <div className="aspect-[4/3] w-full bg-black">
                        <img
                          src={currentTrackedComplaint.photoUrl}
                          alt="Citizen Report Photo"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-3 bg-slate-900/90 text-xs flex items-center justify-between">
                        <span className="font-bold text-amber-400">Before: Citizen Report</span>
                        <span className="font-mono text-[11px] text-slate-400">
                          {currentTrackedComplaint.location.coordinates.lat.toFixed(4)}°N, {currentTrackedComplaint.location.coordinates.lng.toFixed(4)}°E
                        </span>
                      </div>
                    </div>

                    {/* After Resolution Photo */}
                    {currentTrackedComplaint.resolutionProof ? (
                      <div className="bg-slate-900 rounded-2xl overflow-hidden border border-emerald-500/40 text-white relative">
                        <div className="aspect-[4/3] w-full bg-black">
                          <img
                            src={currentTrackedComplaint.resolutionProof.photoUrl}
                            alt="Resolution Evidence"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-3 bg-slate-900/90 text-xs flex items-center justify-between">
                          <span className="font-bold text-emerald-400">After: Field Resolution</span>
                          <span className="text-[10px] text-emerald-300 font-bold">✓ Verified Work</span>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center p-6 text-center text-slate-400">
                        <Clock className="w-8 h-8 text-slate-300 mb-2" />
                        <div className="text-xs font-bold text-slate-600">Resolution Photo Pending</div>
                        <div className="text-[11px] text-slate-400 mt-1 max-w-xs">
                          Field worker will upload high-resolution GPS evidence upon completing repairs.
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* CITIZEN RESOLUTION CONFIRMATION BOX (If Resolved or Pending Confirmation) */}
                {currentTrackedComplaint.status === 'resolved' && (
                  <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border-2 border-emerald-400 rounded-2xl p-5 shadow-sm">
                    <div className="flex items-start gap-3 mb-3">
                      <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-bold text-sm text-emerald-950">
                          {t.confirmResolutionTitle || 'Citizen Resolution Verification Required'}
                        </h4>
                        <p className="text-xs text-emerald-800 mt-0.5 leading-relaxed">
                          {t.confirmResolutionSubtitle || 'The municipal team has reported this issue as fixed. Please inspect the after-fix photograph above and verify if the issue is completely resolved.'}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          onCitizenConfirmResolution(currentTrackedComplaint.id, true);
                          confetti({ particleCount: 50, spread: 60 });
                        }}
                        className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow flex items-center gap-1.5 cursor-pointer"
                      >
                        <ThumbsUp className="w-4 h-4" />
                        <span>{t.btnIssueResolved || '✓ Yes, Issue is Resolved (Close)'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowReopenModalForId(currentTrackedComplaint.id)}
                        className="px-5 py-2.5 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 border border-rose-300 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <ThumbsDown className="w-4 h-4" />
                        <span>{t.btnIssueStillExists || '✕ Issue Still Exists (Reopen)'}</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Assigned Personnel Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <div className="text-xs font-bold text-slate-500 uppercase mb-1">Responsible Authority</div>
                    <div className="font-bold text-sm text-slate-900">
                      {currentTrackedComplaint.assignedAuthority.officerName}
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5">
                      {currentTrackedComplaint.assignedAuthority.zone} • {currentTrackedComplaint.assignedAuthority.ward}
                    </div>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <div className="text-xs font-bold text-slate-500 uppercase mb-1">Assigned Field Worker / Volunteer</div>
                    {currentTrackedComplaint.assignedVolunteer ? (
                      <div>
                        <div className="font-bold text-sm text-slate-900">
                          {currentTrackedComplaint.assignedVolunteer.name}
                        </div>
                        <div className="text-xs text-emerald-700 font-semibold mt-0.5">
                          Specialty: {currentTrackedComplaint.assignedVolunteer.specialty}
                        </div>
                      </div>
                    ) : (
                      <div className="text-xs text-slate-500 italic">Dispatched to Ward RRT roster</div>
                    )}
                  </div>
                </div>

                {/* Timeline Log */}
                <div>
                  <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-3">
                    Audit Log & Activity History
                  </h3>
                  <div className="space-y-3 border-l-2 border-slate-200 ml-2 pl-4">
                    {currentTrackedComplaint.timeline.map((event) => (
                      <div key={event.id} className="relative">
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 absolute -left-[21px] top-1" />
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-900">{event.title}</span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {new Date(event.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5">{event.description}</p>
                        <div className="text-[10px] text-slate-400 mt-1">Actor: {event.actor}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-3xl p-12 text-center text-slate-400">
                Select a complaint from the left list to view tracking details.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================== LOCATION CONFIRMATION MODAL ===================== */}
      {showLocationConfirmModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-slate-900">
                  {t.locationConfirmationPrompt || 'Is this the correct location of the issue?'}
                </h3>
                <p className="text-xs text-slate-500">
                  Accurate GPS coordinates ensure the issue is automatically routed to the right ward engineer.
                </p>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2 text-xs">
              <div>
                <span className="font-bold text-slate-700">Address: </span>
                <span className="text-slate-900 font-semibold">{locationDetails.address}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Ward: <b className="text-emerald-700">{locationDetails.ward}</b></span>
                <span>Zone: <b>{locationDetails.zone}</b></span>
              </div>
              <div className="font-mono text-slate-500 pt-1 border-t border-slate-200">
                GPS: {currentCoords.lat.toFixed(6)}° N, {currentCoords.lng.toFixed(6)}° E (±{currentCoords.accuracy}m)
              </div>
            </div>

            <div className="h-48 rounded-xl overflow-hidden border border-slate-200">
              <InteractiveMap
                center={currentCoords}
                zoom={16}
                isPinSelectable={true}
                onPinChange={handleMapPinRelocate}
                className="w-full h-full"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowLocationConfirmModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs cursor-pointer"
              >
                {t.cancel || 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsLocationConfirmed(true);
                  setShowLocationConfirmModal(false);
                }}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md cursor-pointer"
              >
                ✓ {t.confirmLocationBtn || 'Yes, Confirm Location'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================== CITIZEN REOPEN MODAL ===================== */}
      {showReopenModalForId && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900">Reopen Civic Complaint</h3>
                <p className="text-xs text-slate-500">Provide details for the municipal authority audit.</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {t.reopenReasonPrompt || 'Please specify what is still pending or why the fix is unsatisfactory:'}
              </label>
              <textarea
                rows={3}
                value={reopenReasonText}
                onChange={(e) => setReopenReasonText(e.target.value)}
                placeholder="e.g., The manhole lid placed is cracked; debris left behind on road..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 focus:outline-none focus:border-rose-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowReopenModalForId(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (showReopenModalForId) {
                    onCitizenConfirmResolution(showReopenModalForId, false, reopenReasonText);
                    setShowReopenModalForId(null);
                    setReopenReasonText('');
                  }
                }}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md cursor-pointer"
              >
                Confirm Reopen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
