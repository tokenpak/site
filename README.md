# tokenpak/site

Source of the TokenPak public marketing website at `tokenpak.ai`.

This repo is the fifth public surface in the TokenPak topology. It is **marketing-first**: the homepage, `/open-source`, `/releases`, `/product`, and `/about` live here. Protocol specs, API docs, and operational guides live in `tokenpak/docs` and publish at `docs.tokenpak.ai`.

## Stack

- [Astro](https://astro.build/) (static output)
- [Tailwind CSS](https://tailwindcss.com/) with the project's brand tokens
- TypeScript
- GitHub Pages (custom domain: `tokenpak.ai`)

## Local development

Use Node 20 and run `npm ci` followed by `npm run dev`. Run `npm run build` to validate the manifests, run the test suites and generate the static site in `dist/`. Use `npm run preview` to inspect the production build over HTTP. The site uses root-relative paths.

## Homepage data

The homepage uses the original box artwork in `src/assets/tokenpak.png`. The label and demo link both open a four-step checkout debugging example. Visitors can compare cache states, simulate a detected credential, try a request limit and inspect a sample receipt. The comparison link carries the selected cache state into the calculator. The browser does not inspect real chats, write a Pak or call a model provider.

The demo, roadmap and status line example use the published release list in `src/lib/releases.ts` to label v1.38 as a preview until the stable 1.38.0 release appears. The [release log](https://github.com/tokenpak/tokenpak/blob/main/docs/release-log/v1.38.0.md) describes the handoff check and approval rules. Automatic recall remains a roadmap goal.

Selecting a client in the integration strip opens its setup instructions. The setup picker defaults to an offline demo and supports direct links to `#offline`, `#claude`, `#codex`, `#antigravity` and `#gemini`. Without JavaScript the page shows every step and command. The font, artwork and icons ship with the site.

The release archive reads `data/releases.json`. Integration links and launch commands use `src/lib/clients.ts`, `data/docs-links.json` and the public package name in `data/product-config.json`.

After a build, run `npm run preview`. In another terminal run `node scripts/check-journey.mjs http://127.0.0.1:4321/` using the preview address. The test uses Playwright with Chromium, Firefox and WebKit. To install the browsers, run `npx playwright install chromium firefox webkit`.

The session comparison uses TokenPak 1.37.0 and Claude Fable 5.2. On December 21, 2026 the [current models](https://platform.claude.com/docs/en/models/overview) and [standard global text prices](https://platform.claude.com/docs/en/about-claude/pricing) matched the CLI catalog for this model. Per million tokens the example uses $8 input, $40 output, $10 for a five-minute cache write and $0.20 for a cache read.

Before refreshing the example, confirm a current model and exact catalog rates. Rerun both commands with the same release and default settings. If the model or prices become obsolete, refresh the example or withdraw it until verified.

```sh
tokenpak reroute simulate --model claude-fable-5-2 --history-tokens 80000 --cache warm --json
tokenpak reroute simulate --model claude-fable-5-2 --history-tokens 80000 --cache expired --json
```

In `src/lib/session-example.ts`, use `turn_curve[].continue_cum_usd` for each cache state and confirm that the two `cold_start_cum_usd` arrays still match before updating the shared fresh-session estimates. The demo uses both first-message rows. Keep the warm-cache estimate below the handoff estimate, and the demo limit between the handoff and expired-cache estimates. Check the model, token assumptions, version label, break-even message and all eight steps of the slider. These are example costs for one workload.

## Contributing

This site follows strict, governed rules covering stack, information architecture, components, motion, SEO, accessibility, public-trust, brand tokens (color, typography, spacing, motion), and messaging (voice, CTAs, tier-vs-package naming).

Because those visual and editorial rules are tightly enforced, **external contributors: please open an issue first** to discuss any change before opening a PR.

### Commit + PR rules

- Branches: `feat/<kebab>` (no `fix/`, `chore/` in Phase 1).
- Commits: imperative mood, `site: <verb> <noun>`.
- Author and committer identity: **`tokenpak <hello@tokenpak.ai>`** (lowercase). Pre-push hook enforces.
- No `--no-verify`, ever. No force-push to `main`. Squash-merge via PR only.

## Public surfaces

| Surface | Purpose | Lives in |
|---|---|---|
| `tokenpak.ai` | Marketing and product site | this repo |
| `docs.tokenpak.ai` | Docs, protocol, operations | `tokenpak/docs` |
| `github.com/tokenpak/tokenpak` | OSS package and proxy | `tokenpak/tokenpak` |
| `github.com/tokenpak/registry` | Adapter + schema registry | `tokenpak/registry` |
| `github.com/tokenpak/site` | This repo | — |

## License

Apache 2.0. See [LICENSE](LICENSE).
