import { BackLink } from "@/components/kit";
import { JsonEditor } from "@/components/admin/JsonEditor";
import { requireAdmin } from "@/lib/auth";
import { loadDoc } from "@/lib/data";
import { layoutKeys } from "@/lib/schema";

export default async function JsonPage() {
  await requireAdmin();
  const doc = await loadDoc();

  return (
    <>
      <BackLink href="/admin">back to admin</BackLink>
      <p className="mt-8 font-pixel text-sm text-muted-foreground">~/admin/json</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">The whole site</h1>
      <div className="mt-4 max-w-prose space-y-2 text-sm text-muted-foreground">
        <p>
          Everything on the site is this one document. <code>profile</code> is your name, text, email and links.{" "}
          <code>sections</code> is the list of sections, in the order they show on the home page.
        </p>
        <p>
          Each section has a <code>key</code> (its #anchor), a <code>title</code>, a <code>layout</code> (one of{" "}
          {layoutKeys.join(", ")}), <code>home</code> and <code>menu</code> (true or false), and its{" "}
          <code>items</code>. The whole document is checked before it is saved, so a mistake can&apos;t break the site.
        </p>
      </div>
      <JsonEditor initial={JSON.stringify(doc, null, 2)} />
    </>
  );
}
