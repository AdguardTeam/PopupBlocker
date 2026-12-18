# DEPLOYMENT.md

Production deployment reference for Popup Blocker by AdGuard userscript
artifacts.

## Table Of Contents

- [Deployment Model](#deployment-model)
- [Release Channels](#release-channels)
- [Deployment Artifacts](#deployment-artifacts)
- [Options Page Deployment](#options-page-deployment)
- [Environment Variables](#environment-variables)
- [Infrastructure Dependencies](#infrastructure-dependencies)
- [External Integrations](#external-integrations)
- [Error Reporting](#error-reporting)
- [Logging](#logging)
- [Health Checks](#health-checks)
- [Security Notes](#security-notes)
- [Related Documentation](#related-documentation)

## Deployment Model

Popup Blocker has no long-running production server. Production consists of
static userscript files published to `userscripts.adtidy.org` and executed by
userscript hosts or AdGuard for Windows. It also includes the options page — a
static site served by GitHub Pages at `https://popupblocker.adguard.com` (see
[Options Page Deployment](#options-page-deployment)).

Deployment is handled by GitHub Actions (`publish-release.yml`). The tag name
entered in `prepare-release.yml` determines which channel receives the build:

- **Beta tags** (e.g. `v2.5.116-beta.1`) — deploy only to the beta channel
  and create a GitHub Release marked as a **prerelease**.
- **Stable tags** (e.g. `v2.5.116`) — deploy only to the release channel
  and create a full GitHub Release.

A manual run of Prepare release shows the requested tag in the Actions run
list (e.g. `Prepare release v2.5.116-beta.1`).

| Job                  | Beta tag                                        | Stable tag                                       |
| -------------------- | ----------------------------------------------- | ------------------------------------------------ |
| `deploy-static`      | `adguard-popup-beta`                            | `adguard-popup-release`                          |
| `gh-release`         | prerelease = `true`, release in this repository | prerelease = `false`, release in this repository |
| `mirror-and-release` | prerelease = `true`                             | prerelease = `false`                             |

The `deploy-static` job uploads the userscript artifacts to
`userscripts.adtidy.org` via the `deploy-to-static.yml` reusable workflow; the
Deployer module and environment are selected dynamically from the tag
(`-beta` suffix → beta channel, no suffix → release channel). The Deployer
publishes each artifact file by its exact name to the module's static-host
path.

The `build` job prints the release contents before the artifact uploads and
before the `deploy-static` environment approval: the shared
`AdGuardSoftwareLimited/ext-shared-actions/.github/actions/show-release-contents@master`
action emits the `Release contents`, `Release notes`, and `Changelog`
annotations plus a `### Release contents` job summary. The summary lists
`artifacts/popupblocker.user.js`, `artifacts/popupblocker.meta.js`, and the
`artifacts/assets/` files, the parsed changelog excerpt, and the link to
`CHANGELOG.md` at the tag, which the `tag` job already created. The step fails
closed on an error in the action or its inputs: that stops `build`, so the
`deploy-static` approval is never requested. A missing file selector only
warns: the action skips it, both upload steps still pass with the remaining
files, and the `deploy-static` approval is still requested. An empty changelog
section adds a non-failing `No release notes` warning and drops only the
`Release notes` annotation. The action also appends reviewer-facing `Channel`,
`Approval`, `Not gated`, and `Coverage` rows supplied verbatim from
`extra-summary-rows` in the workflow; they carry trusted workflow configuration
only, never release notes. `mirror-and-release` runs without that approval, in
parallel with the pending gate, so the public mirror release and the
options-page deploy triggered by its tag push can happen before the static
deploy is approved. `@master` is the project convention for `ext-shared-actions`
references.

The options page is deployed by a separate workflow, `deploy-pages.yml`, which
runs in the public mirror; see [Options Page Deployment](#options-page-deployment).

Two GitHub Releases are created for every published version:

- **Private (this repository)** — the release of record, created by the
  `gh-release` job after `deploy-static` succeeded. It is published (not a
  draft) and is not gated by an environment.
- **Public mirror** (`AdguardTeam/PopupBlocker`) — created by the
  `mirror-and-release` job, which also mirrors the repo (including the tag)
  before creating the release.

Both releases attach only the source files, `popupblocker.user.js` and
`popupblocker.meta.js`; the `assets/` folder is published to the static host
and is not a release asset. Releases are forward-only: the private release
appeared with the first release after the change; older versions are not
backfilled.

CI/CD pipeline details live in `.github/workflows/`; this document only
records the production deployment configuration and runtime dependencies.

## Release Channels

- **Beta**:
    - Published URL:
      `https://userscripts.adtidy.org/beta/popup-blocker/2.5/popupblocker.user.js`
    - Metadata URL:
      `https://userscripts.adtidy.org/beta/popup-blocker/2.5/popupblocker.meta.js`
- **Release**:
    - Published URL:
      `https://userscripts.adtidy.org/release/popup-blocker/2.5/popupblocker.user.js`
    - Metadata URL:
      `https://userscripts.adtidy.org/release/popup-blocker/2.5/popupblocker.meta.js`

The release channel is only updated for stable tags. The beta channel is only
updated for beta tags. The two channels are mutually exclusive.

The `@downloadURL` and `@updateURL` metadata values are rendered into the
userscript metadata at build time.

## Deployment Artifacts

Each production deployment publishes these required artifacts:

- `popupblocker.user.js`: userscript metadata plus bundled runtime code.
- `popupblocker.meta.js`: userscript metadata for update checks.
- `assets/`: fonts and icon referenced by `@resource` headers.

The build outputs these artifacts as individual files (not an archive). The
`deploy-to-static.yml` workflow uploads each file by its exact name, and the
Deployer publishes them to the module's static-host path. Both GitHub Releases
(the private one and the public mirror) receive only `popupblocker.user.js`
and `popupblocker.meta.js` from a separate `release-source` artifact, so icons
and fonts stay out of the release.

The release version is parsed from `CHANGELOG.md` by `tag-from-changelog.yml`
and injected into `package.json` at build time. The `increment` script has been
removed — the version is driven by the changelog and injected at build time.
The compiled userscript metadata carries the release tag version.

## Options Page Deployment

The user-facing options page
`https://popupblocker.adguard.com/{beta|release}/v1/options.html` is deployed
separately from the userscript by `.github/workflows/deploy-pages.yml`.

- **Trigger**: the `tag` job of `publish-release.yml` creates the release tag,
  and `mirror-and-release` pushes it to the public mirror; the tag push starts
  the deployment. The workflow can also be run with `workflow_dispatch` for
  backfills and hotfixes; manual runs require the `version` input, which the
  workflow records in `build.txt`.
- **Where it runs**: in the public mirror, `AdguardTeam/PopupBlocker`, because
  GitHub Pages belongs to that repository. In the private repository the job is
  skipped (`if: github.repository == 'AdguardTeam/PopupBlocker'`).
- **Pages source**: GitHub Actions
  (`Settings → Pages → Build and deployment → Source: GitHub Actions`) with the
  custom domain `popupblocker.adguard.com`. Switching from the legacy `gh-pages`
  source is a one-time manual step that the workflow cannot perform itself;
  until it is done, `actions/deploy-pages` rejects the deployment and the site
  keeps serving the old `gh-pages` build. The `gh-pages` branch is no longer
  updated.
- **Content**: every run builds both channels
  (`pnpm options-page:beta`, `pnpm options-page:release`) and publishes the whole
  site: `beta/v1/`, `release/v1/`, plus root-level `options.html`, `options.js`,
  `index.html`, `assets/`, and `build.txt`. The root files keep the legacy
  `OPTIONS_PAGE_URL_ROOT` URL and the absolute `/assets/favicon.ico` reference in
  `options.html` working. Because a Pages deployment replaces the whole site,
  both channels are rebuilt on every run.
- **Mirror exception**: `mirror.yml` passes
  `disable_workflows_target: "all -deploy-pages.yml"` so the public mirror keeps
  this workflow enabled while disabling every other workflow.

The workflow is edited in this repository and reaches the public mirror with the
next push to `master`.

## Environment Variables

- `NODE_ENV`
    - Required: yes for builds.
    - Used by: Rollup build configuration.
    - Purpose: selects build channel. `BETA` and `RELEASE` produce minified
      production artifacts; any other value falls back to `dev`.
    - Example: `RELEASE`.
- `LOCALES`
    - Required: only for locale sync.
    - Used by: `locales.ts`.
    - Purpose: selects translation sync mode. Not used by deployed runtime.
    - Example: `DOWNLOAD`.

No runtime environment variables are required after artifacts are published.
The userscript runs entirely in the browser page context.

## Infrastructure Dependencies

- **Static artifact hosting**: `userscripts.adtidy.org` serves beta and release
  userscript files.
- **GitHub Pages**: the options page is served from the GitHub Pages site of
  `AdguardTeam/PopupBlocker` at `popupblocker.adguard.com`. Its source must be
  set to GitHub Actions (a one-time manual step, see
  [Options Page Deployment](#options-page-deployment));
  `.github/workflows/deploy-pages.yml` builds and deploys it.
- **Deployer service**: The `deploy-to-static.yml` workflow uploads artifacts
  to `${DEPLOYER_BASE_URL}/adguard-popup-beta` and
  `${DEPLOYER_BASE_URL}/adguard-popup-release` (org variable
  `DEPLOYER_BASE_URL`). No secrets are required for static deploys.
- **CI runner**: `team-extensions` (self-hosted GitHub Actions runner).
- **Build container**: Docker build stages use `adguard/node-ssh:22.23--1`
  (Node.js 22.23.5, pnpm 12.26.0) and emit artifacts from `build-output` /
  `build-beta-output` stages.
- **Shared release-preview action**: `show-release-contents` from
  `AdGuardSoftwareLimited/ext-shared-actions` (tracks `master`), called by
  `publish-release.yml` before the artifact uploads and the `deploy-static`
  approval.
- **Package manager**: pnpm.

There are no production databases, caches, queues, object storage clients, or
server processes in this repository.

## External Integrations

- **Twosky/Crowdin translation API**: `locales.ts` uses
  `https://twosky.int.agrd.dev/api/v1` for translation download and upload.
  Project, base locale, languages, and localizable files are configured in
  `.twosky.json`.
- **Userscript update mechanism**: Userscript hosts read `@downloadURL` and
  `@updateURL` from generated metadata. These values are rendered at build
  time.
- **Private release**: this repository receives a GitHub Release on every
  published tag (via `gh-release`) after the static deploy succeeds.
- **Public mirror**: `AdguardTeam/PopupBlocker` receives a code mirror on
  every push to `master` (via `mirror.yml`) and a GitHub Release on every
  published tag (via `mirror-and-release`).

No OAuth provider, webhook receiver, payment provider, email provider, or other
runtime third-party service is configured.

## Error Reporting

No Sentry, Bugsnag, Rollbar, or equivalent error reporting integration is
configured. The deployed userscript does not report browser runtime errors to an
external service.

## Logging

- Runtime userscript code does not intentionally emit production logs.
- Build and deployment scripts write plain text logs to GitHub Actions
  stdout/stderr. Docker build steps use `--progress plain` for readable logs.
- `locales.ts` writes translation sync success and error messages when
  `LOCALES` is set.

There is no configurable log level and no structured JSON logging.

## Health Checks

There are no `/health`, `/ready`, or `/live` endpoints because this project does
not run a server in production. Production validation is artifact availability at
the beta and release URLs.

## Security Notes

- Do not commit secrets. Credentials for Twosky/Crowdin must be managed
  outside this repository. The Deployer service uses the org variable
  `DEPLOYER_BASE_URL` — no secrets are required for static deploys.
- Keep `@include` and `@exclude` metadata patterns as narrow as possible because
  they control where the userscript executes.
- Do not publish artifacts that were not generated from the expected beta or
  release channel configuration.

## Related Documentation

- [User manual](README.md)
- [Development](DEVELOPMENT.md)
- [LLM agent rules](AGENTS.md)
- [Changelog](CHANGELOG.md)
