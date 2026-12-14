"use client";

import Link from "next/link";
import { MapPin, Plus, Search, Users } from "lucide-react";
import JoinBanner from "@/components/components/JoinBanner";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import EmptyState from "@/components/components/EmptyState";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/shared/StatusBadge";
import { useFetchUserStokvelsQuery } from "@/features/stokvel/stokvel-api";
import { Stokvel } from "@/features/stokvel/model/types";
import { useAppSelector } from "@/store/hooks";
import Loader from "@/components/shared/loader";
import ErrorState from "@/components/shared/error-state";
import PaginationControls from "@/components/shared/pagination-controls";

export default function StokvelPage(): React.ReactElement {

  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
    const {
    data,
    isLoading: isLoadingStokvels,
    error: errorStokvels,
  } = useFetchUserStokvelsQuery(
    {
      searchTerm,
      page,
      size
    },
    {
      refetchOnMountOrArgChange: true,
      // pollingInterval: 120_000, // 2 minutes
      refetchOnFocus: true,
      refetchOnReconnect: true
    }
  );
  const user = useAppSelector((state) => state.auth.user);

  const { data: stokvels } = data || { data: [] };
  const totalStokvels = data?.meta?.totalItems ?? stokvels.length;

  if (isLoadingStokvels) return <Loader message="Loading stokvels..." />;
  if (errorStokvels) {
    const message =
      'status' in errorStokvels
        ? `Request failed (${errorStokvels.status})`
        : errorStokvels.message ?? 'Something went wrong';
    return <ErrorState message={message} />;
  }


  //HANDLE ERROR AND LOADING
  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4 lg:mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Stokvels</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage your stokvels and memberships
          </p>
        </div>
        <Button variant="default" asChild>
          <Link href="/dashboard/create-stokvel">
            <Plus className="h-4 w-4" />
            Create Stokvel
          </Link>
        </Button>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search stokvels..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1);
            }}
            className="pl-9"
          />
        </div>
      </div>


      {stokvels?.length === 0 ? (
        <EmptyState
          icon={<Users className="h-8 w-8 text-slate-400" />}
          title={searchTerm ? "No matching stokvels" : "No stokvels yet"}
          description={searchTerm
            ? "Try adjusting your search or filters"
            : "Create your first stokvel or join an existing one to get started"}
          action={!searchTerm ? '/dashboard/create-stokvel' : undefined}
          actionLabel={!searchTerm ? 'Create Stokvel' : undefined}
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-10">
          {stokvels?.map((stokvel: Stokvel) => {
            const isAdmin = stokvel?.adminIds?.includes(user?._id ?? "");
            const href = `/dashboard/stokvel/${stokvel._id}`;

            return (
              <Link
                key={stokvel._id}
                href={href}
              >
                <Card className="p-5 hover:shadow-md transition-all hover:border-emerald-200 group">
                  <div className="flex items-start justify-between mb-4">
                    <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white font-bold text-lg">
                      {stokvel.name?.[0]?.toUpperCase() || 'S'}
                    </div>
                    {!stokvel.isComplete && (
                      <StatusBadge
                        status="incomplete"
                        className="border-amber-200 bg-amber-50 text-amber-800"
                      />
                    )}
                    {stokvel.isComplete && (
                      <StatusBadge
                        status={stokvel.isActive ? "active" : "inactive"}
                        className={
                          stokvel.isActive
                            ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                            : "bg-red-100 text-red-800 border-red-200"
                        }
                      />
                    )}
                  </div>

                  <h3 className="font-semibold text-slate-900 mb-1 group-hover:text-emerald-700 transition-colors">
                    {stokvel.name}
                  </h3>

                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
                    <span className="px-2 py-0.5 bg-slate-100 rounded-full">{stokvel.type || 'Savings'}</span>
                    <span>•</span>
                    <span>{isAdmin ? 'Admin' : 'Member'}</span>
                  </div>

                  {stokvel.location && (
                    <p className="text-xs text-slate-500 flex items-center gap-1 mb-2">
                      <MapPin className="h-3 w-3" />
                      {stokvel.location}
                    </p>
                  )}

                  <div className="flex items-center justify-end pt-3 border-t border-slate-100">
                    <div className="flex items-center gap-1 text-xs text-slate-400">
                      <Users className="h-3 w-3" />
                      {stokvel?.activeMembers || 10}
                    </div>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
      {totalStokvels >= 10 && (
        <PaginationControls
          page={page}
          size={size}
          total={totalStokvels}
          onPageChange={setPage}
          onSizeChange={(nextSize) => {
            setSize(nextSize);
            setPage(1);
          }}
        />
      )}
      <JoinBanner />
    </div>
  );
}
