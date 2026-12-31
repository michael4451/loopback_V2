# Loopback

An offline course with interactive labs: networking, TCP/IP, HTTPS, building and hosting websites, AWS and Oracle Cloud, and cyber security. Plain HTML, CSS and JavaScript. No build step, no tracking, no dependencies.

## Publish on GitHub Pages
1. Push this folder to a repository, with `index.html` at the top level.
2. In the repository: **Settings → Pages → Deploy from a branch → `main` / `(root)` → Save**.
3. Open `https://YOURNAME.github.io/REPOSITORY/` after about a minute.

## Install on iPad
Open the site in Safari, tap **Share → Add to Home Screen**, then open it once from the new icon while online. After "Ready to use offline" appears, it works without internet.

## Change it
- Lessons: `js/content/m1.js`, `m2.js`, `m3.js`. In each quiz question, the first option is the correct one; the app shuffles them.
- Tools: `js/tools/`. Glossary, ports and commands: `js/content/reference.js`.
- After any change, run `node scripts/build-sw.mjs`. It updates the offline file list and version, so installed copies get the update.
- Run locally: `python3 -m http.server 8000`, then open `http://localhost:8000`.

Fonts: IBM Plex, SIL Open Font License (`fonts/LICENSE.txt`).
