import { Complaint, IssueDefinition, PriorityCategory, Volunteer } from '../types';

export const CIVIC_DEPARTMENTS = [
  { id: 'roads', name: 'Roads & Bridges Department', icon: 'Construction' },
  { id: 'electrical', name: 'Electricity & Streetlighting Board', icon: 'Zap' },
  { id: 'water_sewage', name: 'Water Supply & Sewerage Board', icon: 'Droplets' },
  { id: 'sanitation', name: 'Solid Waste & Sanitation Department', icon: 'Trash2' },
  { id: 'structures', name: 'Public Safety & Structural Audit', icon: 'AlertTriangle' },
  { id: 'parks_encroachment', name: 'Parks & Town Planning', icon: 'Trees' },
];

export const MUNICIPAL_ZONES = [
  { id: 'north_zone', name: 'North Municipal Zone', wards: ['Ward 12 - Malleshwaram / Civil Lines', 'Ward 14 - Model Town', 'Ward 18 - Sadar Bazaar'] },
  { id: 'south_zone', name: 'South Municipal Zone', wards: ['Ward 21 - Koramangala / Saket', 'Ward 24 - Jayanagar / Hauz Khas', 'Ward 29 - Indiranagar'] },
  { id: 'central_zone', name: 'Central Zone', wards: ['Ward 01 - Connaught Place / MG Road', 'Ward 05 - Shivaji Nagar', 'Ward 09 - Gandhi Square'] },
  { id: 'east_zone', name: 'East Municipal Zone', wards: ['Ward 33 - Whitefield / Mayur Vihar', 'Ward 37 - Anand Vihar', 'Ward 40 - Laxmi Nagar'] },
  { id: 'west_zone', name: 'West Municipal Zone', wards: ['Ward 45 - Rajouri Garden / Rajajinagar', 'Ward 48 - Punjabi Bagh', 'Ward 52 - Janakpuri'] },
];

export const ISSUE_DEFINITIONS: IssueDefinition[] = [
  // Category 1 - Critical / Life-Threatening
  {
    id: 'open_manhole',
    name: 'Open or Uncovered Manhole',
    departmentId: 'water_sewage',
    departmentName: 'Water Supply & Sewerage Board',
    defaultPriority: 'category_1',
    description: 'Deep exposed chamber on road or footpath presenting fatal pedestrian or vehicle fall hazard',
    iconName: 'AlertOctagon',
    expectedResolution: 'Within 2 Hours',
    slaHours: 2,
    keywords: ['manhole', 'open drain', 'chamber', 'drain hole', 'man hole'],
  },
  {
    id: 'exposed_live_wire',
    name: 'Exposed High-Voltage Electrical Wire / Fallen Pole',
    departmentId: 'electrical',
    departmentName: 'Electricity & Streetlighting Board',
    defaultPriority: 'category_1',
    description: 'Dangling live wire, sparking junction box, or bent electrical pole sparking on street',
    iconName: 'ZapOff',
    expectedResolution: 'Within 2 Hours',
    slaHours: 2,
    keywords: ['wire', 'electric shock', 'sparking', 'transformer', 'pole fallen', 'short circuit'],
  },
  {
    id: 'major_sewage_burst',
    name: 'Major Toxic Sewage Overflow / Pipeline Burst',
    departmentId: 'water_sewage',
    departmentName: 'Water Supply & Sewerage Board',
    defaultPriority: 'category_1',
    description: 'High pressure blackwater flooding roads and entering residential homes causing immediate health disaster',
    iconName: 'Waves',
    expectedResolution: 'Within 3-4 Hours',
    slaHours: 4,
    keywords: ['sewage burst', 'toxic water', 'blackwater', 'drain blast', 'flooding home'],
  },
  {
    id: 'collapsed_structure',
    name: 'Collapsed Wall / Dangerous Hanging Structure',
    departmentId: 'structures',
    departmentName: 'Public Safety & Structural Audit',
    defaultPriority: 'category_1',
    description: 'Crumbling public wall, fallen tree on active roadway, or overhead slab ready to collapse',
    iconName: 'Building2',
    expectedResolution: 'Within 2 Hours',
    slaHours: 2,
    keywords: ['collapse', 'falling wall', 'slab crack', 'tree fell', 'debris block'],
  },
  {
    id: 'severe_flash_flood',
    name: 'Severe Flash Waterlogging Trapping People / Vehicles',
    departmentId: 'roads',
    departmentName: 'Roads & Bridges Department',
    defaultPriority: 'category_1',
    description: 'Submerged underpass or road where water level exceeds 2.5 feet, risking drowning or trapped vehicles',
    iconName: 'ShieldAlert',
    expectedResolution: 'Within 2 Hours',
    slaHours: 2,
    keywords: ['underpass flood', 'drowning risk', 'trapped cars', 'flash flood'],
  },

  // Category 2 - High Priority / Short-Term
  {
    id: 'large_pothole',
    name: 'Large Dangerous Pothole / Crater on Arterial Road',
    departmentId: 'roads',
    departmentName: 'Roads & Bridges Department',
    defaultPriority: 'category_2',
    description: 'Deep road depression causing two-wheeler skid hazards and traffic slowdowns',
    iconName: 'Car',
    expectedResolution: 'Within 48-72 Hours',
    slaHours: 48,
    keywords: ['pothole', 'broken asphalt', 'crater', 'road damage'],
  },
  {
    id: 'broken_streetlight',
    name: 'Broken Streetlights / Dark Stretch',
    departmentId: 'electrical',
    departmentName: 'Electricity & Streetlighting Board',
    defaultPriority: 'category_2',
    description: 'Non-functional streetlights creating dangerous dark corridors for night commuters and women safety',
    iconName: 'LightbulbOff',
    expectedResolution: 'Within 48 Hours',
    slaHours: 48,
    keywords: ['streetlight', 'dark street', 'lamp post', 'light not working'],
  },
  {
    id: 'blocked_drain',
    name: 'Blocked Stormwater Drain / Stagnant Water Accumulation',
    departmentId: 'water_sewage',
    departmentName: 'Water Supply & Sewerage Board',
    defaultPriority: 'category_2',
    description: 'Plastic choked storm drain causing stagnant mosquito breeding puddle and foul odor',
    iconName: 'DropletOff',
    expectedResolution: 'Within 3 Days',
    slaHours: 72,
    keywords: ['blocked drain', 'stagnant water', 'mosquito breeding', 'choked gutter'],
  },
  {
    id: 'major_garbage_dump',
    name: 'Major Garbage Overflow / Uncollected Community Bin',
    departmentId: 'sanitation',
    departmentName: 'Solid Waste & Sanitation Department',
    defaultPriority: 'category_2',
    description: 'Piles of rotting municipal solid waste spilling onto main road without clearance for days',
    iconName: 'Trash2',
    expectedResolution: 'Within 24-48 Hours',
    slaHours: 36,
    keywords: ['garbage dump', 'trash spill', 'dustbin overflow', 'waste accumulation'],
  },
  {
    id: 'damaged_traffic_signal',
    name: 'Malfunctioning Traffic Signal / Blinking Signal',
    departmentId: 'electrical',
    departmentName: 'Electricity & Streetlighting Board',
    defaultPriority: 'category_2',
    description: 'Dead or erratic traffic signal at major junction causing traffic gridlock',
    iconName: 'TrafficCone',
    expectedResolution: 'Within 24 Hours',
    slaHours: 24,
    keywords: ['traffic signal', 'traffic light', 'red light broken', 'junction light'],
  },
  {
    id: 'broken_footpath',
    name: 'Broken Footpath Paver Slabs / Pedestrian Obstruction',
    departmentId: 'roads',
    departmentName: 'Roads & Bridges Department',
    defaultPriority: 'category_2',
    description: 'Missing tiles, jutting rebar or uneven concrete walking path forcing pedestrians into traffic',
    iconName: 'Footprints',
    expectedResolution: 'Within 4-5 Days',
    slaHours: 96,
    keywords: ['footpath', 'broken pavement', 'sidewalk', 'pedestrian walk'],
  },
  {
    id: 'public_toilet_unsanitary',
    name: 'Defunct / Filthy Public Toilet Complex',
    departmentId: 'sanitation',
    departmentName: 'Solid Waste & Sanitation Department',
    defaultPriority: 'category_2',
    description: 'Public lavatory with no water supply, broken doors, or overflowing tanks',
    iconName: 'Bath',
    expectedResolution: 'Within 48 Hours',
    slaHours: 48,
    keywords: ['public toilet', 'lavatory', 'washroom', 'urinal broken'],
  },

  // Category 3 - General / Long-Term
  {
    id: 'park_maintenance',
    name: 'Community Park Maintenance & Greenery Pruning',
    departmentId: 'parks_encroachment',
    departmentName: 'Parks & Town Planning',
    defaultPriority: 'category_3',
    description: 'Overgrown weeds, broken playground swings, dead tree branches, or bench repair in public parks',
    iconName: 'Trees',
    expectedResolution: 'Within 2-3 Weeks',
    slaHours: 360,
    keywords: ['park', 'garden', 'swings', 'jogging track', 'overgrown grass'],
  },
  {
    id: 'encroachment_public_space',
    name: 'Encroachment of Footpath / Public Road Corridor',
    departmentId: 'parks_encroachment',
    departmentName: 'Parks & Town Planning',
    defaultPriority: 'category_3',
    description: 'Illegal temporary kiosks, unauthorized vehicle parking shed, or construction dumping on right-of-way',
    iconName: 'Fence',
    expectedResolution: 'Within 3-4 Weeks',
    slaHours: 500,
    keywords: ['encroachment', 'illegal booth', 'blocked right of way', 'road takeover'],
  },
  {
    id: 'drainage_system_overhaul',
    name: 'Long-Term Stormwater Underground Channel Upgradation',
    departmentId: 'water_sewage',
    departmentName: 'Water Supply & Sewerage Board',
    defaultPriority: 'category_3',
    description: 'Request for concrete culvert widening or new underground sewer conduit in unserved neighborhood',
    iconName: 'Pipette',
    expectedResolution: 'Within 4-6 Weeks (Subject to Tendering)',
    slaHours: 720,
    keywords: ['new drainage pipeline', 'culvert construction', 'long term drainage'],
  },
  {
    id: 'noise_air_pollution',
    name: 'Industrial / Commercial Pollution & Waste Discharge',
    departmentId: 'sanitation',
    departmentName: 'Solid Waste & Sanitation Department',
    defaultPriority: 'category_3',
    description: 'Smoke discharge from unauthorized workshops or constant loud noise during prohibited night hours',
    iconName: 'Wind',
    expectedResolution: 'Within 2-3 Weeks',
    slaHours: 360,
    keywords: ['pollution', 'chemical smell', 'factory smoke', 'generator noise'],
  },
  {
    id: 'civic_civility_signage',
    name: 'Civic Directional Signboards & Road Name Plaques',
    departmentId: 'roads',
    departmentName: 'Roads & Bridges Department',
    defaultPriority: 'category_3',
    description: 'Missing street name plates, faded zebra crossings, or installation of speed breaker warning signs',
    iconName: 'Signpost',
    expectedResolution: 'Within 3 Weeks',
    slaHours: 400,
    keywords: ['signboard', 'street sign', 'road painting', 'speed breaker mark'],
  },
];

/**
 * Intelligent Priority Validation Engine
 * Evaluates whether user's selected priority matches the true issue baseline,
 * or if escalating severity flags legitimately justify an upgrade!
 */
export function validateCivicPriority(
  issueId: string,
  citizenPriority: PriorityCategory,
  contextFlags: {
    nearSchoolOrHospital: boolean;
    causedAccidents: boolean;
    blockingEmergencyVehicles: boolean;
    liveVoltageOrGasLeak: boolean;
    monsoonFloodRisk: boolean;
  }
): {
  isValid: boolean;
  recommendedPriority: PriorityCategory;
  mismatchReason?: string;
  autoEscalated: boolean;
  escalationReason?: string;
} {
  const issue = ISSUE_DEFINITIONS.find((i) => i.id === issueId);
  if (!issue) {
    return {
      isValid: true,
      recommendedPriority: citizenPriority,
      autoEscalated: false,
    };
  }

  const basePriority = issue.defaultPriority;

  // Check if context flags legitimately escalate the priority
  const hasSevereContext =
    contextFlags.causedAccidents ||
    contextFlags.liveVoltageOrGasLeak ||
    contextFlags.blockingEmergencyVehicles ||
    (contextFlags.nearSchoolOrHospital && (basePriority === 'category_2' || issueId === 'large_pothole'));

  // Scenario 1: Base is Category 3 (e.g. Park maintenance, signage) but citizen chose Category 1 (Life-Threatening)
  if (basePriority === 'category_3' && citizenPriority === 'category_1' && !hasSevereContext) {
    return {
      isValid: false,
      recommendedPriority: 'category_3',
      mismatchReason: `⚠️ Priority Mismatch: "${issue.name}" is classified as Category 3 (General/Long-term). It does not qualify as Category 1 Life-Threatening unless direct physical hazard exists.`,
      autoEscalated: false,
    };
  }

  // Scenario 2: Base is Category 2 (e.g. pothole, broken streetlight) but citizen chose Category 1
  if (basePriority === 'category_2' && citizenPriority === 'category_1') {
    if (hasSevereContext) {
      return {
        isValid: true,
        recommendedPriority: 'category_1',
        autoEscalated: true,
        escalationReason: 'Escalated to Category 1 due to high-risk location (near school/hospital, reported accidents, or emergency blockage).',
      };
    } else {
      return {
        isValid: false,
        recommendedPriority: 'category_2',
        mismatchReason: `⚠️ Priority Mismatch: "${issue.name}" is standard Category 2 (High Priority, 48-72h SLA). Category 1 is reserved strictly for immediate life-threatening perils (e.g. open manholes, live wires).`,
        autoEscalated: false,
      };
    }
  }

  // Scenario 3: Base is Category 1 (Life-Threatening) but citizen chose Category 3 (under-prioritization)
  if (basePriority === 'category_1' && citizenPriority === 'category_3') {
    return {
      isValid: false,
      recommendedPriority: 'category_1',
      mismatchReason: `⚠️ Critical Safety Notice: "${issue.name}" poses an imminent public hazard. The system recommends escalating to Category 1 for immediate ~2 hour emergency response.`,
      autoEscalated: true,
    };
  }

  return {
    isValid: true,
    recommendedPriority: citizenPriority,
    autoEscalated: false,
  };
}

// Sample Volunteers Database
export const SEED_VOLUNTEERS: Volunteer[] = [
  {
    id: 'vol-101',
    name: 'Ramesh Kumar (Ward Junior Engineer)',
    phone: '+91 98450 12891',
    zone: 'South Municipal Zone',
    department: 'Water Supply & Sewerage Board',
    specialty: 'Sewerage & Manhole Fast-Action',
    activeTasks: 1,
    completedTasks: 142,
    rating: 4.9,
    available: true,
    currentCoords: { lat: 12.9352, lng: 77.6245 },
  },
  {
    id: 'vol-102',
    name: 'Priya Sundaram (Electrical Lineman)',
    phone: '+91 98201 44589',
    zone: 'South Municipal Zone',
    department: 'Electricity & Streetlighting Board',
    specialty: 'High Voltage & Streetlight Grids',
    activeTasks: 2,
    completedTasks: 98,
    rating: 4.8,
    available: true,
    currentCoords: { lat: 12.9298, lng: 77.6189 },
  },
  {
    id: 'vol-103',
    name: 'Amitabh Sen (Roads Field Inspector)',
    phone: '+91 97110 55678',
    zone: 'Central Zone',
    department: 'Roads & Bridges Department',
    specialty: 'Asphalt Repair & Pothole Patching',
    activeTasks: 0,
    completedTasks: 210,
    rating: 4.95,
    available: true,
    currentCoords: { lat: 12.9716, lng: 77.5946 },
  },
  {
    id: 'vol-104',
    name: 'Kavita Deshmukh (Sanitation Supervisor)',
    phone: '+91 94480 33112',
    zone: 'North Municipal Zone',
    department: 'Solid Waste & Sanitation Department',
    specialty: 'Debris Removal & Mechanized Sweeping',
    activeTasks: 1,
    completedTasks: 165,
    rating: 4.7,
    available: true,
    currentCoords: { lat: 13.0035, lng: 77.5701 },
  },
  {
    id: 'vol-105',
    name: 'Gurpreet Singh (Civil Defense Volunteer)',
    phone: '+91 98140 77890',
    zone: 'East Municipal Zone',
    department: 'Parks & Town Planning',
    specialty: 'Emergency Barricading & Traffic Safety',
    activeTasks: 0,
    completedTasks: 84,
    rating: 4.85,
    available: true,
    currentCoords: { lat: 12.9856, lng: 77.6632 },
  },
];

// Initial Seed Complaints
export const SEED_COMPLAINTS: Complaint[] = [
  {
    id: 'CIVIC-2026-8941',
    issueId: 'open_manhole',
    issueTitle: 'Open or Uncovered Manhole',
    departmentId: 'water_sewage',
    departmentName: 'Water Supply & Sewerage Board',
    citizenSelectedPriority: 'category_1',
    validatedPriority: 'category_1',
    finalPriority: 'category_1',
    severityContextFlags: {
      nearSchoolOrHospital: true,
      causedAccidents: true,
      blockingEmergencyVehicles: false,
      liveVoltageOrGasLeak: false,
      monsoonFloodRisk: true,
    },
    photoUrl: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80',
    location: {
      address: '14th Main Rd, Near National Public School, 4th Block',
      landmark: 'Opposite Café Coffee Day',
      ward: 'Ward 21 - Koramangala / Saket',
      zone: 'South Municipal Zone',
      city: 'Bengaluru',
      pincode: '560034',
      coordinates: { lat: 12.9348, lng: 77.6256 },
    },
    description: 'Deep 8-foot drainage chamber has completely missing concrete lid on the active pedestrian sidewalk right in front of the school gate. Two school children almost fell in during the evening drizzle.',
    timestamp: '2026-08-22T08:30:00Z',
    status: 'assigned',
    crowdImpactScore: 94,
    duplicateCount: 18,
    linkedComplaintIds: ['CIVIC-2026-8943', 'CIVIC-2026-8947', 'CIVIC-2026-8950'],
    citizenInfo: {
      name: 'Sunil Rao',
      phone: '+91 98450 77123',
      isAnonymous: false,
      citizenId: 'CIT-7819',
    },
    assignedAuthority: {
      department: 'Water Supply & Sewerage Board',
      zone: 'South Municipal Zone',
      ward: 'Ward 21',
      officerName: 'Er. Rajesh Varma (Executive Engineer)',
    },
    assignedVolunteer: {
      id: 'vol-101',
      name: 'Ramesh Kumar (Ward Junior Engineer)',
      phone: '+91 98450 12891',
      specialty: 'Sewerage & Manhole Fast-Action',
      assignedAt: '2026-08-22T09:00:00Z',
    },
    timeline: [
      {
        id: 't-1',
        status: 'submitted',
        title: 'Complaint Logged with Live GPS',
        description: 'Captured via mobile camera with coordinate lock (12.9348, 77.6256).',
        timestamp: '2026-08-22T08:30:00Z',
        actor: 'Sunil Rao (Citizen)',
        role: 'citizen',
      },
      {
        id: 't-2',
        status: 'under_review',
        title: 'Priority 1 Validated (Crowd Surge)',
        description: 'Crowd Impact Analysis detected 18 similar complaints in 100m. Emergency 2-hour SLA initiated.',
        timestamp: '2026-08-22T08:35:00Z',
        actor: 'Automated GIS Triage System',
        role: 'system',
      },
      {
        id: 't-3',
        status: 'assigned',
        title: 'Dispatched Field Quick Reaction Team',
        description: 'Assigned to Ward Junior Engineer Ramesh Kumar with heavy-duty cast iron replacement lid.',
        timestamp: '2026-08-22T09:00:00Z',
        actor: 'Er. Rajesh Varma (Exec Engineer)',
        role: 'authority',
      },
    ],
  },
  {
    id: 'CIVIC-2026-8790',
    issueId: 'large_pothole',
    issueTitle: 'Large Dangerous Pothole / Crater on Arterial Road',
    departmentId: 'roads',
    departmentName: 'Roads & Bridges Department',
    citizenSelectedPriority: 'category_2',
    validatedPriority: 'category_2',
    finalPriority: 'category_2',
    severityContextFlags: {
      nearSchoolOrHospital: false,
      causedAccidents: false,
      blockingEmergencyVehicles: false,
      liveVoltageOrGasLeak: false,
      monsoonFloodRisk: false,
    },
    photoUrl: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80',
    location: {
      address: '100ft Road, Near Sony World Junction, Indiranagar',
      landmark: 'Next to Metro Pillar 184',
      ward: 'Ward 29 - Indiranagar',
      zone: 'South Municipal Zone',
      city: 'Bengaluru',
      pincode: '560038',
      coordinates: { lat: 12.9698, lng: 77.6412 },
    },
    description: 'Substantial 6-inch deep asphalt pothole in middle lane causing severe two-wheeler swerving during peak evening traffic.',
    timestamp: '2026-08-21T14:15:00Z',
    status: 'resolved',
    crowdImpactScore: 78,
    duplicateCount: 11,
    linkedComplaintIds: ['CIVIC-2026-8795'],
    citizenInfo: {
      name: 'Ananya Sharma',
      phone: '+91 99001 22891',
      isAnonymous: false,
      citizenId: 'CIT-4402',
    },
    assignedAuthority: {
      department: 'Roads & Bridges Department',
      zone: 'South Municipal Zone',
      ward: 'Ward 29',
      officerName: 'Er. Suresh Gowda',
    },
    assignedVolunteer: {
      id: 'vol-103',
      name: 'Amitabh Sen (Roads Field Inspector)',
      phone: '+91 97110 55678',
      specialty: 'Asphalt Repair & Pothole Patching',
      assignedAt: '2026-08-21T16:00:00Z',
    },
    resolutionProof: {
      resolvedAt: '2026-08-22T06:45:00Z',
      photoUrl: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=800&q=80',
      notes: 'Cold mix bitumen asphalt patch applied and leveled with roller vibrator. Road surface fully restored for traffic.',
      workerName: 'Amitabh Sen (Field Team 4)',
      workerPhone: '+91 97110 55678',
      materialsUsed: '3 Bags Cold Mix Bitumen + Binder Emulsion',
      authorityVerifiedAt: '2026-08-22T07:15:00Z',
      authorityOfficer: 'Er. Suresh Gowda',
    },
    timeline: [
      {
        id: 't-21',
        status: 'submitted',
        title: 'Pothole Reported with GPS',
        description: 'Captured at 100ft Road, Indiranagar.',
        timestamp: '2026-08-21T14:15:00Z',
        actor: 'Ananya Sharma (Citizen)',
        role: 'citizen',
      },
      {
        id: 't-22',
        status: 'assigned',
        title: 'Road Maintenance Unit Assigned',
        description: 'Work order #RD-894 generated for rapid overnight patching.',
        timestamp: '2026-08-21T16:00:00Z',
        actor: 'Er. Suresh Gowda',
        role: 'authority',
      },
      {
        id: 't-23',
        status: 'in_progress',
        title: 'Asphalt Leveling Commenced',
        description: 'Site cordoned with cones; surface cleared for cold mix laying.',
        timestamp: '2026-08-22T05:30:00Z',
        actor: 'Amitabh Sen (Field Team)',
        role: 'volunteer',
      },
      {
        id: 't-24',
        status: 'resolved',
        title: 'Work Completed & Proof Uploaded',
        description: 'Resolution photograph stamped with GPS and verified by Executive Engineer. Awaiting citizen confirmation.',
        timestamp: '2026-08-22T07:15:00Z',
        actor: 'Er. Suresh Gowda (Verified)',
        role: 'authority',
      },
    ],
  },
  {
    id: 'CIVIC-2026-8650',
    issueId: 'broken_streetlight',
    issueTitle: 'Broken Streetlights / Dark Stretch',
    departmentId: 'electrical',
    departmentName: 'Electricity & Streetlighting Board',
    citizenSelectedPriority: 'category_2',
    validatedPriority: 'category_2',
    finalPriority: 'category_2',
    severityContextFlags: {
      nearSchoolOrHospital: false,
      causedAccidents: false,
      blockingEmergencyVehicles: false,
      liveVoltageOrGasLeak: false,
      monsoonFloodRisk: false,
    },
    photoUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=800&q=80',
    location: {
      address: '7th Cross, 8th Main, Malleshwaram West',
      landmark: 'Near Canara Bank ATM',
      ward: 'Ward 12 - Malleshwaram / Civil Lines',
      zone: 'North Municipal Zone',
      city: 'Bengaluru',
      pincode: '560003',
      coordinates: { lat: 13.0031, lng: 77.5689 },
    },
    description: 'Five consecutive LED street fixtures have been totally non-functional for past 6 days. Entire street is pitch dark after 7:30 PM.',
    timestamp: '2026-08-20T19:40:00Z',
    status: 'under_review',
    crowdImpactScore: 62,
    duplicateCount: 5,
    linkedComplaintIds: [],
    citizenInfo: {
      name: 'Venkatesh Murthy',
      phone: '+91 94480 88231',
      isAnonymous: false,
      citizenId: 'CIT-1920',
    },
    assignedAuthority: {
      department: 'Electricity & Streetlighting Board',
      zone: 'North Municipal Zone',
      ward: 'Ward 12',
      officerName: 'Er. Manjunath Swamy',
    },
    timeline: [
      {
        id: 't-31',
        status: 'submitted',
        title: 'Streetlight Blackout Reported',
        description: 'Logged with GPS coordinates (13.0031, 77.5689).',
        timestamp: '2026-08-20T19:40:00Z',
        actor: 'Venkatesh Murthy',
        role: 'citizen',
      },
      {
        id: 't-32',
        status: 'under_review',
        title: 'Feeder Line Assessment',
        description: 'Triage team reviewing transformer junction line records for batch outage.',
        timestamp: '2026-08-21T10:00:00Z',
        actor: 'Er. Manjunath Swamy',
        role: 'authority',
      },
    ],
  },
];
