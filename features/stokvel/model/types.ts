/** POST /stokvels request body (matches backend contract). */
export interface CreateStokvelRequest {
  name: string;
  type: string;
  description: string;
  location: string;
  monthlyContribution: number;
  contributionFrequency?: string;
  nasasaRegistrationNumber?: string;
}

export interface FetchStokvelsResponse {
  data: Stokvel[];
  meta?: {
    currentPage?: number;
    totalPages?: number;
    totalItems?: number;
  }
}

export interface ActiveStokvelCountResponse {
  count: number;
}

export interface Stokvel {
  _id?: string;
  name?: string;
  description?: string;
  location?: string;
  type?: string;
  monthlyContribution?: number;
  contributionFrequency?: string;
  activeMembers?: number;
  adminIds?: string[];
  nasasaRegistrationNumber?: string;
  inviteCode?: string;
  createdBy?: string;
  isActive?: boolean;
  isComplete?: boolean;
  createdAt?: Date;
  reputation?: number;
  memberCount?: number;
  updatedAt?: Date;
}

export interface StokvelBankingDetails {
  bankName: string;
  accountHolderName: string;
  accountNumber: string;
  branchCode: string;
  accountType: string;
}

export interface StokvelBankingDetailsInput {
  bankName: string;
  accountNumber: string;
  accountType: string;
}

export interface StokvelBankingResponse {
  bankingDetails: StokvelBankingDetails | null;
  isAdmin: boolean;
  activeOtherAdminCount: number;
  pendingBankingDetails: {
    status: "pending";
    details: StokvelBankingDetails;
    proposedBy: string;
    proposedByName: string;
    proposedAt: string;
    approvalsReceived: number;
    approvalsRequired: number;
    approvedByMe: boolean;
    canApprove: boolean;
  } | null;
}

export interface StokvelConstitutionRequest {
  purpose: string;
  membershipRules: string;
  contributionRules: string;
  payoutRules: string;
  meetingRules: string;
  disputeRules: string;
  constitutionAmendmentRules: string;
  stokvelId: string;
}

export interface StokvelConstitution extends StokvelConstitutionRequest {
  _id?: string;
  version?: number;
  createdBy?: string;
  isActive?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface StokvelMember {
  _id?: string;
  userId?: string;
  stokvelId?: string;
  role?: 'administrator' | 'member';
  userDetails?: {
    profile: {
      firstName: string;
      lastName: string;
      email: string;
      cellNumber: string;
    }
  }
}

export interface StokvelMemberProfileResponse {
  userId: string;
  profile: {
    firstName: string;
    lastName: string;
    email: string;
    cellNumber: string;
    cellNumberVerified: boolean;
  };
  role: "administrator" | "member";
  dateJoined: string;
  trustScore: number;
  paymentStats: {
    missedPayments: number;
    latePayments: number;
    onTimePayments: number;
  };
}

export interface GetStokvelByIdResponse {
  members: number;
  totalContributions: number;
  totalPolicies: number;
  totalPayouts: number;
  totalDisputes: number;
  totalMeetings: number;
  totalAmendments: number;
  stokvel: Stokvel
}

interface StokvelInviteResponseBase {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  cellNumber: string;
  stokvelId: string;
}

export interface StokvelInviteSentResponse extends StokvelInviteResponseBase {
  inviteCode: string;
  inviteStatus: "pending";
  requiresApproval: false;
}

export interface StokvelInviteApprovalResponse extends StokvelInviteResponseBase {
  inviteStatus: "pending_approval";
  requiresApproval: true;
}

export type StokvelInviteResponse =
  | StokvelInviteSentResponse
  | StokvelInviteApprovalResponse;

export interface CreateStokvelInviteRequest {
  stokvelId: string;
  firstName: string;
  lastName: string;
  email: string;
  cellNumber: string;
}

export interface StokvelInviteRequest {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  cellNumber: string;
  role: "administrator" | "member";
  requestedAt: string;
  requestedBy: {
    firstName: string;
    lastName: string;
  } | null;
}

export interface StokvelInviteRequestsResponse {
  data: StokvelInviteRequest[];
  meta: { total: number };
}

export interface StokvelInviteListItem {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  cellNumber: string;
  status: "pending_approval" | "pending" | "accepted" | "declined" | "rejected" | "recalled";
  rejectionReason: string | null;
  trustScore: number | null;
  role: "administrator" | "member";
  invitedAt: string;
  invitedBy: {
    firstName: string;
    lastName: string;
  } | null;
}

export interface StokvelInvitesResponse {
  data: StokvelInviteListItem[];
  meta: {
    page: number;
    size: number;
    total: number;
    totalPages: number;
  };
}

export interface InviteDetailsResponse {
  inviteCode: string;
  firstName: string;
  lastName: string;
  email: string;
  cellNumber: string;
  inviteStatus: "pending" | "accepted" | "declined";
  hasAccount: boolean;
  stokvel: { _id: string; name: string; description: string };
  constitution: {
    version: number;
    purpose: string;
    membershipRules: string;
    contributionRules: string;
    payoutRules: string;
    meetingRules: string;
    disputeRules: string;
    constitutionAmendmentRules: string;
  } | null;

}
export interface StokvelMembersResponse {
  members: StokvelMember[];
  stokvel: Stokvel;
  meta?: {
    page?: number;
    size?: number;
    total?: number;
  }
}
