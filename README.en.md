# Ankia-Theme-Modified
This repository is forked from: [https://github.com/dvai/Ankia-Theme](https://github.com/dvai/Ankia-Theme).
Please refer to the above link for the original documentation and usage instructions.
Based on the original repository, this repository has added new features, made adjustments, optimized user experience, and fixed existing bugs. The detailed updates are as follows:

## New Features
1. Added falling petal effects that switch with different seasons.
2. Added social links for CSDN Blog homepage and Gitee homepage.
3. Added a calendar module that displays real-time date, weekday, lunar calendar, and holiday information; official holidays are highlighted in red.
4. Added random ancient poem: a random poem line is displayed on each refresh.
5. Footer now shows precise website uptime, with an option to switch to rough display mode.
6. Added article sharing: click to automatically copy the URL, with QR code support for mobile access.
7. Archive page now shows post excerpts, with a toggle to show/hide excerpts.
8. Added image zoom and preview functionality.

## Adjustments
1. Moved "Shuoshuo" (Moments) to the top navigation bar.
2. Hid category attributes.
3. Blog post publish time now shows exact date and time.
4. Renamed "Urge Update" function to "Charge".
5. Homepage displays all tags and supports tag search.

## Optimizations
1. Avatar and background can now use cloud storage external links for faster loading.
2. Recommended reading section will not display when empty, even if enabled.
3. If a post already has an excerpt, republishing will no longer auto-generate and overwrite it.
4. Added scrolling for blogger info and menu cards on small screens to prevent overflow.
5. Added template alias settings for easier customization of blog post endpoints.

## Bug Fixes
1. Fixed console error caused by forced word count display when the word count element does not exist.
2. Fixed issue where code notes could not be copied directly.


## Importing into Trilium / Rebuilding the Package

`dist/Ankia-Theme.zip` in this repository is a Trilium-importable release package (not a plain source archive). Importing it creates a "我的博客" note tree at the target location, including Home, Moments, Categories, Recommended Reading, DIY Navigation, Tags, Unpublished, and the hidden `Ankia-Theme` subtree, together with offline Live2D, lunar calendar, Prism, and default assets.

- In Trilium, right-click the target parent note → Import → select `dist/Ankia-Theme.zip`.
- Rebuild the release package after editing the theme sources:

```bash
node scripts/build-release.js
```

The build script reads `src/Ankia-Theme.ejs`, `src/Ankia-Theme.min.css`, `src/Ankia-Theme.min.js`, `src/toc_item.ejs`, `src/blogStateChange.js`, and the offline assets under `src/assets/`, then generates a Trilium note archive with `!!!meta.json`. Live2D, lunar calendar, and QR code attachments are resolved by attachment title at render time, so they keep working after Trilium reassigns attachment IDs during import.

### Theme Configuration

Site settings are stored as labels on the root "我的博客" note:

- Basic info: `siteName`, `bloggerName`, `motto`, `blogStartTime`, `shareDescription`, `siteKeywords`, `blogUrl`, `announcement`.
- Umami visitor analytics: set `umamiBaseUrl`, `umamiWebsiteId`, and `umamiToken`. If any of them is empty, the homepage visitor card, the navigation entry, the visitor stats page, and the analytics script are hidden automatically.
- Twikoo comments: add the `enableTwikoo` label and set `envId` to your Twikoo service URL. The message board note already has the `showComments` label.
- Friend links: edit the JSON content of the "友链" note under DIY Navigation, and maintain `notes`, `myTitle`, `myLink`, `myImg`, and `myDes` on that note.
