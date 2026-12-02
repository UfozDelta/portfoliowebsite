import { BackLink } from "@/components/kit";
import { notFound } from "next/navigation";
import { ItemForm } from "@/components/admin/ItemForm";
import { requireAdmin } from "@/lib/auth";
import { loadDoc } from "@/lib/data";
import { layouts, str } from "@/lib/schema";
import { hasDb } from "@/lib/store";

/** Edit or add one entry. `collection` is the section key from the site document. */
export default async function EditItemPage({ params }: { params: Promise<{ collection: string; id: string }> }) {
  await requireAdmin();
  const { collection, id } = await params;
  const section = (await loadDoc()).sections.find((s) => s.key === collection);
  if (!section) notFound();
  const layout = layouts[section.layout];

  const isNew = id === "new";
  const item = isNew ? undefined : section.items.find((i) => i.id === id);
  if (!isNew && !item) notFound();

  return (
    <>
      <BackLink href={`/admin#${section.key}`}>back to admin</BackLink>
      <p className="mt-8 font-pixel text-sm text-muted-foreground">~/{section.title}</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">
        {isNew ? `New ${layout.singular}` : str(item?.[layout.titleField]) || layout.singular}
      </h1>
      {!hasDb && (
        <p role="alert" className="mt-6 border border-destructive p-4 text-sm">
          Redis is not connected, so this can&apos;t be saved.
        </p>
      )}
      <ItemForm sectionKey={section.key} layout={layout} item={item} isNew={isNew} />
    </>
  );
}
