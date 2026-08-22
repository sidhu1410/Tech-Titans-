export type LanguageCode = 'en' | 'hi' | 'ta' | 'te' | 'bn' | 'mr' | 'gu' | 'kn' | 'pa';

export type PriorityCategory = 'category_1' | 'category_2' | 'category_3';

export type ComplaintStatus = 
  | 'submitted' 
  | 'under_review' 
  | 'assigned' 
  | 'in_progress' 
  | 'resolved' 
  | 'closed' 
  | 'reopened';

export type UserRole = 'citizen' | 'authority' | 'volunteer';

export interface LocationCoords {
  lat: number;
  lng: number;
  accuracy?: number;
}

export interface LocationInfo {
  address: string;
  landmark?: string;
  ward: string;
  zone: string;
  city: string;
  pincode?: string;
  coordinates: LocationCoords;
}

export interface IssueDefinition {
  id: string;
  name: string;
  departmentId: string;
  departmentName: string;
  defaultPriority: PriorityCategory;
  description: string;
  iconName: string;
  expectedResolution: string; // e.g. "Within 2 Hours", "2-3 Days", "2-4 Weeks"
  slaHours: number;
  keywords: string[];
}

export interface TimelineEvent {
  id: string;
  status: ComplaintStatus;
  title: string;
  description: string;
  timestamp: string;
  actor: string;
  role: 'citizen' | 'authority' | 'volunteer' | 'system';
}

export interface ResolutionProof {
  resolvedAt: string;
  photoUrl: string;
  notes: string;
  workerName: string;
  workerPhone?: string;
  coordinates?: LocationCoords;
  materialsUsed?: string;
  authorityVerifiedAt?: string;
  authorityOfficer?: string;
}

export interface CitizenFeedback {
  isConfirmedResolved: boolean;
  feedbackText?: string;
  reopenReason?: string;
  timestamp: string;
  rating?: number;
}

export interface Complaint {
  id: string; // e.g., CIVIC-2026-8942
  issueId: string;
  issueTitle: string;
  departmentId: string;
  departmentName: string;
  
  citizenSelectedPriority: PriorityCategory;
  validatedPriority: PriorityCategory;
  authorityOverriddenPriority?: PriorityCategory;
  priorityOverrideReason?: string;
  finalPriority: PriorityCategory;
  
  priorityMismatchDetected?: boolean;
  priorityMismatchMessage?: string;
  severityContextFlags: {
    nearSchoolOrHospital: boolean;
    causedAccidents: boolean;
    blockingEmergencyVehicles: boolean;
    liveVoltageOrGasLeak: boolean;
    monsoonFloodRisk: boolean;
  };

  photoUrl: string;
  location: LocationInfo;
  description: string;
  
  timestamp: string;
  status: ComplaintStatus;
  
  crowdImpactScore: number; // 0 - 100
  duplicateCount: number;
  linkedComplaintIds: string[];
  
  citizenInfo: {
    name: string;
    phone: string;
    isAnonymous: boolean;
    citizenId: string;
  };
  
  assignedAuthority: {
    department: string;
    zone: string;
    ward: string;
    officerName: string;
  };
  
  assignedVolunteer?: {
    id: string;
    name: string;
    phone: string;
    specialty: string;
    assignedAt: string;
  };
  
  resolutionProof?: ResolutionProof;
  citizenFeedback?: CitizenFeedback;
  
  timeline: TimelineEvent[];
}

export interface Volunteer {
  id: string;
  name: string;
  phone: string;
  zone: string;
  department: string;
  specialty: string;
  activeTasks: number;
  completedTasks: number;
  rating: number;
  available: boolean;
  currentCoords: LocationCoords;
  avatarUrl?: string;
}

export interface AppNotification {
  id: string;
  complaintId: string;
  type: 'submitted' | 'priority_changed' | 'assigned' | 'in_progress' | 'resolved' | 'reopened' | 'citizen_confirmed' | 'urgent_alert';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  targetRole: 'citizen' | 'authority' | 'volunteer' | 'all';
}
