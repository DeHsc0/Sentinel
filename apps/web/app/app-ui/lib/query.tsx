"use client";

import * as React from "react";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { api } from "../api";

/* TanStack Query is the only place that touches `api` from components. */

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [client] = React.useState(
    () =>
      new QueryClient({
        /* No background refetching, ever. A query fetches once when it has no
           cached data; after that the UI reads the cache. Fresh data arrives
           through the SSE stream (conversation row) or the zustand live store. */
        defaultOptions: {
          queries: {
            staleTime: Infinity,
            refetchOnMount: false,
            refetchOnWindowFocus: false,
            refetchOnReconnect: false,
            retry: false,
          },
        },
      })
  );
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

export function useConversations() {
  return useQuery({
    queryKey: ["conversations"],
    queryFn: () => api.listConversations(),
  });
}

export function useMessages(conversationId: string | null) {
  return useQuery({
    queryKey: ["messages", conversationId],
    queryFn: () => api.listMessages(conversationId!),
    enabled: !!conversationId,
  });
}

export function useAlerts() {
  return useQuery({ queryKey: ["alerts"], queryFn: () => api.listAlerts() });
}

export function useTelegram() {
  return useQuery({ queryKey: ["telegram"], queryFn: () => api.telegramStatus() });
}

export function useAppStatus() {
  return useQuery({ queryKey: ["appStatus"], queryFn: () => api.appStatus() });
}
