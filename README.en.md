# Ankia-Theme-Modified

A modified Trilium / TriliumNext blog sharing theme based on [dvai/Ankia-Theme](https://github.com/dvai/Ankia-Theme). It rebuilds the homepage into a dark, tech-style dashboard and adds an offline Live2D mascot, offline lunar calendar, in-page Umami analytics, responsive mobile layouts, and a ready-to-import Trilium ZIP release package.

- Gitee repository (main): <https://gitee.com/qingyao-code/Ankia-Theme-Modified>
- GitHub mirror: <https://github.com/qingyao-code/Ankia-Theme-Modified> (automatically synced from Gitee)
- Importable release package: [`dist/Ankia-Theme-Modify.zip`](dist/Ankia-Theme-Modify.zip)

> The templates, scripts, and release package in this repository have been sanitized: they contain no personal site verification codes, Umami share tokens, Twikoo environment URLs, or private backend addresses. Fill those in through labels on your own 「我的博客」 root note after importing.

## Features

### Desktop

- Dark, tech-oriented dashboard with a responsive multi-column layout: articles and posts occupy the main column, while navigation and secondary cards live in the sidebar.
- Homepage modules: article cards, latest posts (说说), all tags (grouped by letter, with alphabet navigation, tag search, and clear), publishing heatmap, calendar (Gregorian + lunar + solar terms/festivals on the day), visitors card, recommended reading, Weibo hot search Top 10, announcement, latest comments, and friends links.
- Seasonal floating petals: sakura in spring, lotus in summer, maple leaves in autumn, and snow in winter, with distinct shapes and colors.
- Topbar search on both desktop and mobile, powered by the Trilium share API. Clicking outside or clearing the input closes the result panel; refocusing the input with an existing query reopens it.
- Article page: TOC, Prism syntax highlighting, Viewer.js image viewer, share QR code, reading time/views/word count/date, pinned marker, comments, and reward QR codes.
- Archive page reads visible notes under 「首页」 automatically and supports showing/hiding summaries.
- Friends page renders JSON data as cards; missing or broken avatars fall back to the first character of the name.
- Message board uses Twikoo and keeps the original theme's Twikoo styling.
- In-site Umami analytics page: calls the Umami share API directly from the browser without an extra reverse proxy; includes period filters, trend chart, source/region (country/region/city)/browser/OS/device/page rankings, and a centered “More” modal.
- Offline assets: Live2D mascot (koharu / oh-my-live2d), lunar library, share QR code, Prism, and default images are stored as template attachments, not loaded from public CDNs.
- Tag cloud page: the homepage “全部标签 →” link and tag links lead to the tag page.

### Mobile

- Fully responsive layout for narrow screens across all pages.
- Topbar shows an online status dot with a breathing animation and a search control; the top-right button opens an overlay sidebar.
- Article and post cards place “view all articles” / “view all posts” actions at the bottom; the article action includes the same tag area as desktop.
- Footer uptime and copyright are centered, with Powered by and copyright split onto two lines on narrow screens.

### Configuration and packaging

- Site info, social links, feature switches, Twikoo, and Umami are configured through labels on the root note 「我的博客」.
- If any of the three Umami labels is empty, the homepage visitors card, navigation stats entry, and stats content are hidden automatically and the Umami script is not loaded.
- `scripts/build-release.js` generates a Trilium-importable package at `dist/Ankia-Theme-Modify.zip` containing `!!!meta.json`, the full note tree, and all offline attachments.
- `/wbhot` is an optional same-origin backend endpoint; without it, the Weibo hot search card has no data (see below).

## Repository layout

```text
Ankia-Theme-Modified/
├── src/
│   ├── Ankia-Theme.ejs          # Current production template
│   ├── Ankia-Theme.min.css      # Current production stylesheet
│   ├── Ankia-Theme.min.js       # Current production script
│   ├── toc_item.ejs             # Article TOC fragment
│   ├── blogStateChange.js       # Publish / unpublish automation script
│   └── assets/
│       ├── imgs/                # Default avatar, background, logo, reward QR images
│       ├── offline/             # Live2D mascot, lunar library, qrcode, etc.
│       └── vendor/              # Prism, article template HTML
├── scripts/
│   └── build-release.js         # Builds the Trilium import ZIP (no third-party deps)
├── dist/
│   └── Ankia-Theme-Modify.zip          # Ready-to-import release package
└── README.md / README.en.md
```

> Note: production uses `src/Ankia-Theme.min.css` and `src/Ankia-Theme.min.js`. The unminified `Ankia-Theme.css` / `Ankia-Theme.js` files left from the original project are legacy files and are not build inputs; modify the `.min.*` files for current behavior.

## Requirements

- TriliumNext / Trilium verified version: **0.109.0** (the release package uses `appVersion` `0.109.0` and its sharing template/EJS APIs). Older versions are not verified.
- A reachable Trilium sharing site (Share feature) serving as the blog frontend.
- For full visual/interactive behavior, the browser should be able to load these online resources:
  - `unpkg.com` (pinyin-pro)
  - `cdn.staticfile.org` (Font Awesome 4.7)
  - `npm.elemecdn.com` (LXGW WenKai Screen webfont)
  - `cdnjs.cloudflare.com` (Viewer.js 1.11.6)
  - `s4.zstatic.net` (Twikoo 1.6.44; the template loads this script unconditionally)
- Live2D mascot, lunar calendar, QR code, and Prism are bundled offline in the release package and do not depend on the CDNs above.

## Quick start: import the release package

1. Back up your Trilium database first. If your instance already has a share root (another note marked with `#shareRoot`), remove `#shareRoot` from the old root or import into a clean test database; a Trilium instance can only have one active share root.
2. In Trilium, right-click the target parent note (for example the root note or the parent of 「我的博客」) → **Import** → choose `dist/Ankia-Theme-Modify.zip`.
3. If the import dialog offers **Safe import**, uncheck it to avoid extra sanitization of EJS/HTML content.
4. After import you get a 「我的博客」 note tree. Its root note **already carries `#shareRoot`**; you do not need to add it manually.
5. Open the 「我的博客 → Ankia-Theme」 template note and confirm these relations:
   - `shareTemplate` → `Ankia-Theme.ejs` (the template note);
   - `shareCss` → `Ankia-Theme.min.css`;
   - `shareJs` → `Ankia-Theme.min.js`.
   A normal import restores these relations; do not delete or rename the theme subtree.
6. Fill in the site labels on 「我的博客」 (at minimum `siteName`, `bloggerName`, `blogUrl`), save, and check the homepage, an article page, archive, friends, and message board on the share site.
7. For comments, analytics, etc., continue with the labels in “Configuration”.

> The package also includes an in-app 「使用说明」 note as a post-import checklist.

## Note tree structure (do not reorder or remove these notes)

The template reads homepage modules by visible child index. The first six visible children of 「我的博客」 must stay in this order:

| Index | Title | Purpose |
|---|---|---|
| `[0]` | 说说 | Homepage posts and `recentActivity` page |
| `[1]` | 文章分类 | Category notes container; category menu is hidden but structure is kept |
| `[2]` | 推荐阅读 | Homepage recommended reading uses its first 3 visible children |
| `[3]` | DIY导航栏 | Navigation pages: archive, message board, friends, about, stats, and hidden tag cloud |
| `[4]` | 标签 | Tag notes container (`blogTag` notes) |
| `[5]` | 首页 | Article timeline root (`#timeLineRoot`); archive and search use it as root |

Hidden notes under the root:

- `未发表`: unpublished articles moved here by the script; carries `#unpublishedRoot` and `#shareHiddenFromTree`.
- `Ankia-Theme`: theme subtree containing `Ankia-Theme.ejs`, `Ankia-Theme.min.css`, `Ankia-Theme.min.js`, `toc_item`, `blogStateChange`, `博文模板`, the `imgs` folder, and offline attachments. Do not rename or delete notes inside it.

Pages under 「DIY导航栏」:

| Title | Labels | Purpose |
|---|---|---|
| 归档 | `categoryName=归档`, `shareAlias=timeline` | Automatically lists homepage articles with a summary toggle |
| 留言板 | `categoryName=留言板`, `shareAlias=messageBoard`, `showComments` | Loads Twikoo below the note (requires `enableTwikoo` + `envId`) |
| 友链 | `categoryName=友链`, `shareAlias=fLinks` | JSON-driven friends page, see below |
| 关于 | `categoryName=关于`, `shareAlias=about` | Edit the note content directly |
| 访客统计 | `categoryName=访客统计`, `shareAlias=stats` | Shown only when all three Umami labels are filled |
| 标签云 | `categoryName=标签云`, `shareAlias=tagCloud`, `shareHiddenFromTree` | Hidden from navigation; reached from homepage “全部标签” |

The navigation supports a second level: add visible children under a visible child of 「DIY导航栏」 to create a dropdown; add a `shareExternalLink` label with a full URL to open an item in a new tab.

## Configuration

All labels below go on the root note 「我的博客」 as Trilium **Label** attributes.

### 1. Basic site info

| Label | Example | Description |
|---|---|---|
| `siteName` | `My Blog` | Browser title and footer site name |
| `bloggerName` | `Rabbit` | Blogger name in the sidebar |
| `motto` | `Notes, sharing, tinkering.` | Blogger tagline |
| `blogStartTime` | `2024-01-01T00:00` | Site start time for footer uptime; format `YYYY-MM-DDTHH:mm` |
| `showDetailTime` | `true` | When `true`, footer shows precise uptime (days/hours/minutes/seconds); otherwise rough days |
| `shareDescription` | `A place for tech and life notes` | Share/SEO description |
| `siteKeywords` | `blog,tech,life` | SEO keywords |
| `blogUrl` | `https://blog.example.com` | Full site URL for canonical/RSS/SEO; no trailing slash |
| `announcement` | `Welcome to my blog` | Sidebar announcement card; leave empty to hide content |

### 2. Avatar, background, and logo

- By default the theme uses image notes under `Ankia-Theme → imgs`: `博主头像`, `主页背景`, `博客logo`, linked by root relations `bloggerAvatar` and `homepageBG` (already configured in the package).
- To use your own images: right-click the corresponding image note (`博主头像` / `主页背景` / `博客logo`) → **Upload new revision**, keeping the note title and relation unchanged.
- Alternatively, add a real label `bloggerAvatar` or `homepageBG` on 「我的博客」 with an image URL. When present, the external URL takes precedence; remove the label to return to the attachment image.

### 3. Social links

These labels show their icon/link only when non-empty; omit or leave blank for unused ones:

`githubLink`, `GiteeLink`, `RSSLink`, `zhihuLink`, `sspaiLink`, `netEaseCloudLink`, `bilibiliLink`, `doubanLink`, `telegramLink`, `mailLink`, `CSDNLink`.

### 4. Feature switches

| Label | Description |
|---|---|
| `enablePersonalDynamic` | Show the homepage posts card and `recentActivity` entry; requires visible content under 「说说」 |
| `enableRecommendedReading` | Show homepage recommended reading from the first 3 visible children of 「推荐阅读」 (hidden if empty) |
| `enableCalendar` | Show homepage calendar (Gregorian + offline lunar + solar terms/festivals on the day) |
| `enableTwikoo` | Enable Twikoo comments; requires `envId` |
| `disableLatestCommentPane` | When set, hides the homepage “latest comments” card while Twikoo is enabled |
| `enableVisitors` | Show article views (uses Twikoo `twikoo_visitors`; requires Twikoo enabled) |
| `enableReward` | Enable article rewards; each article also needs `showReward` |

### 5. Twikoo comments

| Label | Example | Description |
|---|---|---|
| `enableTwikoo` | `true` | Switch (presence enables it; use `true` as value) |
| `envId` | `https://twikoo.example.com` or cloud env ID | Twikoo service address; empty disables comments |
| `disableLatestCommentPane` | `true` | Presence hides the homepage latest comments card |
| `enableVisitors` | `true` | Show article view counts; requires Twikoo |

Add `showComments` to any page/article that should show comments (the message board and article template include it by default). The template loads Twikoo from `https://s4.zstatic.net/npm/twikoo@1.6.44/dist/twikoo.min.js`.

### 6. Umami analytics

Fill in all three labels on 「我的博客」; analytics is enabled only when **all three are non-empty**:

| Label | Example | Description |
|---|---|---|
| `umamiBaseUrl` | `https://umami.example.com` | Umami base URL without trailing slash; used for `/script.js` and the share API |
| `umamiWebsiteId` | `xxxxxxxx-xxxx-...` | Website ID |
| `umamiToken` | `share token` | Umami share API token (not your account password) |

Behavior:

- If any of the three is empty: no Umami script is emitted, the homepage visitors card is hidden, the navigation 「访客统计」 entry is hidden, and the stats page content is not shown.
- When all three are filled, the template fetches data directly from `umamiBaseUrl` in the browser (no extra PHP/Node proxy). Therefore:
  - your Umami version must support the share API and you need a share link/token;
  - Umami must allow CORS from your blog domain;
  - both the blog and Umami must be reachable by visitors' browsers.
- The stats page mirrors Umami's UI language switch, period filters, source/region/browser/OS/device/page rankings, and “More” modal. The UI language switch only changes display text, not the data source.

### 7. Rewards

- Root note: `enableReward` (presence enables it) with relations `wechatPay` and `aliPay` pointing to the WeChat and Alipay QR image notes (the package points them to `imgs/微信收款码` and `imgs/支付宝收款码`).
- Each article that should show rewards needs `showReward` (the article template includes it by default).
- To replace QR codes: right-click `Ankia-Theme → imgs → 微信收款码` or `支付宝收款码` → upload a new revision and keep the titles; or point `wechatPay` / `aliPay` relations to your own image notes.

### 8. Weibo hot search (optional)

The homepage hot search card requests the same-origin endpoint `GET /wbhot`, expecting:

```json
{
  "data": [
    { "Ranking": 1, "Title": "Topic title", "Hot": "1234567", "Link": "https://..." }
  ]
}
```

The frontend renders the first 10 entries. The backend is not part of this repository:

- If you deploy a service on your blog domain returning this format (for example a reverse proxy to your own Flask service), the card renders automatically.
- Without it, the card stays at its placeholder and may log a console error without blocking the page. If unused, hide `#wbHotCard` in the template or remove that block when deploying.

## Writing articles and maintaining content

### 1. Creating an article

Create a child note in Trilium using **「博文模板」** in the theme subtree (or duplicate an existing published article), then set these labels:

| Label | Type | Example | Description |
|---|---|---|---|
| `date` | text | `2026-12-29T20:00` | Publish date/time in `YYYY-MM-DDTHH:mm`; used for sorting and display |
| `summary` | text | `Article summary...` | Summary; if empty when publishing, `blogStateChange` generates a plain-text summary |
| `tags` | multi-value | `tech`, `Trilium` | Tags; on publish the script creates `blogTag` notes under 「标签」 with `shareAlias=tag_<tag>` |
| `category` | single | `tech` | Category name; must match a category note's `categoryName` |
| `headerImage` | text | `https://...` | Article header image (reserved by the template) |
| `publish` | boolean/text | `true` / `false` | Publish switch; changing it triggers `blogStateChange` |
| `showComments` | boolean/text | `true` | Show Twikoo comments on the article |
| `showReward` | boolean/text | `true` | Show reward QR codes (requires root `enableReward`) |
| `showShare` | boolean/text | `true` | Show share button/QR code (add if needed) |
| `blogPostTop` | boolean/text | `true` | Pin at the top of the homepage |
| `shareAlias` | text | `my-first-post` | Optional custom URL slug; defaults to note ID. Must be unique site-wide |

### 2. Preparing categories

Create category notes under 「文章分类」 and add `categoryName=<name>` (for example `categoryName=tech`). On publish the script looks up a category note matching `category`; **if no matching `categoryName` exists, the publish script throws and the article is not moved**. Category notes can use `sorted=date` and `sortDirection=desc`.

The 「说说」 root note itself carries `categoryName=说说`, so notes with `category=说说` are moved under 「说说」 and skipped from the 「首页」 article timeline.

### 3. Publish / unpublish flow

The `blogStateChange` script runs on attribute changes through the template's `runOnAttributeChange` relation:

- **Publish** (`publish=true`):
  1. Generates a plain-text `summary` from the body if missing;
  2. Moves the article under 「首页」 (`#timeLineRoot`), skipped for `category=说说`;
  3. Also attaches it under the category note matching `category`;
  4. Creates/reuses `blogTag` notes under 「标签」 and attaches the article to those tag notes.
- **Unpublish** (`publish=false`): removes the article from 「首页」, category, and tag notes, and moves it to 「未发表」 (`#unpublishedRoot`). Setting `true` again restores it.

Notes:

- Create the matching category note before publishing.
- Do not manually place an article in the wrong location and only edit other attributes; the automation relies on `publish` changes.
- Pinning, sorting, and homepage card limits are read by the template; refresh the share page after changes.

### 4. Posts (说说)

Create child notes under 「说说」 (short text or images), add a `date` label (`YYYY-MM-DDTHH:mm`), and publish as needed. The homepage shows the latest visible children of 「说说」; click the card title to open the `recentActivity` page. Posts with `category=说说` do not appear in the article timeline.

### 5. Tags and tag cloud

- On publish, the script maintains tag notes under 「标签」: each has `blogTag=<tag>` and `shareAlias=tag_<tag>`.
- Manual tag: create a note under 「标签」 with the tag as title, set `blogTag=<tag>` and `shareAlias=tag_<tag>`, then attach articles as visible children (the visible child count is used as article count).
- The homepage “全部标签” area supports letter grouping, alphabet navigation, tag search, and clear; “全部 →” opens the hidden `标签云` page (`shareAlias=tagCloud`).

### 6. Recommended reading

Add notes under 「推荐阅读」 (the first 3 visible children are used) and add `enableRecommendedReading` on 「我的博客」. The card is hidden when there are no children.

### 7. Archive page

「DIY导航栏 → 归档」 automatically reads all visible children of 「首页」, displays them by `date`, and provides a summary show/hide toggle. No manual list is needed.

### 8. Friends page

Open 「DIY导航栏 → 友链」 and edit its content as JSON (code/JSON note type) with a structure like this; each key is a friend link, while `myTitle`/`myLink`/`myImg`/`myDes` describe your own card at the bottom:

```json
{
  "Example": { "title": "Example Blog", "link": "https://example.com/", "img": "https://example.com/avatar.png", "des": "An example site" },
  "Another": { "title": "Another Friend", "link": "https://another.example.com/", "img": "", "des": "Short note" }
}
```

- If an avatar URL is empty or fails to load, the page falls back to the first character of the name instead of a broken image.
- The page strips whitespace from the JSON before parsing; keep values free of extra spaces and use valid JSON (no comments/trailing commas).
- Labels on 「DIY导航栏 → 友链」 itself (`notes`, `myTitle`, `myLink`, `myImg`, `myDes`) control the bottom declaration / my link / format section; edit as needed.

### 9. Message board

「DIY导航栏 → 留言板」 includes `showComments` by default. Once `enableTwikoo` + `envId` are configured, Twikoo loads below it using the original theme's Twikoo styling. Edit the note body to change the welcome text.

### 10. About page

Edit the content of 「DIY导航栏 → 关于」 directly (text, links, images); its `shareAlias=about` controls the entry URL.

### 11. Custom navigation

Add/reorder visible children under 「DIY导航栏」 freely. A navigation item usually needs:

- `categoryName`: template page type (`归档`, `留言板`, `友链`, `关于`, `访客统计`, `标签云`) or page title;
- `shareAlias`: URL slug such as `timeline`, `messageBoard`, `fLinks`, `about`, `stats`, `tagCloud`;
- `iconClass`: a Boxicons class such as `bx bx-archive`;
- `shareExternalLink=<full URL>` for external links.

### 12. Tag cloud page

The package includes a hidden `标签云` page (`categoryName=标签云`, `shareAlias=tagCloud`, `shareHiddenFromTree`). It does not appear in the navigation and is reached from the homepage “全部 →” link. Remove `shareHiddenFromTree` only if you want it listed.

## Editing source and rebuilding the package

### Source map

| File | Purpose |
|---|---|
| `src/Ankia-Theme.ejs` | Page template (homepage, article, archive, friends, message board, about, stats, tag cloud branches) |
| `src/Ankia-Theme.min.css` | Site styles (desktop + mobile responsive) |
| `src/Ankia-Theme.min.js` | Interaction script (search, Live2D mascot, calendar, seasonal petals, sharing, Umami fetch, heatmap, etc.) |
| `src/toc_item.ejs` | Article TOC fragment |
| `src/blogStateChange.js` | Publish/unpublish automation script |
| `src/assets/**` | Default images, offline Live2D/lunar/qrcode, Prism, template HTML |

### Rebuild the import package

Requires Node.js (18+ recommended; the builder uses only Node built-in modules, no `npm install`):

```bash
node scripts/build-release.js
```

The script reads `src/` assets and regenerates `dist/Ankia-Theme-Modify.zip`, validating attachment completeness and relation targets. Import the result into a clean Trilium test instance to verify.

### Syncing template/CSS/JS changes to a live site

A live Trilium site uses the contents of the template note, `shareCss`, and `shareJs`; it does not read files from this repository automatically. To update:

1. Open the corresponding notes (`Ankia-Theme.ejs`, `Ankia-Theme.min.css`, `Ankia-Theme.min.js`, `toc_item`, `blogStateChange`) and overwrite their content; or
2. Import `dist/Ankia-Theme-Modify.zip` into a test instance and sync after verification.

The template currently uses `?v=20261229` as the static asset version query. If you overwrite live CSS/JS content, bump that version (or hard-refresh) so visitors do not keep loading cached old files.

### Offline attachment titles

Attachment titles inside the package must match the candidate titles used by `_ankAttUrl` in the EJS template, otherwise the Live2D mascot or lunar library falls back to missing attachments:

- `ankia-l2d-lunar.min.js`
- `ankia-l2d-lib.mjs`
- `ankia-l2d-koharu.model.json`
- `ankia-l2d-koharu.physics.json`
- `ankia-l2d-koharu.moc`
- `ankia-l2d-texture_00.png`
- `ankia-l2d-idle.mtn`, `ankia-l2d-01.mtn` … `ankia-l2d-09.mtn`

Do not rename these titles when uploading attachments manually.

## Troubleshooting

**1. No styles / broken layout after import**
Make sure you imported the full `dist/Ankia-Theme-Modify.zip`, the 「我的博客」 root has `#shareRoot`, and the `Ankia-Theme` template note's `shareTemplate`, `shareCss`, and `shareJs` relations point to the right notes. Remove `#shareRoot` from any previous share root. Also make sure Safe import was disabled.

**2. Live2D mascot, lunar calendar, or QR code missing**
Verify all attachments exist in the theme subtree with unmodified titles (see “Offline attachment titles”). The mascot and lunar modules should not depend on public CDNs. If the console reports attachment 404s, re-import the package and clear the browser cache.

**3. Topbar search returns nothing**
Search calls the Trilium share API `/api/notes?search=<q>&ancestorNoteId=<首页 ID>` and only searches shared notes under 「首页」. Make sure articles are published and moved under 「首页」 and the root has `shareRoot`. Clicking outside or clearing the input closes the panel; refocusing with a query reopens it.

**4. Analytics page or homepage visitors card missing**
Check that all three labels on 「我的博客」 — `umamiBaseUrl`, `umamiWebsiteId`, `umamiToken` — are non-empty; any empty value hides everything. Also verify `umamiBaseUrl` is reachable from the browser, the share token is valid, and Umami allows CORS.

**5. Comments / latest comments missing**
Check `enableTwikoo` and `envId`; pages/articles that should show comments need `showComments`. If the homepage latest comments card is missing while Twikoo works, make sure `disableLatestCommentPane` is not set and the Twikoo script CDN is reachable. Article view counts also need `enableVisitors`.

**6. Reward QR codes missing or not updating**
The root needs `enableReward`, the article needs `showReward`, and root relations `wechatPay` / `aliPay` must point to existing image notes. To replace images, upload a new revision while keeping the titles `微信收款码` / `支付宝收款码`.

**7. Friends page empty or JSON error**
Make sure the note content is a valid JSON object and each entry has `title`, `link`, `img`, `des`; no comments or trailing commas. Broken avatars fall back to the first character automatically.

**8. Published article does not appear on homepage/category**
Make sure a category note exists with `categoryName` equal to the article's `category`; make sure `publish` changed from `false` to `true` so `blogStateChange` ran; if not, check the `博文模板` still has the `runOnAttributeChange` relation.

**9. Weibo hot search card is blank**
The theme repository does not include a `/wbhot` backend. Deploy a same-origin endpoint on your blog domain returning `{"data":[...]}` with fields `Ranking`, `Title`, `Hot`, `Link`. If you do not need it, hide `#wbHotCard`; other modules are unaffected.

**10. CSS/JS changes do not show on the live site**
A live site does not read repository files; sync changes into the corresponding Trilium note contents. Also, with the same `?v=20261229` query, browsers may serve cached old files; bump the version parameter and refresh.

## Credits and license

- Original theme: [dvai/Ankia-Theme](https://github.com/dvai/Ankia-Theme) (Apache-2.0, © 东东).
- This is a modified version distributed under the original repository license. Third-party assets (oh-my-live2d, koharu model, lunar-javascript, qrcodejs, PrismJS, Viewer.js, Twikoo, etc.) remain under their respective licenses.
- Do not commit your personal Twikoo `envId`, Umami token, site verification codes, private backend URLs, or other sensitive configuration to public repositories or release packages.