"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CalendarDays, Mail, UserCheck, UserX } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import EmptyState from "@/components/components/EmptyState";
import ErrorState from "@/components/shared/error-state";
import Loader from "@/components/shared/loader";
import PaginationControls from "@/components/shared/pagination-controls";
import ReputationBadge, { getReputationLevel } from "@/components/shared/ReputableTab";
import {
  useGetStokvelInvitesQuery,
  useGetStokvelByIdQuery,
  useReviewStokvelInviteRequestMutation,
} from "@/features/stokvel/stokvel-api";
import type { StokvelInviteListItem } from "@/features/stokvel/model/types";
import { useAppSelector } from "@/store/hooks";

function getErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "status" in error) {
    return `Request failed (${String(error.status)})`;
  }
  if (typeof error === "object" && error !== null && "message" in error) {
    return String(error.message);
  }
  return "Something went wrong";
}

function formatRequestedAt(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString("en-ZA", {
        dateStyle: "medium",
        timeStyle: "short",
      });
}

function InviteStatusBadge({
  status,
}: {
  status: StokvelInviteListItem["status"];
}): React.ReactElement {
  const statusContent: Record<
    StokvelInviteListItem["status"],
    { label: string; className: string }
  > = {
    pending_approval: {
      label: "Awaiting approval",
      className: "border-amber-200 bg-amber-50 text-amber-700",
    },
    pending: {
      label: "Sent",
      className: "border-blue-200 bg-blue-50 text-blue-700",
    },
    accepted: {
      label: "Accepted",
      className: "border-emerald-200 bg-emerald-50 text-emerald-700",
    },
    declined: {
      label: "Declined",
      className: "border-slate-200 bg-slate-100 text-slate-600",
    },
    rejected: {
      label: "Rejected",
      className: "border-red-200 bg-red-50 text-red-700",
    },
    recalled: {
      label: "Recalled",
      className: "border-slate-200 bg-slate-100 text-slate-600",
    },
  };
  const content = statusContent[status];

  return (
    <span
      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${content.className}`}
    >
      {content.label}
    </span>
  );
}

function InviteCard({
  invite,
  isStokvelAdmin,
  isReviewing,
  onReview,
}: {
  invite: StokvelInviteListItem;
  isStokvelAdmin: boolean;
  isReviewing: boolean;
  onReview: (
    invite: StokvelInviteListItem,
    decision: "approve" | "reject" | "recall",
  ) => void;
}): React.ReactElement {
  return (
    <Card className="flex flex-col gap-4 border-slate-200/80 p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-semibold text-slate-900">
            {invite.firstName} {invite.lastName}
          </h2>
          <InviteStatusBadge status={invite.status} />
          <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
            {invite.role}
          </span>
          {invite.trustScore !== null && (
            <ReputationBadge
              score={invite.trustScore}
              level={getReputationLevel(invite.trustScore)}
              size="sm"
              showScore
            />
          )}
        </div>
        <p className="mt-1 truncate text-sm text-slate-600">{invite.email}</p>
        <p className="text-sm text-slate-500">{invite.cellNumber}</p>
        <p className="mt-2 text-xs text-slate-400">
          Invited by{" "}
          {invite.invitedBy
            ? `${invite.invitedBy.firstName} ${invite.invitedBy.lastName}`
            : "a stokvel member"}
        </p>
        <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
          <CalendarDays className="h-3 w-3" />
          {formatRequestedAt(invite.invitedAt)}
        </p>
        {invite.status === "rejected" && invite.rejectionReason && (
          <p className="mt-2 text-sm text-red-700">
            Rejection reason: {invite.rejectionReason}
          </p>
        )}
      </div>
      {isStokvelAdmin && invite.status === "pending_approval" && (
        <div className="flex shrink-0 gap-2">
          <Button
            type="button"
            size="sm"
            disabled={isReviewing}
            onClick={() => onReview(invite, "approve")}
          >
            <UserCheck className="h-4 w-4" />
            Approve &amp; send invite
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isReviewing}
            onClick={() => onReview(invite, "reject")}
          >
            <UserX className="h-4 w-4" />
            Reject
          </Button>
        </div>
      )}
      {isStokvelAdmin && invite.status === "rejected" && (
        <Button
          type="button"
          size="sm"
          disabled={isReviewing}
          onClick={() => onReview(invite, "approve")}
        >
          <UserCheck className="h-4 w-4" />
          Re-approve &amp; send invite
        </Button>
      )}
      {isStokvelAdmin && invite.status === "pending" && (
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={isReviewing}
          onClick={() => onReview(invite, "recall")}
        >
          <UserX className="h-4 w-4" />
          Recall invite
        </Button>
      )}
    </Card>
  );
}

export default function ViewInviteRequests({
  id,
}: {
  id: string;
}): React.ReactElement {
  const user = useAppSelector((state) => state.auth.user);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [rejectingInvite, setRejectingInvite] =
    useState<StokvelInviteListItem | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [recallingInvite, setRecallingInvite] =
    useState<StokvelInviteListItem | null>(null);
  const {
    data: stokvelData,
    isLoading: isLoadingStokvel,
    error: stokvelError,
  } = useGetStokvelByIdQuery({ id });
  const stokvel = stokvelData?.stokvel;
  const isStokvelAdmin = (stokvel?.adminIds ?? []).includes(user?._id ?? "");
  const {
    data: inviteData,
    isLoading: isLoadingInvites,
    isError: isInviteError,
    error: inviteError,
    refetch,
  } = useGetStokvelInvitesQuery(
    { stokvelId: id, page, size },
  );
  const [reviewInviteRequest, { isLoading: isReviewing }] =
    useReviewStokvelInviteRequestMutation();
  const invites = inviteData?.data ?? [];
  const totalInvites = inviteData?.meta.total ?? invites.length;
  const totalPages = Math.max(1, Math.ceil(totalInvites / size));
  const currentPage = Math.min(page, totalPages);

  async function handleReview(
    invite: StokvelInviteListItem,
    decision: "approve" | "reject" | "recall",
  ): Promise<void> {
    if (decision === "reject") {
      setRejectingInvite(invite);
      setRejectionReason("");
      return;
    }
    if (decision === "recall") {
      setRecallingInvite(invite);
      return;
    }

    try {
      await reviewInviteRequest({
        stokvelId: id,
        inviteId: invite._id,
        decision: "approve",
      }).unwrap();
      toast.success(`Invite sent to ${invite.email}.`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  async function handleRejectInvite(): Promise<void> {
    if (!rejectingInvite || !rejectionReason.trim()) return;

    try {
      await reviewInviteRequest({
        stokvelId: id,
        inviteId: rejectingInvite._id,
        decision: "reject",
        reason: rejectionReason.trim(),
      }).unwrap();
      toast.success("Invite request rejected.");
      setRejectingInvite(null);
      setRejectionReason("");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  async function handleRecallInvite(): Promise<void> {
    if (!recallingInvite) return;

    try {
      await reviewInviteRequest({
        stokvelId: id,
        inviteId: recallingInvite._id,
        decision: "recall",
      }).unwrap();
      toast.success(`Invite to ${recallingInvite.email} was recalled.`);
      setRecallingInvite(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  if (isLoadingStokvel) return <Loader message="Loading stokvel…" />;
  if (stokvelError || !stokvel) {
    return <ErrorState message={getErrorMessage(stokvelError)} />;
  }
  if (isLoadingInvites) return <Loader message="Loading invite requests…" />;
  if (isInviteError) {
    return (
      <ErrorState
        message={getErrorMessage(inviteError)}
        onRetry={refetch}
      />
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <Button variant="ghost" size="sm" className="-ml-4 mb-4" asChild>
          <Link href={`/dashboard/stokvel/${id}`}>
            <ArrowLeft className="h-4 w-4" />
            Back to Stokvel
          </Link>
        </Button>
        <Card className="border-slate-200/80 p-5 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Invites
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Invitations for {stokvel.name}. Member requests need administrator
                approval before their invite email is sent.
              </p>
              {!isStokvelAdmin && (
                <p className="mt-1 text-xs text-slate-500">
                  You can view invites. Only administrators can approve, reject,
                  or recall them.
                </p>
              )}
            </div>
            <span className="inline-flex w-fit items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-sm font-medium text-slate-600">
              <Mail className="h-3.5 w-3.5" />
              {totalInvites}
            </span>
          </div>
        </Card>
      </div>

      {totalInvites === 0 ? (
        <EmptyState
          icon={<Mail className="h-8 w-8 text-slate-400" />}
          title="No invites"
          description="Invitations for this stokvel will appear here."
        />
      ) : (
        <>
          <div className="space-y-3">
            {invites.map((invite) => (
              <InviteCard
                key={invite._id}
                invite={invite}
                isStokvelAdmin={isStokvelAdmin}
                isReviewing={isReviewing}
                onReview={handleReview}
              />
            ))}
          </div>
          {totalInvites >= 10 && (
            <PaginationControls
              page={currentPage}
              size={size}
              total={totalInvites}
              onPageChange={setPage}
              onSizeChange={(nextSize) => {
                setSize(nextSize);
                setPage(1);
              }}
            />
          )}
        </>
      )}
      <Dialog
        open={Boolean(rejectingInvite)}
        onOpenChange={(open) => {
          if (!open && !isReviewing) {
            setRejectingInvite(null);
            setRejectionReason("");
          }
        }}
      >
        <DialogContent>
          <DialogHeader className="p-6 pb-3">
            <DialogTitle>Reject invite request</DialogTitle>
            <DialogDescription>
              Provide a reason for rejecting{" "}
              {rejectingInvite
                ? `${rejectingInvite.firstName} ${rejectingInvite.lastName}'s`
                : "this"}{" "}
              invite request.
            </DialogDescription>
          </DialogHeader>
          <div className="px-6 pb-4">
            <label
              htmlFor="invite-rejection-reason"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Rejection reason
            </label>
            <Textarea
              id="invite-rejection-reason"
              value={rejectionReason}
              onChange={(event) => setRejectionReason(event.target.value)}
              maxLength={500}
              placeholder="Explain why this invite cannot be sent."
            />
          </div>
          <DialogFooter className="border-t bg-slate-50 p-4">
            <Button
              type="button"
              variant="outline"
              disabled={isReviewing}
              onClick={() => {
                setRejectingInvite(null);
                setRejectionReason("");
              }}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={isReviewing || !rejectionReason.trim()}
              className="bg-red-600 text-white hover:bg-red-700"
              onClick={handleRejectInvite}
            >
              <UserX className="h-4 w-4" />
              Reject invite
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog
        open={Boolean(recallingInvite)}
        onOpenChange={(open) => {
          if (!open && !isReviewing) setRecallingInvite(null);
        }}
      >
        <DialogContent>
          <DialogHeader className="p-6 pb-3">
            <DialogTitle>Recall sent invite?</DialogTitle>
            <DialogDescription>
              The invite link sent to {recallingInvite?.email} will stop working.
              This can only be done before the invitee accepts or declines.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="bg-slate-50 p-4">
            <Button
              type="button"
              variant="outline"
              disabled={isReviewing}
              onClick={() => setRecallingInvite(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={isReviewing}
              className="bg-red-600 text-white hover:bg-red-700"
              onClick={handleRecallInvite}
            >
              Recall invite
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
