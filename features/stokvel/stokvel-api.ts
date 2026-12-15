import { createApi } from '@reduxjs/toolkit/query/react';
import { apiBaseQuery } from '@/lib/api-base-query';
import type {
  CreateStokvelRequest,
  GetStokvelByIdResponse,
  FetchStokvelsResponse,
  Stokvel,
  StokvelConstitution,
  StokvelConstitutionRequest,
  StokvelInviteResponse,
  CreateStokvelInviteRequest,
  InviteDetailsResponse,
  StokvelMembersResponse,
  StokvelBankingResponse,
  StokvelBankingDetailsInput,
  ActiveStokvelCountResponse,
  StokvelInviteRequestsResponse,
  StokvelInvitesResponse,
  StokvelMemberProfileResponse,
} from './model/types';
import type {
  MyInvitesResponse,
  SentInvitesResponse,
} from '@/features/invites/model/types';

export const stokvelApi = createApi({
  reducerPath: 'stokvelApi',
  baseQuery: apiBaseQuery,
  tagTypes: ['Stokvel', 'MyInvites', 'MySentInvites', 'StokvelInviteRequests', 'StokvelInvites'],
  endpoints: (builder) => ({
    getMyActiveStokvelCount: builder.query<ActiveStokvelCountResponse, void>({
      query: () => ({
        url: "/stokvel-membership/me/count",
        method: "GET",
      }),
      providesTags: ["Stokvel"],
    }),
    getMyInvites: builder.query<MyInvitesResponse, void>({
      query: () => ({
        url: '/users/me/invites',
        method: 'GET',
      }),
      providesTags: ['MyInvites'],
    }),
    getMySentInvites: builder.query<SentInvitesResponse, void>({
      query: () => ({
        url: '/users/me/sent-invites',
        method: 'GET',
      }),
      providesTags: ['MySentInvites'],
    }),
    createStokvel: builder.mutation<Stokvel, CreateStokvelRequest>({
      query: (body) => ({
        url: '/stokvels',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Stokvel'],
    }),
    createStokvelConstitution: builder.mutation<StokvelConstitution, StokvelConstitutionRequest>({
      query: (body) => ({
        url: 'stokvels/create-constitution',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Stokvel'],
    }),
    fetchUserStokvels: builder.query<FetchStokvelsResponse, {
      searchTerm: string;
      page: number;
      size: number;
    }>({
      query: ({
        searchTerm,
        page,
        size
      }) => ({
        url: '/stokvels',
        method: 'GET',
        params: {
          searchText: searchTerm,
          page,
          size
        }
      }),
      providesTags: ["Stokvel"],
    }),
    //get stokvel by id
    getStokvelById: builder.query<GetStokvelByIdResponse, { id: string }>({
      query: ({ id }) => ({
        url: `/stokvels/${id}`,
        method: 'GET',
      }),
      providesTags: ["Stokvel"],
    }),
    getStokvelBankingDetails: builder.query<StokvelBankingResponse, string>({
      query: (stokvelId) => ({
        url: `/stokvels/${stokvelId}/banking`,
        method: "GET",
      }),
      providesTags: ["Stokvel"],
    }),
    submitStokvelBankingDetails: builder.mutation<
      StokvelBankingResponse,
      { stokvelId: string; details: StokvelBankingDetailsInput }
    >({
      query: ({ stokvelId, details }) => ({
        url: `/stokvels/${stokvelId}/banking`,
        method: "POST",
        body: details,
      }),
      invalidatesTags: ["Stokvel"],
    }),
    approveStokvelBankingDetails: builder.mutation<
      StokvelBankingResponse,
      string
    >({
      query: (stokvelId) => ({
        url: `/stokvels/${stokvelId}/banking/approve`,
        method: "POST",
      }),
      invalidatesTags: ["Stokvel"],
    }),
    //update stokvel by id
    updateStokvelById: builder.mutation({
      query: ({ id, body }) => ({
        url: `/stokvels/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Stokvel'],
    }),

    downloadConstitution: builder.query<
      Blob,
      { stokvelId: string; version?: number }
    >({
      query: ({ stokvelId, version }) => ({
        url: `/stokvels/${stokvelId}/generate-constitution-pdf`,
        method: 'GET',
        params: version !== undefined ? { version } : undefined,
        // Parse as binary, not JSON — and capture the filename from headers
        responseHandler: async (response) => {
          const blob = await response.blob();
          const disposition = response.headers.get('Content-Disposition') ?? '';
          const match = disposition.match(/filename="?([^";]+)"?/);
          return Object.assign(blob, {
            _filename: match?.[1] ?? `constitution.pdf`,
          });
        },
      }),
    }),
    createStokvelInvite: builder.mutation<
      StokvelInviteResponse,
      CreateStokvelInviteRequest
    >({
      query: ({ stokvelId, ...body }) => ({
        url: `/stokvels/${stokvelId}/invites`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Stokvel", "StokvelInviteRequests", "StokvelInvites", "MySentInvites"],
    }),

    getInviteByCode: builder.query<InviteDetailsResponse, string>({
      query: (code) => ({
        url: `/stokvels/${code}/get-by-code`,
        method: "GET"
      }),
      providesTags: ["Stokvel"],
    }),

    getStokvelMembers: builder.query<StokvelMembersResponse, {
      searchTerm: string;
      stokvelId: string;
      page: number;
      size: number;
    }>({
      query: ({
        searchTerm,
        stokvelId,
        page,
        size
      }) => ({
        url: `/stokvels/${stokvelId}/members`,
        method: 'GET',
        params: {
          searchText: searchTerm,
          stokvelId,
          page,
          size
        }
      }),
    }),

    getStokvelMemberProfile: builder.query<
      StokvelMemberProfileResponse,
      { stokvelId: string; memberUserId: string }
    >({
      query: ({ stokvelId, memberUserId }) => ({
        url: `/stokvels/${stokvelId}/members/${memberUserId}/profile`,
        method: "GET",
      }),
    }),

    getPendingStokvelInviteRequests: builder.query<StokvelInviteRequestsResponse, string>({
      query: (stokvelId) => ({
        url: `/stokvels/${stokvelId}/invites/pending-approval`,
        method: "GET",
      }),
      providesTags: (_result, _error, stokvelId) => [
        { type: "StokvelInviteRequests", id: stokvelId },
      ],
    }),

    getStokvelInvites: builder.query<
      StokvelInvitesResponse,
      { stokvelId: string; page: number; size: number }
    >({
      query: ({ stokvelId, page, size }) => ({
        url: `/stokvels/${stokvelId}/invites`,
        method: "GET",
        params: { page, size },
      }),
      providesTags: (_result, _error, { stokvelId }) => [
        { type: "StokvelInvites", id: stokvelId },
      ],
    }),

    reviewStokvelInviteRequest: builder.mutation<
      { success: boolean; inviteStatus: "pending" | "rejected" | "recalled" },
      | { stokvelId: string; inviteId: string; decision: "approve" }
      | { stokvelId: string; inviteId: string; decision: "reject"; reason: string }
      | { stokvelId: string; inviteId: string; decision: "recall" }
    >({
      query: (args) => {
        const { stokvelId, inviteId, decision } = args;
        return {
          url: `/stokvels/${stokvelId}/invites/${inviteId}/approval`,
          method: "PUT",
          body: {
            decision,
            ...(args.decision === "reject" ? { reason: args.reason } : {}),
          },
        };
      },
      invalidatesTags: (_result, _error, { stokvelId }) => [
        { type: "StokvelInviteRequests", id: stokvelId },
        { type: "StokvelInvites", id: stokvelId },
        "MySentInvites",
      ],
    }),

    updateInvite: builder.mutation<
      { success: boolean; inviteStatus: "accepted" | "declined" },
      {
        code: string;
        newInviteStatus: "accepted" | "declined";
        termsAccepted?: boolean;
        constitutionVersion?: number;
      }
    >({
      query: ({ code, ...body }) => ({
        url: `/stokvels/${code}/update-invite`,
        method: "PUT",
        body
      }),
      invalidatesTags: ["Stokvel", "MyInvites", "MySentInvites"],
    }),

    makeUserStokvelAdmin: builder.mutation<{ success: boolean }, { stokvelId: string; userId: string }>({
      query: ({ stokvelId, userId }) => ({
        url: `/stokvels/${stokvelId}/make-user-admin`,
        method: "PUT",
        body: { userId }
      }),
      invalidatesTags: ["Stokvel"],
    }),
  }),
});

export const {
  useGetMyActiveStokvelCountQuery,
  useFetchUserStokvelsQuery,
  useGetStokvelByIdQuery,
  useGetStokvelBankingDetailsQuery,
  useSubmitStokvelBankingDetailsMutation,
  useApproveStokvelBankingDetailsMutation,
  useLazyDownloadConstitutionQuery,
  useGetInviteByCodeQuery,
  useLazyGetInviteByCodeQuery,
  useGetMyInvitesQuery,
  useGetMySentInvitesQuery,
  useCreateStokvelMutation,
  useGetStokvelMembersQuery,
  useGetStokvelMemberProfileQuery,
  useGetPendingStokvelInviteRequestsQuery,
  useGetStokvelInvitesQuery,
  useCreateStokvelInviteMutation,
  useReviewStokvelInviteRequestMutation,
  useCreateStokvelConstitutionMutation,
  useUpdateStokvelByIdMutation,
  useUpdateInviteMutation,
  useMakeUserStokvelAdminMutation
} = stokvelApi;
