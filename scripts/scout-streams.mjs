#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const WATCHLIST_PATH = path.join(ROOT, "config", "watchlist.json");
const LEDGER_PATH = path.join(ROOT, "queue", "ledger.json");
const INBOX_PATH = path.join(ROOT, "queue", "inbox.txt");

// Load config/.env and .env if present (never overwrite existing process.env)
function loadDotEnv(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (key && !process.env[key]) process.env[key] = val;
  }
}
loadDotEnv(path.join(ROOT, "config", ".env"));
loadDotEnv(path.join(ROOT, ".env"));

const BROWSER_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  "Accept-Language": "en-US,en;q=0.9"
};

function parseArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith("--")) {
      const key = arg.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith("--")) {
        flags[key] = next;
        i++;
      } else {
        flags[key] = true;
      }
    } else {
      positional.push(arg);
    }
  }
  return { positional, flags };
}

function loadWatchlist() {
  if (!fs.existsSync(WATCHLIST_PATH)) {
    return {
      version: 1,
      defaults: { lookback_hours: 72, min_clip_views: 500, max_per_channel: 5, default_profile: "stream-highlights" },
      channels: []
    };
  }
  return JSON.parse(fs.readFileSync(WATCHLIST_PATH, "utf8"));
}

function saveWatchlist(wl) {
  fs.mkdirSync(path.dirname(WATCHLIST_PATH), { recursive: true });
  fs.writeFileSync(WATCHLIST_PATH, JSON.stringify(wl, null, 2) + "\n", "utf8");
}

function normalizeUrl(raw) {
  try {
    const u = new URL(raw.trim());
    if (u.hostname.includes("youtu.be")) return "https://www.youtube.com/watch?v=" + u.pathname.replace(/^\//, "");
    if (u.hostname.includes("youtube.com") && u.searchParams.get("v")) {
      return "https://www.youtube.com/watch?v=" + u.searchParams.get("v");
    }
    return raw.trim();
  } catch {
    return raw.trim();
  }
}

function loadSeenUrls() {
  const seen = new Set();
  if (fs.existsSync(LEDGER_PATH)) {
    try {
      const ledger = JSON.parse(fs.readFileSync(LEDGER_PATH, "utf8"));
      for (const job of ledger.jobs || []) {
        if (job.url) seen.add(normalizeUrl(job.url));
      }
    } catch {}
  }
  return seen;
}

function loadInboxUrls() {
  const urls = new Set();
  if (fs.existsSync(INBOX_PATH)) {
    const lines = fs.readFileSync(INBOX_PATH, "utf8").split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const url = trimmed.split("|")[0].trim();
      if (url) urls.add(normalizeUrl(url));
    }
  }
  return urls;
}

function decodeXmlEntities(str) {
  return String(str || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");
}

// --- YOUTUBE SCOUT (100% free via native RSS) ---
async function resolveYouTubeChannelId(handleOrId) {
  const raw = String(handleOrId || "").trim();
  if (/^UC[a-zA-Z0-9_-]{20,}$/.test(raw)) return raw;
  const ucMatch = raw.match(/channel\/(UC[a-zA-Z0-9_-]{20,})/);
  if (ucMatch) return ucMatch[1];

  let url = raw;
  if (!/^https?:\/\//i.test(url)) {
    const clean = url.startsWith("@") ? url : "@" + url;
    url = `https://www.youtube.com/${clean}`;
  }

  const res = await fetch(url, { headers: BROWSER_HEADERS });
  if (!res.ok) throw new Error(`YouTube channel page HTTP ${res.status} for ${url}`);
  const html = await res.text();
  const patterns = [
    /<link rel="canonical" href="https:\/\/www\.youtube\.com\/channel\/(UC[a-zA-Z0-9_-]{20,})"/,
    /"externalId":"(UC[a-zA-Z0-9_-]{20,})"/,
    /https:\/\/www\.youtube\.com\/channel\/(UC[a-zA-Z0-9_-]{20,})/,
    /"channelId":"(UC[a-zA-Z0-9_-]{20,})"/
  ];
  for (const re of patterns) {
    const m = html.match(re);
    if (m) return m[1];
  }
  throw new Error(`Could not resolve YouTube channel_id from ${url}`);
}

async function scoutYouTube(entry, opts) {
  const channelId = entry.channel_id || (await resolveYouTubeChannelId(entry.handle));
  const feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`;
  const res = await fetch(feedUrl, { headers: BROWSER_HEADERS });
  if (!res.ok) throw new Error(`YouTube RSS HTTP ${res.status} for ${channelId}`);
  const xml = await res.text();

  const items = [];
  const cutoffMs = opts.hours > 0 ? Date.now() - opts.hours * 3600 * 1000 : 0;
  const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
  let match;
  while ((match = entryRegex.exec(xml)) !== null) {
    const block = match[1];
    const videoId = (block.match(/<yt:videoId>([^<]+)<\/yt:videoId>/) || [])[1];
    const title = decodeXmlEntities((block.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || "");
    const published = (block.match(/<published>([^<]+)<\/published>/) || [])[1] || "";
    const author = decodeXmlEntities((block.match(/<author>[\s\S]*?<name>([^<]+)<\/name>/) || [])[1] || entry.name || entry.handle);
    const views = Number((block.match(/<media:statistics[^>]*views="(\d+)"/) || [])[1] || 0);

    if (!videoId) continue;
    const pubMs = published ? Date.parse(published) : Date.now();
    if (cutoffMs && pubMs < cutoffMs) continue;
    if (opts.minViews && views < opts.minViews) continue;

    items.push({
      platform: "youtube",
      kind: "video",
      channel: author,
      channel_id: channelId,
      title,
      url: `https://www.youtube.com/watch?v=${videoId}`,
      views,
      published_at: published,
      profile: entry.profile || opts.defaultProfile
    });
  }

  items.sort((a, b) => b.views - a.views || Date.parse(b.published_at) - Date.parse(a.published_at));
  return items.slice(0, opts.limit);
}

// --- TWITCH SCOUT (Free official Helix API) ---
let cachedTwitchToken = null;
async function getTwitchToken() {
  if (cachedTwitchToken) return cachedTwitchToken;
  const clientId = process.env.TWITCH_CLIENT_ID;
  const clientSecret = process.env.TWITCH_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;

  const body = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    grant_type: "client_credentials"
  });
  const res = await fetch("https://id.twitch.tv/oauth2/token", {
    method: "POST",
    body
  });
  if (!res.ok) throw new Error(`Twitch OAuth HTTP ${res.status}: ${await res.text()}`);
  const data = await res.json();
  cachedTwitchToken = { token: data.access_token, clientId };
  return cachedTwitchToken;
}

async function scoutTwitch(entry, opts, notes) {
  const auth = await getTwitchToken();
  if (!auth) {
    notes.push(
      `[twitch/${entry.handle}] Skipped: TWITCH_CLIENT_ID / TWITCH_CLIENT_SECRET not set. Get free keys at https://dev.twitch.tv/console/apps and add them to config/.env (also unlocks OpenShorts built-in Twitch clip heatmaps!).`
    );
    return [];
  }

  const headers = {
    "Client-Id": auth.clientId,
    Authorization: `Bearer ${auth.token}`
  };
  const login = String(entry.handle || "").replace(/^@/, "").toLowerCase();
  const userRes = await fetch(`https://api.twitch.tv/helix/users?login=${encodeURIComponent(login)}`, { headers });
  if (!userRes.ok) throw new Error(`Twitch user lookup HTTP ${userRes.status}`);
  const userJson = await userRes.json();
  const user = (userJson.data || [])[0];
  if (!user) throw new Error(`Twitch channel not found: ${login}`);

  const mode = entry.mode || "clips";
  const results = [];
  const startedAt = new Date(Date.now() - (opts.hours || 72) * 3600 * 1000).toISOString();

  if (mode === "clips" || mode === "both") {
    const clipUrl = `https://api.twitch.tv/helix/clips?broadcaster_id=${user.id}&started_at=${encodeURIComponent(startedAt)}&first=${Math.min(Math.max(opts.limit * 2, 10), 50)}`;
    const clipRes = await fetch(clipUrl, { headers });
    if (clipRes.ok) {
      const clipJson = await clipRes.json();
      for (const c of clipJson.data || []) {
        if (opts.minViews && (c.view_count || 0) < opts.minViews) continue;
        results.push({
          platform: "twitch",
          kind: "clip",
          channel: user.display_name || login,
          title: c.title,
          url: c.url,
          views: c.view_count || 0,
          duration_sec: c.duration || null,
          published_at: c.created_at,
          profile: entry.profile || opts.defaultProfile
        });
      }
    }
  }

  if (mode === "vods" || mode === "both") {
    const vodUrl = `https://api.twitch.tv/helix/videos?user_id=${user.id}&type=archive&first=${Math.min(opts.limit, 20)}`;
    const vodRes = await fetch(vodUrl, { headers });
    if (vodRes.ok) {
      const vodJson = await vodRes.json();
      const cutoffMs = opts.hours > 0 ? Date.now() - opts.hours * 3600 * 1000 : 0;
      for (const v of vodJson.data || []) {
        if (cutoffMs && Date.parse(v.created_at) < cutoffMs) continue;
        results.push({
          platform: "twitch",
          kind: "vod",
          channel: user.display_name || login,
          title: v.title,
          url: v.url,
          views: v.view_count || 0,
          duration: v.duration,
          published_at: v.created_at,
          profile: entry.profile || opts.defaultProfile
        });
      }
    }
  }

  results.sort((a, b) => b.views - a.views);
  return results.slice(0, opts.limit);
}

// --- KICK SCOUT (Public API + graceful openshorts-backend yt-dlp fallback) ---
function kickFallbackViaYtDlp(slug, limit, profile) {
  try {
    const raw = execFileSync(
      "docker",
      [
        "exec",
        "openshorts-backend",
        "yt-dlp",
        "--flat-playlist",
        "--playlist-end",
        String(limit),
        "--dump-json",
        `https://kick.com/${slug}/videos`
      ],
      { encoding: "utf8", timeout: 25000, stdio: ["ignore", "pipe", "pipe"] }
    );
    const lines = raw.trim().split(/\r?\n/).filter(Boolean);
    return lines.map((line) => {
      const obj = JSON.parse(line);
      return {
        platform: "kick",
        kind: "vod",
        channel: slug,
        title: obj.title || slug,
        url: obj.webpage_url || obj.url,
        views: obj.view_count || 0,
        published_at: obj.upload_date || "",
        profile
      };
    });
  } catch {
    return null;
  }
}

async function scoutKick(entry, opts, notes) {
  const slug = String(entry.handle || "").replace(/^@/, "").toLowerCase();
  const mode = entry.mode || "clips";
  const timeWindow = (opts.hours || 72) <= 24 ? "day" : (opts.hours || 72) <= 168 ? "week" : "month";
  const results = [];
  let blocked = false;

  if (mode === "clips" || mode === "both") {
    const res = await fetch(`https://kick.com/api/v2/channels/${encodeURIComponent(slug)}/clips?sort=view&time=${timeWindow}`, {
      headers: { ...BROWSER_HEADERS, Accept: "application/json" }
    });
    if (res.ok) {
      const json = await res.json();
      const clips = Array.isArray(json.clips) ? json.clips : Array.isArray(json.data) ? json.data : [];
      for (const c of clips) {
        const views = Number(c.views || c.view_count || 0);
        if (opts.minViews && views < opts.minViews) continue;
        const pageUrl = c.id ? `https://kick.com/${slug}/clips/${c.id}` : c.clip_url;
        if (!pageUrl) continue;
        results.push({
          platform: "kick",
          kind: "clip",
          channel: slug,
          title: c.title || "Kick Clip",
          url: pageUrl,
          stream_url: c.clip_url || null,
          views,
          duration_sec: c.duration || null,
          published_at: c.created_at || "",
          profile: entry.profile || opts.defaultProfile
        });
      }
    } else if (res.status === 403) {
      blocked = true;
    }
  }

  if ((mode === "vods" || mode === "both") && !blocked) {
    const res = await fetch(`https://kick.com/api/v2/channels/${encodeURIComponent(slug)}/videos`, {
      headers: { ...BROWSER_HEADERS, Accept: "application/json" }
    });
    if (res.ok) {
      const json = await res.json();
      const vods = Array.isArray(json) ? json : json.data || [];
      for (const v of vods.slice(0, opts.limit)) {
        const uuid = v.video?.uuid || v.uuid;
        const vodUrl = uuid ? `https://kick.com/${slug}/videos/${uuid}` : null;
        if (!vodUrl) continue;
        results.push({
          platform: "kick",
          kind: "vod",
          channel: slug,
          title: v.session_title || v.title || "Kick VOD",
          url: vodUrl,
          views: Number(v.views || 0),
          published_at: v.created_at || "",
          profile: entry.profile || opts.defaultProfile
        });
      }
    } else if (res.status === 403) {
      blocked = true;
    }
  }

  if (blocked && results.length === 0) {
    const fallback = kickFallbackViaYtDlp(slug, opts.limit, entry.profile || opts.defaultProfile);
    if (fallback && fallback.length > 0) {
      results.push(...fallback);
    } else {
      notes.push(
        `[kick/${slug}] Kick returned Cloudflare 403 to direct API fetch. You can still paste any Kick clip/VOD URL directly to OpenShorts, or record live streams with scripts/live-clipper.ps1 -StreamUrl https://kick.com/${slug}.`
      );
    }
  }

  results.sort((a, b) => b.views - a.views);
  return results.slice(0, opts.limit);
}

async function main() {
  const { positional, flags } = parseArgs(process.argv.slice(2));
  const cmd = positional[0];
  const wl = loadWatchlist();

  if (cmd === "list") {
    console.log(JSON.stringify(wl, null, 2));
    return;
  }

  if (cmd === "add") {
    const platform = String(flags.platform || "").toLowerCase();
    const handle = flags.handle;
    if (!["youtube", "twitch", "kick"].includes(platform) || !handle) {
      console.error("Usage: node scripts/scout-streams.mjs add --platform youtube|twitch|kick --handle <handle> [--name <name>] [--mode clips|vods|both|videos] [--profile stream-highlights]");
      process.exit(1);
    }
    let channelId = flags["channel-id"] || null;
    if (platform === "youtube" && !channelId) {
      try {
        channelId = await resolveYouTubeChannelId(handle);
      } catch (e) {
        console.error("Warning: could not auto-resolve YouTube channel_id yet:", e.message);
      }
    }
    const existing = wl.channels.find(
      (c) => c.platform === platform && String(c.handle).toLowerCase() === String(handle).toLowerCase()
    );
    const entry = {
      name: flags.name || handle,
      platform,
      handle,
      ...(platform === "youtube" ? { channel_id: channelId } : {}),
      mode: flags.mode || (platform === "youtube" ? "videos" : "clips"),
      profile: flags.profile || wl.defaults?.default_profile || "stream-highlights",
      enabled: true
    };
    if (existing) Object.assign(existing, entry);
    else wl.channels.push(entry);
    saveWatchlist(wl);
    console.log(JSON.stringify({ ok: true, entry }, null, 2));
    return;
  }

  // Build targets: either ad-hoc flags or enabled watchlist entries
  let targets = [];
  if (flags.youtube === true) {
    console.error("Error: --youtube requires a channel handle or ID. Tip: in PowerShell quote '@handle' or omit '@' (e.g. --youtube MrBeast).");
    process.exit(1);
  }
  if (flags.youtube) {
    targets.push({ name: flags.youtube, platform: "youtube", handle: flags.youtube, mode: "videos", profile: flags.profile || wl.defaults?.default_profile || "stream-highlights", enabled: true });
  }
  if (flags.twitch) {
    targets.push({ name: flags.twitch, platform: "twitch", handle: flags.twitch, mode: flags.mode || "clips", profile: flags.profile || wl.defaults?.default_profile || "stream-highlights", enabled: true });
  }
  if (flags.kick) {
    targets.push({ name: flags.kick, platform: "kick", handle: flags.kick, mode: flags.mode || "clips", profile: flags.profile || wl.defaults?.default_profile || "stream-highlights", enabled: true });
  }
  if (targets.length === 0) {
    const platFilter = flags.platform ? String(flags.platform).toLowerCase() : "all";
    targets = (wl.channels || []).filter(
      (c) => c.enabled && (platFilter === "all" || c.platform === platFilter)
    );
  }

  const opts = {
    hours: flags.hours !== undefined ? Number(flags.hours) : (wl.defaults?.lookback_hours ?? 72),
    minViews: flags["min-views"] !== undefined ? Number(flags["min-views"]) : (flags.youtube || flags.twitch || flags.kick ? 0 : (wl.defaults?.min_clip_views ?? 0)),
    limit: flags.limit !== undefined ? Number(flags.limit) : (wl.defaults?.max_per_channel ?? 5),
    defaultProfile: wl.defaults?.default_profile || "stream-highlights"
  };

  if (targets.length === 0) {
    const msg = "No enabled channels in config/watchlist.json. Add one with: node scripts/scout-streams.mjs add --platform youtube --handle @ChannelName --profile stream-highlights (or pass --youtube / --twitch / --kick directly).";
    if (flags.json) console.log(JSON.stringify({ items: [], notes: [msg] }, null, 2));
    else console.log(msg);
    return;
  }

  const seenUrls = loadSeenUrls();
  const inboxUrls = loadInboxUrls();
  const allItems = [];
  const notes = [];

  for (const entry of targets) {
    try {
      let found = [];
      if (entry.platform === "youtube") found = await scoutYouTube(entry, opts);
      else if (entry.platform === "twitch") found = await scoutTwitch(entry, opts, notes);
      else if (entry.platform === "kick") found = await scoutKick(entry, opts, notes);

      for (const item of found) {
        const norm = normalizeUrl(item.url);
        item.already_processed = seenUrls.has(norm);
        item.in_inbox = inboxUrls.has(norm);
        if (flags["include-seen"] || !item.already_processed) {
          allItems.push(item);
        }
      }
    } catch (err) {
      notes.push(`[${entry.platform}/${entry.handle}] Error: ${err.message}`);
    }
  }

  allItems.sort((a, b) => (b.views || 0) - (a.views || 0));

  let queuedCount = 0;
  if (flags.queue && allItems.length > 0) {
    const toAppend = [];
    for (const item of allItems) {
      const norm = normalizeUrl(item.url);
      if (!item.already_processed && !inboxUrls.has(norm)) {
        toAppend.push(`${item.url} | ${item.profile}`);
        inboxUrls.add(norm);
        queuedCount++;
      }
    }
    if (toAppend.length > 0) {
      fs.appendFileSync(INBOX_PATH, "\n" + toAppend.join("\n") + "\n", "utf8");
    }
  }

  if (flags.json) {
    console.log(JSON.stringify({ count: allItems.length, queued: queuedCount, items: allItems, notes }, null, 2));
    return;
  }

  console.log(`=== Stream Scout Results (${allItems.length} unseen items) ===\n`);
  for (const [idx, item] of allItems.entries()) {
    const viewsStr = item.views ? `${item.views.toLocaleString()} views` : "views n/a";
    console.log(`${idx + 1}. [${item.platform.toUpperCase()} ${item.kind}] ${item.channel} - ${item.title}`);
    console.log(`   URL:     ${item.url}`);
    console.log(`   Stats:   ${viewsStr} | Published: ${item.published_at || "n/a"} | Profile: ${item.profile}`);
  }
  if (queuedCount > 0) {
    console.log(`\nAppended ${queuedCount} new URL(s) to queue/inbox.txt`);
  }
  if (notes.length > 0) {
    console.log("\n--- Notes ---");
    for (const n of notes) console.log("- " + n);
  }
}

main().catch((err) => {
  console.error("Fatal:", err.message);
  process.exit(1);
});
