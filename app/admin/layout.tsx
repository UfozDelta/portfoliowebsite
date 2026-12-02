import type { Metadata } from "next";
import { Page } from "@/components/kit";

/** Admin pages depend on the login cookie, so they are never prerendered. */
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <Page>{children}</Page>;
}
