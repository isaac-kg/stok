"use client";

import Link from "next/link";
import { Mail } from "lucide-react";
import StatCard from "@/components/shared/StatCard";
import { useGetStokvelInvitesQuery } from "@/features/stokvel/stokvel-api";

export default function StokvelInvitesCard({
  stokvelId,
  isStokvelAdmin,
}: {
  stokvelId: string;
  isStokvelAdmin: boolean;
}): React.ReactElement | null {
  const {
    data,
    isLoading,
    isError,
  } = useGetStokvelInvitesQuery(
    { stokvelId, page: 1, size: 10 },
  );
  const inviteCount = data?.meta.total ?? 0;

  return (
    <Link
      href={`/dashboard/stokvel/${stokvelId}/invites`}
      aria-label={
        isStokvelAdmin
          ? `View and manage ${inviteCount} invites`
          : `View ${inviteCount} invites`
      }
      className="block rounded-lg transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
    >
      <StatCard
        icon={Mail}
        label="Invites"
        subValue={
          isLoading
            ? "Loading invites…"
            : isError
            ? "Unable to load invites"
            : isStokvelAdmin
              ? "View & manage invites"
              : "View invites"
        }
        value={isLoading ? "…" : isError ? "—" : inviteCount}
        iconBg="bg-amber-100"
        iconColor="text-amber-600"
      />
    </Link>
  );
}
