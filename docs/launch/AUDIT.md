# Campus launch audit

| Area | Finding | Severity | Fix |
| --- | --- | --- | --- |
| Production origin | Vercel serves campus.orivianlabs.tech from Campus-interactive. The brief uses a different spelling. | High | Generate metadata for the verified production origin. |
| Discovery | Live robots.txt and sitemap.xml returned 404. Hash routes have no separate HTTP documents. | High | Generate crawlable course and completed lesson pages, robots and sitemap. |
| Navigation | Existing links use root dashboard hashes and course hashes. | High | Preserve the dashboard entry and all course routes. Put the public catalog at /courses/. |
| Placeholder content | Several courses contain outline lessons and coming-soon copy. | Medium | Exclude placeholder lessons from public landing pages. |
| Local URLs | Shared Dashboard navigation and the local Linux preview have dev-only loopback links. Browser SSH also intentionally uses a local helper. | Medium | Preserve dev guards and inspect production output separately from terminal examples. |
| Classroom and SSH | Personal Classroom uses browser storage. Remote SSH requires the local helper. Authenticated LearnHub features are separate. | Medium | Keep production SEO pages independent of authenticated services. |
| Release | Google and Bing ownership, pricing, analytics and legal content are unconfirmed. | Medium | Avoid free claims and add no trackers. Owner reviews the preview before publication. |
