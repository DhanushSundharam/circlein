# Release and hosting checklist — approval required

**No release has been performed.** These are prepared implementation and verification steps for a future owner-approved release.

## Review locally

```sh
npm ci
npm run build
npm run test:seo
npm run test:seo:browser
npm run preview -- --port 4173
```

`test:seo:browser` uses installed Chrome through playwright-core. On another machine, set `CHROME_PATH` to a compatible Chrome/Chromium executable. Browser testing is optional tooling; Chrome is not needed for the production build. The normal `npm run dev` command remains Vite.

Publish **only `dist/`**. `.seo-build/` is an ignored build-only server renderer and must not be published. Ten public pages have generated `index.html` files in their route directories; `app.html` is the noindex account shell, and `404.html` is the missing-page response. `public/sitemap.xml` and the published copy are generated from the same route registry.

## Hosting routing review

The live response has Render-related infrastructure indicators, but the actual hosting account/rules were not accessed. The existing broad SPA rewrite may still serve homepage HTML on every route. A build alone cannot change rules configured in a hosting dashboard.

For a **Render static site** or equivalent CDN, review routing as part of the approved release:

1. Serve generated public files at their existing URLs (`/services`, `/whyus`, `/team`, `/faq`, `/blog`, `/support`, `/privacy`, `/terms`, and the article). The content must come from the matching route’s generated HTML, not a homepage fallback.
2. Use narrowly scoped rewrites for `/login`, `/customer`, `/driver` and `/admin` to `/app.html`. Keep existing authorization behavior; robots directives are not authentication.
3. Remove or narrow the old `/* -> /index.html` rule. Missing public pages/assets must return an actual 404, using `404.html` where the host supports it.
4. Normalize trailing-slash/index aliases to the chosen no-trailing-slash canonical URLs **after checking the host’s directory behavior**. Do not introduce a redirect loop between a directory’s automatic slash redirect and an opposing custom rule.
5. Verify direct requests to every route and refresh/deep linking, not just navigation inside the application. A useful explicit public rewrite, when the host requires one, is `/services -> /services/index.html`; repeat for the actual page map and check the response. Existing-resource precedence is host-specific.

See [Render’s route matching and resource precedence](https://render.com/docs/redirects-rewrites) and [static-site hosting](https://render.com/docs/static-sites). No dashboard or account mutation has been made.

For a **Node web service**, the included `scripts/serve.mjs` can serve `dist/` with tested status/canonical handling. Configure the host deliberately, for example `HOST=0.0.0.0 PORT=<platform port> npm run preview`. Do not migrate hosting or create a service without separate approval.

## Production checks after an approved release

- Home and all public routes return 200 and their own full HTML, title, description and single self-canonical URL.
- HTTP and www variants redirect to the existing HTTPS non-www domain. Check slash handling and preserve campaign parameters.
- Unknown page and asset requests return 404; account shells are noindex. Confirm no homepage is served as a missing page.
- `/robots.txt`, `/sitemap.xml`, `/llms.txt` and `/circleind-logo.png` return the correct content and MIME types.
- Company navigation, mobile menu, three Team cards, FAQ filtering, WhatsApp booking links and account redirects work.
- Validate relevant deployed schema with Google/Schema.org tooling. FAQPage semantics do not imply a supported Google FAQ rich result.
- The owner should verify the Search Console domain property, submit `https://circlein.in/sitemap.xml`, and inspect/request indexing of Home, Services, FAQ, Team and Support as appropriate. Do not automate repeated indexing requests.
- Check Bing Webmaster Tools and legitimate search-crawler CDN access where accounts are available.
- Monitor indexed/selected canonical URLs, impressions, real queries, clicks and visible sitelinks. Track AI citations only with dated query/platform evidence. Do not label an optional file or schema score as measured search performance.

Before release, resolve or explicitly review the factual/legal content issues listed in the audit. No accounts, company listings, reviews, profiles, knowledge-graph entries, backlinks or outreach messages were created.
