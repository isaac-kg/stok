"use client";

import { CalendarDays, CheckCircle2, Clock3, Mail, Phone, UserRound } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import ErrorState from "@/components/shared/error-state";
import Loader from "@/components/shared/loader";
import ReputationBadge, { getReputationLevel } from "@/components/shared/ReputableTab";
import { useGetStokvelMemberProfileQuery } from "@/features/stokvel/stokvel-api";

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-ZA", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function MemberProfileModal({
  isOpen,
  onOpenChange,
  stokvelId,
  memberUserId,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  stokvelId: string;
  memberUserId: string;
}): React.ReactElement {
  const {
    data: member,
    isLoading,
    isError,
    refetch,
  } = useGetStokvelMemberProfileQuery(
    { stokvelId, memberUserId },
    { skip: !isOpen || !memberUserId },
  );
  const fullName = member
    ? `${member.profile.firstName} ${member.profile.lastName}`.trim()
    : "";

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto p-6 sm:max-w-xl">
        <DialogHeader className="pr-8">
          <DialogTitle>Member profile</DialogTitle>
          <DialogDescription>
            Profile and contribution reliability for this stokvel member.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="py-8">
            <Loader message="Loading member profile…" />
          </div>
        ) : isError ? (
          <div className="py-4">
            <ErrorState
              message="Unable to load this member profile."
              onRetry={refetch}
            />
          </div>
        ) : member ? (
          <div className="space-y-5 pt-2">
            <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <Avatar className="h-14 w-14">
                  <AvatarFallback className="bg-gradient-to-br from-emerald-400 to-teal-500 text-base font-semibold text-white">
                    {getInitials(fullName)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <h3 className="truncate text-lg font-semibold text-slate-900">
                    {fullName}
                  </h3>
                  <p className="text-sm capitalize text-slate-500">{member.role}</p>
                </div>
              </div>
              <ReputationBadge
                score={member.trustScore}
                level={getReputationLevel(member.trustScore)}
                size="md"
                showScore
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex min-w-0 items-center gap-2 text-sm text-slate-600">
                <Mail className="h-4 w-4 shrink-0 text-slate-400" />
                <span className="truncate">{member.profile.email}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Phone className="h-4 w-4 shrink-0 text-slate-400" />
                <span>{member.profile.cellNumber}</span>
                {member.profile.cellNumberVerified && (
                  <span className="text-xs text-emerald-700">Verified</span>
                )}
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-600 sm:col-span-2">
                <CalendarDays className="h-4 w-4 shrink-0 text-slate-400" />
                <span>Joined {formatDate(member.dateJoined)}</span>
              </div>
            </div>

            <div>
              <div className="mb-3 flex items-center gap-2">
                <UserRound className="h-4 w-4 text-slate-500" />
                <h3 className="text-sm font-semibold text-slate-800">
                  Payment history
                </h3>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-amber-100 bg-amber-50/70 p-3">
                  <p className="text-xs font-medium text-amber-800">
                    Defaults / missed
                  </p>
                  <p className="mt-1 text-2xl font-semibold text-amber-900">
                    {member.paymentStats.missedPayments}
                  </p>
                </div>
                <div className="rounded-xl border border-orange-100 bg-orange-50/70 p-3">
                  <p className="flex items-center gap-1 text-xs font-medium text-orange-800">
                    <Clock3 className="h-3.5 w-3.5" />
                    Paid late
                  </p>
                  <p className="mt-1 text-2xl font-semibold text-orange-900">
                    {member.paymentStats.latePayments}
                  </p>
                </div>
                <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-3">
                  <p className="flex items-center gap-1 text-xs font-medium text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Paid on time
                  </p>
                  <p className="mt-1 text-2xl font-semibold text-emerald-900">
                    {member.paymentStats.onTimePayments}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <p className="py-6 text-sm text-slate-500">Member profile unavailable.</p>
        )}

        <div className="flex justify-end border-t border-slate-100 pt-4">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
