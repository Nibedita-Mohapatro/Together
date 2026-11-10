import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { HealthCheckResponse, DatabaseHealthResponse } from '@together/shared';

const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl,
  }),
  tagTypes: ['Health', 'Rooms', 'Friends', 'Profile'],
  endpoints: (builder) => ({
    getHealth: builder.query<HealthCheckResponse, void>({
      query: () => '/health',
      providesTags: ['Health'],
    }),
    getDbHealth: builder.query<DatabaseHealthResponse, void>({
      query: () => '/health/db',
      providesTags: ['Health'],
    }),
  }),
});

export const { useGetHealthQuery, useGetDbHealthQuery } = apiSlice;
