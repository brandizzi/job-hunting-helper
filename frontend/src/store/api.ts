import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

/** The only way components reach the backend (TRD 6.1). */
export const api = createApi({
  baseQuery: fetchBaseQuery({ baseUrl: '/api' }),
  endpoints: (build) => ({
    getHealth: build.query<{ status: 'ok' }, void>({ query: () => 'health' }),
  }),
});

export const { useGetHealthQuery } = api;
