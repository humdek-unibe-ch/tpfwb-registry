# Changelog

## Unreleased

- `package-audit` fails a pull request on a high or critical hole in a shipped package; updates arrive as one pull request a week (D373)
- Node 26 in CI workflows (D294)
- Packages raised to their newest versions: `libsodium-wrappers` 0.9.0, `semver` 7.8.6, `ajv` 8.20.0
- Schema validation uses `scripts/validate-schema.mjs`; `ajv-cli` is removed
- GitHub Actions pinned by commit
- Test releases recommend `redis:8.8` and `dunglas/mercure:v1.1.9`, with the ranges `>=8 <9` and `>=1.1 <2`
- Plugin manifest schema: six section settings, including `track_clicks` (F701)

## 0.1.0 - 2026-12-12

First version as TPF Workbench (`@tpfwb/plugin-registry-scripts`). The entries of the earlier versions follow below, under "Before TPF Workbench".

Formerly: `sh2-plugin-registry`, `@selfhelp/plugin-registry-scripts` 1.0.0 to 1.1.4; entries below.

### What this package contains (summary of the work before the rebrand)

#### Catalogue format

- registry.json index of release refs (core, frontend, scheduler, worker, plugins, mobilePreview)
- Per-kind signed release documents under releases/<kind>/
- Schemas for core, frontend, scheduler, worker, mobile-preview, plugin releases and advisories
- Unified layout with manifests/ and artifacts/ beside the index
- requiresManager floor on the registry index
- Empty plugins[] after retiring incompatible SurveyJS releases (pre-rebrand)

#### Signing

- Canonical JSON + Ed25519 signing for release documents (sign-release.mjs)
- Plugin archive signed-payload builder (sign.mjs) reused by every plugin publish flow
- Trusted keys file (keys/trusted-keys.json) and trust-field guards
- Deterministic dev fixture key for local tests; production key via env
- keygen subcommand for Ed25519 key pairs

#### Release assembly

- assemble-release.mjs builds unsigned platform releases from images, digests and compatibility
- build-plugin-release.mjs maps plugin.json onto a schema-valid plugin release
- publish-release.mjs and add-release-ref.mjs for index updates
- Auto workflows for core and mobile-preview candidate resolution
- Mobile-preview descriptor seeding (renderer, RN, Expo, bundled plugins)

#### Validation

- ajv validate of registry.json against registry.schema.json
- validate-unified.mjs: every release document, signature and schema gate
- guard:trust checks that trust fields stay consistent
- Unit tests for assemble, publish helpers, plugin release mapping and candidate resolve

#### Publishing

- GitHub Pages build-registry workflow republishes the empty-or-filled catalogue
- publish-core-release workflow for platform kinds
- Bin names for the shared signing CLIs used by plugin repositories
- Advisory feed schema (advisories list; cleared at the rebrand)

## Before TPF Workbench

The entries of the versions before the rebrand, as they were written, one heading level down. Names in them are the new ones (the map renamed them); version numbers are the old ones.

### [1.1.4] - 2026-12-04

#### Changed

- **No legacy mobile-preview shapes.** `assemble-release.mjs` and the
  auto-mobile-preview workflow take `reactNativeVersion` / `expoSdkVersion` from
  top-level fields (or CLI flags) only and refuse a descriptor that carries them
  only under `builtFrom`. `mobile-preview-release.schema.json` requires both
  fields. `registry.schema.json` and `validate-unified.mjs` require
  `mobilePreview` on every registry index (an empty array is fine). Covered by
  the assemble-release unit test that refuses a builtFrom-only seed.
- **Plugin manifest schema synced with the host for plugin API 0.5.0**
  (`tpfwb-backend` task `2026-12-04-sh1-leftovers`).
  `plugin-manifest.schema.json` is again byte-identical to
  `tpfwb-backend/docs/plugins/plugin-manifest.schema.json`: a route
  declares `permissions`, the shorthand `permission` is refused.

#### Removed

- **The 11 retired `tpfwb-pl-survey_js` releases (0.1.0 to 0.3.4).** Their refs
  in `registry.json` `plugins[]`, signed release documents, manifest snapshots,
  `.tpfwbplugin` artifacts and the ten unreferenced `artifacts/tpfwb-pl-survey_js-0.2.*`
  folders are gone. Every one declared `compatibility.pluginApi >=0.1.0 <0.2.0`
  (no current host can install it) and a route `permission`, which the synced
  manifest schema refuses, so `build-registry` could not validate their
  snapshots. `plugins[]` is empty until SurveyJS 0.5.0 is published through its
  signed release flow (decided 2026-12-05).
- **The `tpfwb-pl-survey_js` 0.4.0 release published on `origin/main`.** It was
  dropped when merging `origin/main`, for the same reason: its manifest still
  declares the route `permission` shorthand, which the synced manifest schema
  refuses. The merge keeps the index's new `publishedAt`.

### [1.1.3] - 2026-12-04

#### Changed

- **Plugin manifest schema synced with the host for plugin API 0.4.0**
  (`tpfwb-backend` `main`, PR #76). `plugin-manifest.schema.json` is again
  byte-identical to `tpfwb-backend/docs/plugins/plugin-manifest.schema.json`
  and accepts `security.requestHeaders` (request headers a plugin lets through
  the host's CORS allow-list). Without it the publish of `tpfwb-pl-survey_js`
  0.4.0 failed its manifest validation.

### [1.1.2] - 2026-11-27

#### Changed

- **Plugin manifest schema synced with the host for plugin API 0.2.0** (core
  0.1.52, `@tpfwb/shared` 1.31.0). `plugin-manifest.schema.json` is again
  byte-identical to `tpfwb-backend/docs/plugins/plugin-manifest.schema.json`
  and accepts the new host-hook keys: `styles[].resourceFields`,
  `scheduledJobs[].resourceFields` / `label` / `actionPlannable` /
  `configSchema` / `timeoutSeconds`, `recurringJobs`, `cacheCategories`,
  `rateLimits`, `jsonLogicOperations`, `listens` and `settings`. All published
  manifests still validate. The CI drift check compares against host `main`, so
  merge the backend first.

### [1.1.1] - 2026-11-18

#### Added

- **`apiRoutes[].public` on the plugin manifest schema.** Optional boolean on
  each route item in `plugin-manifest.schema.json`. When true, the host stores
  the route as `api_routes.is_public` and skips permission checks. A route must
  declare at least one permission **or** `public: true`; neither, or both, is
  refused at install/update/sync (F09 / contract C3). Older published manifests
  that omit the key remain valid.

### [1.1.0] - 2026-06-24

#### Added

- **`tpfwb-mobile-preview` release kind.** The registry now serves the Expo
  **web export** image used for in-browser mobile preview behind the CMS, as an
  independently versioned, signed artifact (`mobile-preview-release.schema.json`).
  `registry.json` gains an optional `mobilePreview[]` array (additive
  `registry.schemaVersion` `1.1`). Its release doc mirrors the frontend shape
  plus `mobileRendererVersion` (the mobile renderer contract, mirroring
  `@tpfwb/shared` `MOBILE_RENDERER_VERSION`) and `bundledPlugins[]` (the
  curated official-plugin packages baked into the image). This is **not** the EAS
  app binary (`tpfwb-mobile-release`, still design-only). See
  `docs/reference/mobile-preview-release.md`.
- **Mobile-preview auto-staging.** A dedicated
  `.github/workflows/auto-mobile-preview-release.yml` consumes the
  `mobile-preview-image-published` `repository_dispatch` from `tpfwb-mobile`,
  downloads the emitted (unsigned) descriptor, cross-checks the image digest, and
  runs the **same** `publish-release.mjs` chain (assemble seed → prod-sign → add
  ref → validate) to stage a reviewed PR. `publish-core-release.yml` also accepts
  `kind = mobile-preview` for the manual path.
- **Additive plugin `compatibility.mobile` axis.** `plugin-release.schema.json`
  accepts an optional `compatibility.mobile` semver range and
  `build-plugin-release.mjs` carries it through from the plugin manifest
  (web-only plugins simply omit it). The mobile preview gates a plugin's native
  rendering on this range vs the image's `mobileRendererVersion`.

#### Changed

- **`assemble-release.mjs` recovers mobile-preview RN/Expo from `builtFrom`.**
  When seeding a `mobile-preview` release via `--from <descriptor>`,
  `reactNativeVersion` / `expoSdkVersion` now fall back to
  `builtFrom.reactNative` / `builtFrom.expoSdk` when absent at the top level
  (precedence: CLI flag → top-level seed → `builtFrom`). Previously the manual
  publish path silently dropped them for any descriptor that only carried them
  under `builtFrom`, which made the manager's dual-axis plugin gate falsely block
  plugins declaring `compatibility.reactNative` / `compatibility.expoSdk`. The
  auto-staging workflow already bridged this; the assembler now does too, so both
  paths emit the canonical top-level fields. Covered by a new
  `assemble-release.test.mjs` regression case.

### [1.0.2] - 2026-06-12

#### Added

- **`releasedAt` is stamped on every platform release kind.**
  `assemble-release.mjs` now writes the publish timestamp into frontend /
  scheduler / worker documents too (previously core-only), and the
  frontend/scheduler/worker schemas document the optional field. A seeded
  (`--from`) `releasedAt` is inherited only when re-assembling the **same**
  version; assembling a new version from an old seed gets a fresh timestamp
  (this is why every 0.1.x core release displayed the 0.1.0 publish date).
- **Publish dates for already-published (signed) release docs.** The Pages
  build generates a `releases-meta.json` sidecar
  (`scripts/build-releases-meta.mjs`) mapping each `releases/**.json` file to
  the date of the commit that first added it. `index.html` falls back to it
  whenever a release document carries no `releasedAt` of its own (signed docs
  cannot be backfilled without invalidating their Ed25519 signature), so
  every version row and card now shows when it was published.

#### Changed

- **Catalog header `Published:` timestamp is now human-readable**
  (`12 Jun 2026, 10:22 UTC` instead of the raw ISO string; the ISO value
  stays in the tooltip). All dates on the page render in UTC.

### [1.0.1] - 2026-06-12

#### Added

- **Catalog page shows platform releases, descriptions, and requirements.**
  `index.html` now renders two sections: **Platform releases** (core /
  frontend / scheduler / worker cards with image refs + digests, database
  migration info, and the runtime requirements from each signed release
  document — frontend range, plugin API, MySQL/Redis/Mercure/PHP) and
  **Plugins** (name + description resolved from the manifest snapshot, the
  TPF Workbench core / plugin API / PHP ranges each version requires, and
  homepage / manifest / `.tpfwbplugin` / release-document links). Cards degrade
  to ref-only when a linked document cannot be fetched; advisory-blocked
  refs get a red `blocked by advisory` tag.

- **Step-by-step release runbook** (`docs/operations/release-runbook.md`):
  the beginner-friendly, ordered guide covering when to tag
  backend/frontend/plugin repos, what each tag triggers, how image digests
  flow into the `publish-core-release` workflow, the one-time
  keys/secrets setup (`TPFWB_SIGNING_KEY`,
  `TPFWB_SIGNING_KEY_ID`, `REGISTRY_PUSH_TOKEN`, cosign,
  `keys/trusted-keys.json`, host `TPFWB_PLUGIN_TRUSTED_KEYS`), and a
  troubleshooting table. Linked from `README.md`, `docs/README.md`,
  `docs/operations/index.md`, and `docs/operations/publishing.md`.
- **Production publisher key `prod` added to `keys/trusted-keys.json`.**
  Its public half is the same key hosts already trust by default
  (backend `.env.default` `TPFWB_PLUGIN_TRUSTED_KEYS`). Releases signed
  by CI with `TPFWB_SIGNING_KEY_ID=prod` now verify in
  `validate:unified`.

#### Removed

- **Deterministic bootstrap key `tpfwb-official-2026` retired.** Every
  committed release document (core/frontend/scheduler/worker 0.1.0 and the
  `tpfwb-pl-survey_js` 0.1.0/0.2.0 plugin releases) is re-signed with the
  production `prod` key, and the bootstrap entry is gone from
  `keys/trusted-keys.json` — `prod` is now the only trusted publisher key.
  The offline fallback in `scripts/sign-release.mjs` keeps deriving the same
  deterministic dev keypair but under the honest keyId
  `tpfwb-dev-fixture`, which is intentionally NOT trusted: fixture-signed
  documents fail `validate:unified` instead of masquerading as official.

#### Fixed

- **`publish-core-release` failed every non-`test` run even with the signing
  secrets configured.** The "Refuse to dev-sign" guard read
  `secrets.TPFWB_SIGNING_KEY` inside a step-level `if:`, but the
  `secrets` context is not available there (GitHub Actions contexts
  availability), so the check always saw an empty string and exited 1. The
  secrets are now mapped to job-scoped env and the guard checks `env.*`,
  matching the documented workaround.

#### Changed

- **Plugins are now multi-version release refs** (BREAKING, pre-release). `plugins[]`
  in `registry.json` is no longer an array of inline `pluginEntry` objects; it is
  now an array of release refs (`{id, version, channel, releaseUrl}`), the SAME
  contract as `core`/`frontend`/`scheduler`/`worker`. A plugin appears as **one
  ref per published version**, each pointing at a standalone signed
  `releases/plugins/<id>-<version>.json` document (schema:
  `plugin-release.schema.json`). This lets a host resolve the **newest version
  compatible with itself** instead of only the latest overall, and unifies the
  whole registry on one "release ref → signed document" model consumed by both
  installers (Manager = platform, CMS = plugins).
  - New schema `plugin-release.schema.json` (mirrors `@tpfwb/shared`
    `PluginRelease` + the backend `config/schemas/registry/plugin-release.schema.json`);
    `registry.schema.json` `plugins[]` now references `releaseRef` and the inline
    `pluginEntry` definition was removed.
  - `scripts/validate-unified.mjs` now validates + Ed25519-verifies every plugin
    release; `scripts/guard-trust-fields.mjs` now guards the plugin release
    **documents** (rejecting `dev`/placeholder signing on an `official` release);
    `scripts/add-release-ref.mjs` accepts the `plugins` kind (multi-version,
    matched by id+version).
  - New `scripts/build-plugin-release.mjs` assembles an unsigned plugin-release
    document from a `plugin.json` manifest; it replaces the inline
    `scripts/build-registry-entry.mjs` (removed) and the
    `tpfwb-plugin-build-registry-entry` bin (renamed to
    `tpfwb-plugin-build-release`).
  - Migrated `tpfwb-pl-survey_js` to two signed release refs (`0.1.0` compatible
    with core `>=0.1.0 <0.2.0`; `0.2.0` requiring `>=0.2.0 <0.3.0`), replacing the
    stale `0.2.7`–`0.2.20` inline entries/manifests.

#### Added

- **Unified registry**: in addition to the plugin catalogue, `registry.json` now
  serves signed **core**, **frontend**, **scheduler**, and **worker** release
  metadata consumed by the TPF Workbench Manager (`tpfwb-manager`). There is no second
  registry.
  - New top-level fields: `requiresManager`, `core[]`, `frontend[]`,
    `scheduler[]`, `worker[]`, `trustedKeysUrl`, `advisoriesUrl`. Plugins use the
    same release-ref contract (see **Changed** above).
  - New signed release documents under `releases/{core,frontend,scheduler,worker}/<id>.json`,
    each carrying a `security` block `{signature, keyId, signedPayloadSha256}`.
  - New schemas: `core-release.schema.json`, `frontend-release.schema.json`,
    `scheduler-release.schema.json`, `worker-release.schema.json`,
    `compatibility.schema.json`, `trusted-keys.schema.json`,
    `advisory-feed.schema.json`.
  - Scheduler and worker are independently versioned and separately pinnable;
    their `backendCompatibility.requiredCoreRange` drives the manager's
    `pickSchedulerForCore` / `pickWorkerForCore` resolution.
- **Release signing**: `scripts/sign-release.mjs` signs a core/frontend/scheduler/
  worker release document with Ed25519 over its canonical JSON (without the
  `security` block) — byte-compatible with the manager's `@tpfwb/manager-registry` and the
  host PHP `SignedPayloadBuilder`.
- **Unified validation**: `scripts/validate-unified.mjs` (`npm run validate:unified`,
  also run in CI) validates the index and every signed release and re-verifies its
  signature against `keys/trusted-keys.json` on every push.
- **Security advisories**: `advisories.json` feed (honoured by the manager's
  resolver to block/warn on affected versions).
- **Documentation**: extended `docs/operations/publishing.md` and
  `docs/operations/signing.md` to cover platform releases, checksums, signatures,
  trusted keys, advisories, and `requiresManager`; full layout in
  `docs/reference/registry-layout.md`. Added this changelog.

### [1.0.0] - 2026-05-22

#### Added

- Initial public **plugin** registry served at
  <https://humdek-unibe-ch.github.io/tpfwb-registry/>, seeded into every
  TPF Workbench host as the read-only `humdek-public` source.
- Canonical signed-payload builder + Ed25519 signer (`scripts/sign.mjs`),
  registry-entry assembler (`scripts/build-registry-entry.mjs`), trust-field guard
  (`scripts/guard-trust-fields.mjs`), and registry-schema validation.
- `registry.json` + `registry.schema.json` + `plugin-manifest.schema.json`, with
  `manifests/` and `artifacts/` for published plugin runtime bundles.
