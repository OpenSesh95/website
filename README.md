# website

**The source for [seshstack.com](https://seshstack.com) — a personal website built as plain static files: no framework, no build step, no tracking.**

🎯 **TL;DR** — Hand-written HTML and one stylesheet, served as static assets by a Cloudflare Worker. Push to `main` and the site deploys. What is in this repo is exactly what visitors get.

## 🧭 What is on the site

- 🏠 **Home / About / Work** — who Sesh B is and what he builds: senior solutions architecture across supply chain, data platforms, and applied AI.
- ✍️ **Writing / Essays** — long-form pieces live here as static pages; the newsletter itself is a separate property, linked from Writing and never merged in.
- 🧾 **Receipts** — a public ledger page of shipped work, backed by `receipts.json`.
- 🎬 **Movies / Music / Models / Benchmarks / Collecting / Links / Colophon** — the personal shelves: taste, tools, and measurements, kept in the open.
- 📬 **Contact** — how to reach him, linked from every page's navigation.

## 🏗️ How it fits together

```text
edit a page file ──► push to main ──► Cloudflare Worker (static assets)
                                            │
                          ┌─────────────────┴─────────────────┐
                          ▼                                   ▼
              website.sesh-saurabh.workers.dev        seshstack.com
                    (QA mirror)                        (canonical)
```

There is no build step to break: the files in this repo are served as-is. `_headers` sets the security and caching headers (referrer policy, permissions policy, cache lifetimes for the stylesheet and images). `sitemap.xml` and `robots.txt` keep the site legible to crawlers. No tracking and no cookies, per the footer line on every page.

## 🧪 Worked example: adding a page

1. Copy an existing page (say `about.html`) to `newpage.html` and edit the content — the shared navigation and footer are plain markup in each file.
2. Add the page to the navigation links if it belongs there, and to `sitemap.xml`.
3. Push to `main`, check the QA mirror first, then the canonical domain.

That is the whole pipeline. A page that renders locally as a file renders the same in production.

## 🗂️ Folder map

```text
website/
├── index.html          home page
├── about.html  work.html  writing.html  contact.html
├── essays.html         essay index
├── essays/             individual essay pages
├── receipts.html       public ledger page (+ receipts.json data)
├── movies.html  music.html  models.html  benchmarks.html
├── collecting.html  links.html  colophon.html
├── styles.css          the one stylesheet
├── _headers            security + cache headers for the host
├── sitemap.xml  robots.txt
├── favicon.svg  og.png  apple-touch-icon.png
└── v/                  alternate home-page variants kept for reference
```

## ▶️ Run it locally

No tooling required — open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## 📜 Version history (summary)

- **2026-11** — site live as static files on Cloudflare; Receipts page landed.
- **2026-12-15** — Contact page and navigation added across the site; stale newsletter links removed.
- **2026-12-16** — this README rewritten to describe the site as it stands.

## 📄 License

No license is granted for the site's content. The code patterns here are ordinary static-site practice; the words and pages are the author's.
