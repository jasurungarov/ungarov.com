import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { LogOut, UserRound } from "lucide-react";
import { Button } from "../components/ui/button";
import Workspace from "../app/admin/workspace";
import { entrySchema, type Entry } from "../lib/schema";
import { isLocale } from "../lib/routes";
import { dictionaries } from "../lib/i18n";
import ErrorPage from "../app/error";
declare global {
  interface Window {
    fixtureRecords: (Entry & { revision: string })[];
  }
}
window.fixtureRecords = [
  {
    ...entrySchema.parse({
      kind: "article",
      slug: "isolated-article",
      title: "Isolated test article",
      summary: "Synthetic content used only for CMS verification.",
      body: "## Preview\n\nAn isolated article body.",
      published: true,
      locale: "en",
    }),
    revision: "1",
  },
];
function Harness() {
  const [records, setRecords] = useState(window.fixtureRecords);
  const [reset, setReset] = useState(false);
  const query = new URLSearchParams(location.search);
  const value = query.get("lang") ?? "en";
  const locale = isLocale(value) ? value : "en";
  const d = dictionaries[locale];
  useEffect(() => {
    const refresh = () => setRecords([...window.fixtureRecords]);
    window.addEventListener("refresh", refresh);
    return () => window.removeEventListener("refresh", refresh);
  }, []);
  if (reset && query.get("screen") !== "error")
    return (
      <main>
        <p role="status">{d.signIn}</p>
      </main>
    );
  if (query.get("screen") === "error") {
    return (
      <main>
        {reset ? (
          <p role="status">{d.retry}</p>
        ) : (
          <ErrorPage reset={() => setReset(true)} />
        )}
      </main>
    );
  }
  return (
    <main id="main" className="admin-shell">
      <Workspace
        entries={records}
        defaults={[]}
        locale={locale}
        userMenu={
          <span
            aria-hidden="true"
            className="grid size-9 place-items-center rounded-full bg-muted text-primary"
          >
            <UserRound size={18} />
          </span>
        }
        signOut={
          <Button
            type="button"
            variant="ghost"
            className="w-full justify-start px-2"
            onClick={() => setReset(true)}
          >
            <LogOut size={16} aria-hidden="true" />
            {d.signOut}
          </Button>
        }
      />
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<Harness />);
