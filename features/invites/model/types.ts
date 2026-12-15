export type MyInviteStatus = "pending" | "accepted" | "declined";

export interface MyInviteConstitutionSummary {
  version?: number;
  purpose?: string;
  membershipRules?: string;
  contributionRules?: string;
  payoutRules?: string;
  meetingRules?: string;
  disputeRules?: string;
  constitutionAmendmentRules?: string;
}

export interface MyInviteItem {
  _id: string;
  inviteCode: string;
  status: MyInviteStatus;
  invitedAt: string;
  expiresAt?: string;
  /** Person the invite was sent to (should match logged-in user's email). */
  invitee: {
    firstName: string;
    lastName: string;
    email: string;
  };
  stokvel: {
    _id: string;
    name: string;
    description?: string;
    type?: string;
    monthlyContribution?: number;
    contributionFrequency?: string;
  } | null;
  /** Optional: who sent the invite (admin). */
  invitedBy?: {
    firstName: string;
    lastName: string;
  };
  /** Constitution summary so the invitee can review before Accept. */
  constitution?: MyInviteConstitutionSummary | null;
}

export interface MyInvitesResponse {
  data: MyInviteItem[];
  meta?: {
    page?: number;
    size?: number;
    total?: number;
  };
}

export type SentInviteStatus =
  | "pending_approval"
  | "pending"
  | "accepted"
  | "declined"
  | "rejected"
  | "recalled";

export interface SentInviteItem {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  cellNumber: string;
  status: SentInviteStatus;
  invitedAt: string;
  rejectionReason: string | null;
  stokvel: { _id: string; name: string } | null;
}

export interface SentInvitesResponse {
  data: SentInviteItem[];
  meta: { total: number };
}
