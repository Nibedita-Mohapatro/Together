import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { HealthCheckResponse, DatabaseHealthResponse, GameType, GameAction } from '@together/shared';

const getBaseUrl = () => {
  if (process.env.NEXT_PUBLIC_API_URL) return process.env.NEXT_PUBLIC_API_URL;
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return `http://${window.location.hostname}:4000/api/v1`;
  }
  return 'http://localhost:4000/api/v1';
};

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: (args, api, extraOptions) => {
    const rawBaseQuery = fetchBaseQuery({
      baseUrl: getBaseUrl(),
      prepareHeaders: (headers) => {
        if (typeof window !== 'undefined') {
          const token = localStorage.getItem('together_token');
          if (token) {
            headers.set('authorization', `Bearer ${token}`);
          }
        }
        return headers;
      },
    });
    return rawBaseQuery(args, api, extraOptions);
  },
  tagTypes: ['Health', 'Auth', 'User', 'Friends', 'Couple', 'Rooms', 'Notifications', 'Chat'],
  endpoints: (builder) => ({
    // Health
    getHealth: builder.query<HealthCheckResponse, void>({
      query: () => '/health',
      providesTags: ['Health'],
    }),
    getDbHealth: builder.query<DatabaseHealthResponse, void>({
      query: () => '/health/db',
      providesTags: ['Health'],
    }),

    // Auth
    register: builder.mutation<any, { email: string; password: string; displayName: string }>({
      query: (body) => ({
        url: '/auth/register',
        method: 'POST',
        body,
      }),
    }),
    login: builder.mutation<any, { email: string; password: string }>({
      query: (body) => ({
        url: '/auth/login',
        method: 'POST',
        body,
      }),
    }),
    getMe: builder.query<any, void>({
      query: () => '/auth/me',
      providesTags: ['Auth'],
    }),

    // Users
    searchUsers: builder.query<any[], string>({
      query: (q) => `/users/search?q=${encodeURIComponent(q)}`,
    }),
    updateProfile: builder.mutation<any, { displayName?: string; bio?: string; avatarUrl?: string; statusMessage?: string; themePreference?: string }>({
      query: (body) => ({
        url: '/users/profile',
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Auth', 'User'],
    }),
    reportUser: builder.mutation<any, { reportedUserId: string; reason: string; details?: string }>({
      query: (body) => ({
        url: '/users/report',
        method: 'POST',
        body,
      }),
    }),

    // Friends & Couple
    getFriends: builder.query<any[], void>({
      query: () => '/friends',
      providesTags: ['Friends'],
    }),
    getPendingRequests: builder.query<{ received: any[]; sent: any[] }, void>({
      query: () => '/friends/requests',
      providesTags: ['Friends'],
    }),
    sendFriendRequest: builder.mutation<any, { receiverId: string }>({
      query: (body) => ({
        url: '/friends/request',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Friends'],
    }),
    acceptFriendRequest: builder.mutation<any, string>({
      query: (id) => ({
        url: `/friends/accept/${id}`,
        method: 'POST',
      }),
      invalidatesTags: ['Friends'],
    }),
    declineFriendRequest: builder.mutation<any, string>({
      query: (id) => ({
        url: `/friends/decline/${id}`,
        method: 'POST',
      }),
      invalidatesTags: ['Friends'],
    }),
    removeFriend: builder.mutation<any, string>({
      query: (id) => ({
        url: `/friends/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Friends'],
    }),
    blockUser: builder.mutation<any, { targetUserId: string }>({
      query: (body) => ({
        url: '/friends/block',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Friends'],
    }),
    getCoupleStatus: builder.query<any, void>({
      query: () => '/friends/couple',
      providesTags: ['Couple'],
    }),
    activateCouple: builder.mutation<any, { partnerId: string; anniversaryDate?: string }>({
      query: (body) => ({
        url: '/friends/couple/activate',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Couple', 'Friends'],
    }),
    disconnectCouple: builder.mutation<any, string>({
      query: (id) => ({
        url: `/friends/couple/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Couple', 'Friends'],
    }),

    // Rooms & Multiplayer
    createRoom: builder.mutation<any, { gameType: GameType }>({
      query: (body) => ({
        url: '/rooms',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Rooms'],
    }),
    joinRoom: builder.mutation<any, { code: string }>({
      query: (body) => ({
        url: '/rooms/join',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Rooms'],
    }),
    getRoom: builder.query<any, string>({
      query: (code) => `/rooms/${code}`,
      providesTags: ['Rooms'],
    }),
    getMyActiveRooms: builder.query<any[], void>({
      query: () => '/rooms/active',
      providesTags: ['Rooms'],
    }),
    submitAction: builder.mutation<any, { code: string; action: GameAction }>({
      query: ({ code, action }) => ({
        url: `/rooms/${code}/action`,
        method: 'POST',
        body: action,
      }),
    }),

    // Notifications
    getNotifications: builder.query<any[], void>({
      query: () => '/notifications',
      providesTags: ['Notifications'],
    }),
    markNotificationRead: builder.mutation<any, string>({
      query: (id) => ({
        url: `/notifications/${id}/read`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Notifications'],
    }),

    // Chat
    getDirectConversation: builder.query<any, string>({
      query: (partnerId) => `/chat/direct/${partnerId}`,
      providesTags: ['Chat'],
    }),
    getMessages: builder.query<any[], string>({
      query: (conversationId) => `/chat/${conversationId}/messages`,
      providesTags: ['Chat'],
    }),
    sendMessage: builder.mutation<any, { conversationId: string; text: string; messageType?: string; data?: any }>({
      query: ({ conversationId, ...body }) => ({
        url: `/chat/${conversationId}/messages`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Chat'],
    }),
  }),
});

export const {
  useGetHealthQuery,
  useGetDbHealthQuery,
  useRegisterMutation,
  useLoginMutation,
  useGetMeQuery,
  useSearchUsersQuery,
  useUpdateProfileMutation,
  useReportUserMutation,
  useGetFriendsQuery,
  useGetPendingRequestsQuery,
  useSendFriendRequestMutation,
  useAcceptFriendRequestMutation,
  useDeclineFriendRequestMutation,
  useRemoveFriendMutation,
  useBlockUserMutation,
  useGetCoupleStatusQuery,
  useActivateCoupleMutation,
  useDisconnectCoupleMutation,
  useCreateRoomMutation,
  useJoinRoomMutation,
  useGetRoomQuery,
  useGetMyActiveRoomsQuery,
  useSubmitActionMutation,
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
  useGetDirectConversationQuery,
  useGetMessagesQuery,
  useSendMessageMutation,
} = apiSlice;
