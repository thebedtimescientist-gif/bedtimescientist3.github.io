// scripts/update-from-rss.js
const fs = require("fs");
const path = require("path");
const Parser = require("rss-parser");

const FEED_URL = process.env.FEED_URL || process.argv[2] || "https://feeds.buzzsprout.com/2532225.rss";
const OUT_PATH = path.join(process.cwd(), "episodes-data", "episodes.json");

const parser = new Parser({
  customFields: {
    item: [
      ["itunes:duration", "itunesDuration"],
      ["itunes:summary", "itunesSummary"],
      ["content:encoded", "contentEncoded"],
      ["itunes:image", "itunesImage"]
    ],
  },
});

const slugify = (s) =>
  String(s || "")
    .toLowerCase()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64) || "untitled";

const stripHtml = (html) =>
  String(html || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const summarize = (item) => {
  const candidates = [
    item.itunesSummary,
    item.contentSnippet,
    stripHtml(item.contentEncoded),
    stripHtml(item["content:encoded"]),
    stripHtml(item.content),
    stripHtml(item.summary),
    stripHtml(item.title),
  ].filter(Boolean);
  const text = candidates[0] || "";
  return text.length > 240 ? text.slice(0, 237) + "..." : text;
};

const fmtDuration = (raw) => {
  if (!raw) return "";
  const s = String(raw).trim();
  if (/^\d+$/.test(s)) {
    const secs = parseInt(s, 10);
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const sec = secs % 60;
    return h ? `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}` : `${m}:${String(sec).padStart(2, "0")}`;
  }
  return s;
};

(async () => {
  console.log(`Fetching feed: ${FEED_URL}`);
  const feed = await parser.parseURL(FEED_URL);

  const episodes = (feed.items || []).map((item) => {
    const id = item.guid || item.id || slugify(item.title);
    const web = item.link || "";
    const audio = item.enclosure?.url || "";
    const fullContent = item.contentEncoded || item["content:encoded"] || item.content || item.itunesSummary || "";
    return {
      id: slugify(id),
      title: item.title || "Untitled episode",
      date: item.isoDate || item.pubDate || "",
      duration: fmtDuration(item.itunesDuration || ""),
      summary: summarize(item),
      content: fullContent,
      image: item.itunesImage || "",
      links: { web, audio, buzzsprout: web }
    };
  });

  episodes.sort((a, b) => new Date(b.date) - new Date(a.date));

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(episodes, null, 2) + "\n", "utf8");
  console.log(`Wrote ${episodes.length} episodes to ${OUT_PATH}`);
})().catch(err => { console.error(err); process.exit(1); });
