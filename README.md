# Bedtime Scientist 2.0
Self-updating static site with community and shop scaffolding.

## Quick start
1) Upload to a fresh GitHub repo.
2) Settings → Secrets and variables → Actions → Variables:
   - FEED_URL = your RSS (e.g. https://feeds.buzzsprout.com/2532225.rss)
   - (optional) SITE_ORIGIN = https://yourdomain.com
3) Actions → run “Update episodes from RSS”.
4) Pages → enable main branch, /(root).

## Configure
- Replace Buttondown username in index.html
- Replace Formspree id in contact.html
- Replace donation links in donate.html
- Configure Giscus repo/id/category in episode.html and blog.html
- Swap assets/cosmic-bg.jpg with your real background
