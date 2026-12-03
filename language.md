# Language

Text generation does not read `tanit-cli` stdout. polymech-lang and this pipeline call a loopback `tanit-cli llm agent --serve` and read `POST /v1/chat/completions`.

- polymech-lang `pm-lang run` posts the resolved prompt and uses `choices[0].message.content`.
- Elsewhere writes each article with `pm-lang run templates/article.md` and its picture, narration, and clip with `pm-lang render templates/broadcast.md --run`. Files land under `public/media/YYYY/MM/<slug>/`.
- Discovery, selection, and review still call that same server directly. `PM_LANG_TANIT_URL` defaults to `http://127.0.0.1:8097`. `PM_LANG_TANIT_KEY` defaults to `pm-lang-local`.
