import React, { useState, useEffect } from 'react';
import {
  Complaint,
  LanguageCode,
  UserRole,
  AppNotification,
  PriorityCategory,
  ComplaintStatus,
} from './types';
import { SEED_COMPLAINTS, SEED_VOLUNTEERS } from './data/civicRules';
import { LanguageSelectorScreen } from './components/LanguageSelectorScreen';
import { LoginPortal } from './components/LoginPortalModal';
import { Navbar } from './components/Navbar';
import { CitizenPortal } from './components/CitizenPortal';
import { AuthorityPortal } from './components/AuthorityPortal';
import { VolunteerPortal } from './components/VolunteerPortal';

const STORAGE_KEY_COMPLAINTS = 'nagarik_seva_complaints_v1';
const STORAGE_KEY_NOTIFS = 'nagarik_seva_notifs_v1';
const STORAGE_KEY_LANG = 'nagarik_seva_lang_v1';

export default function App() {
  // App Stages: 'language_selection' -> 'login' -> 'app'
  const [appStage, setAppStage] = useState<'language_selection' | 'login' | 'app'>('language_selection');
  
  // Selected Language
  const [currentLanguage, setCurrentLanguage] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_LANG);
    return (saved as LanguageCode) || 'en';
  });

  // User Role & Profile
  const [currentRole, setCurrentRole] = useState<UserRole>('citizen');
  const [userProfile, setUserProfile] = useState<any>({
    name: 'Sunil Rao',
    phone: '+91 98450 77123',
    citizenId: 'CIT-7819',
  });

  // Main Active Tab
  const [activeTab, setActiveTab] = useState<'report' | 'track' | 'authority' | 'volunteer'>('report');
  const [focusedComplaintId, setFocusedComplaintId] = useState<string | null>(null);

  // Complaints State with LocalStorage
  const [complaints, setComplaints] = useState<Complaint[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_COMPLAINTS);
      if (saved) return JSON.parse(saved);
    } catch (_) {}
    return SEED_COMPLAINTS;
  });

  // Notifications State
  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_NOTIFS);
      if (saved) return JSON.parse(saved);
    } catch (_) {}
    return [
      {
        id: 'n-1',
        complaintId: 'CIVIC-2026-8941',
        type: 'submitted',
        title: 'Emergency Life-Threatening Peril Registered',
        message: 'Open manhole flagged in Koramangala Ward 21. Critical 2h SLA initiated.',
        timestamp: '2026-08-22T08:35:00Z',
        read: false,
        targetRole: 'all',
      },
      {
        id: 'n-2',
        complaintId: 'CIVIC-2026-8790',
        type: 'resolved',
        title: 'Road Surface Restored & Proof Stamped',
        message: 'Bitumen asphalt leveling completed on 100ft Rd Indiranagar. Awaiting citizen confirmation.',
        timestamp: '2026-08-22T07:15:00Z',
        read: false,
        targetRole: 'citizen',
      },
    ];
  });

  // Save to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_COMPLAINTS, JSON.stringify(complaints));
    } catch (_) {}
  }, [complaints]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_NOTIFS, JSON.stringify(notifications));
    } catch (_) {}
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_LANG, currentLanguage);
  }, [currentLanguage]);

  // Dispatch App Notification Helper
  const addNotification = (
    complaintId: string,
    type: AppNotification['type'],
    title: string,
    message: string,
    targetRole: AppNotification['targetRole'] = 'all'
  ) => {
    const newNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      complaintId,
      type,
      title,
      message,
      timestamp: new Date().toISOString(),
      read: false,
      targetRole,
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  // 1. Handle New Complaint Submission from Citizen
  const handleCitizenSubmitComplaint = (newComplaint: Complaint) => {
    setComplaints((prev) => [newComplaint, ...prev]);

    addNotification(
      newComplaint.id,
      'submitted',
      `New ${newComplaint.finalPriority.toUpperCase().replace('_', ' ')} Complaint Registered`,
      `${newComplaint.issueTitle} reported at ${newComplaint.location.ward} with Crowd Score ${newComplaint.crowdImpactScore}/100.`,
      'all'
    );
  };

  // 2. Handle Authority Priority Override
  const handleAuthorityOverridePriority = (
    complaintId: string,
    newPriority: PriorityCategory,
    reason: string
  ) => {
    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id === complaintId) {
          const oldPriority = c.finalPriority;
          const updatedTimeline = [
            ...c.timeline,
            {
              id: `t-${Date.now()}`,
              status: c.status,
              title: `Priority Reclassified to ${newPriority.toUpperCase().replace('_', ' ')}`,
              description: `Authority Override by Municipal Officer. Reason: "${reason}". Previous: ${oldPriority.toUpperCase()}`,
              timestamp: new Date().toISOString(),
              actor: 'Municipal Executive Engineer',
              role: 'authority' as const,
            },
          ];

          return {
            ...c,
            finalPriority: newPriority,
            authorityOverriddenPriority: newPriority,
            priorityOverrideReason: reason,
            timeline: updatedTimeline,
          };
        }
        return c;
      })
    );

    addNotification(
      complaintId,
      'priority_changed',
      'Priority Reclassified by Municipal Authority',
      `Your complaint ${complaintId} priority changed to ${newPriority.toUpperCase().replace('_', ' ')}. Reason: ${reason}`,
      'citizen'
    );
  };

  // 3. Handle Authority Volunteer Assignment
  const handleAuthorityAssignVolunteer = (complaintId: string, volunteerId: string) => {
    const vol = SEED_VOLUNTEERS.find((v) => v.id === volunteerId) || SEED_VOLUNTEERS[0];

    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id === complaintId) {
          const updatedTimeline = [
            ...c.timeline,
            {
              id: `t-${Date.now()}`,
              status: 'assigned' as ComplaintStatus,
              title: `Field Worker Dispatched: ${vol.name}`,
              description: `Assigned based on specialty (${vol.specialty}) and vicinity lock.`,
              timestamp: new Date().toISOString(),
              actor: 'Executive Engineer',
              role: 'authority' as const,
            },
          ];

          return {
            ...c,
            status: 'assigned',
            assignedVolunteer: {
              id: vol.id,
              name: vol.name,
              phone: vol.phone,
              specialty: vol.specialty,
              assignedAt: new Date().toISOString(),
            },
            timeline: updatedTimeline,
          };
        }
        return c;
      })
    );

    addNotification(
      complaintId,
      'assigned',
      'Field Team Assigned to Incident',
      `Field technician ${vol.name} assigned to work on ${complaintId}.`,
      'all'
    );
  };

  // 4. Handle Volunteer Start Work
  const handleVolunteerStartWork = (complaintId: string) => {
    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id === complaintId) {
          const updatedTimeline = [
            ...c.timeline,
            {
              id: `t-${Date.now()}`,
              status: 'in_progress' as ComplaintStatus,
              title: 'On-Site Repair Work Commenced',
              description: 'Field response team on site with repair machinery.',
              timestamp: new Date().toISOString(),
              actor: c.assignedVolunteer?.name || 'Field Team',
              role: 'volunteer' as const,
            },
          ];
          return {
            ...c,
            status: 'in_progress',
            timeline: updatedTimeline,
          };
        }
        return c;
      })
    );

    addNotification(
      complaintId,
      'in_progress',
      'Work In Progress On-Site',
      `Ground repairs have commenced for ${complaintId}.`,
      'citizen'
    );
  };

  // 5. Handle Volunteer Submit Resolution Proof
  const handleVolunteerSubmitResolutionProof = (
    complaintId: string,
    proofPhotoUrl: string,
    notes: string,
    materialsUsed?: string
  ) => {
    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id === complaintId) {
          const updatedTimeline = [
            ...c.timeline,
            {
              id: `t-${Date.now()}`,
              status: 'resolved' as ComplaintStatus,
              title: 'Repair Complete & GPS Photo Proof Uploaded',
              description: `Work notes: "${notes}". Materials: ${materialsUsed || 'Standard municipal stock'}.`,
              timestamp: new Date().toISOString(),
              actor: c.assignedVolunteer?.name || 'Field Technician',
              role: 'volunteer' as const,
            },
          ];

          return {
            ...c,
            status: 'resolved',
            resolutionProof: {
              resolvedAt: new Date().toISOString(),
              photoUrl: proofPhotoUrl,
              notes,
              workerName: c.assignedVolunteer?.name || 'Field Technician',
              materialsUsed,
            },
            timeline: updatedTimeline,
          };
        }
        return c;
      })
    );

    addNotification(
      complaintId,
      'resolved',
      'Issue Resolved by Field Team',
      `Repairs completed for ${complaintId}. Please inspect proof photo and confirm resolution.`,
      'all'
    );
  };

  // 6. Handle Authority Verification of Resolution
  const handleAuthorityVerifyResolution = (complaintId: string, isApproved: boolean) => {
    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id === complaintId) {
          const newStatus = isApproved ? 'resolved' : 'in_progress';
          const updatedTimeline = [
            ...c.timeline,
            {
              id: `t-${Date.now()}`,
              status: newStatus,
              title: isApproved ? 'Resolution Audited & Verified by Authority' : 'Rework Requested by Authority',
              description: isApproved
                ? 'Executive Engineer verified GPS-stamped resolution evidence.'
                : 'Quality audit rejected photo proof; returned to field worker for rework.',
              timestamp: new Date().toISOString(),
              actor: 'Er. Rajesh Varma (Executive Engineer)',
              role: 'authority' as const,
            },
          ];

          return {
            ...c,
            status: newStatus,
            resolutionProof: c.resolutionProof
              ? {
                  ...c.resolutionProof,
                  authorityVerifiedAt: isApproved ? new Date().toISOString() : undefined,
                  authorityOfficer: 'Er. Rajesh Varma',
                }
              : undefined,
            timeline: updatedTimeline,
          };
        }
        return c;
      })
    );
  };

  // 7. Handle Citizen Confirmation (✓ Confirm Resolved / ✕ Reopen)
  const handleCitizenConfirmResolution = (
    complaintId: string,
    isConfirmed: boolean,
    feedbackText?: string
  ) => {
    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id === complaintId) {
          const newStatus = isConfirmed ? 'closed' : 'reopened';
          const updatedTimeline = [
            ...c.timeline,
            {
              id: `t-${Date.now()}`,
              status: newStatus,
              title: isConfirmed ? 'Citizen Verified & Closed' : 'Citizen Reopened Complaint',
              description: isConfirmed
                ? 'Citizen inspected repair and confirmed satisfaction.'
                : `Citizen reported problem still exists: "${feedbackText || 'Unsatisfactory resolution'}"`,
              timestamp: new Date().toISOString(),
              actor: c.citizenInfo.name,
              role: 'citizen' as const,
            },
          ];

          return {
            ...c,
            status: newStatus,
            citizenFeedback: {
              isConfirmedResolved: isConfirmed,
              feedbackText,
              timestamp: new Date().toISOString(),
            },
            timeline: updatedTimeline,
          };
        }
        return c;
      })
    );

    if (isConfirmed) {
      addNotification(
        complaintId,
        'citizen_confirmed',
        'Ticket Closed & Verified by Citizen',
        `Citizen confirmed satisfactory resolution for ${complaintId}.`,
        'all'
      );
    } else {
      addNotification(
        complaintId,
        'reopened',
        '⚠️ Complaint Reopened by Citizen',
        `Citizen reported issue still exists for ${complaintId}. Rerouted to Executive Engineer.`,
        'authority'
      );
    }
  };

  // Mark notification read
  const handleMarkNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  // ==================== SCREEN 1: LANGUAGE SELECTION ====================
  if (appStage === 'language_selection') {
    return (
      <LanguageSelectorScreen
        currentLanguage={currentLanguage}
        onSelectLanguage={(lang) => setCurrentLanguage(lang)}
        onProceed={() => setAppStage('login')}
      />
    );
  }

  // ==================== SCREEN 2: LOGIN PORTAL ====================
  if (appStage === 'login') {
    return (
      <LoginPortal
        currentLanguage={currentLanguage}
        onSelectRole={(role, profile) => {
          setCurrentRole(role);
          if (profile) setUserProfile(profile);
          if (role === 'authority') setActiveTab('authority');
          else if (role === 'volunteer') setActiveTab('volunteer');
          else setActiveTab('report');
          setAppStage('app');
        }}
        onChangeLanguageClick={() => setAppStage('language_selection')}
      />
    );
  }

  // ==================== SCREEN 3: MAIN APP EXPERIENCE ====================
  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-between text-slate-900 font-sans">
      {/* Top Navbar */}
      <Navbar
        currentRole={currentRole}
        currentLanguage={currentLanguage}
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          if (tab === 'authority') setCurrentRole('authority');
          else if (tab === 'volunteer') setCurrentRole('volunteer');
          else setCurrentRole('citizen');
        }}
        onRoleChange={(role) => {
          setCurrentRole(role);
          if (role === 'authority') setActiveTab('authority');
          else if (role === 'volunteer') setActiveTab('volunteer');
          else setActiveTab('report');
        }}
        onLanguageChange={(lang) => setCurrentLanguage(lang)}
        notifications={notifications}
        onMarkNotificationRead={handleMarkNotificationRead}
        onSelectNotificationComplaint={(complaintId) => {
          setFocusedComplaintId(complaintId);
          if (currentRole === 'citizen') setActiveTab('track');
          else if (currentRole === 'authority') setActiveTab('authority');
          else setActiveTab('volunteer');
        }}
        userProfile={userProfile}
      />

      {/* Main View Container */}
      <main className="flex-1">
        {activeTab === 'report' || activeTab === 'track' ? (
          <CitizenPortal
            currentLanguage={currentLanguage}
            complaints={complaints}
            onSubmitComplaint={handleCitizenSubmitComplaint}
            onCitizenConfirmResolution={handleCitizenConfirmResolution}
            initialTab={activeTab}
            preSelectedComplaintId={focusedComplaintId}
            userProfile={userProfile}
          />
        ) : activeTab === 'authority' ? (
          <AuthorityPortal
            currentLanguage={currentLanguage}
            complaints={complaints}
            volunteers={SEED_VOLUNTEERS}
            onOverridePriority={handleAuthorityOverridePriority}
            onAssignVolunteer={handleAuthorityAssignVolunteer}
            onVerifyResolution={handleAuthorityVerifyResolution}
            onUpdateStatus={(complaintId, status) => {
              setComplaints((prev) =>
                prev.map((c) => (c.id === complaintId ? { ...c, status } : c))
              );
            }}
            userZone={userProfile?.zone || 'South Municipal Zone'}
          />
        ) : (
          <VolunteerPortal
            currentLanguage={currentLanguage}
            complaints={complaints}
            volunteerName={userProfile?.name || 'Ramesh Kumar (Ward Junior Engineer)'}
            onStartWork={handleVolunteerStartWork}
            onSubmitResolutionProof={handleVolunteerSubmitResolutionProof}
          />
        )}
      </main>

      {/* Global Civic Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 py-6 text-xs text-center">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="text-slate-300 font-semibold">Nagarik Seva</span>
            <span>• Smart Civic Grievance & Municipal Resolution System</span>
          </div>

          <div className="flex items-center gap-4 text-slate-400">
            <button
              type="button"
              onClick={() => setAppStage('language_selection')}
              className="hover:text-emerald-400 underline cursor-pointer"
            >
              Language Selection Screen
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => setAppStage('login')}
              className="hover:text-emerald-400 underline cursor-pointer"
            >
              Access Portals
            </button>
            <span>•</span>
            <span className="font-mono text-emerald-400">Toll Free: 1916 / 112</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
