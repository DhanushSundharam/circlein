# CircleInd page hierarchy and internal linking

Prepared 13 December 2026. Existing public URLs and layouts are preserved.

```text
/ — CircleInd, driver hire and vehicle care in Gobichettipalayam
├── /services — Driver hire, washing and mechanics
│   ├── #driver-service
│   ├── #wash-service
│   └── #mechanic-service
├── /whyus — Why choose CircleInd
├── /team — Leadership, driver operations and technical development
├── /faq — Booking and vehicle-care questions
├── /blog — Company articles
│   └── /blog/how-we-research-and-hire
├── /support — Contact and booking/account help
├── /privacy — Privacy policy
└── /terms — Terms of service
```

Home anchors #about and #contact remain useful in-page destinations, not separate sitemap documents. Account routes /login, /customer, /driver and /admin are excluded from the public sitemap.

```mermaid
graph TD
  H[Home] --> S[Services]
  H --> W[Why choose CircleInd]
  H --> T[Our team]
  H --> F[FAQs]
  H --> B[Blog]
  H --> C[Support]
  H --> P[Privacy]
  H --> R[Terms]
  B --> A[Driver hiring article]
  A --> S
  A --> F
  A --> C
  S --> W
```

## URL and title map

| URL | Unique title | Schema page type | Parent |
|---|---|---|---|
| / | CircleInd | Driver Hire & Car Care in Gobichettipalayam | WebPage | / |
| /services | Driver Hire, Vehicle Wash & Mechanics | CircleInd | CollectionPage | / |
| /whyus | Why Choose CircleInd | Drivers & Local Car Care | AboutPage | / |
| /team | Meet the CircleInd Team | Leadership & Technical Development | AboutPage | / |
| /faq | Driver Booking & Vehicle Care FAQs | CircleInd | FAQPage | / |
| /blog | CircleInd Blog | Driver Hiring & Company Updates | CollectionPage | / |
| /support | CircleInd Support | Booking Help & Contact Details | ContactPage | / |
| /privacy | Privacy Policy | CircleInd | WebPage | / |
| /terms | Terms of Service | CircleInd | WebPage | / |
| /blog/how-we-research-and-hire | How CircleInd Hires Drivers | CircleInd Blog | BlogPosting | /blog |

## Navigation and linking

- The existing header layout, Company dropdown and mobile menu are retained. Company links are now present in server HTML even while the dropdown is closed.
- Footer links now distinguish Our Team from About, and expose FAQs and Support. The former duplicate Cookie Policy link did not lead to a distinct policy and is no longer mislabeled.
- Existing home service cards link to the relevant service anchors. Why Us links to driver services. Services links to Why Us with the existing descriptive phrase.
- The blog hub links to its article; the article links back to the relevant service, FAQs and Support.
- Build checks verify that each public document is reachable through real HTML anchors within two clicks. JSON-LD breadcrumb hierarchy is Home → current page, or Home → Blog → article. No new visual breadcrumb bar is added.
- Established paths such as /whyus are retained to avoid an unnecessary URL migration.

## Sources

- [Google organic sitelinks](https://developers.google.com/search/docs/appearance/sitelinks)
- [Google crawlable links](https://developers.google.com/search/docs/crawling-indexing/links-crawlable)
- [Canonical URL guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)
