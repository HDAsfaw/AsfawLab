# AsfawLab website

The website of AsfawLab, Dr. Habtom Desta Asfaw's research group in Structural
Chemistry at the Department of Chemistry – Ångström Laboratory, Uppsala
University.

It is a static site: plain HTML, CSS and JavaScript, with no framework and no
third-party requests. A short Python script assembles the pages, checks every
link, and GitHub publishes the result on GitHub Pages each time `main` changes.

## Publish it on GitHub Pages

Once, when the repository is new:

1. Create a repository on GitHub and add everything in this folder to it,
   including the hidden `.github` folder. (In Finder on macOS, press
   Cmd+Shift+. to see hidden folders. If you upload through the GitHub
   website, check that `.github/workflows/pages.yml` arrived.)
2. In the repository, open **Settings → Pages**, and under **Build and
   deployment** set **Source** to **GitHub Actions**.
3. Push to `main`, or open the **Actions** tab and run **Build and publish the
   website**. After about a minute the site is live. Its address is shown in
   Settings → Pages: `https://<account>.github.io/<repository>/`, or
   `https://<account>.github.io/` if the repository is named
   `<account>.github.io`.

**A custom domain** such as `asfawlab.se`: enter it under Settings → Pages →
Custom domain, point the domain's DNS at GitHub as that page explains, and tick
**Enforce HTTPS**. The next publish uses the new address everywhere: links,
sitemap and link previews.

## Change something

Every change to `main`, made on github.com with the pencil icon or pushed from
a computer, rebuilds and republishes the site. A green tick in the Actions tab
means it is live. A red cross means the check found a broken link or #anchor;
the run's log names it, and the live site stays as it was until it is fixed.

| To change | Edit |
| --- | --- |
| Text on a page | `src/pages/<page>.html` |
| Publications, citation figures, projects, office-hour windows | `src/assets/js/data.js` |
| Header, navigation, footer | `src/template.html` (once, for every page) |
| A page's title, its description for search engines, the menu | `src/site.json` |
| Colours, type, layout | `src/assets/css/site.css` |

Never edit `_site/`: it is rebuilt from `src/` each time.

### Publications and citation figures

All of these live in `src/assets/js/data.js`; comments in the file describe
each field. Change a figure there and every page that shows it follows: the
counts of works and articles, citations, h-index and i10-index, the chart, the
archive, the search, and the lists on the Home, Research and PI pages.

- **A new paper**: copy an entry in `publications`, give it a unique `id`, and
  fill in the fields. `themes`, `ions` and `lines` decide where it appears.
  `featured: true` lists it under Selected works on the PI page. Use `null`
  for a citation count you don't have.
- **Citation figures**: update `metrics` and its `snapshot` label (for example
  "June 2027"), and each paper's `cites`.
- **Projects**: entries in `projects` feed the timeline on the Research page
  and the funding table on the PI page. Dates are `"YYYY-MM"`; `null` means
  open-ended.

### Office hours

`officeHours.tracks` in `data.js` sets the weekly windows in Uppsala time
(`weekday` 1 is Monday). The clock, the next-window line, the week grid, the
date picker and the calendar reminder follow them. Add holidays so that those
dates are skipped:

```js
breaks: [{ from: "2026-12-21", to: "2027-01-08", label: "winter break" }],
```

### The meeting request form

The form on the Office hours page can send requests straight to an inbox,
through the free form service [Web3Forms](https://web3forms.com):

1. On web3forms.com, choose **Create your Access Key** and enter the email
   address that should receive the requests. The key arrives by email.
2. Paste it into `src/site.json`, at `contact_form` → `access_key`, and
   commit. The key is meant to be public; it only lets the form send to that
   address.
3. Once the site has republished, send a test request from the Office hours
   page, and check the inbox and its spam folder.

The email arrives from "AsfawLab website" with the request's subject, and
replying goes straight to the visitor. Visitors see a short note that their
name, address and message pass through Web3Forms. Without a key, or if the
service cannot be reached, the form prepares an email for the visitor's own
mail app instead, addressed to the email shown on the site.

### Portraits

People show their initials in a hexagon until a photo is added. Put a square
photo of at least 400 × 400 px in `src/assets/img/`, then place it inside the
person's hexagon:

```html
<span class="avatar"><img src="assets/img/monalisa-chakraborty.jpg" alt=""></span>
```

The PI page has a comment marking the spot; the Home and Team pages work the
same way.

### A new page

Write its content in `src/pages/<name>.html`, add it to `pages` in
`src/site.json`, and add a menu entry to `nav` if it should appear in the
header.

## Look at it on your own computer

With Python 3.8 or later:

```
python3 build.py
python3 -m http.server --directory _site 8000
```

and open http://localhost:8000. `python3 build.py --preview` also writes
`_preview/AsfawLab-preview.html`: every page in one file, to send to someone
for review.

## What the build adds when it publishes

The workflow passes the site's address to `build.py --base-url`, which adds:

- canonical links and a link-preview image (`assets/img/social.png`) for
  messaging apps and social networks;
- `sitemap.xml`, to submit in Google Search Console, and `robots.txt` when the
  site sits at the root of a domain;
- a 404 page that works at any address;
- "Updated" in the footer: the date of the last change.

## How the site behaves

- **Light and dark** follow the visitor's system until they choose with the
  moon/sun button.
- **Search**: the Search button, `/` or Ctrl/⌘+K finds pages, people, projects
  and publications.
- **Links into the archive** can carry filters, such as
  `publications.html?ion=Na&sort=cited`, or point at one work, such as
  `publications.html#pub-hassan2023raman`.
- **Meeting requests**: `office-hours.html?track=thesis&topic=…#request` opens
  the form filled in. With a Web3Forms key the request is sent to the inbox
  the key was made for; otherwise it becomes an email for the visitor's own
  mail app. Either way the visitor can save a calendar reminder marked as
  requested, not confirmed.
- **Without JavaScript** the text, static tables and contacts remain, and the
  parts drawn from `data.js` point to Google Scholar or email instead.
- **Privacy**: no cookies, no analytics, and nothing loaded from other sites.
  The theme choice and an unsent meeting request stay in the visitor's
  browser. A meeting request goes to Web3Forms only when the visitor presses
  Send message.

## Before going live

- Confirm the office-hour windows, and add holiday breaks.
- Add the Web3Forms access key, and send a test request.
- Add portraits, or keep the initials.
- Check that the contacts and phone numbers on the Office hours page are
  current.
- Refresh the citation figures in `data.js` when they change.

## Fonts

Archivo (Omnibus-Type) and STIX Two Text (The STIX Fonts Project), both under
the SIL Open Font License 1.1; the licence texts are in `src/assets/fonts/`.
