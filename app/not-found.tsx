import Link from "next/link";
import { link, Page } from "@/components/kit";

export default function NotFound() {
  return (
    <Page>
      <p className="font-pixel text-sm text-muted-foreground">error 404</p>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">Nothing at this address.</h1>
      <p className="mt-4 text-muted-foreground">The page moved or never existed.</p>
      <Link
        href="/"
        className={`mt-8 inline-block ${link}`}
      >
        Back to projects
      </Link>
    </Page>
  );
}
