# Publishing Orivian Campus

Production is already connected to `kerthikdev/Campus-interactive` on Vercel project `devops-038d/campusorivian`. The canonical domain is `https://campus.orivianlabs.tech`. The previously used `oriviancampus` repository does not deploy this domain.

1. Build from the repository root with `node build.mjs`, then run `npm run seo:check`. Review the preview, including an old dashboard hash URL and a course deep link.
2. After approval, push the reviewed SEO commit to a preview branch and inspect the Vercel deployment. Merge to `main` to trigger production.
3. Verify the production home, `/courses/`, `/robots.txt`, `/sitemap.xml`, a lesson guide, and a missing route. Verify the share image in a social link inspector.
4. In Google Search Console, add a URL-prefix property for the production origin. Follow its ownership instructions and submit `sitemap.xml` under Sitemaps. Inspect the homepage and one course URL. In Bing Webmaster Tools, import the verified property or verify it separately, then submit the sitemap.
5. Check indexing and broken URLs during the first week. Review Core Web Vitals and newly indexed pages after the first month. The sitemap is regenerated in every build.

The owner still needs to confirm legal copy, pricing, and analytics. The preview makes no free-access claim and adds no tracking. The browser-only Classroom and local SSH helper keep their current behavior. A site-wide CSP needs a separate inventory of editor, recording, worker, and asset origins before rollout.
