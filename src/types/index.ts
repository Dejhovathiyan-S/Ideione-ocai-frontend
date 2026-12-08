export type UserRole = 'user' | 'admin';
export type NominateForType = 'Self' | 'Someone';
export type AgeGroupType = '8-17' | '18-25' | '26-40' | '41+';
export type NominationStatus = 'Pending' | 'Accepted' | 'Rejected';

export interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
  mobile: string;
  organization?: string;
  role: UserRole;
  twoFactorEnabled?: boolean;
  createdAt?: string;
}

export interface AwardCategory {
  _id: string;
  title: string;
  slug: string;
  badgeLabel: string;
  description: string;
  eligibilityCriteria: string;
  accentColor: string;
  displayOrder: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface GuardianInfo {
  name: string;
  relationship: string;
  mobile: string;
  email: string;
}

export interface JuryScore {
  innovation: number;
  impact: number;
  clarity: number;
  composite: number;
}

export interface AuditTrailEntry {
  status: NominationStatus;
  changedBy?: {
    _id: string;
    name: string;
    email?: string;
    role?: string;
  } | string;
  remarks?: string;
  timestamp: string;
}

export interface VerifyNominationResult {
  nominationId: string;
  nomineeName: string;
  nomineeImage?: string;
  awardTitle: string;
  badgeLabel: string;
  accentColor: string;
  ageGroup: AgeGroupType;
  status: NominationStatus;
  submittedAt: string;
}

export interface PulseActivityItem {
  categoryTitle: string;
  badgeLabel: string;
  ageGroup: AgeGroupType;
  status: NominationStatus;
  relativeTime: string;
  timestamp: string;
}

export interface Nomination {
  _id: string;
  nominationId: string;
  submittedBy:
    | string
    | {
        _id: string;
        name: string;
        email: string;
        mobile?: string;
        organization?: string;
      };
  nominateFor: NominateForType;
  nomineeName: string;
  awardCategory: AwardCategory | string;
  ageGroup: AgeGroupType;
  mobile: string;
  email: string;
  socialMediaUrl: string;
  biography: string;
  nomineeImage?: string;
  guardianInfo?: GuardianInfo;
  status: NominationStatus;
  adminRemarks: string;
  juryScore?: JuryScore;
  auditTrail?: AuditTrailEntry[];
  reviewedBy?: {
    _id: string;
    name: string;
    email: string;
    role: string;
  };
  reviewedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NominationSlots {
  used: number;
  max: number;
  remaining: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  badges?: string[];
  slots?: NominationSlots;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginationMeta;
  code?: string;
  errors?: Array<{ field: string; message: string }>;
}

export interface AdminDashboardStats {
  kpis: {
    totalUsers: number;
    totalNominations: number;
    pendingNominations: number;
    acceptedNominations: number;
    rejectedNominations: number;
    totalAwards: number;
    activeAwards: number;
  };
  breakdown: {
    byCategory: Array<{
      categoryId: string;
      title: string;
      badgeLabel: string;
      accentColor: string;
      count: number;
      accepted: number;
      pending: number;
    }>;
    byAgeGroup: Array<{
      ageGroup: AgeGroupType;
      count: number;
    }>;
  };
  recentNominations: Nomination[];
}

export interface AdminUserSummary {
  _id: string;
  name: string;
  email: string;
  mobile: string;
  organization: string;
  role: UserRole;
  createdAt: string;
  nominationStats: {
    total: number;
    accepted: number;
    pending: number;
    rejected: number;
  };
}
