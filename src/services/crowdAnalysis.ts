import { Complaint, LocationCoords, PriorityCategory } from '../types';

/**
 * Calculates Haversine distance between two coordinates in meters
 */
export function calculateDistanceMeters(
  coord1: LocationCoords,
  coord2: LocationCoords
): number {
  const R = 6371e3; // Earth radius in meters
  const φ1 = (coord1.lat * Math.PI) / 180;
  const φ2 = (coord2.lat * Math.PI) / 180;
  const Δφ = ((coord2.lat - coord1.lat) * Math.PI) / 180;
  const Δλ = ((coord2.lng - coord1.lng) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

/**
 * Crowd Impact Score Calculation
 * Factors:
 * 1. Proximity cluster count (reports within 200m)
 * 2. Issue severity base weight (Cat 1 = 40, Cat 2 = 25, Cat 3 = 10)
 * 3. Recent report frequency (last 24-48h)
 * 4. Context multipliers (school/hospital, accidents)
 */
export function analyzeCrowdImpact(
  coords: LocationCoords,
  issueId: string,
  priority: PriorityCategory,
  existingComplaints: Complaint[],
  contextFlags?: {
    nearSchoolOrHospital?: boolean;
    causedAccidents?: boolean;
    blockingEmergencyVehicles?: boolean;
  }
): {
  score: number; // 0 - 100
  duplicateCount: number;
  nearbyComplaints: Complaint[];
  impactLevel: 'Low' | 'Moderate' | 'High' | 'Critical Hotspot';
  recommendedEscalation: boolean;
  summary: string;
} {
  // Find open or active complaints within 200 meters of similar nature
  const nearby = existingComplaints.filter((comp) => {
    if (comp.status === 'closed') return false;
    const dist = calculateDistanceMeters(coords, comp.location.coordinates);
    return dist <= 250;
  });

  const matchingCategoryNearby = nearby.filter(
    (c) => c.issueId === issueId || c.departmentId
  );

  const duplicateCount = matchingCategoryNearby.length;

  // Base priority score
  let baseScore = 20;
  if (priority === 'category_1') baseScore = 50;
  else if (priority === 'category_2') baseScore = 30;
  else baseScore = 15;

  // Duplicate / Crowd cluster bonus (exponential scale up to +40 points)
  const crowdBonus = Math.min(40, duplicateCount * 8);

  // Context multipliers
  let contextBonus = 0;
  if (contextFlags?.causedAccidents) contextBonus += 15;
  if (contextFlags?.nearSchoolOrHospital) contextBonus += 10;
  if (contextFlags?.blockingEmergencyVehicles) contextBonus += 15;

  const totalScore = Math.min(100, Math.round(baseScore + crowdBonus + contextBonus));

  let impactLevel: 'Low' | 'Moderate' | 'High' | 'Critical Hotspot' = 'Low';
  let recommendedEscalation = false;

  if (totalScore >= 80) {
    impactLevel = 'Critical Hotspot';
    recommendedEscalation = true;
  } else if (totalScore >= 60) {
    impactLevel = 'High';
    recommendedEscalation = priority === 'category_3';
  } else if (totalScore >= 35) {
    impactLevel = 'Moderate';
  } else {
    impactLevel = 'Low';
  }

  let summary = `Detected ${duplicateCount} related civic report(s) within 250m.`;
  if (duplicateCount > 5) {
    summary += ` High crowd concentration flagged as public hotspot.`;
  }

  return {
    score: totalScore,
    duplicateCount,
    nearbyComplaints: nearby,
    impactLevel,
    recommendedEscalation,
    summary,
  };
}
