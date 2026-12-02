import Link from "next/link";
import { deleteItem, deleteSection, logout, moveItem, moveSection, setItemVisible } from "@/app/admin/actions";
import { NewSectionForm, SectionSettings } from "@/components/admin/SectionForms";
import { heading } from "@/components/kit";
import { ProfileForm } from "@/components/admin/ProfileForm";
import { danger, ghost } from "@/components/admin/styles";
import { requireAdmin } from "@/lib/auth";
import { loadDoc } from "@/lib/data";
import { layoutKeys, layouts, str } from "@/lib/schema";
import { hasDb } from "@/lib/store";

export default async function AdminPage() {
  await requireAdmin();
  const { profile, sections } = await loadDoc();

  return (
    <>
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <p className="font-pixel text-sm text-muted-foreground">~/admin</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">Edit your site</h1>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/json" className={ghost}>
            edit as json
          </Link>
          <form action={logout}>
            <button type="submit" className={ghost}>
              sign out
            </button>
          </form>
        </div>
      </div>

      {!hasDb && (
        <p role="alert" className="mt-8 border border-destructive p-4 text-sm">
          Redis is not connected, so the site has no content and changes can&apos;t be saved. Connect Upstash Redis
          to this project in Vercel (Storage tab) and redeploy.
        </p>
      )}

      <p className="mt-8 text-sm text-muted-foreground">
        Sections show on the home page in this order. Use up and down on a section to move it.
      </p>

      {sections.map((section, s) => {
        const layout = layouts[section.layout];
        const manual = layout.sort !== "date";
        const items = section.items;
        return (
          <section key={section.key} id={section.key} className="mt-16 scroll-mt-20" aria-labelledby={`${section.key}-h`}>
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h2 id={`${section.key}-h`} className={heading}>
                ~/{section.title} ({items.length})
                {!section.home && " / not on home"}
              </h2>
              <div className="flex flex-wrap gap-2">
                <form action={moveSection.bind(null, section.key, "up")}>
                  <button type="submit" disabled={s === 0} className={ghost} aria-label={`Move section ${section.title} up`}>
                    up
                  </button>
                </form>
                <form action={moveSection.bind(null, section.key, "down")}>
                  <button type="submit" disabled={s === sections.length - 1} className={ghost} aria-label={`Move section ${section.title} down`}>
                    down
                  </button>
                </form>
                <Link href={`/admin/c/${section.key}/new`} className={ghost}>
                  new {layout.singular}
                </Link>
              </div>
            </div>

            <details className="mb-3">
              <summary className="cursor-pointer font-pixel text-xs text-muted-foreground">section settings</summary>
              <SectionSettings section={section} />
              <details className="mt-3 [&_summary]:list-none">
                <summary className={`${danger} inline-block cursor-pointer`}>delete section</summary>
                <form action={deleteSection.bind(null, section.key)} className="mt-2 flex items-center gap-3 text-sm">
                  <span>
                    Delete ~/{section.title} and its {items.length} entries for good? Download a backup from the JSON page first.
                  </span>
                  <button type="submit" className={danger}>
                    yes, delete
                  </button>
                </form>
              </details>
            </details>

            <ul className="border-t border-border">
              {items.map((item, i) => {
                const title = str(item[layout.titleField]) || item.id;
                return (
                  <li key={item.id} className="border-b border-border py-3">
                    <div className="flex items-baseline justify-between gap-4">
                      <span className={item.visible ? "font-medium" : "font-medium text-muted-foreground line-through"}>
                        {title}
                      </span>
                      <span className="shrink-0 font-pixel text-xs text-muted-foreground">
                        {layout.subtitleField ? str(item[layout.subtitleField]) : ""} {item.visible ? "" : "/ hidden"}
                      </span>
                    </div>
                    {hasDb && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {manual && (
                          <>
                            <form action={moveItem.bind(null, section.key, item.id, "up")}>
                              <button type="submit" disabled={i === 0} className={ghost} aria-label={`Move ${title} up`}>
                                up
                              </button>
                            </form>
                            <form action={moveItem.bind(null, section.key, item.id, "down")}>
                              <button type="submit" disabled={i === items.length - 1} className={ghost} aria-label={`Move ${title} down`}>
                                down
                              </button>
                            </form>
                          </>
                        )}
                        <form action={setItemVisible.bind(null, section.key, item.id, !item.visible)}>
                          <button type="submit" className={ghost}>
                            {item.visible ? "hide" : "show"}
                          </button>
                        </form>
                        <Link href={`/admin/c/${section.key}/${item.id}`} className={ghost}>
                          edit
                        </Link>
                        <details className="[&_summary]:list-none">
                          <summary className={`${ghost} cursor-pointer`}>delete</summary>
                          <form action={deleteItem.bind(null, section.key, item.id)} className="mt-2 flex items-center gap-3 text-sm">
                            <span>Delete {title} for good?</span>
                            <button type="submit" className={danger}>
                              yes, delete
                            </button>
                          </form>
                        </details>
                      </div>
                    )}
                  </li>
                );
              })}
              {items.length === 0 && <li className="border-b border-border py-3 text-sm text-muted-foreground">Nothing here yet.</li>}
            </ul>
          </section>
        );
      })}

      <section className="mt-16" aria-labelledby="new-section-h">
        <h2 id="new-section-h" className={heading}>
          ~/new section
        </h2>
        <NewSectionForm layouts={layoutKeys.map((k) => layouts[k])} />
      </section>

      <section className="mt-16" aria-labelledby="profile-h">
        <h2 id="profile-h" className={heading}>
          ~/profile
        </h2>
        <ProfileForm profile={profile} />
      </section>
    </>
  );
}
