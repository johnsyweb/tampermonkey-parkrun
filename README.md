# Pete's parkrun userscripts

A collection of userscripts that enhance parkrun pages with extra statistics, visualisations, and challenges.

[![CI/CD](https://github.com/johnsyweb/tampermonkey-parkrun/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/johnsyweb/tampermonkey-parkrun/actions/workflows/ci-cd.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE.md)

These scripts work on parkrun event pages, parkrunner profiles, and results pages. Use them with any userscript manager, or as bookmarklets, to dig into results without leaving the parkrun site. When more than one all-results, results, or event-history panel is installed, a tab strip shows one at a time.

## Getting started

1. Install a userscript manager such as [Tampermonkey][tampermonkey], [Userscripts][userscripts], or [Violentmonkey][violentmonkey].
2. Browse the scripts on the microsite: [johnsy.com/tampermonkey-parkrun][microsite].
3. Open a script’s page and install via **Userscript (recommended)**, or use the bookmarklet instructions there.

Each script page includes a screenshot, install options, and first-time setup help. Bookmarklets can be dragged to the bookmarks bar or pasted as a bookmark URL.

## Help

Report bugs or request features via [GitHub Issues](https://github.com/johnsyweb/tampermonkey-parkrun/issues). See [CONTRIBUTING.md](CONTRIBUTING.md) for what to include. Script pages on the microsite link to support when `@supportURL` is set.

## Maintainers

Maintained by [Pete Johns (@johnsyweb)](https://github.com/johnsyweb). Contributions are welcome.

## Development status

Maintained. Userscript versions are bumped automatically on `main` by CI (`scripts/update-version.js`). The package version is `1.0.0`. Dependency updates are owned by [Mend Renovate][renovate] via [johnsyweb/renovate-config][renovate-config] (see [ADR 0002](docs/adr/0002-renovate-for-dependency-updates.md)). The aube version pinned in `mise.toml` and in `package.json` (`packageManager`) is bumped together in a single `renovate/aube` PR, so the two cannot drift apart.

## Local development

This project uses [mise][mise] for tools and [aube][aube] for packages (`aube-lock.yaml`, paranoid mode — [ADR 0001](docs/adr/0001-aube-paranoid-package-manager.md)). The Jekyll microsite under `docs/` still uses Bundler.

Prerequisites: [mise][mise], and [Docker][docker] for the overdue-marker check (`./script/todos`).

```bash
mise run bootstrap   # install tools, frozen npm tree, and docs gems
mise run setup       # bootstrap and build generated scripts
mise tasks           # list available tasks
```

Tool versions (Ruby for Jekyll, Node and aube) are pinned in `mise.toml`.

Common commands:

| Task | Command |
|------|---------|
| Frozen install | `aube ci` |
| Within-range bumps | `mise run update-deps` |
| Run a script | `aube run build:scripts` |
| Run tests | `aube test` |
| Check page metadata (og:url matches canonical; description length) | `aube run docs:metadata` |
| Fail on overdue TODOs (older than 7 days, via [glyptodont][glyptodont]) | `./script/todos` |
| Full local CI | `mise run cibuild` |
| One-off CLI tool | `aubx <pkg>` |

`mise` tasks: `bootstrap`, `setup`, `update`, `update-deps`, `build`, `server`, `test`, `screenshots`, `preview`, `docs-check`, `cibuild`.

Source lives in `src/`. Default build uses Babel. Scripts that share `lib/panel-host.js`, `lib/p-index-core.js`, or `lib/save-chart-image.js` are bundled with esbuild, as listed in `scripts/userscript-build.config.js`. Each userscript must have a microsite description sidecar at `src/{slug}.description.md` (required by CI). Keep each script's `@description` header between 120 and 160 characters: it becomes the page's meta description, and search engines flag shorter ones.

Screenshots are committed under `docs/images/` (parkrun blocks automated capture from GitHub Actions). Regenerate with `mise run screenshots -- <script-name>` or `--force` for all. `docs:build`, `docs:serve`, and CI use committed images only.

Preview a userscript in a browser (builds, opens `@screenshot-url`, injects the script):

```bash
mise run preview -- parkrun-charts
```

Serve the microsite locally:

```bash
mise run server
```

Visit http://localhost:4000/tampermonkey-parkrun/

Root `*.user.js` files are built from `src/`. `.gitattributes` uses the `ours` merge strategy for those outputs; after a merge or rebase run `mise run update`. Set `git config merge.ours.driver true` if needed.

Husky hooks: pre-commit runs format check, tests, and lint; pre-push runs CI and regenerates screenshots whose PNG or WebP thumbnail predates `src/<script>.user.js`, blocking the push until those images are committed.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Use conventional commits, keep changes focused, and run `mise run cibuild` before opening a pull request.

## Releasing

Push to `main` runs GitHub Actions CI/CD: audit, tests and lint, builds userscripts, updates `@version` fields via `scripts/update-version.js`, builds the Jekyll microsite from committed assets, and deploys to GitHub Pages. The version commit is pushed with the `parkrun-userscripts-version-bump` GitHub App so it can land on `main` under the required-check ruleset. Do not run `update-version` locally (it requires `CI`/`GITHUB_ACTIONS`).

## License

[MIT](LICENSE.md)

<!-- Links -->

[aube]: https://aube.jdx.dev/
[microsite]: https://www.johnsy.com/tampermonkey-parkrun/
[mise]: https://mise.jdx.dev/
[docker]: https://docs.docker.com/get-docker/
[glyptodont]: https://github.com/johnsyweb/glyptodont
[renovate]: https://docs.renovatebot.com/
[renovate-config]: https://github.com/johnsyweb/renovate-config
[tampermonkey]: https://www.tampermonkey.net/
[userscripts]: https://apps.apple.com/app/userscripts/id1463298887
[violentmonkey]: https://violentmonkey.github.io/

## Dependency audit

Dependencies are audited on every pull request and push to `main`, and weekly by the [`aube-audit`](.github/workflows/aube-audit.yml) workflow.

When a security fix is too new for `minimumReleaseAge`, add that release to `minimumReleaseAgeExclude` in [`aube-workspace.yaml`](aube-workspace.yaml) and mark the temporary exclusion with a removal comment. [glyptodont][glyptodont] fails CI and `./script/todos` once that marker is more than seven days old, so the exclusion is removed after the release has aged out.
