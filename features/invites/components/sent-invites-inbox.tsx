"use client";

import { useMemo, useState } from "react";
import { CalendarDays, Send } from "lucide-react";
import { Card } from "@/components/ui/card";
import EmptyState from "@/components/components/EmptyState";
import ErrorState from "@/components/shared/error-state";
import Loader from "@/components/shared/loader";
import PaginationControls from "@/components/shared/pagination-controls";
import { useGetMySentInvitesQuery } from "@/features/stokvel/stokvel-api";
import type {
  SentInviteItem,
  SentInviteStatus,
} from "@/features/invites/model/types";

const EMPTY_SENT_INVITES: SentInviteItem[] = [];

function formatDate(value: string): string {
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
  status: SentInviteStatus;
}): React.ReactElement {
  const content: Record<SentInviteStatus, { label: string; className: string }> = {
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
  const badge = content[status];

  return (
    <span
      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${badge.className}`}
    >
      {badge.label}
    </span>
  );
}

function SentInviteCard({
  invite,
}: {
  invite: SentInviteItem;
}): React.ReactElement {
  return (
    <Card className="border-slate-200/80 p-4 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-semibold text-slate-900">
              {invite.firstName} {invite.lastName}
            </h2>
            <InviteStatusBadge status={invite.status} />
          </div>
          <p className="mt-1 truncate text-sm text-slate-600">{invite.email}</p>
          <p className="text-sm text-slate-500">{invite.cellNumber}</p>
          <p className="mt-2 text-sm text-slate-600">
            Stokvel: {invite.stokvel?.name ?? "Unavailable"}
          </p>
          {invite.status === "rejected" && invite.rejectionReason && (
            <p className="mt-2 text-sm text-red-700">
              Rejection reason: {invite.rejectionReason}
            </p>
          )}
        </div>
        <p className="flex shrink-0 items-center gap-1 text-xs text-slate-400">
          <CalendarDays className="h-3 w-3" />
          {formatDate(invite.invitedAt)}
        </p>
      </div>
    </Card>
  );
}

export function SentInvitesInbox(): React.ReactElement {
  const { data, isLoading, isError, refetch } = useGetMySentInvitesQuery();
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const invites = data?.data ?? EMPTY_SENT_INVITES;
  const pageInvites = useMemo(
    () => invites.slice((page - 1) * size, page * size),
    [invites, page, size],
  );

  if (isLoading) return <Loader message="Loading sent invites…" />;
  if (isError) {
    return (
      <ErrorState
        message="Unable to load your sent invites."
        onRetry={refetch}
      />
    );
  }

  return (
    <div className="p-6">
      <Card className="mb-6 border-slate-200/80 p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Sent Invites
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Track invitations you have sent across your stokvels.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-sm font-medium text-slate-600">
            <Send className="h-3.5 w-3.5" />
            {invites.length}
          </span>
        </div>
      </Card>

      {invites.length === 0 ? (
        <EmptyState
          icon={<Send className="h-8 w-8 text-slate-400" />}
          title="No sent invites"
          description="Invitations you send will appear here."
        />
      ) : (
        <>
          <div className="space-y-3">
            {pageInvites.map((invite) => (
              <SentInviteCard key={invite._id} invite={invite} />
            ))}
          </div>
          {invites.length >= 10 && (
            <PaginationControls
              page={page}
              size={size}
              total={invites.length}
              onPageChange={setPage}
              onSizeChange={(nextSize) => {
                setSize(nextSize);
                setPage(1);
              }}
            />
          )}
        </>
      )}
    </div>
  );
}
