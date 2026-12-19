"use client";
// HELLOPRFROMNTS — Dashboard Admin.
// Ported verbatim from the Claude Design project's templates/dashboard/Dashboard.dc.html
// (Figma Dashboard_Minimal, 1920x1080). That template — not ui_kits/Dashboard.jsx —
// is the authoritative source; the ui_kit version is a lower-fidelity sketch.
//
// Wired to the API: album meta from GET /api/albums/{id}; the grid from its photos
// (refreshed while any are still being processed); "Upload Pictures" opens the
// drop-zone, which presigns, uploads and confirms each file; Select → Delete
// removes photos; the pen button edits or deletes the album. The template's
// Assignee rows are the album's team (owner + members, managed from "Team"),
// and Viewers / Face Detections come from GET /api/albums/{id}/stats.
//
// What shows depends on the signed-in photographer's role (the API enforces the
// same rules): the owner sees everything; team members can upload and delete
// pictures; anyone else gets a read-only view.
import React from "react";
import { useRouter } from "next/navigation";
import { Stage } from "../Stage";
import { Icon, ToolbarButton, PhotoCard } from "../../ds";
import {
  getAlbum, listPhotos, uploadPhoto, deletePhoto, updateAlbum, deleteAlbum,
  albumStats, listPhotographers, addMember, removeMember, albumRole,
  formatDate, photoName, QUALITY_LABELS, UPLOAD_TYPES,
} from "../../lib/api";
import { useEscape, useLoad, useRequireUser, useToast } from "../../lib/hooks";
import { Toast } from "./AccountChips";
import { DashboardFrame } from "./DashboardRail";
import { LoadingLabel, Skeleton } from "../Skeleton";

const UPLOAD_CONCURRENCY = 3;
const POLL_MS = 2500;
const STATUS_LABEL = { UPLOADED: "Queued", PROCESSING: "Detecting faces…", READY: "Ready" };

const META_INPUT = { width: "100%", boxSizing: "border-box", padding: "8px 12px", borderRadius: 10, border: "0.8px solid rgb(225,225,225)", outline: "none", fontFamily: "var(--font-compact)", fontSize: 14, color: "rgb(27,27,27)" };

function EditAlbumDialog({ album, onClose, onSaved, onDeleted }) {
  const [form, setForm] = React.useState({ title: album.title, description: album.description || "", colorFrom: album.colorFrom, colorTo: album.colorTo });
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const run = async (fn) => {
    setBusy(true);
    setError("");
    try { await fn(); } catch (err) { setError(err.message); setBusy(false); }
  };
  const save = (e) => {
    e.preventDefault();
    if (!form.title.trim()) { setError("Title can't be empty"); return; }
    run(async () => onSaved(await updateAlbum(album.id, {
      title: form.title.trim(),
      description: form.description.trim() || null,
      colorFrom: form.colorFrom.toUpperCase(),
      colorTo: form.colorTo.toUpperCase(),
    })));
  };
  const remove = () => {
    if (!window.confirm(`Delete “${album.title}” and all ${album.photoCount} of its pictures? This can't be undone.`)) return;
    run(async () => { await deleteAlbum(album.id); onDeleted(); });
  };
  useEscape(onClose);

  return (
    <div onClick={onClose} style={{ position: "absolute", inset: 0, zIndex: 80, background: "rgba(20,20,20,0.35)", backdropFilter: "blur(3px)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <form role="dialog" aria-modal="true" aria-label="Edit album" onClick={(e) => e.stopPropagation()} onSubmit={save} style={{ width: 440, padding: 26, borderRadius: 20, background: "#fff", boxShadow: "0px 20px 60px -10px rgba(0,0,0,0.35)", display: "flex", flexDirection: "column", gap: 14, fontFamily: "var(--font-compact)" }}>
        <div style={{ fontFamily: "var(--font-ui)", fontWeight: 590, fontSize: 20, color: "rgb(20,20,20)" }}>Edit album</div>
        <input autoFocus aria-label="Title" maxLength={255} value={form.title} onChange={set("title")} style={META_INPUT} />
        <textarea aria-label="Description" maxLength={2000} rows={3} value={form.description} onChange={set("description")} placeholder="Description" style={{ ...META_INPUT, resize: "none" }} />
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <input type="color" value={form.colorFrom} onChange={set("colorFrom")} style={{ width: 40, height: 32, border: 0, background: "none", cursor: "pointer" }} />
          <input type="color" value={form.colorTo} onChange={set("colorTo")} style={{ width: 40, height: 32, border: 0, background: "none", cursor: "pointer" }} />
          <div style={{ flex: 1, height: 32, borderRadius: 8, background: `linear-gradient(90deg, ${form.colorFrom}, ${form.colorTo})` }}></div>
        </div>
        {error && <div style={{ fontSize: 13, color: "rgb(236,40,78)" }}>{error}</div>}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 4 }}>
          <button type="button" disabled={busy} onClick={remove} style={{ height: 38, padding: "0 16px", borderRadius: 1441, border: "0.8px solid rgb(250,200,210)", background: "#fff", fontWeight: 500, fontSize: 13, color: "rgb(236,40,78)", cursor: "pointer" }}>Delete album</button>
          <button type="button" onClick={onClose} style={{ marginLeft: "auto", height: 38, padding: "0 18px", borderRadius: 1441, border: "0.8px solid rgb(232,232,232)", background: "#fff", fontWeight: 500, fontSize: 13, color: "rgb(60,60,60)", cursor: "pointer" }}>Cancel</button>
          <button type="submit" disabled={busy} style={{ height: 38, padding: "0 20px", borderRadius: 1441, border: 0, background: "rgb(255,78,143)", fontWeight: 600, fontSize: 13, color: "#fff", cursor: busy ? "progress" : "pointer" }}>{busy ? "Saving…" : "Save"}</button>
        </div>
      </form>
    </div>
  );
}

/**
 * The album's team. The owner adds and removes photographers; a member sees the
 * team and can leave it. Every change resolves to the updated album.
 */
function TeamDialog({ album, user, role, onClose, onChanged, onLeft }) {
  const [people, setPeople] = React.useState(null);
  const [pick, setPick] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  useEscape(onClose);

  React.useEffect(() => {
    if (role === "owner") listPhotographers().then(setPeople).catch((e) => setError(e.message));
  }, [role]);

  const onTeam = new Set([album.owner?.id, ...album.members.map((m) => m.id)]);
  const candidates = (people || []).filter((p) => !onTeam.has(p.id));

  const run = async (fn) => {
    setBusy(true);
    setError("");
    try { await fn(); } catch (err) { setError(err.message); } finally { setBusy(false); }
  };
  const add = () => pick && run(async () => { onChanged(await addMember(album.id, pick)); setPick(""); });
  const remove = (m) => {
    const leaving = m.id === user.id;
    if (!window.confirm(leaving ? `Leave the team of “${album.title}”? You won't be able to upload to it any more.` : `Remove ${m.displayName} from this album's team?`)) return;
    run(async () => { const updated = await removeMember(album.id, m.id); leaving ? onLeft() : onChanged(updated); });
  };

  const Row = ({ person, badge, canRemove }) => (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 4px", borderBottom: "1px solid rgb(245,245,245)" }}>
      <span style={{ width: 28, height: 28, borderRadius: "50%", background: "rgb(248,245,245)", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "rgb(183,183,183)" }}><Icon name="smile" size={22} /></span>
      <span style={{ flex: 1 }}>
        <span style={{ fontWeight: 600, color: "rgb(255,115,176)" }}>{person.displayName}</span>
        {person.id === user.id && <span style={{ marginLeft: 6, fontSize: 12, color: "rgb(150,150,150)" }}>(you)</span>}
        <div style={{ fontSize: 12, color: "rgb(160,160,160)" }}>@{person.username}</div>
      </span>
      <span style={{ fontSize: 12, color: "rgb(150,150,150)" }}>{badge}</span>
      {canRemove && (
        <button type="button" disabled={busy} onClick={() => remove(person)} style={{ height: 28, padding: "0 12px", borderRadius: 1441, border: "0.8px solid rgb(250,200,210)", background: "#fff", fontSize: 12, color: "rgb(236,40,78)", cursor: "pointer" }}>
          {person.id === user.id ? "Leave" : "Remove"}
        </button>
      )}
    </div>
  );

  return (
    <div onClick={onClose} style={{ position: "absolute", inset: 0, zIndex: 80, background: "rgba(20,20,20,0.35)", backdropFilter: "blur(3px)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div role="dialog" aria-modal="true" aria-label="Album team" onClick={(e) => e.stopPropagation()} style={{ width: 480, maxHeight: 640, overflowY: "auto", padding: 26, borderRadius: 20, background: "#fff", boxShadow: "0px 20px 60px -10px rgba(0,0,0,0.35)", fontFamily: "var(--font-compact)", fontSize: 14 }}>
        <div style={{ fontFamily: "var(--font-ui)", fontWeight: 590, fontSize: 20, color: "rgb(20,20,20)" }}>Team</div>
        <div style={{ marginTop: 4, marginBottom: 12, fontSize: 12.5, color: "rgb(140,140,140)" }}>
          The owner manages the album. Team members can upload and delete its pictures.
        </div>
        {album.owner && <Row person={album.owner} badge="Owner" canRemove={false} />}
        {album.members.map((m) => (
          <Row key={m.id} person={m} badge="Team" canRemove={role === "owner" || m.id === user.id} />
        ))}
        {album.members.length === 0 && <div style={{ padding: "10px 4px", color: "rgb(170,170,170)" }}>No team members yet.</div>}

        {role === "owner" && (
          <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
            <select aria-label="Photographer to add" value={pick} onChange={(e) => setPick(e.target.value)} disabled={!people} style={{ flex: 1, height: 38, padding: "0 10px", borderRadius: 10, border: "0.8px solid rgb(225,225,225)", background: "#fff", fontFamily: "inherit", fontSize: 14 }}>
              <option value="">{!people ? "Loading photographers…" : candidates.length ? "Add a photographer…" : "Everyone is already on the team"}</option>
              {candidates.map((p) => <option key={p.id} value={p.id}>{p.displayName} (@{p.username})</option>)}
            </select>
            <button type="button" disabled={!pick || busy} onClick={add} style={{ height: 38, padding: "0 18px", borderRadius: 1441, border: 0, background: pick ? "rgb(255,78,143)" : "rgb(240,200,215)", fontWeight: 600, fontSize: 13, color: "#fff", cursor: pick ? "pointer" : "default" }}>Add</button>
          </div>
        )}
        {error && <div style={{ marginTop: 10, fontSize: 13, color: "rgb(236,40,78)" }}>{error}</div>}
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 18 }}>
          <button type="button" onClick={onClose} style={{ height: 36, padding: "0 18px", borderRadius: 1441, border: "0.8px solid rgb(232,232,232)", background: "#fff", fontSize: 13, color: "rgb(60,60,60)", cursor: "pointer" }}>Done</button>
        </div>
      </div>
    </div>
  );
}

// Assignee rows sit at the template's 202.943 / 236 / 270, i.e. ~33.5px apart.
const assigneeTop = (i) => 202.943 + i * 33.5;
const MAX_ASSIGNEE_ROWS = 3;

/** @param {{ albumId: string }} props */
export default function DashboardScreen({ albumId }) {
  const router = useRouter();
  const user = useRequireUser();
  const [toast, flash] = useToast(3000);
  const [upload, setUpload] = React.useState(false);
  const [uploads, setUploads] = React.useState([]); // [{ key, name, state: "queued"|"uploading"|"done"|"error", error }]
  const [dragging, setDragging] = React.useState(false);
  const [selectMode, setSelectMode] = React.useState(false);
  const [sel, setSel] = React.useState([]);
  const [editing, setEditing] = React.useState(false);
  const [teamOpen, setTeamOpen] = React.useState(false);
  const fileInput = React.useRef(null);

  const album = useLoad(() => getAlbum(albumId), [albumId]);
  const photos = useLoad(() => listPhotos(albumId), [albumId]);
  const stats = useLoad(() => albumStats(albumId), [albumId]);
  const list = photos.data || [];
  const [albumOverride, setAlbumOverride] = React.useState(null); // team changes return the updated album
  const a = albumOverride?.id === albumId ? albumOverride : album.data;
  const role = albumRole(a, user);
  const canManage = role === "owner";
  const canContribute = role === "owner" || role === "member";
  const team = a ? [a.owner, ...a.members].filter(Boolean) : [];

  // Keep refreshing while the face service still has photos to process.
  const pending = list.filter((p) => p.status !== "READY").length;
  const reloadPhotos = photos.reload;
  const reloadAlbum = React.useCallback(() => { setAlbumOverride(null); album.reload(); }, [album.reload]);
  React.useEffect(() => {
    if (!pending) return;
    const t = setTimeout(reloadPhotos, POLL_MS);
    return () => clearTimeout(t);
  }, [pending, list, reloadPhotos]);

  // Face counts change as processing finishes; refresh them when the queue drains.
  const reloadStats = stats.reload;
  React.useEffect(() => { if (pending === 0) reloadStats(); }, [pending, reloadStats]);

  // Leaving the team (or losing it) closes tools that need it.
  React.useEffect(() => { if (a && !canContribute) { setUpload(false); setSelectMode(false); setSel([]); } }, [a, canContribute]);

  const uploading = uploads.some((u) => u.state === "queued" || u.state === "uploading");

  const addFiles = React.useCallback(async (fileList) => {
    const files = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
    if (!files.length) return;
    const skipped = files.filter((f) => !UPLOAD_TYPES.includes(f.type));
    const ok = files.filter((f) => UPLOAD_TYPES.includes(f.type));
    if (skipped.length) flash(`Skipped ${skipped.length} file(s): only JPEG, PNG or WebP`);
    const batch = ok.map((f, i) => ({ key: `${Date.now()}-${i}-${f.name}`, name: f.name, file: f, state: "queued" }));
    if (!batch.length) return;
    setUploads((u) => [...u.filter((x) => x.state !== "done"), ...batch.map(({ file, ...rest }) => rest)]);

    const patch = (key, change) => setUploads((u) => u.map((x) => (x.key === key ? { ...x, ...change } : x)));
    const queue = [...batch];
    let failed = 0;
    const worker = async () => {
      for (let job = queue.shift(); job; job = queue.shift()) {
        patch(job.key, { state: "uploading" });
        try {
          await uploadPhoto(albumId, job.file);
          patch(job.key, { state: "done" });
        } catch (err) {
          failed++;
          patch(job.key, { state: "error", error: err.message });
        }
        reloadPhotos();
      }
    };
    await Promise.all(Array.from({ length: Math.min(UPLOAD_CONCURRENCY, batch.length) }, worker));
    reloadAlbum();
    flash(failed ? `${batch.length - failed} uploaded, ${failed} failed` : `Uploaded ${batch.length} ${batch.length === 1 ? "picture" : "pictures"} — detecting faces…`);
    if (!failed) setUpload(false);
  }, [albumId, flash, reloadPhotos, reloadAlbum]);

  // Ctrl + V pastes images while the drop-zone is open.
  React.useEffect(() => {
    if (!upload) return;
    const onPaste = (e) => {
      const files = Array.from(e.clipboardData?.files || []);
      if (files.length) { e.preventDefault(); addFiles(files); }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [upload, addFiles]);

  const exitSelect = () => { setSelectMode(false); setSel([]); };
  const deleteSelected = async () => {
    if (!sel.length) return;
    if (!window.confirm(`Delete ${sel.length} ${sel.length === 1 ? "picture" : "pictures"}? This can't be undone.`)) return;
    const results = await Promise.allSettled(sel.map((id) => deletePhoto(albumId, id)));
    const failed = results.filter((r) => r.status === "rejected").length;
    flash(failed ? `Deleted ${sel.length - failed}, ${failed} failed` : `Deleted ${sel.length} ${sel.length === 1 ? "picture" : "pictures"}`);
    exitSelect();
    reloadPhotos();
    reloadAlbum();
  };

  const warned = list.filter((p) => p.qualityWarnings?.length).length;
  const notFound = album.error?.status === 404 || album.error?.status === 400;

  const crumb = [
    { label: "Albums", href: "/dashboard/albums" },
    { label: a?.title ?? "…", note: a && role === "viewer" ? "View only" : undefined },
  ];

  return (
    <Stage width={1920} height={1080}>
      <DashboardFrame active="albums" crumb={crumb} user={user} hairline={false}>
        {/* Album icon tile — in the album's own colours */}
        <div style={{ position: "absolute", left: 89, top: 79, width: 82, height: 82, borderRadius: 15.28813, background: a ? `linear-gradient(230.356deg, ${a.colorFrom} 12.46%, ${a.colorTo} 89.59%)` : "rgb(6,126,254)", display: "flex", alignItems: "center", justifyContent: "center", color: "rgb(255,255,255)" }}>
          <Icon name="tree-palm" size={51.488} />
        </div>

        {/* Edit button */}
        {a && canManage && (
          <button type="button" onClick={() => setEditing(true)} title="Edit album" aria-label="Edit album" style={{ position: "absolute", left: 434, top: 223, width: 20, height: 20, padding: 0, border: 0, borderRadius: 2.66667, background: "rgb(217,217,217)", display: "flex", alignItems: "center", justifyContent: "center", color: "rgb(85,85,85)", cursor: "pointer" }}>
            <Icon name="pen-line" size={16} />
          </button>
        )}

        {/* Album meta panel */}
        {notFound ? (
          <div style={{ position: "absolute", left: 90, top: 200, fontSize: 18, color: "rgb(150,150,150)" }}>This album doesn't exist.</div>
        ) : !a && !album.error ? (
          <div aria-hidden="true" style={{ position: "absolute", left: 89, top: 180, width: 355 }}>
            <Skeleton w={90} h={16} />
            <Skeleton w={280} h={30} r={8} style={{ marginTop: 18 }} />
            {[150, 120, 0, 140, 100].map((w, i) => (
              <div key={i} style={{ display: "flex", gap: 40, marginTop: i === 2 ? 70 : 30 }}>
                <Skeleton w={70} h={16} /><Skeleton w={w || 160} h={16} />
              </div>
            ))}
            <Skeleton w={90} h={16} style={{ marginTop: 74 }} />
            <Skeleton w={190} h={18} style={{ marginTop: 16 }} />
          </div>
        ) : a && (
          <div style={{ position: "absolute", left: 88.638, top: 176, width: 355.25, height: 628.221, fontFamily: "var(--font-dashboard)", fontSize: 19.65625, lineHeight: "49.963px", letterSpacing: "-0.819px" }}>
            <div style={{ position: "absolute", left: 1.362, top: 0, fontFamily: "var(--font-body)", fontWeight: 300, letterSpacing: "normal", color: "rgb(180,180,180)" }}>#{a.id.slice(0, 8)}</div>
            <div style={{ position: "absolute", left: 0.362, top: 30.484, width: 340, fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 32, color: "rgb(86,86,86)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.title}</div>

            <div style={{ position: "absolute", left: 0.362, top: 103.023, color: "rgb(173,172,172)" }}>Title</div>
            <div style={{ position: "absolute", left: 126.851, top: 103.023, width: 228, color: "rgb(93,93,93)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.title}</div>

            <div style={{ position: "absolute", left: 0.362, top: 148.888, color: "rgb(173,172,172)" }}>Date</div>
            <div style={{ position: "absolute", left: 126.851, top: 148.888, color: "rgb(93,93,93)", whiteSpace: "nowrap" }}>{formatDate(a.createdAt)}</div>

            {/* The template's Assignee rows: the album's team, owner first. */}
            <div style={{ position: "absolute", left: 1, top: 199.667, color: "rgb(173,172,172)" }}>Assignee</div>
            {team.slice(0, MAX_ASSIGNEE_ROWS).map((p, i) => (
              <div key={p.id} title={i === 0 ? "Owner" : "Team member"} style={{ position: "absolute", left: 124, top: assigneeTop(i), height: 50, display: "flex", alignItems: "center", gap: 4.914, fontFamily: "var(--font-body)" }}>
                <span style={{ width: 29.484, height: 29.484, borderRadius: "50%", background: "rgb(248,245,245)", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "rgb(183,183,183)", flexShrink: 0 }}>
                  <Icon name="smile" size={26.208} />
                </span>
                <span style={{ fontWeight: 500, color: "rgb(255,115,176)", whiteSpace: "nowrap", maxWidth: 190, overflow: "hidden", textOverflow: "ellipsis" }}>{p.displayName}</span>
              </div>
            ))}
            <button type="button" onClick={() => setTeamOpen(true)} style={{ position: "absolute", left: 126, top: assigneeTop(Math.min(team.length, MAX_ASSIGNEE_ROWS)) + 12, padding: 0, border: 0, background: "none", fontFamily: "var(--font-body)", fontSize: 13, letterSpacing: "normal", color: "rgb(6,126,254)", cursor: "pointer" }}>
              {team.length > MAX_ASSIGNEE_ROWS ? `+${team.length - MAX_ASSIGNEE_ROWS} more · ` : ""}{canManage ? "Manage team" : "View team"}
            </button>

            <div style={{ position: "absolute", left: 1, top: 346.794, color: "rgb(173,172,172)" }}>Tag</div>
            <div style={{ position: "absolute", left: 122.852, top: 357.985, height: 28.006, borderRadius: 16.00332, background: `linear-gradient(90deg, ${a.colorFrom}22, ${a.colorTo}22)`, display: "flex", alignItems: "center", gap: 5, padding: "0 12px 0 11px", boxSizing: "border-box" }}>
              <span style={{ width: 6.001, height: 6.001, borderRadius: "50%", background: a.colorFrom, flexShrink: 0 }}></span>
              <span style={{ fontFamily: "var(--font-body)", fontWeight: 700, fontSize: 15.00311, letterSpacing: "1px", color: a.colorFrom }}>EVENT</span>
            </div>

            <div style={{ position: "absolute", left: 1, top: 394, color: "rgb(173,172,172)" }}>Status</div>
            <div style={{ position: "absolute", left: 126.851, top: 394, color: "rgb(93,93,93)", whiteSpace: "nowrap" }}>{pending ? `Processing ${pending}` : "Published"}</div>

            {/* Viewers and Face Detections put their value on its own line, in Inter 600 */}
            <div style={{ position: "absolute", left: 1, top: 466.9, color: "rgb(173,172,172)" }}>Viewers</div>
            <div title={stats.data ? `${stats.data.views.last7Days} in the last 7 days · ${stats.data.downloads.allTime} downloads` : undefined} style={{ position: "absolute", left: 1, top: 499, fontFamily: "var(--font-body)", fontWeight: 600, color: "rgb(86,86,86)", whiteSpace: "nowrap" }}>
              {stats.data ? `${stats.data.views.allTime.toLocaleString()} ${stats.data.views.allTime === 1 ? "View" : "Views"} · ${stats.data.downloads.allTime.toLocaleString()} Downloads` : <Skeleton inline w={200} h={16} />}
            </div>

            <div style={{ position: "absolute", left: 1, top: 543.8, color: "rgb(173,172,172)" }}>Face Detections</div>
            <div title={`${list.length} pictures · ${warned} with quality warnings`} style={{ position: "absolute", left: 1, top: 576, fontFamily: "var(--font-body)", fontWeight: 600, color: "rgb(86,86,86)", whiteSpace: "nowrap" }}>
              {stats.data ? stats.data.faces.toLocaleString() : <Skeleton inline w={40} h={16} />}
              <span style={{ marginLeft: 10, fontWeight: 400, fontSize: 14, letterSpacing: "normal", color: "rgb(170,170,170)" }}>in {list.length} {list.length === 1 ? "picture" : "pictures"}</span>
            </div>
          </div>
        )}

        {/* Panel dividers */}
        <div style={{ position: "absolute", left: 63, top: 631, width: 415, height: 0, borderTop: "0.8px solid rgb(238,238,238)" }}></div>
        <div style={{ position: "absolute", left: 478, top: 2, width: 0, height: 1070, borderLeft: "0.8px solid rgb(238,238,238)" }}></div>

        {/* Toolbar — "Grid View" is a plain segment, not a ToolbarButton */}
        <div style={{ position: "absolute", left: 507, top: 55, width: 77, height: 31, borderRadius: 4, background: "rgb(240,240,240)", boxShadow: "inset 0 0 0 0.5px rgb(210,210,210)" }}></div>
        <div style={{ position: "absolute", left: 517, top: 55, height: 31, display: "flex", alignItems: "center", fontFamily: "var(--font-dashboard)", fontSize: 13.5, color: "rgb(0,0,0)" }}>Grid View</div>
        {canContribute ? (
          <div style={{ position: "absolute", left: 594, top: 55, display: "flex", gap: 10 }}>
            <ToolbarButton label={selectMode ? "Done" : "Select"} filled onClick={() => (selectMode ? exitSelect() : (setUpload(false), setSelectMode(true)))} />
            <ToolbarButton label={sel.length === list.length && list.length ? "Clear All" : "Select All"} filled onClick={() => { setUpload(false); setSelectMode(true); setSel((s) => (s.length === list.length ? [] : list.map((p) => p.id))); }} />
            {sel.length > 0 ? (
              <ToolbarButton label={`Delete ${sel.length}`} filled onClick={deleteSelected} style={{ background: "rgb(236,40,78)" }} />
            ) : (
              <ToolbarButton label={upload ? "Close Upload" : "Upload Pictures"} filled onClick={() => { exitSelect(); setUpload((v) => !v); }} />
            )}
          </div>
        ) : a ? (
          <div style={{ position: "absolute", left: 600, top: 55, height: 31, display: "flex", alignItems: "center", fontFamily: "var(--font-dashboard)", fontSize: 13, color: "rgb(150,150,150)" }}>
            View only — {a.owner ? `ask ${a.owner.displayName} to add you to the team to upload here` : "you're not on this album's team"}.
          </div>
        ) : null}
        <div style={{ position: "absolute", right: 42, top: 55, height: 31, display: "flex", alignItems: "center", fontFamily: "var(--font-dashboard)", fontSize: 13, color: "rgb(150,150,150)" }}>
          {pending ? `${pending} still processing…` : ""}
        </div>

        {/* Upload drop-zone, or the photo grid */}
        {upload ? (
          <>
            <input ref={fileInput} type="file" accept={UPLOAD_TYPES.join(",")} multiple hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
            <div
              onClick={() => fileInput.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files); }}
              style={{ position: "absolute", left: 1149, top: 95, width: 689, height: 392, borderRadius: 10, background: dragging ? "rgb(255,240,246)" : "var(--bg-canvas)", border: `1px dashed ${dragging ? "rgb(255,78,143)" : "var(--border-upload)"}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 34, color: "rgb(153,153,153)", cursor: "pointer" }}
            >
              <Icon name="hard-drive-download" size={56} />
              <span style={{ fontFamily: "var(--font-compact)", fontWeight: 600, fontSize: 16.32, color: "rgb(163,163,163)" }}>Drop your images here or Ctrl + V for pasting.</span>
              <span style={{ marginTop: -24, fontFamily: "var(--font-compact)", fontSize: 13, color: "rgb(180,180,180)" }}>or click to choose · JPEG, PNG, WebP up to 30 MB</span>
            </div>
            {uploads.length === 0 ? (
              <span style={{ position: "absolute", left: 1092, top: 524, fontFamily: "var(--font-ui)", fontWeight: 590, fontSize: 16.32, color: "rgb(147,147,147)" }}>Nothing here...</span>
            ) : (
              <div style={{ position: "absolute", left: 1149, top: 510, width: 689, maxHeight: 520, overflowY: "auto", display: "flex", flexDirection: "column", gap: 6, fontFamily: "var(--font-compact)", fontSize: 13 }}>
                {uploads.map((u) => (
                  <div key={u.key} style={{ display: "flex", gap: 12, padding: "8px 12px", borderRadius: 8, background: "rgb(249,249,250)" }}>
                    <span style={{ flex: 1, color: "rgb(60,60,60)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{u.name}</span>
                    <span style={{ color: u.state === "error" ? "rgb(236,40,78)" : u.state === "done" ? "rgb(0,150,44)" : "rgb(150,150,150)", whiteSpace: "nowrap" }}>
                      {u.state === "error" ? u.error : u.state === "done" ? "Uploaded" : u.state === "uploading" ? "Uploading…" : "Waiting"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <div style={{ position: "absolute", left: 507, top: 108, width: 1390, height: 950, overflowY: "auto", display: "grid", gridTemplateColumns: "repeat(5, 261.915px)", gridAutoRows: "207.5px", gap: "12px 15px", alignContent: "start" }}>
            {!photos.data && photos.loading && (
              <>
                <LoadingLabel>Loading pictures…</LoadingLabel>
                {Array.from({ length: 10 }, (_, i) => (
                  <div key={`sk${i}`} aria-hidden="true">
                    <Skeleton w={261.915} h={160} r={6.9} />
                    <Skeleton w={[150, 120, 170, 140, 130][i % 5]} h={11} style={{ marginTop: 12 }} />
                    <Skeleton w={90} h={9} style={{ marginTop: 8 }} />
                  </div>
                ))}
              </>
            )}
            {list.length === 0 && !photos.loading && (
              <span style={{ gridColumn: "1 / -1", marginTop: 40, fontFamily: "var(--font-ui)", fontWeight: 590, fontSize: 16.32, color: "rgb(147,147,147)" }}>
                {photos.error ? photos.error.message : canContribute ? "Nothing here yet — use Upload Pictures to add some." : "No pictures yet."}
              </span>
            )}
            {list.map((p) => {
              const isSel = sel.includes(p.id);
              const warnings = (p.qualityWarnings || []).map((w) => QUALITY_LABELS[w] || w).join(", ");
              return (
                <div key={p.id} onClick={() => selectMode && setSel((s) => (isSel ? s.filter((x) => x !== p.id) : [...s, p.id]))} style={{ position: "relative", cursor: selectMode ? "pointer" : undefined, opacity: p.status === "READY" ? 1 : 0.6 }}>
                  <PhotoCard
                    filename={photoName(p)}
                    image={p.url}
                    author={STATUS_LABEL[p.status] || p.status}
                    detections={warnings || "No warnings"}
                    date={formatDate(p.takenAt || p.createdAt)}
                  />
                  {isSel && (
                    <>
                      <div style={{ position: "absolute", left: 0, top: 0, width: 261.915, height: 196.22, borderRadius: 6.915, boxShadow: "inset 0 0 0 2.5px rgb(255,78,143)", pointerEvents: "none" }}></div>
                      <div style={{ position: "absolute", right: 10, top: 10, width: 20, height: 20, borderRadius: "50%", background: "rgb(255,78,143)", color: "#fff", fontSize: 11, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>✓</div>
                    </>
                  )}
                  {selectMode && !isSel && (
                    <div style={{ position: "absolute", right: 10, top: 10, width: 20, height: 20, borderRadius: "50%", background: "rgba(255,255,255,0.9)", boxShadow: "inset 0 0 0 1.5px rgb(210,210,210)", pointerEvents: "none" }}></div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {editing && a && (
          <EditAlbumDialog
            album={a}
            onClose={() => setEditing(false)}
            onSaved={() => { setEditing(false); reloadAlbum(); flash("Album saved"); }}
            onDeleted={() => router.replace("/dashboard/albums")}
          />
        )}

        {teamOpen && a && user && (
          <TeamDialog
            album={a}
            user={user}
            role={role}
            onClose={() => setTeamOpen(false)}
            onChanged={(updated) => setAlbumOverride(updated)}
            onLeft={() => { setTeamOpen(false); reloadAlbum(); flash("You left the team"); }}
          />
        )}

        {uploading && <Toast message={`Uploading ${uploads.filter((u) => u.state === "queued" || u.state === "uploading").length} left…`} top={1020} />}
        <Toast message={toast} />
      </DashboardFrame>
    </Stage>
  );
}
