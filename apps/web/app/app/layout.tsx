import type { Metadata } from "next";
import { QueryProvider } from "../app-ui/lib/query";
import { AppShell } from "../app-ui/components/AppShell";

export const metadata: Metadata = {
  title: "Sentinel",
  description: "An AI co-pilot for Solana: research, verification, alerts.",
};

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <QueryProvider>
      <AppShell>{children}</AppShell>
    </QueryProvider>
  );
}
