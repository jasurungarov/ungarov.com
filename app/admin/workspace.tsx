"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  CirclePlus,
  Clipboard,
  FileText,
  FolderCode,
  GraduationCap,
  ImageIcon,
  LayoutDashboard,
  ListFilter,
  MoreHorizontal,
  Pencil,
  Search,
  Trash2,
  Upload,
  UserRound,
} from "lucide-react";
import * as AlertDialog from "radix-ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
} from "../../components/ui/dropdown-menu";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "../../components/ui/tabs";
import { Badge } from "../../components/ui/badge";
import { Card, CardHeader, CardTitle } from "../../components/ui/card";
import { NativeSelect } from "../../components/ui/native-select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";
import { Toaster, toast } from "sonner";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { dictionaries } from "../../lib/i18n";
import { previewMedia, isCmsMedia } from "../../lib/media-paths";
import { entryKey, entrySchema, kinds, type Entry } from "../../lib/schema";
import { locales, type Locale } from "../../lib/routes";
import Prose from "../components/prose";
import { save, remove } from "./actions";
import { WorkspaceShell } from "./workspace-shell";
import { workspaceCopy } from "./workspace-copy";

type RecordEntry = Entry & { revision?: string };
type Section = Entry["kind"] | "overview" | "media";
type Filter = "all" | "published" | "draft";
type ActionError = "conflict" | "duplicate" | "actionError";

const sectionIcons = {
  overview: LayoutDashboard,
  project: FolderCode,
  article: BookOpen,
  venture: Building2,
  experience: BriefcaseBusiness,
  education: GraduationCap,
  profile: UserRound,
  resume: FileText,
  media: ImageIcon,
} satisfies Record<Section, typeof LayoutDashboard>;

export default function Workspace({
  entries,
  defaults,
  locale,
  userMenu,
  signOut,
}: {
  userMenu: ReactNode;
  signOut: ReactNode;
  entries: RecordEntry[];
  defaults: Entry[];
  locale: Locale;
}) {
  const d = dictionaries[locale];
  const copy = workspaceCopy[locale];
  const router = useRouter();
  const [kind, setKind] = useState<Section>("overview");
  const [editing, setEditing] = useState<RecordEntry>();
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ text: string; error: boolean }>();
  const [preview, setPreview] = useState("");
  const [deleting, setDeleting] = useState<RecordEntry>();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [languageFilter, setLanguageFilter] = useState("all");
  const [imagePath, setImagePath] = useState("");
  const [uploading, setUploading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const deleteTrigger = useRef<HTMLButtonElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const handleUnload = (event: BeforeUnloadEvent) => {
      if (dirty) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    const handleNavigation = (event: MouseEvent) => {
      const link =
        event.target instanceof Element
          ? event.target.closest("a[href]")
          : null;
      if (dirty && link && !window.confirm(d.unsaved)) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", handleUnload);
    document.addEventListener("click", handleNavigation, true);
    return () => {
      window.removeEventListener("beforeunload", handleUnload);
      document.removeEventListener("click", handleNavigation, true);
    };
  }, [dirty, d.unsaved]);

  const proceed = () => !busy && !uploading && (!dirty || window.confirm(d.unsaved));
  const sectionName = (section: Section) =>
    section === "overview"
      ? d.dashboard
      : section === "media"
        ? d.media
        : d.kinds[kinds.indexOf(section)];

  function choose(next: Section) {
    if (!proceed()) return;
    setKind(next);
    setEditing(undefined);
    setDirty(false);
    setStatus(undefined);
    setSearch("");
    setFilter("all");
    setLanguageFilter("all");
    window.scrollTo({ top: 0, behavior: "instant" });
    return true;
  }

  function openEditor(entry: RecordEntry) {
    if (!proceed()) return;
    formRef.current?.reset();
    setEditing(entry);
    setPreview(entry.body);
    setImagePath(entry.image);
    setDirty(false);
    setStatus(undefined);
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ block: "nearest" });
      formRef.current
        ?.querySelector<HTMLInputElement>('[name="title"]')
        ?.focus({ preventScroll: true });
    });
  }

  function create() {
    if (kind === "overview" || kind === "media") return;
    const blank = entrySchema.parse({
      kind,
      slug: "new-entry",
      title: "New entry",
      summary: "New entry",
      body: "",
      published: false,
      locale,
    });
    openEditor({
      ...blank,
      slug: kind === "profile" || kind === "resume" ? kind : "",
      title: "",
      summary: "",
    });
  }

  function report(ok: boolean, error?: ActionError) {
    setBusy(false);
    const text = ok ? d.saved : d[error ?? "actionError"];
    setStatus({ text, error: !ok });
    if (ok) {
      toast.success(text);
      setEditing(undefined);
      setDirty(false);
      router.refresh();
    } else {
      toast.error(text);
    }
  }

  const allRecords = entries.filter((entry) => entry.kind === kind);
  const records = allRecords.filter((entry) => {
    const matchesStatus =
      filter === "all" ||
      (filter === "published" ? entry.published : !entry.published);
    const query = search.trim().toLocaleLowerCase(locale);
    return (
      matchesStatus &&
      (languageFilter === "all" || entry.locale === languageFilter) &&
      (!query ||
        [entry.title, entry.slug, entry.locale].some((value) =>
          value.toLocaleLowerCase(locale).includes(query),
        ))
    );
  });
  const baseline = editing?.revision
    ? defaults.find((entry) => entryKey(entry) === entryKey(editing))
    : undefined;
  const seeded = defaults.filter(
    (entry) =>
      entry.kind === kind &&
      !entries.some((saved) => entryKey(saved) === entryKey(entry)),
  );
  const recent = [...entries]
    .sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""))
    .slice(0, 4);

  function renderNavigation(close: () => void) {
    return (
      <nav className="workspace-nav" aria-label={copy.navigation}>
        {(["overview", ...kinds, "media"] as const).map((section) => {
          const Icon = sectionIcons[section];
          const count = entries.filter(
            (entry) => entry.kind === section,
          ).length;
          return (
            <button
              key={section}
              type="button"
              aria-current={kind === section ? "page" : undefined}
              onClick={() => {
                if (choose(section)) close();
              }}
            >
              <Icon size={17} aria-hidden="true" />
              <span>{sectionName(section)}</span>
              {section !== "overview" && section !== "media" && (
                <small>{count}</small>
              )}
            </button>
          );
        })}
      </nav>
    );
  }

  function renderRow(entry: RecordEntry) {
    const Icon = sectionIcons[entry.kind];
    return (
      <TableRow key={entryKey(entry)}>
        <TableHead scope="row">
          <div className="record-title">
            <span className="record-icon">
              <Icon size={16} aria-hidden="true" />
            </span>
            <span>
              <strong>{entry.title}</strong>
              <small>
                {entry.slug}
                <span className="sm:hidden">
                  {" "}
                  · {entry.locale.toUpperCase()}
                </span>
              </small>
            </span>
          </div>
        </TableHead>
        <TableCell>
          <Badge
            variant="secondary"
            className="entry-status"
            data-live={entry.published}
          >
            <span aria-hidden="true" />
            {entry.published ? d.published : d.draft}
          </Badge>
        </TableCell>
        <TableCell className="record-language">
          {entry.locale.toUpperCase()}
        </TableCell>
        <TableCell className="record-action">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                id={`entry-actions-${entryKey(entry)}`}
                aria-label={copy.actions + " · " + entry.title}
              >
                <MoreHorizontal aria-hidden="true" size={18} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="workspace-action-menu"
              align="end"
              sideOffset={7}
              onCloseAutoFocus={(event) => {
                if (deleteTrigger.current) event.preventDefault();
              }}
            >
              <DropdownMenuItem onSelect={() => openEditor(entry)}>
                <Pencil size={15} aria-hidden="true" />
                {d.edit}
              </DropdownMenuItem>
              <DropdownMenuItem
                className="danger"
                disabled={busy}
                onSelect={() => {
                  if (!proceed()) return;
                  deleteTrigger.current = document.getElementById(
                    `entry-actions-${entryKey(entry)}`,
                  ) as HTMLButtonElement | null;
                  setDeleting(entry);
                }}
              >
                <Trash2 size={15} aria-hidden="true" />
                {d.delete}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </TableCell>
      </TableRow>
    );
  }

  return (
    <WorkspaceShell
      locale={locale}
      pageTitle={sectionName(kind)}
      userMenu={userMenu}
      signOut={signOut}
      navigation={renderNavigation}
      busy={busy}
    >
      <div
        className="admin-section-heading"
        data-overview={kind === "overview"}
      >
        <h2 ref={headingRef} tabIndex={-1}>
          {sectionName(kind)}
        </h2>
        {kind !== "overview" && kind !== "media" && (
          <Button type="button" onClick={create} disabled={busy}>
            <CirclePlus size={17} aria-hidden="true" />
            {d.newEntry}
          </Button>
        )}
      </div>
      <div
        className={status ? "admin-status" : "sr-only"}
        role="status"
        data-error={status?.error}
      >
        {status &&
          (status.error ? (
            <CircleAlert size={17} aria-hidden="true" />
          ) : (
            <CircleCheck size={17} aria-hidden="true" />
          ))}
        <span>{status?.text}</span>
      </div>
      {kind === "overview" ? (
        <>
          <div className="admin-counts">
            {(
              [
                [d.created, entries.length, FileText],
                [
                  d.published,
                  entries.filter((entry) => entry.published).length,
                  CircleCheck,
                ],
                [
                  d.draft,
                  entries.filter((entry) => !entry.published).length,
                  Pencil,
                ],
              ] as const
            ).map(([label, count, Icon]) => (
              <div key={label}>
                <span className="metric-icon">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <strong>{count}</strong>
                <p>{label}</p>
              </div>
            ))}
          </div>
          <p className="workspace-hint">{d.statsNote}</p>
          <Card asChild className="gap-0 overflow-hidden py-0">
            <section>
              <CardHeader className="border-b border-border px-4 py-4 sm:px-5">
                <CardTitle>{copy.recent}</CardTitle>
              </CardHeader>
              {recent.length ? (
                <ul className="workspace-recent">
                  {recent.map((entry) => (
                    <li key={entryKey(entry)}>
                      <button type="button" onClick={() => choose(entry.kind)}>
                        <FileText size={17} aria-hidden="true" />
                        <span>
                          <strong>{entry.title}</strong>
                          <small>
                            {sectionName(entry.kind)} ·{" "}
                            {entry.locale.toUpperCase()}
                          </small>
                        </span>
                        <ChevronRight size={16} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="workspace-empty">{d.emptyAdmin}</p>
              )}
            </section>
          </Card>
          <div className="admin-note">
            <BookOpen size={20} aria-hidden="true" />
            <div>
              <h3>{d.seeded}</h3>
              <p>{d.defaultsNote}</p>
            </div>
          </div>
        </>
      ) : kind === "media" ? (
        <><MediaUploader locale={locale} /><MediaLibrary locale={locale} /></>
      ) : (
        <>
          {editing && (
            <form
              ref={formRef}
              key={entryKey(editing)}
              className="editor-form"
              aria-busy={busy}
              onChange={() => setDirty(true)}
              onSubmit={async (event) => {
                event.preventDefault();
                setBusy(true);
                setStatus(undefined);
                try {
                  const result = await save(new FormData(event.currentTarget));
                  if (result.fields?.length) {
                    const labels: Record<string, string> = { slug: d.slug, title: d.title, summary: d.summary, body: d.body, image: d.image, url: d.url, repository: d.repository, tags: d.tags, category: d.category, period: d.period, date: d.date, locale: d.language };
                    const message = d.actionError + ": " + result.fields.map((field) => labels[field] ?? field).join(", ");
                    setBusy(false);
                    setStatus({ text: message, error: true });
                    toast.error(message);
                    formRef.current?.querySelector<HTMLElement>(`[name="${result.fields[0]}"]`)?.focus();
                  } else report(result.ok, result.error);
                } catch {
                  report(false);
                }
              }}
            >
              <fieldset disabled={busy}>
                <legend>{editing.title || d.newEntry}</legend>
                {baseline && (
                  <details className="editor-baseline">
                    <summary>
                      {d.seeded} · {baseline.locale.toUpperCase()}
                    </summary>
                    <p>{d.defaultsNote}</p>
                    <div lang={baseline.locale}>
                      <strong>{baseline.title}</strong>
                      {baseline.period && <p>{baseline.period}</p>}
                      <p>{baseline.summary}</p>
                      {baseline.body && <Prose body={baseline.body} />}
                      {baseline.tags.length > 0 && (
                        <p>{baseline.tags.join(", ")}</p>
                      )}
                      {baseline.category && <p>{baseline.category}</p>}
                      {baseline.url && <p>{baseline.url}</p>}
                      {baseline.repository && <p>{baseline.repository}</p>}
                      {baseline.image && <p>{baseline.image}</p>}
                    </div>
                  </details>
                )}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <input
                    type="hidden"
                    name="revision"
                    value={editing.revision ?? ""}
                  />
                  <input type="hidden" name="kind" value={editing.kind} />
                  <label className="grid min-w-0 gap-2 text-sm font-medium">
                    <span>{d.slug}</span>
                    <Input
                      name="slug"
                      defaultValue={editing.slug}
                      required
                      pattern="[a-z0-9]+(-[a-z0-9]+)*"
                      maxLength={100}
                      readOnly={
                        Boolean(editing.revision) ||
                        ["profile", "resume"].includes(editing.kind)
                      }
                    />
                  </label>
                  <label className="grid min-w-0 gap-2 text-sm font-medium">
                    <span>{d.language}</span>
                    {editing.revision ? (
                      <>
                        <Input value={editing.locale.toUpperCase()} readOnly />
                        <input
                          type="hidden"
                          name="locale"
                          value={editing.locale}
                        />
                      </>
                    ) : (
                      <NativeSelect name="locale" defaultValue={editing.locale}>
                        {locales.map((l) => (
                          <option value={l} key={l}>
                            {l.toUpperCase()}
                          </option>
                        ))}
                      </NativeSelect>
                    )}
                  </label>
                  <label className="grid min-w-0 gap-2 text-sm font-medium sm:col-span-2">
                    <span>{d.title}</span>
                    <Input
                      name="title"
                      defaultValue={editing.title}
                      required
                      maxLength={150}
                    />
                  </label>
                  <label className="grid min-w-0 gap-2 text-sm font-medium sm:col-span-2">
                    <span>{d.summary}</span>
                    <Textarea
                      name="summary"
                      defaultValue={editing.summary}
                      required
                      maxLength={1000}
                      rows={3}
                    />
                  </label>
                  <label className="grid min-w-0 gap-2 text-sm font-medium">
                    <span>{d.category}</span>
                    <Input
                      name="category"
                      defaultValue={editing.category}
                      maxLength={100}
                    />
                  </label>
                  <label className="grid min-w-0 gap-2 text-sm font-medium">
                    <span>{d.tags}</span>
                    <Input
                      name="tags"
                      defaultValue={editing.tags.join(", ")}
                      maxLength={800}
                    />
                  </label>
                  <label className="grid min-w-0 gap-2 text-sm font-medium">
                    <span>{d.url}</span>
                    <Input
                      name="url"
                      type="url"
                      pattern="https://.*"
                      defaultValue={editing.url}
                      maxLength={2048}
                    />
                  </label>
                  <label className="grid min-w-0 gap-2 text-sm font-medium">
                    <span>{d.repository}</span>
                    <Input
                      name="repository"
                      type="url"
                      pattern="https://.*"
                      defaultValue={editing.repository}
                      maxLength={2048}
                    />
                  </label>
                  <label className="grid min-w-0 gap-2 text-sm font-medium">
                    <span>{d.period}</span>
                    <Input
                      name="period"
                      defaultValue={editing.period}
                      maxLength={100}
                    />
                  </label>
                  <label className="grid min-w-0 gap-2 text-sm font-medium">
                    <span>{d.date}</span>
                    <Input
                      name="date"
                      type="date"
                      defaultValue={editing.date}
                    />
                  </label>
                  <label className="grid min-w-0 gap-2 text-sm font-medium sm:col-span-2">
                    <span>{d.image}</span>
                    <Input
                      name="image"
                      value={imagePath}
                      onChange={(event) => setImagePath(event.target.value)}
                      maxLength={500}
                    />
                  </label>
                  <div className="grid gap-2 sm:col-span-2">
                    <label className="grid gap-2 text-sm font-medium">
                      {uploading ? d.saving : d.upload}
                      <Input type="file" accept="image/png,image/jpeg,image/webp" disabled={uploading || busy} onChange={async (event) => {
                        const file = event.target.files?.[0];
                        if (!file) return;
                        setUploading(true);
                        try {
                          const data = new FormData();
                          data.set("file", file);
                          const response = await fetch("/api/admin/media", { method: "POST", body: data });
                          const result = await response.json();
                          if (!response.ok || !isCmsMedia(result.path)) throw new Error("upload");
                          setImagePath(result.path);
                          setDirty(true);
                          toast.success(d.uploaded);
                        } catch { toast.error(d.uploadError); }
                        finally { setUploading(false); }
                      }} />
                    </label>
                    <details><summary>{d.media}</summary><MediaLibrary locale={locale} onSelect={(path) => { setImagePath(path); setDirty(true); }} /></details>
                    {isCmsMedia(imagePath) && <a href={previewMedia(imagePath)} target="_blank" rel="noreferrer" className="text-sm underline">{d.image} ↗</a>}
                  </div>
                  <label className="grid min-w-0 gap-2 text-sm font-medium sm:col-span-2">
                    <span>{d.body}</span>
                    <div className="flex flex-wrap gap-2" role="group" aria-label={d.body + " · " + workspaceCopy[locale].actions}>
                      {[
                        ["H2", "## ", ""],
                        ["B", "**", "**"],
                        ["I", "*", "*"],
                        ["•", "- ", ""],
                        ["1.", "1. ", ""],
                        ["Code", "`", "`"],
                      ].map(([label, before, after]) => (
                        <Button key={label} type="button" variant="outline" size="sm" onClick={() => {
                          const field = formRef.current?.querySelector<HTMLTextAreaElement>('[name="body"]');
                          if (!field) return;
                          const start = field.selectionStart;
                          const end = field.selectionEnd;
                          const next = before + field.value.slice(start, end) + after;
                          if (field.value.length - (end - start) + next.length > 50000) return;
                          field.setRangeText(next, start, end, "select");
                          setPreview(field.value);
                          setDirty(true);
                          field.focus();
                        }}>{label}</Button>
                      ))}
                    </div>
                    <Textarea
                      name="body"
                      aria-label={d.body}
                      aria-describedby="editor-markdown-help"
                      defaultValue={editing.body}
                      rows={12}
                      maxLength={50000}
                      onChange={(e) => setPreview(e.target.value)}
                    />
                    <span className="meta" id="editor-markdown-help">
                      {d.markdownHelp}
                    </span>
                  </label>
                  <details className="editor-preview sm:col-span-2">
                    <summary>{d.overview}</summary>
                    <Prose body={preview} locale={locale} adminPreview />
                  </details>
                  <label className="checkbox-field sm:col-span-2">
                    <input
                      name="published"
                      type="checkbox"
                      defaultChecked={editing.published}
                    />
                    {d.published}
                  </label>
                  <div className="workspace-form-actions sm:col-span-2">
                    <Button type="submit" disabled={uploading}>{busy ? d.saving : d.save}</Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        if (proceed()) {
                          setEditing(undefined);
                          setDirty(false);
                          headingRef.current?.focus();
                        }
                      }}
                    >
                      {d.cancel}
                    </Button>
                    {dirty && <span className="meta">{d.unsaved}</span>}
                  </div>
                </div>
              </fieldset>
            </form>
          )}
          <Tabs
            value={filter}
            onValueChange={(value) => setFilter(value as Filter)}
            className="admin-panel"
          >
            <div className="record-toolbar">
              <div className="record-search">
                <Search size={16} aria-hidden="true" />
                <Input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label={copy.search}
                  placeholder={copy.search}
                />
              </div>
              <div className="record-filters">
                <NativeSelect aria-label={d.language} value={languageFilter} onChange={(event) => setLanguageFilter(event.target.value)}>
                  <option value="all">{copy.all}</option>
                  {locales.map((l) => <option key={l} value={l}>{l.toUpperCase()}</option>)}
                </NativeSelect>
                <ListFilter size={16} aria-hidden="true" />
                <TabsList aria-label={copy.filters}>
                  <TabsTrigger value="all">{copy.all}</TabsTrigger>
                  <TabsTrigger value="published">{d.published}</TabsTrigger>
                  <TabsTrigger value="draft">{d.draft}</TabsTrigger>
                </TabsList>
              </div>
            </div>
            <TabsContent value={filter}>
              {records.length ? (
                <div className="entry-table">
                  <Table aria-label={sectionName(kind)}>
                    <TableHeader>
                      <TableRow>
                        <TableHead scope="col">{d.title}</TableHead>
                        <TableHead scope="col">{copy.filters}</TableHead>
                        <TableHead scope="col" className="record-language">
                          {d.language}
                        </TableHead>
                        <TableHead scope="col" className="record-action">
                          <span className="sr-only">{copy.actions}</span>
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>{records.map(renderRow)}</TableBody>
                  </Table>
                </div>
              ) : (
                <div className="workspace-empty">
                  <Clipboard size={23} aria-hidden="true" />
                  <p>{allRecords.length ? copy.noMatches : d.emptyAdmin}</p>
                  {allRecords.length > 0 && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setSearch("");
                        setFilter("all");
                        setLanguageFilter("all");
                      }}
                    >
                      {copy.clearFilters}
                    </Button>
                  )}
                </div>
              )}
            </TabsContent>
          </Tabs>
          {seeded.length > 0 && (
            <section className="seeded-content admin-panel">
              <div className="admin-panel-heading">
                <h3>{d.seeded}</h3>
                <p className="meta">{d.defaultsNote}</p>
              </div>
              <ul>
                {seeded.map((entry) => (
                  <li key={entryKey(entry)}>
                    <span>
                      <strong>{entry.title}</strong>
                      <small>
                        {entry.slug} · {entry.locale.toUpperCase()}
                      </small>
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => openEditor(entry)}
                    >
                      <Pencil size={15} aria-hidden="true" />
                      {d.edit}
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
      <AlertDialog.Root
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open && !busy) setDeleting(undefined);
        }}
      >
        <AlertDialog.Portal>
          <AlertDialog.Overlay className="workspace-overlay" />
          <AlertDialog.Content
            className="workspace-alert [overflow-wrap:anywhere]"
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              (deleteTrigger.current?.isConnected
                ? deleteTrigger.current
                : headingRef.current
              )?.focus();
              deleteTrigger.current = null;
            }}
          >
            <span className="workspace-alert-icon">
              <Trash2 size={22} aria-hidden="true" />
            </span>
            <AlertDialog.Title>{d.confirm}</AlertDialog.Title>
            <AlertDialog.Description>
              {copy.deleteWarning}
            </AlertDialog.Description>
            <p className="delete-record-name">{deleting?.title}</p>
            <div className="workspace-form-actions">
              <AlertDialog.Cancel asChild>
                <Button type="button" variant="outline" disabled={busy}>
                  {d.cancel}
                </Button>
              </AlertDialog.Cancel>
              <Button
                type="button"
                variant="destructive"
                disabled={busy}
                onClick={async () => {
                  if (!deleting) return;
                  setBusy(true);
                  const data = new FormData();
                  data.set("key", entryKey(deleting));
                  data.set("revision", deleting.revision ?? "");
                  try {
                    const result = await remove(data);
                    report(result.ok, result.error);
                  } catch {
                    report(false);
                  }
                  setDeleting(undefined);
                }}
              >
                {busy ? d.saving : d.delete}
              </Button>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
      <Toaster
        position="bottom-right"
        containerAriaLabel={copy.notifications}
        toastOptions={{
          style: {
            background: "var(--surface)",
            color: "var(--ink)",
            borderColor: "var(--line)",
          },
        }}
        icons={{
          success: <CircleCheck size={17} aria-hidden="true" />,
          error: <CircleAlert size={17} aria-hidden="true" />,
        }}
      />
    </WorkspaceShell>
  );
}

function MediaUploader({ locale }: { locale: Locale }) {
  const d = dictionaries[locale];
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");
  const [failed, setFailed] = useState(false);
  return (
    <form
      className="media-upload admin-panel grid min-w-0 grid-cols-1 gap-5"
      onSubmit={async (event) => {
        event.preventDefault();
        setBusy(true);
        setResult("");
        try {
          const response = await fetch("/api/admin/media", {
            method: "POST",
            body: new FormData(event.currentTarget),
          });
          const data = await response.json();
          const valid =
            response.ok &&
            typeof data?.path === "string" &&
            isCmsMedia(data.path);
          setFailed(!valid);
          setResult(valid ? data.path : d.uploadError);
        } catch {
          setFailed(true);
          setResult(d.uploadError);
        } finally {
          setBusy(false);
        }
      }}
    >
      <div className="media-drop-intro">
        <span className="metric-icon">
          <ImageIcon size={21} aria-hidden="true" />
        </span>
        <div>
          <h3>{d.upload}</h3>
          <p>{d.uploadHelp}</p>
        </div>
      </div>
      <label className="grid min-w-0 gap-2 text-sm font-medium">
        <span>{d.image}</span>
        <Input
          type="file"
          name="file"
          accept="image/png,image/jpeg,image/webp"
          required
          disabled={busy}
        />
      </label>
      <Button type="submit" disabled={busy}>
        <Upload size={17} aria-hidden="true" />
        {busy ? d.saving : d.upload}
      </Button>
      <div role="status" className={failed ? "danger" : ""}>
        {!failed && result && (
          <>
            <p>{d.uploaded}</p>
            <code className="break-all">{result}</code>
            <Button type="button" variant="outline" onClick={async () => {
              try { await navigator.clipboard.writeText(result); toast.success(d.uploaded); }
              catch { toast.error(d.uploadError); }
            }}><Clipboard size={16} aria-hidden="true" />{({ en: "Copy path", uz: "Yo‘lni nusxalash", ru: "Копировать путь", ky: "Жолду көчүрүү" })[locale]}</Button>
            <a
              className="inline-flex items-center gap-1"
              href={previewMedia(result)}
            >
              {d.image}
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </>
        )}
        {failed && result}
      </div>
    </form>
  );
}

function MediaLibrary({ locale, onSelect }: { locale: Locale; onSelect?: (path: string) => void }) {
  const d = dictionaries[locale];
  const [paths, setPaths] = useState<string[]>([]);
  const [next, setNext] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [query, setQuery] = useState("");
  const labels = ({
    en: ["Refresh library", "Load more", "Select image", "Copy path"],
    uz: ["Kutubxonani yangilash", "Yana yuklash", "Rasmni tanlash", "Yo‘lni nusxalash"],
    ru: ["Обновить библиотеку", "Загрузить ещё", "Выбрать изображение", "Копировать путь"],
    ky: ["Китепкананы жаңыртуу", "Дагы жүктөө", "Сүрөттү тандоо", "Жолду көчүрүү"],
  })[locale];
  async function load(cursor?: string) {
    setBusy(true);
    try {
      const response = await fetch("/api/admin/media" + (cursor ? "?cursor=" + encodeURIComponent(cursor) : ""), { cache: "no-store" });
      const data = await response.json();
      if (!response.ok || !Array.isArray(data.paths)) throw new Error("media");
      const valid = data.paths.filter((path: unknown): path is string => typeof path === "string" && isCmsMedia(path));
      setPaths((old) => cursor ? [...new Set([...old, ...valid])] : valid);
      setNext(typeof data.next === "string" ? data.next : null);
      setLoaded(true);
    } catch { toast.error(d.uploadError); }
    finally { setBusy(false); }
  }
  return <section className="admin-panel grid min-w-0 gap-3 p-4">
    <h3 className="font-semibold">{d.media}</h3>
    <Button type="button" variant="outline" disabled={busy} onClick={() => load()}>{busy ? d.saving : labels[0]}</Button>
    <Input type="search" aria-label={workspaceCopy[locale].search} placeholder={workspaceCopy[locale].search} value={query} onChange={(event) => setQuery(event.target.value)} />
    {loaded && !paths.length && <p>{d.emptyAdmin}</p>}
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {paths.filter((path) => path.includes(query.trim().toLowerCase())).map((path) => <div key={path} className="grid min-w-0 gap-2 rounded-lg border border-border p-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={previewMedia(path)} alt={d.image} loading="lazy" className="aspect-video w-full rounded object-contain" />
        <code className="break-all text-xs">{path}</code>
        <Button type="button" variant="outline" size="sm" onClick={async () => {
          if (onSelect) { onSelect(path); return; }
          try { await navigator.clipboard.writeText(path); toast.success(d.uploaded); } catch { toast.error(d.uploadError); }
        }}>{onSelect ? labels[2] : labels[3]}</Button>
      </div>)}
    </div>
    {next && <Button type="button" variant="outline" disabled={busy} onClick={() => load(next)}>{labels[1]}</Button>}
  </section>;
}
