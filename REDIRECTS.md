# Old to new URLs

Every one of the 78 URLs in the old sitemap keeps the same path, so no page redirects are needed.

| Old | New | Note |
|---|---|---|
| `/` | `/` | new homepage title (UK-wide); old title kept in a comment in `src/data/site.ts` |
| `/work` | `/work` | plus eleven new case pages at `/work/<client>` |
| `/privacy` | `/privacy` | text unchanged |
| `/web-design` and 74 pages under it | same paths | titles, descriptions, copy and structured data unchanged apart from the owner changes in `scripts/make-data.py` |
| `/sitemap.xml` | `/sitemap-index.xml` | 301 in `vercel.json` and `public/_redirects`; `robots.txt` still points at `/sitemap.xml` |
| `/llms.txt`, `/robots.txt` | same | llms.txt updated: £650, "before clients commit", two new case studies |

Hosting notes: the build uses `build.format: 'file'`, so Vercel needs `cleanUrls: true` (set in `vercel.json`).
The enquiry form posts to Web3Forms with the same access key as the old site; set `PUBLIC_WEB3FORMS_KEY` in the
host's environment variables (locally it is in `.env`, which is not committed).
