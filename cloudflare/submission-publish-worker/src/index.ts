// Fires on Supabase's Database Webhook for UPDATE on public.submissions. When a submission is
// newly approved (status flips to "approved"), this builds the corresponding Echo/Reality/
// Equipment/Organization/Story markdown file per the site's real Archive Documentation Format docs,
// opens it as a branch + pull request against GITHUB_BASE_BRANCH (never commits directly — the
// PR is the review checkpoint before anything goes live), and writes the PR url back onto the
// submission row so the admin panel can link to it and redeliveries are a no-op.
//
// Also answers POST /delete from the /Admin page: removes a submission together with the page
// that was published from it. See handleDelete below.
//
// Classification labels/section keys below are duplicated from quartz/util/alrClassifications.ts
// and quartz/components/AccountScript.tsx's SUBMISSION_LAYOUTS (the same duplication pattern
// AccountScript.tsx itself already uses, since neither runtime can import the other's module) —
// if the submit forms or those layouts change, update this file to match.

export interface Env {
  SUPABASE_URL: string
  SUPABASE_SERVICE_ROLE_KEY: string
  WEBHOOK_SECRET: string
  GITHUB_TOKEN: string
  GITHUB_OWNER: string
  GITHUB_REPO: string
  GITHUB_BASE_BRANCH: string
}

interface SubmissionRow {
  id: string
  user_id: string
  submission_type: "echo" | "reality" | "equipment" | "organization" | "story"
  title: string
  form_data: Record<string, string>
  status: string
  github_pr_url: string | null
}

interface SupabaseWebhookPayload {
  type: "INSERT" | "UPDATE" | "DELETE"
  table: string
  record: SubmissionRow
  old_record: SubmissionRow | null
}

// ── classification labels (mirrors quartz/util/alrClassifications.ts) ──────────────────────
const EC_LABELS: Record<string, string> = { ENT: "Entity", OBJ: "Object", LOC: "Location", PHN: "Phenomenon", EVT: "Event" }
const ESC_LABELS: Record<string, string> = { S1: "Stable", S2: "Volatile", S3: "Fractured", S4: "Terminal" }
const RTS_LABELS: Record<string, string> = { T1: "Fragmentary", T2: "Localized", T3: "Developed", T4: "Grand", T5: "Cosmic" }
const RDS_LABELS: Record<string, string> = { A: "Analogous", B: "Variant", C: "Divergent", D: "Exotic" }
const RCC_LABELS: Record<string, string> = { "RCC-1": "Silent Collapse", "RCC-2": "Systemic Failure", "RCC-3": "Catastrophic Collapse" }

// Echo Classification -> the real subfolder each existing ECHO-### lives under (content/Echoes/*).
const EC_FOLDER: Record<string, string> = { ENT: "Entities", OBJ: "Objects", LOC: "Locations", PHN: "Phenomena", EVT: "Events" }

function classifiedLabel(code: string, labels: Record<string, string>): string {
  if (!code || code === "Unknown") return "Unknown"
  return labels[code] ? `${code} — ${labels[code]}` : code
}

// Filenames on this site are literally "<ID> — <Name>.md" (em dash, spaces) — GitHub's Contents
// API handles that fine URL-encoded; only strip characters that are actually invalid in a path.
function safeFilename(name: string): string {
  return name.replace(/[\\/:*?"<>|]/g, "").trim()
}

// Submitters sometimes type their own "ECHO-072 — " prefix into the Echo Designation field
// (understandably — that's how every existing entry reads). Since the real id is assigned here,
// not by the submitter, strip anything that looks like a leading designation so the title never
// doubles up, e.g. "ECHO-072 — The Standing Doors" -> "The Standing Doors".
function stripLeadingEchoDesignation(name: string): string {
  return name.replace(/^\s*ECHO-\d+\s*[—-]\s*/i, "").trim() || name.trim()
}

function frontmatterBlock(fields: Array<[string, string]>): string {
  const lines = fields.filter(([, v]) => v !== undefined && v !== null && v !== "")
  return "---\n" + lines.map(([k, v]) => `${k}: ${v}`).join("\n") + "\n---"
}

// ── per-type file builders ──────────────────────────────────────────────────────────────────
// Each returns the full repo-relative path and file content, following the corresponding format
// doc under content/Archive Documentation Format/ exactly (classification callout shape, section
// order, Notes/Reference callouts).

function buildEcho(sub: SubmissionRow, echoId: string): { path: string; content: string } {
  const d = sub.form_data
  const ec = d.ec || "ENT"
  const esc = d.esc || "S1"
  const name = stripLeadingEchoDesignation(d.echo_name || sub.title)
  const folder = EC_FOLDER[ec] || "Entities"
  const title = `${echoId} — ${safeFilename(name)}`

  const frontmatter =
    "---\n" +
    "tags:\n  - echo\n" +
    "type: echo\n" +
    `echo_id: ${echoId}\n` +
    "designation: E.C.H.O.\n" +
    `ec: ${ec}\n` +
    `esc: ${esc}\n` +
    `rcc: ${d.rcc || "Unknown"}\n` +
    `rts: ${d.rts || "Unknown"}\n` +
    `rds: ${d.rds || "Unknown"}\n` +
    "status: documented\n" +
    (d.submitter_name ? `submitted_by: ${d.submitter_name}\n` : "") +
    "---"

  const notes = d.investigator_notes
    ? `\n---\n\n## Notes\n\n> [!note]- Investigator Note — ${d.submitter_name || "Unknown"}\n> ${d.investigator_notes}\n`
    : ""

  const body = `
# ${title}

> [!${esc.toLowerCase()}] Classification
> **Designation:** E.C.H.O.
> **EC:** ${classifiedLabel(ec, EC_LABELS)}
> **ESC:** ${classifiedLabel(esc, ESC_LABELS)}
> **RCC:** ${classifiedLabel(d.rcc, RCC_LABELS)}
> **RTS:** ${classifiedLabel(d.rts, RTS_LABELS)}
> **RDS:** ${classifiedLabel(d.rds, RDS_LABELS)}

---

## Description

${d.echo_description || ""}

---

## Observed Behavior

${d.observed_behavior || ""}

---

## Manifestation Pattern

${d.manifestation_pattern || ""}
${notes}
---

## Reference

> [!abstract] Archive Reference
> This entry is part of the [[Echoes]] catalog maintained by the [[ALR Initiative]] within [[The Archive]]. Submitted by ${d.submitter_name || "an independent researcher"} for Archive review.
`.trim()

  return { path: `content/Echoes/${folder}/${title}.md`, content: frontmatter + "\n\n" + body + "\n" }
}

function buildReality(sub: SubmissionRow, realityId: string): { path: string; content: string } {
  const d = sub.form_data
  const title = `Reality Investigation Report — ${realityId}`

  const frontmatter =
    "---\n" +
    "tags:\n  - reality\n" +
    "type: reality\n" +
    `rts: ${d.rts || "Unknown"}\n` +
    `rds: ${d.rds || "Unknown"}\n` +
    `rcc: ${d.rcc || "Unknown"}\n` +
    "status: documented\n" +
    (d.submitter_name ? `submitted_by: ${d.submitter_name}\n` : "") +
    "---"

  const body = `
# ${title}

> [!info] Reality Classification
> **RTS:** ${classifiedLabel(d.rts, RTS_LABELS)}
> **RDS:** ${classifiedLabel(d.rds, RDS_LABELS)}
> **RCC:** ${classifiedLabel(d.rcc, RCC_LABELS)}
> **Investigation Authority:** [[ALR Initiative]]

---

## Investigation Overview

> [!info] Investigation Summary
> ${d.investigation_overview || ""}

---

## Environmental Observations

> [!abstract] Environmental Survey
> ${d.environmental_observations || ""}

---

## Civilizational Status

> [!warning] Population Condition
> ${d.civilizational_status || ""}

---

## Echo Manifestations

> [!example] Documented Echoes
> ${d.echo_manifestations || "None documented at time of submission."}

---

## Collapse Evidence

> [!abstract] Collapse Analysis
> ${d.collapse_evidence || ""}
${d.investigator_notes ? `\n---\n\n## Notes\n\n> [!note]- Investigator Note — ${d.submitter_name || "Unknown"}\n> ${d.investigator_notes}\n` : ""}
---

## Reference

> [!abstract] Archive Reference
> This report is preserved as part of the reality investigation records maintained by the [[ALR Initiative]] within [[The Archive]]. Submitted by ${d.submitter_name || "an independent researcher"} for Archive review.
`.trim()

  return { path: `content/Reality Reports/${title}.md`, content: frontmatter + "\n\n" + body + "\n" }
}

function buildEquipment(sub: SubmissionRow): { path: string; content: string } {
  const d = sub.form_data
  const name = safeFilename(d.device_name || sub.title)

  const notes = d.engineer_notes ? `\n---\n\n## Notes\n\n> [!note]- Commentary — ${d.submitter_name || "Unknown"}\n> ${d.engineer_notes}\n` : ""

  const body = `
# ${name}

> [!info] Device Classification
> **Device Type:** ${d.device_type || "Unknown"}
> **Operational Status:** ${d.operational_status || "Unknown"}
> **Operational Authority:** [[ALR Initiative]]

---

## Function

${d.primary_function || ""}

---

## Operation

${d.operating_procedure || ""}

---

## Known Limitations

${d.known_limitations || ""}
${notes}
---

## Reference

Submitted by ${d.submitter_name || "an independent researcher"} for Archive review.
`.trim()

  return { path: `content/Equipment/${name}.md`, content: body + "\n" }
}

function buildOrganization(sub: SubmissionRow): { path: string; content: string } {
  const d = sub.form_data
  const name = safeFilename(d.organization_name || sub.title)

  const frontmatter =
    "---\n" +
    "tags:\n  - organization\n" +
    "type: organization\n" +
    `status: ${(d.operational_status || "unknown").toLowerCase()}\n` +
    (d.submitter_name ? `submitted_by: ${d.submitter_name}\n` : "") +
    "---"

  const notes = d.submitter_notes ? `\n---\n\n## Notes\n\n> [!note]- Commentary — ${d.submitter_name || "Unknown"}\n> ${d.submitter_notes}\n` : ""

  const body = `
# ${name}

> [!info] Organizational Classification
> **Operational Status:** ${d.operational_status || "Unknown"}
> **Primary Domain:** ${d.primary_domain || "Unknown"}
> **Affiliation:** Unknown

---

## Description

${d.description || ""}

---

## History

${d.history || ""}

---

## Primary Activities

${d.primary_activities || ""}
${notes}
---

## Reference

Submitted by ${d.submitter_name || "an independent researcher"} for Archive review.
`.trim()

  return { path: `content/Organizations/${name}.md`, content: frontmatter + "\n\n" + body + "\n" }
}

// Becomes a note in content/Stories — see getStories in quartz/util/alrEntries.ts for what each
// property does. JSON strings are valid YAML, so quotes and colons in a title can't break the note.
function buildStory(sub: SubmissionRow): { path: string; content: string } {
  const d = sub.form_data
  const title = (d.story_title || sub.title).trim()
  const about = (d.story_about || "").split(/[,;\n]/).map((s) => s.trim()).filter(Boolean)
  const frontmatter = [
    "---",
    `title: ${JSON.stringify(title)}`,
    "type: story",
    `description: ${JSON.stringify((d.story_description || "").trim())}`,
    `author: ${JSON.stringify((d.submitter_name || "").trim() || "Unsigned")}`,
    ...(about.length ? ["about:", ...about.map((a) => `  - ${JSON.stringify(a)}`)] : []),
    `date: ${new Date().toISOString().slice(0, 10)}`,
    "---",
  ].join("\n")
  // Every line the writer started is a paragraph. "<" is escaped so nothing in a story runs as HTML.
  const body = (d.story_text || "")
    .split(/\r?\n/)
    .map((line) => line.trim().replace(/</g, "&lt;"))
    .filter(Boolean)
    .map((line) => (/^([-*_])(\s*\1){2,}$/.test(line) ? "---" : line))
    .join("\n\n")
  return { path: `content/Stories/${safeFilename(title)}.md`, content: `${frontmatter}\n\n${body}\n` }
}

// ── GitHub REST helpers ──────────────────────────────────────────────────────────────────────

async function gh(env: Env, path: string, init?: RequestInit): Promise<Response> {
  return fetch(`https://api.github.com/repos/${env.GITHUB_OWNER}/${env.GITHUB_REPO}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "alr-submission-publish-worker",
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  })
}

async function getBaseSha(env: Env): Promise<string> {
  const res = await gh(env, `/git/ref/heads/${env.GITHUB_BASE_BRANCH}`)
  if (!res.ok) throw new Error(`Failed to read base branch ref: ${res.status} ${await res.text()}`)
  const body: any = await res.json()
  return body.object.sha
}

// Scans the full base-branch tree for existing ECHO-### / R-### ids so a newly published
// submission never collides with one that's already in the repo (including ones only merged
// very recently — this always reads the live base branch, not a cached count).
async function nextId(env: Env, baseSha: string, pathPrefix: string, idPattern: RegExp): Promise<string> {
  const res = await gh(env, `/git/trees/${baseSha}?recursive=1`)
  if (!res.ok) throw new Error(`Failed to read repo tree: ${res.status} ${await res.text()}`)
  const body: any = await res.json()
  let max = 0
  for (const entry of body.tree || []) {
    if (typeof entry.path !== "string" || !entry.path.startsWith(pathPrefix)) continue
    const match = entry.path.match(idPattern)
    if (match) max = Math.max(max, parseInt(match[1], 10))
  }
  return String(max + 1).padStart(3, "0")
}

async function createBranch(env: Env, branch: string, fromSha: string): Promise<void> {
  const res = await gh(env, "/git/refs", {
    method: "POST",
    body: JSON.stringify({ ref: `refs/heads/${branch}`, sha: fromSha }),
  })
  if (!res.ok) throw new Error(`Failed to create branch: ${res.status} ${await res.text()}`)
}

async function putFile(env: Env, branch: string, path: string, content: string, message: string): Promise<void> {
  // btoa only handles Latin1 — encode UTF-8 bytes first so em dashes / smart quotes survive.
  // One byte at a time: a long story has too many to pass to fromCharCode at once.
  const base64 = btoa(Array.from(new TextEncoder().encode(content), (b) => String.fromCharCode(b)).join(""))
  const res = await gh(env, `/contents/${path.split("/").map(encodeURIComponent).join("/")}`, {
    method: "PUT",
    body: JSON.stringify({ message, content: base64, branch }),
  })
  if (!res.ok) throw new Error(`Failed to create file: ${res.status} ${await res.text()}`)
}

async function openPullRequest(env: Env, branch: string, title: string, body: string): Promise<string> {
  const res = await gh(env, "/pulls", {
    method: "POST",
    body: JSON.stringify({ title, head: branch, base: env.GITHUB_BASE_BRANCH, body }),
  })
  if (!res.ok) throw new Error(`Failed to open PR: ${res.status} ${await res.text()}`)
  const pr: any = await res.json()
  return pr.html_url
}

// ── Supabase helper (service-role write-back, bypasses RLS by design — same pattern as the
// sibling order-webhook-worker) ──────────────────────────────────────────────────────────────

async function markPublished(env: Env, submissionId: string, prUrl: string): Promise<void> {
  await fetch(`${env.SUPABASE_URL}/rest/v1/submissions?id=eq.${submissionId}`, {
    method: "PATCH",
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify({ github_pr_url: prUrl, published_at: new Date().toISOString() }),
  })
}

// ── Badge granting — see quartz/components/AccountScript.tsx's BADGES for display names.
// Uses the badges table's unique(user_id, badge_key) constraint via on_conflict + ignore-
// duplicates, so granting a badge someone already has is a harmless no-op, not an error. ────────

const BADGE_BY_SUBMISSION_TYPE: Record<string, string> = {
  echo: "contributor_echo",
  reality: "contributor_reality",
  equipment: "contributor_equipment",
  organization: "contributor_organization",
  story: "contributor_story",
}

// Cumulative total-approved-submissions milestones. Numbers are just a starting point — easy to
// retune later since they only live here and in AccountScript.tsx's BADGES.
const SUBMISSION_COUNT_TIERS: Array<{ count: number; badge: string }> = [
  { count: 5, badge: "correspondent_tier_1" },
  { count: 15, badge: "correspondent_tier_2" },
  { count: 30, badge: "correspondent_tier_3" },
]

async function grantBadge(env: Env, userId: string, badgeKey: string): Promise<void> {
  const res = await fetch(`${env.SUPABASE_URL}/rest/v1/badges?on_conflict=user_id,badge_key`, {
    method: "POST",
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      "Content-Type": "application/json",
      Prefer: "resolution=ignore-duplicates,return=minimal",
    },
    body: JSON.stringify({ user_id: userId, badge_key: badgeKey }),
  })
  if (!res.ok) console.error("Failed to grant badge", badgeKey, "to", userId, res.status, await res.text())
}

async function countApprovedSubmissions(env: Env, userId: string): Promise<number> {
  const res = await fetch(
    `${env.SUPABASE_URL}/rest/v1/submissions?user_id=eq.${userId}&status=eq.approved&select=id`,
    {
      headers: {
        apikey: env.SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
        Prefer: "count=exact",
      },
    },
  )
  // Postgrest reports the total in the Content-Range response header (e.g. "0-4/5"), not the body.
  const range = res.headers.get("content-range")
  const total = range ? parseInt(range.split("/")[1], 10) : NaN
  return Number.isFinite(total) ? total : 0
}

// Runs on every fresh pending -> approved transition, independent of whether the GitHub publish
// step (elsewhere in this file) succeeds — a reviewer approving the submission is what earns the
// badge, not whether the auto-generated file/PR happened to go through cleanly. Never throws:
// a badge-granting hiccup should never take down the actual publish flow.
async function grantSubmissionBadges(env: Env, sub: SubmissionRow): Promise<void> {
  try {
    const typeBadge = BADGE_BY_SUBMISSION_TYPE[sub.submission_type]
    if (typeBadge) await grantBadge(env, sub.user_id, typeBadge)

    const total = await countApprovedSubmissions(env, sub.user_id)
    for (const tier of SUBMISSION_COUNT_TIERS) {
      if (total >= tier.count) await grantBadge(env, sub.user_id, tier.badge)
    }
  } catch (err: any) {
    console.error("Badge grant failed for submission", sub.id, err.message)
  }
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let mismatch = 0
  for (let i = 0; i < a.length; i++) mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return mismatch === 0
}

// ── Deleting from /Admin ────────────────────────────────────────────────────────────────────
// Called straight from the admin's browser with their login token, not by the webhook: a webhook
// can't tell an admin's delete from a submitter removing their own row, and only the first should
// take the page down. The row goes last, so if GitHub fails the admin can simply try again.

const SITE_ORIGIN = "https://alrinitiative.com"
// deploy.sh looks for this prefix to know a page was removed on purpose. Keep the two in step.
const REMOVE_PREFIX = "Remove page: "

class UserError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

function deleteReply(status: number, body?: unknown): Response {
  return new Response(body ? JSON.stringify(body) : null, {
    status,
    headers: {
      "Access-Control-Allow-Origin": SITE_ORIGIN,
      "Access-Control-Allow-Methods": "POST",
      "Access-Control-Allow-Headers": "authorization, content-type",
      "Content-Type": "application/json",
    },
  })
}

async function serviceRest(env: Env, path: string, init?: RequestInit): Promise<any> {
  const res = await fetch(`${env.SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      Prefer: "return=representation",
    },
  })
  if (!res.ok) throw new Error(`Database request failed: ${res.status} ${await res.text()}`)
  return res.json()
}

async function requireAdmin(env: Env, request: Request): Promise<void> {
  const auth = request.headers.get("Authorization") || ""
  if (!auth.startsWith("Bearer ")) throw new UserError(401, "you need to log in first.")
  const res = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: auth },
  })
  if (!res.ok) throw new UserError(401, "your login has expired. Log in again.")
  const user: any = await res.json()
  if (!user?.id) throw new UserError(401, "your login has expired. Log in again.")
  const rows = await serviceRest(env, `profiles?id=eq.${encodeURIComponent(user.id)}&select=is_admin`)
  if (rows[0]?.is_admin !== true) throw new UserError(403, "only admins can do this.")
}

const baseName = (path: string) => path.split("/").pop() || ""

// Where the page is now. Pages often get renamed after merging, so fall back to the echo/reality
// number, or for the unnumbered types, the same filename in another folder.
async function findPage(env: Env, publishedAs: string): Promise<string | null> {
  const res = await gh(env, `/git/trees/${await getBaseSha(env)}?recursive=1`)
  if (!res.ok) throw new Error(`Failed to read repo tree: ${res.status} ${await res.text()}`)
  const body: any = await res.json()
  if (body.truncated) throw new Error("GitHub returned an incomplete file list")
  const pages: string[] = body.tree
    .map((e: any) => e.path)
    .filter((p: string) => p.startsWith("content/") && p.endsWith(".md"))
  if (pages.includes(publishedAs)) return publishedAs

  const folder = publishedAs.split("/").slice(0, 2).join("/") + "/"
  const id = baseName(publishedAs).match(folder === "content/Echoes/" ? /^ECHO-\d+/ : /R-\d+/)?.[0]
  const numbered = folder === "content/Echoes/" || folder === "content/Reality Reports/"
  const matches = numbered
    ? pages.filter((p) => id && p.startsWith(folder) && new RegExp(`(^|[^A-Za-z0-9])${id}(?!\\d)`).test(baseName(p)))
    : pages.filter((p) => baseName(p) === baseName(publishedAs))
  if (matches.length > 1) throw new UserError(409, "more than one page could be the one to remove: " + matches.map(baseName).join(", "))
  return matches[0] || null
}

async function removePublished(env: Env, prUrl: string): Promise<{ result: string; page?: string }> {
  const prefix = `https://github.com/${env.GITHUB_OWNER}/${env.GITHUB_REPO}/pull/`
  const number = prUrl.startsWith(prefix) ? prUrl.slice(prefix.length) : ""
  if (!/^\d+$/.test(number)) throw new UserError(409, "its GitHub link isn't one this site made.")

  const prRes = await gh(env, `/pulls/${number}`)
  if (!prRes.ok) throw new Error(`Failed to read PR: ${prRes.status} ${await prRes.text()}`)
  const pr: any = await prRes.json()

  if (!pr.merged) {
    if (pr.state === "open") {
      const res = await gh(env, `/pulls/${number}`, { method: "PATCH", body: JSON.stringify({ state: "closed" }) })
      if (!res.ok) throw new Error(`Failed to close PR: ${res.status} ${await res.text()}`)
    }
    return { result: "draft_closed" }
  }

  const filesRes = await gh(env, `/pulls/${number}/files?per_page=100`)
  if (!filesRes.ok) throw new Error(`Failed to read PR files: ${filesRes.status} ${await filesRes.text()}`)
  const added = ((await filesRes.json()) as any[]).filter(
    (f) => f.status === "added" && f.filename.startsWith("content/") && f.filename.endsWith(".md"),
  )
  if (added.length !== 1) throw new UserError(409, "couldn't tell which page came from it.")

  const page = await findPage(env, added[0].filename)
  if (!page) return { result: "already_gone" }

  const url = `/contents/${page.split("/").map(encodeURIComponent).join("/")}`
  const fileRes = await gh(env, `${url}?ref=${env.GITHUB_BASE_BRANCH}`)
  if (!fileRes.ok) throw new Error(`Failed to read page: ${fileRes.status} ${await fileRes.text()}`)
  const file: any = await fileRes.json()
  const name = baseName(page).replace(/\.md$/, "")
  const res = await gh(env, url, {
    method: "DELETE",
    body: JSON.stringify({ message: REMOVE_PREFIX + name, sha: file.sha, branch: env.GITHUB_BASE_BRANCH }),
  })
  if (!res.ok) throw new Error(`Failed to remove page: ${res.status} ${await res.text()}`)
  return { result: "removed", page: name }
}

async function handleDelete(request: Request, env: Env): Promise<Response> {
  if (request.method === "OPTIONS") return deleteReply(204)
  if (request.method !== "POST") return deleteReply(405, { error: "method not allowed." })
  try {
    await requireAdmin(env, request)
    const body: any = await request.json().catch(() => null)
    const id = body?.id
    if (typeof id !== "string" || !/^[0-9a-f-]{36}$/i.test(id)) throw new UserError(400, "no submission was given.")
    const [sub]: SubmissionRow[] = await serviceRest(env, `submissions?id=eq.${id}&select=*`)
    if (!sub) return deleteReply(200, { result: "no_page" })

    const done = sub.github_pr_url ? await removePublished(env, sub.github_pr_url) : { result: "no_page" }
    await serviceRest(env, `submissions?id=eq.${id}`, { method: "DELETE" })
    return deleteReply(200, done)
  } catch (err: any) {
    if (err instanceof UserError) return deleteReply(err.status, { error: err.message })
    console.error("Delete failed", err.message)
    return deleteReply(500, { error: "something went wrong on GitHub or the database. Try again." })
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (new URL(request.url).pathname === "/delete") return handleDelete(request, env)

    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405 })
    }

    const secret = request.headers.get("X-Webhook-Secret")
    if (!secret || !timingSafeEqual(secret, env.WEBHOOK_SECRET)) {
      console.error("Rejected: missing/invalid X-Webhook-Secret header", "got length", secret?.length, "expected length", env.WEBHOOK_SECRET.length)
      return new Response("Invalid signature", { status: 400 })
    }

    let payload: SupabaseWebhookPayload
    try {
      payload = await request.json()
    } catch {
      console.error("Rejected: request body was not valid JSON")
      return new Response("Invalid JSON", { status: 400 })
    }

    if (payload.table !== "submissions" || payload.type !== "UPDATE") {
      console.log("Ignored: not an UPDATE on submissions", "table=", payload.table, "type=", payload.type)
      return new Response("Ignored", { status: 200 })
    }

    const sub = payload.record
    const wasAlreadyApproved = payload.old_record?.status === "approved"
    console.log(
      "Received submission update", sub.id,
      "new status=", sub.status,
      "old status=", payload.old_record?.status,
      "existing github_pr_url=", sub.github_pr_url,
    )
    if (sub.status !== "approved" || wasAlreadyApproved || sub.github_pr_url) {
      console.log(
        "Ignored:",
        sub.status !== "approved" ? "new status is not 'approved'" :
        wasAlreadyApproved ? "old status was already 'approved'" :
        "github_pr_url already set (already published)"
      )
      return new Response("Ignored", { status: 200 })
    }
    console.log("Proceeding to publish submission", sub.id, sub.submission_type)
    await grantSubmissionBadges(env, sub)

    try {
      const baseSha = await getBaseSha(env)
      let file: { path: string; content: string }

      if (sub.submission_type === "echo") {
        // All of content/, so a removed echo's leftover picture keeps its number from being reused.
        const id = await nextId(env, baseSha, "content/", /ECHO-(\d+)/)
        file = buildEcho(sub, `ECHO-${id}`)
      } else if (sub.submission_type === "reality") {
        const id = await nextId(env, baseSha, "content/Reality Reports/", /R-(\d+)/)
        file = buildReality(sub, `R-${id}`)
      } else if (sub.submission_type === "equipment") {
        file = buildEquipment(sub)
      } else if (sub.submission_type === "organization") {
        file = buildOrganization(sub)
      } else if (sub.submission_type === "story") {
        file = buildStory(sub)
      } else {
        console.error("Unknown submission_type", sub.submission_type)
        return new Response("Unknown submission_type", { status: 400 })
      }

      const branch = `submission/${sub.submission_type}-${sub.id.slice(0, 8)}`
      await createBranch(env, branch, baseSha)
      await putFile(env, branch, file.path, file.content, `Add ${file.path.split("/").pop()} (approved submission)`)

      const prTitle = `New ${sub.submission_type}: ${sub.title}`
      const prBody =
        `Auto-generated from an approved [Submit-${sub.submission_type[0].toUpperCase()}${sub.submission_type.slice(1)}](/${sub.submission_type}) ` +
        `submission by **${sub.form_data.submitter_name || "an independent researcher"}**.\n\n` +
        `This is a draft straight from the submitted form fields — review tone/formatting against the ` +
        `Archive Documentation Format before merging. Merging this PR deploys it live automatically.\n\n` +
        `Submission id: \`${sub.id}\``
      const prUrl = await openPullRequest(env, branch, prTitle, prBody)

      await markPublished(env, sub.id, prUrl)

      return new Response(JSON.stringify({ ok: true, pr: prUrl }), { status: 200, headers: { "Content-Type": "application/json" } })
    } catch (err: any) {
      console.error("Failed to publish submission", sub.id, err.message, err.stack)
      return new Response(`Failed: ${err.message}`, { status: 500 })
    }
  },
}
