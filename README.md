# Elsewhere

Fictional news from a parallel universe. Real events are discovered, then rewritten as original dispatches. Astro only presents the files.

`tanit-cli` must be on `PATH`. Model presets live in `config/models.json`.

```bash
npm install
npm run smoke
```

`npm run smoke` discovers a few sources, writes one brief article, generates an illustration, a narration, and a four-second picture, then builds `dist/`. Upload that directory to FTP.

One article from a URL:

```bash
npm run from-url -- --url https://example.com/story --angle "A weekly exchange of ordinary goods" --media
```

An angle that asks for a real person to be arrested or jailed is dropped.

```bash
npm run dev
npm run build
npm run preview
```

`ELSEWHERE_SITE` sets the public origin used in RSS. `ELSEWHERE_BASE` sets a subdirectory prefix (`/paper/`) when the host does not serve the site from the domain root.
