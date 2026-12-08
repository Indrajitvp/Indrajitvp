// Fetches public LeetCode and GitHub numbers. No tokens required.
// If a source is down, the last good numbers from data/stats.json are kept, so a tile never goes blank.
// The GITHUB_TOKEN is optional: it only raises the API rate limit for the repo-count call.
// The GitHub contribution calendar is read from the public profile page, which has no official API for it.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = path.join(ROOT, 'data', 'stats.json');

export const LEETCODE_USER = 'Indrajit_vp';
export const GITHUB_USER = 'Indrajitvp';
const WEEKS = 53;

const UA = 'Mozilla/5.0 (compatible; profile-readme-stats)';

const iso = (d) => d.toISOString().slice(0, 10);
const addDays = (d, n) => new Date(d.getTime() + n * 86400000);
const utcToday = () => new Date(`${iso(new Date())}T00:00:00Z`);

// First day (a Sunday) of the 53-week window that ends today, the same span as GitHub's graph.
function windowStart(today) {
  const lastSunday = addDays(today, -today.getUTCDay());
  return addDays(lastSunday, -(WEEKS - 1) * 7);
}

async function fetchJson(url, init = {}) {
  const res = await fetch(url, { ...init, headers: { 'user-agent': UA, ...(init.headers || {}) }, signal: AbortSignal.timeout(25000) });
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
  return res.json();
}

export async function fetchLeetCode() {
  const query = `query($u:String!){
    matchedUser(username:$u){ submissionCalendar profile{ranking} submitStatsGlobal{acSubmissionNum{difficulty count}} }
    userContestRanking(username:$u){ rating attendedContestsCount }
  }`;
  const json = await fetchJson('https://leetcode.com/graphql', {
    method: 'POST',
    headers: { 'content-type': 'application/json', referer: 'https://leetcode.com' },
    body: JSON.stringify({ query, variables: { u: LEETCODE_USER } }),
  });
  const user = json?.data?.matchedUser;
  if (!user) throw new Error('LeetCode: user not found in response');

  const by = Object.fromEntries(user.submitStatsGlobal.acSubmissionNum.map((r) => [r.difficulty, r.count]));
  const calendar = JSON.parse(user.submissionCalendar || '{}');
  const perDay = {};
  for (const [ts, n] of Object.entries(calendar)) {
    const day = iso(new Date(Number(ts) * 1000));
    perDay[day] = (perDay[day] || 0) + n;
  }

  const today = utcToday();
  const start = windowStart(today);
  const days = [];
  for (let d = start; d <= today; d = addDays(d, 1)) days.push({ date: iso(d), count: perDay[iso(d)] || 0 });

  const contest = json.data.userContestRanking;
  return {
    solved: by.All,
    easy: by.Easy,
    medium: by.Medium,
    hard: by.Hard,
    rating: contest ? Math.round(contest.rating) : null,
    contests: contest ? contest.attendedContestsCount : 0,
    days,
  };
}

export async function fetchGitHub() {
  const headers = process.env.GITHUB_TOKEN ? { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {};
  // Only the repo count comes from the API; if it is unreachable the rest of the tile still renders.
  const profile = await fetchJson(`https://api.github.com/users/${GITHUB_USER}`, { headers }).catch(() => null);

  const res = await fetch(`https://github.com/users/${GITHUB_USER}/contributions`, {
    headers: { 'user-agent': UA },
    signal: AbortSignal.timeout(25000),
  });
  if (!res.ok) throw new Error(`GitHub contributions -> HTTP ${res.status}`);
  const html = await res.text();

  const total = Number((html.match(/([\d,]+)\s+contributions\s+in the last year/i) || [])[1]?.replace(/,/g, ''));
  const counts = {};
  for (const m of html.matchAll(/for="(contribution-day-component-[\d-]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    counts[m[1]] = Number((m[2].match(/^(\d+)\s+contribution/) || [0, 0])[1]);
  }
  const all = [];
  for (const m of html.matchAll(/<td[^>]*>/g)) {
    const tag = m[0];
    const date = (tag.match(/data-date="([\d-]+)"/) || [])[1];
    const level = (tag.match(/data-level="(\d)"/) || [])[1];
    const id = (tag.match(/id="(contribution-day-component-[\d-]+)"/) || [])[1];
    if (date && level !== undefined) all.push({ date, level: Number(level), count: counts[id] ?? (Number(level) ? 1 : 0) });
  }
  if (!all.length || Number.isNaN(total)) throw new Error('GitHub: could not read the contribution calendar');
  // If the per-day tooltips vanish from the markup the counts would silently turn into guesses; fail loudly and keep the cache instead.
  if (Object.keys(counts).length < all.length / 2) throw new Error('GitHub: contribution tooltips not found, page markup changed?');
  all.sort((a, b) => a.date.localeCompare(b.date));

  // Streaks. A zero today does not break the current streak, the day is still in progress.
  let longest = 0;
  let run = 0;
  for (const d of all) {
    run = d.count > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  let current = 0;
  for (let i = all.length - 1; i >= 0; i -= 1) {
    if (all[i].count > 0) current += 1;
    else if (i === all.length - 1) continue;
    else break;
  }

  return {
    total,
    current,
    longest,
    activeDays: all.filter((d) => d.count > 0).length,
    repos: profile ? profile.public_repos : null,
    days: all.filter((d) => d.date >= iso(windowStart(utcToday()))),
  };
}

export async function loadStats({ offline = false } = {}) {
  let cache = {};
  try {
    cache = JSON.parse(await readFile(CACHE, 'utf8'));
  } catch {
    // first run, nothing cached yet
  }

  const next = { ...cache };
  let fetched = 0;
  const jobs = offline ? [] : [['leetcode', fetchLeetCode], ['github', fetchGitHub]];
  for (const [key, fn] of jobs) {
    try {
      next[key] = { ...(await fn()), fetchedAt: new Date().toISOString() };
      fetched += 1;
      console.log(`stats: ${key} fetched`);
    } catch (err) {
      console.warn(`stats: ${key} failed (${err.message}); ${cache[key] ? 'keeping the last good numbers' : 'no cache to fall back on'}`);
    }
  }
  if (!next.leetcode || !next.github) throw new Error('stats: missing data and no cache to fall back on');

  // Nothing new, nothing to write: a failed run must not move the cache forward or claim fresh numbers.
  if (!offline && fetched > 0) {
    await mkdir(path.dirname(CACHE), { recursive: true });
    await writeFile(CACHE, `${JSON.stringify(next)}\n`, 'utf8');
  }
  return next;
}
