## Remind the owner about open work before starting a new task

Before starting a new feature or expanding scope, check this handoff, the [product backlog](agile/01-product-backlog.md), the sprint notes and current Git status. Tell the owner which earlier tasks are still open and what remains for each. Point out any unfinished implementation or acceptance work that the new task would postpone. If the owner chooses to proceed with the new work, record the deferred items so they stay visible in the next handoff. Use the [versioning policy](manual/versioning.md) for development build labels and synchronized public target updates.

Open work at this checkpoint:

- **Sprints 01–02:** Live shared and external mount coverage, including ambiguous file bindings, and a review of concurrent account deletion, uploads and token issuance.
- **Sprint 03:** Physical mobile and keyboard acceptance, browser zoom and contrast across UI states.
- **Sprint 05:** [US-MS-08 production acceptance](agile/user-stories/US-MS-08.md), including Snap/MySQL upgrade and backup/restore, proxy and logging checks, and deployment-specific load and recovery tests.
- **Current work:** Continue the 0.13.0 multi-destination candidate on `feature/multi-folder-0.13`. Local UI/model validation and 382 exact-archive HTTP checks pass; installed new-dialog browser acceptance remains pending. Released 0.12.6 remains the integration baseline. App Store/production deployment of this candidate is not verified.

## 0.13.0 publication candidate

The release candidate is packaged locally with the latest picker, documentation, and screenshot metadata. Build, seven frontend test files, 69 archive checks, and four release metadata checks passed. GitHub had no `v0.13.0` tag at the check. The feature branch is the intended source for the candidate. GitHub's existing workflow can publish on a push of the stable tag. See the [candidate archive and evidence](release/0.13.0-multi-destination.md#publication-candidate--2026-12-16).

## Development and release numbering

The owner approved separate development build numbers and public release versions. Keep the upcoming public target fixed while preview builds advance through `X.Y.Z-dev.N`. The `0.13.3-dev.1` sequence was an example based on a hypothetical public `0.13.2`. The current multi-folder target remains `0.13.0`. This checkpoint updates project instructions. Preview build counter automation and publication workflow changes are separate work. See the [versioning policy](manual/versioning.md).

## Destination picker redesign — 2026-12-16

The destination picker opens with all candidate folders checked. A single select-all toggle clears or restores the selection. Cancel, Use current folder, and Use selected folders are direct Material actions. The selected-folders action is disabled when the list is unchecked. Build and seven frontend test files passed. Chromium fixture command `node tests/frontend/browser.mjs --destinations-only` passed 70 checks and 105 CSRF-backed requests at 390 and 1440 px. Coverage includes initial selection, keyboard toggle, row clicks, empty selection, cancellation, and retry. The compact render was inspected. The local Nextcloud preview serves the updated 0.13.0 assets. Installed browser interaction remains pending.

The owner asked to retain `0.13.0` while updating the public-facing README, unreleased changelog, and [user guide](manual/user-guide.md#add-media-to-several-folders) for the new feature.

## Local preview and commit approval

A dedicated loopback preview at http://127.0.0.1:18118 served Nextcloud 35.0.4 and the exact Media Storage 0.13.0 archive. The signed-in app page reported 0.13.0. The owner replied that the preview was satisfactory and authorized a local commit while deferring release. This records the owner's feedback and the signed-in smoke check. A scripted end-to-end run of the destination dialog on installed Nextcloud remains pending.

## Multi-destination continuation — 2026-12-15

The owner asked to resume the separated 0.13 work. Checked out `feature/multi-folder-0.13` from preserved `bf8b211` and merged dev's released 0.12.6 baseline in `a6c15a7`, preserving feature and release history. Do not work on local main or treat historical main-commit notes below as current Git evidence. Local remote tracking subsequently advanced to `a6c15a7` with an `update by push` reflog entry from another process; this continuation did not issue a push command. The owner approved a local feature commit and asked to defer release.

Implemented the missing UploadPanel multi-target flow: upload one physical original, create additional references using independent stable import UUIDs, retain confirmed results after response loss/Stop and retry without another original. Added destination-mode Material radios and Thai labels, aggregate source-import previews/counts, and 1000 total-reference limits. The focused folder-preview test caught a missing target name in prepared plans; preserving it fixed the rendered labels. No schema/API endpoint change. Current version remains the unreleased MINOR 0.13.0 consistently across app metadata/template/npm/lock/changelog.

Validation: seven frontend test files, local 19 import + 69 baseline and 46 upload + baseline checks, 69 archive checks, **52 focused browser fixture checks / 105 CSRF-backed requests** and **555 full browser fixture checks / 1170 requests** pass. Chromium keyboard ArrowDown/Escape, 390/1440 px destination renders, partial/lost-response retries, nested folder destinations and the combined limit were exercised; desktop/compact screenshots were visually inspected. No connected Playground session was available. Actual installed new-dialog browser acceptance remains pending; the visual evidence is from the built-frontend HTTP fixture, not intercepted or installed assets. See [the feature report](release/0.13.0-multi-destination.md) for inputs, expected outcomes and reproduction commands.

The archive tested before the destination picker redesign had SHA-256 `dfb66186dfe0a182ee3f9f97510b935268ea296d4d7f74ff2d081de6f54d362b`. Exact-archive acceptance on isolated Nextcloud 35.0.4 / PHP 8.4.28 / SQLite passed **382 HTTP checks**: imports 35, uploads 26, integration 130, temporary access 76, paging 30, path media 60, Settings 25. Fixture/account/original cleanup succeeded. No fresh streaming-policy HTTP suite or production deployment is claimed.

Earlier open Sprints 01–02 mount/deletion races, Sprint 03 physical mobile/keyboard/zoom/contrast and US-MS-08 production Snap/MySQL/proxy/load/recovery acceptance remain deferred by the owner's request to resume this feature. Do not mark them complete from local fixture or SQLite evidence.

## Release and next work — 2026-12-15

GitHub Release [v0.12.6](https://github.com/Kong-TH/Nextcloud-Media-Storage/releases/tag/v0.12.6) is published with archive and checksum assets. The archive digest is `2791936d159b63b4d622bc08e0f5309f46222d6698048b1e3b13fbd3362d4ac0`, matching the local package. The release points to `fce7db5` on dev. Local main remains at `cf67a46`; verify the intended integration before changing it.

The unfinished multi-folder destination feature is preserved at `bf8b211` on `feature/multi-folder-0.13`. At that checkpoint the branch and dev each had one unique commit after their common ancestor. The continuation above integrates both histories and supersedes that checkpoint's pending implementation notes.

## Toolbar Add label and order — 2026-12-15

Add is labeled in the wide toolbar and icon-only in the packed toolbar. It appears immediately before Remove links in the command order. The owner preview on port 18118 was upgraded in place to 0.12.6, with the original account and bucket root verified. See [0.12.6 validation](software/09-feature-test-cases.md#0126-toolbar-add-label-and-order).

## Add in the selection toolbar — 2026-12-15

The toolbar reserves an Add button and sends reference commands that do not fit to overflow. Add opens the same menu and task flows as the FAB. Dismissing the menu preserves selection and clipboard, while starting a creation task clears them. See [0.12.5 validation](software/09-feature-test-cases.md#0125-add-in-the-selection-toolbar).

The owner preview on port 18118 was upgraded in place from 0.12.4 to 0.12.5. The existing account and bucket root were verified with the packaged 0.12.5 JS and CSS served by Nextcloud.

## Desktop object-detail actions — 2026-12-15

The Add FAB follows the object pane edge and the selection toolbar uses the available pane width. Compact details still replaces the object pane. The two action surfaces remain mutually exclusive. See [detail-pane action validation](software/09-feature-test-cases.md#0124-desktop-detail-pane-actions).

The owner's local preview on port 18118 was upgraded in place from 0.12.3 to the verified 0.12.4 archive. A signed-in request confirmed the new version, exact served JS/CSS and the existing account's bucket root after the upgrade.

## Starting bucket label — 2026-12-15

Settings uses a dedicated Material select option for the implicit default and saves the existing empty-string preference when selected. Explicit bucket IDs retain their existing behavior. See [0.12.4 validation](software/09-feature-test-cases.md#0124-starting-bucket-label).

## Local 0.12.3 acceptance — 2026-12-15

Validated the checksum and installed the existing 0.12.3 archive on Nextcloud 35.0.4 with PHP 8.4.28 and SQLite. All eight HTTP suites passed. On a separate signed-in preview, Chromium verified palette selection, keyboard navigation, persistence, compact reflow and representative Thai UI strings. The local preview includes Library, Portfolio and a nested sample image. See the [validation report](software/09-feature-test-cases.md#installed-0123-regression-and-preview) for reproduction and the open release gates.

## Settings accent preference

Preferences provides seven paired Material radio swatches. The first account default uses the existing green, and saving persists the selection to Nextcloud user configuration. Desktop and compact local browser checks passed alongside the 23-case installed Settings HTTP suite.

## Settings localization follow-up — 2026-12-04

Expanded Thai copy for upload, import, reference actions, preview labels and token guidance. The Chromium fixture verifies Thai upload labels and removal confirmation after switching language, and the isolated Nextcloud 35.0.3 installation passed the Settings HTTP suite. The owner subsequently accepted the Thai wording in the 0.12.3 local preview. Physical mobile acceptance remains open. See [feature test cases](software/09-feature-test-cases.md).

## Settings 0.12.0 — 2026-12-03

Implemented Preferences, Object display and administrator token policy. Nextcloud configuration stores account preferences and the administrator policy. New secret lengths are 16–64 characters, default 32. The local candidate passed the installed HTTP suites and desktop/compact Settings browser flows. See [feature test cases](software/09-feature-test-cases.md) for observed results and remaining gates. Production acceptance from earlier sprints remains open.

## Drawer bucket section (0.11.1) — 2026-11-25

The Buckets heading, Add action, filter and bucket list form a separate drawer section. The bucket surface and version footer share one color across the full drawer width. The controls share the workspace navigation inset. The Buckets panel starts 8 px below the workspace menu. The bucket heading has 12 px of bottom padding. Clearing a submitted folder search restores the current listing immediately, as verified with the native clear control on local Nextcloud. The live bucket filter uses the same rounded bar and leading icon as folder search. Typing and clearing were verified in the local Nextcloud preview at both widths. On the signed-in local instance, the bucket rows and workspace destinations had matching left and right edges at both viewport sizes. The built frontend passed 455 Chromium fixture checks. A signed-in local Nextcloud 35.0.3 preview confirmed the panel aligns with both drawer edges at 1077 and 390 px.

The owner approved the drawer changes. Keep the build and deployment for the release that includes the Settings page.

The owner confirmed the 0.11.0 local trial worked. The candidate Store description now includes the English user guide and links to its GitHub copy. Publish the matching Git documentation before submitting the updated archive. Public listing rendering remains pending.

## Bucket-only token restrictions and complete delivery paths — 2026-11-24

The owner requires token restrictions at the bucket level and delivery paths that keep all virtual folders. Media Storage 0.11.0 restricts new token issuance and rotation to owned bucket roots or account-wide access. The token form offers those choices. Existing folder-bound records retain their original access and require complete bucket-relative paths for media reads and temporary-link issuance. Scoped node listings remain unchanged for these legacy records. No schema migration is required. No production deployment was performed. Isolated Nextcloud 35.0.3 accepted the exact 0.11.0 package and passed 262 HTTP checks across path, integration and temporary access. The standalone Chromium UI fixture passed 445 checks. See [feature test cases](software/09-feature-test-cases.md) for results and limitations.

Pre-push rerun: all 372 installed HTTP checks passed, including duplicate filenames across folders. A separate populated 0.10.0 to 0.11.0 upgrade passed on SQLite with an existing folder-bound token. Production Snap/MySQL acceptance remains pending.

## Library-bound path investigation — 2026-11-24

The owner confirmed the Cloudflare exception let the production listing request reach Media Storage. Recorded their working expression in [Cloudflare challenges](manual/path-api.md#cloudflare-challenges). The scoped listing returned `nodes: []` for the searched folder. Next, inspect the immediate children without a search filter and use the actual virtual path for delivery. Production image delivery remains unverified.

User reports production path lookup returning `Media reference not found` with a token restricted to Library. Added HTTP cases using a synthetic image and folder, without production credentials or data. On a disposable Nextcloud 35.0.3 / PHP 8.4.28 / SQLite instance with exact Media Storage 0.10.0 archive, all 49 path HTTP checks pass: Library-bound token reads the synthetic nested image using query key and bearer header; prefixing Library in the path gives 404; a bucket override on a restricted token gives 400. Owner-wide selection of Library succeeds. Fixture accounts and data were removed. This does not reproduce or resolve the production 404; inspect the actual virtual path, token boundary/owner, and installed version without collecting the secret. Production has not been accessed.

## Portable home handoff — 2026-11-11

The owner requested a committed handoff and MinIO upload with LATEST.json. See [home continuation](manual/home-handoff.md) for the snapshot prefix, restoration steps, exact artifact identity, verified baseline and ordered next work. Prepare the handoff commit on dev and fast-forward main; no Git push is included. The upload/pointer must be verified separately after the commit. Exclude all credentials, signing material, ignored chat files and runtime instance data.

## Public release-note wording — 2026-11-11

The owner requested removing the signing-warning paragraph from public GitHub release notes. Removed it from the workflow template while retaining package/checksum/install instructions and generated changelog links. Signing mechanics remain documented in the developer release guide; this changes no signing behavior or runtime version. Edited existing v0.9.0 and v0.10.0 release bodies through GitHub and read them back to verify exact replacement and unchanged asset IDs/names/sizes. v0.8.0 and v0.8.1 already lacked the paragraph. Four local GitHub release tests and diff whitespace checks passed. The owner requested committing on dev and merging dev into main; no push is included.

## Local commit checkpoint — 2026-11-11

The owner authorized committing 0.10.0 after the final test-case review so they can try it. Final isolated Nextcloud 35 regression passed all seven HTTP suites (353 checks), all ten PHP suite commands, six frontend files, 68 package checks and four release tests; the separate Chromium fixture passed 444 checks. Fixture cleanup completed. This authorizes a local source/documentation/test commit, not push or remote deployment. Refer to the latest [validation report](release/0.10.0-path-api.md) for current results; earlier no-commit/no-browser statements below describe their original checkpoints. The next agent should inspect Git status and the actual deployed version before reporting availability.

## Feature test-case requirement — 2026-11-11

The owner requires test cases after every completed feature and permits UI testing through a Playground plugin. This is now an explicit repository instruction in AGENTS.md and the [feature checklist](software/09-feature-test-cases.md). Maintain setup, expected behavior, executable/manual coverage, actual results and pending checks. The 0.10.0 cases are mapped there. Document-control discovery found no connected sessions; no new Playground UI result is claimed. This backend-only slice retains the recorded frontend unit/build evidence and open manual UI gates.


Follow-up after installation authorization: Chromium 158.0.8127.18 is available through Playwright. The standalone CDP fixture passed 444 checks / 1036 CSRF-backed requests; compact and desktop screenshots were inspected. The dedicated browser/profile were cleaned. No Playground session or remote server was used. See the [validation report](release/0.10.0-path-api.md#standalone-ui-acceptance-follow-up--2026-11-11) and [setup](../tests/README.md#standalone-chromium-ui-fixture).

## ID-free virtual-path API — prepared 0.10.0, 2026-11-11

The owner clarified that API users must address files by virtual path rather than discovering node IDs. They explicitly requested `https://kohtnas.com/index.php/apps/mediastorage/delivery/v1/PATH?key=API_TOKEN`. Added this GET/HEAD form, a header-authenticated `/external/v1/media/{path}` alternative, and POST `/external/v1/signed-urls` taking path/bucket/ttl. Existing capability delivery remains compatible. See [path guide](manual/path-api.md) for root/bucket/boundary semantics, examples and token log risks. Do not paste the actual user-supplied test token into files or diagnostics. Runtime resolves internal IDs under the owner lock; ID secrecy is not the authentication mechanism.

Validation: 30 local path checks, 41 new HTTP path checks and 76 legacy temporary-access HTTP checks pass on isolated Nextcloud 35.0.2 / PHP 8.4.27 / SQLite, plus backend regression, 6 frontend files and 68 package checks. See [the evidence report](release/0.10.0-path-api.md). New functionality prepares MINOR 0.10.0. Public paths require deploying this version; no production API calls, server mutation, commit or push was performed for this slice. Google Photos screenshots and 34–35 compatibility remain. New path suites are added to Composer and GitHub compatibility gates. Keep historical release verification separate from this candidate.

## Google Photos screenshots included in prepared 0.9.0 — 2026-11-09

Before the compatibility commit, the user requested replacing all five screenshot URLs with their supplied lh3.googleusercontent.com/pw URLs. Updated both info.xml and its template in the existing unreleased 0.9.0; no extra version bump. Direct anonymous downloads succeeded for all five PNGs below 2 MiB. Constructed proxy URLs returned File not found, but those URLs had not been registered through an App Store release and do not prove Google Photos cannot be displayed. Actual App Store gallery verification remains pending submission. Do not promise permanent hosting or stable lifetime of third-party image URLs. Runtime/API behavior is unchanged by this metadata adjustment.

## Nextcloud 35 compatibility prepared — 2026-11-09

User's remote Snap server reports Nextcloud 35.0.2, explaining why a 34-only app was not listed as compatible. Do not confuse that server with this workspace. Prepared 0.9.0 declares 34–35 after public-source/local regression and isolated Nextcloud 35.0.2 / PHP 8.4.27 / SQLite HTTP validation. Existing production APIs and database migrations remain unchanged. See [compatibility report](release/0.9.0-compatibility.md) for evidence, reproducible fixture command, and remaining deployment limits.

Local Snap source is now 35.0.2snap2 with core22 and php.bin. The local test helper now discovers the Snap base and binary rather than invoking a shell wrapper through core20's ELF loader. Tests adapt to Nextcloud 35 schema ITable wrappers and reflected self return types. A new fresh-install HTTP harness uses only a private temporary source/config/data copy and removes its fixtures. Docker access was unavailable; no production installation was changed. GitHub release now waits on 34/35 API/install/HTTP matrix jobs; remote execution remains pending. Retain PHP >=8.2 metadata for the 34 range; Nextcloud 35 itself requires PHP >=8.3. No app API URL version change or app-owned schema migration. User authorized committing this slice after the local checks; no push or production deployment is included. Preserve unrelated untracked `sing.text`; it was not opened.

## App Store listing confirmed; screenshots prepared for 0.8.1 — 2026-11-09

User-provided PDF `Media Storage - Apps - App Store - Nextcloud.pdf` shows Media Storage 0.8.0 on the stable Nextcloud 34 channel, author Kongphai Wutthichaiya, and the GitHub archive URL. This is listing evidence, not a successful install through App Store or internal integrity-signature verification. Earlier App Store-pending statements are historical.

User requested the README's five screenshots on App Store. Added commit-pinned raw GitHub HTTPS image URLs to both app metadata files, in the same gallery order. The supplied Downloads README contains relative image paths, not hosted URLs. Prepared PATCH 0.8.1 corrects listing metadata without runtime/schema changes; package and lock versions match. Template description now matches actual 0.8.0 behavior. Do not overwrite 0.8.0; 0.8.1 still requires publication and an archive signature over its own exact bytes. Validation: anonymous image downloads match all five local PNGs, each below 2 MiB; both metadata files pass installed Nextcloud XSD validation using lxml; build and 66 archive checks pass. The Snap PHP schema harness could not start due to an invalid ELF header; no new PHP/database execution is claimed. Current GitHub workflow remains internally unsigned. Pushing main will automatically publish the new version after checks; no push was performed for this request.

## GitHub v0.8.0 publication verified — 2026-11-09

The user downloaded `/home/kong/Downloads/mediastorage-0.8.0.tar.gz`. Read-only GitHub checks confirm [workflow run 42582673585](https://github.com/Kong-TH/Nextcloud-Media-Storage/actions/runs/42582673585) completed successfully for push commit `cbb1ff1d2dd773961b7b031b8aac804ebb743cc9`. [Release v0.8.0](https://github.com/Kong-TH/Nextcloud-Media-Storage/releases/tag/v0.8.0) is published (not draft), with archive and checksum assets; its target is that same commit. Published at `2026-11-09T07:58:48Z`.

- Download: https://github.com/Kong-TH/Nextcloud-Media-Storage/releases/download/v0.8.0/mediastorage-0.8.0.tar.gz
- Size: 188606 bytes.
- SHA-256: `53424016bc1aa267d8083e58bb8ff18231679affa2a874fcd00f800051b370a4`.
- The downloaded file's SHA-256 matches the GitHub asset digest. Archive inspection found 52 regular files under the single `mediastorage/` root, app ID/version `mediastorage`/`0.8.0`, matching frontend build version, and 51 successfully verified internal `SHA256SUMS` entries.
- No `appinfo/signature.json` is present: this is an **unsigned GitHub release**, not a signed Nextcloud App Store submission. Internal checksums and the GitHub digest do not replace developer signing. No new installation/upgrade test of this downloaded artifact was performed.

Next: integrate supported Nextcloud integrity signing and generate the separate archive signature over final signed bytes before App Store submission. Do not overwrite the published v0.8.0 assets or move its tag. A changed signed package requires a deliberate new version and release. Keep the existing production/manual release-readiness gates; publication success does not close them. Never upload the private key as a release asset. This evidence-only documentation update does not bump app version.

## Automatic main releases prepared — 2026-11-09

User requested fully automatic tag/release creation. Successful main pushes now enter the release job and create the metadata version tag/release when absent. PRs only build. Existing complete published versions are skipped successfully without rewriting assets/tags; draft/incomplete releases or an existing tag without a release require inspection. Source versions are not auto-incremented. See the updated GitHub release guide. This revision has not run remotely; archives remain unsigned.

## GitHub release automation prepared — 2026-11-09

Added `.github/workflows/release.yml`: main/PR checks, manual default-branch release creating a version tag, and tag-triggered publication to GitHub Releases. Reuses existing Node 24 packaging and checksum checks; metadata/tag mismatch and overwrite guards are enforced. See [GitHub release guide](manual/github-releases.md) for usage and signing limitations. Local frontend/build/66 package checks and 4 metadata tests pass; no remote workflow or release has run. App metadata stays 0.8.0; GitLab/MinIO workflow is unchanged. Existing untracked `.agents/skills/semantic-versioning/` was user-provided and is not part of this change. The user's current request authorizes workflow implementation; it does not require a live publication or private-key transfer.

## App Store certificate request and README screenshots — 2026-10-21

The user submitted the App Store certificate signing request for app id `mediastorage` as [nextcloud/app-certificate-requests#1361](https://github.com/nextcloud/app-certificate-requests/pull/1361). The PR is open and awaits Nextcloud review; no certificate has been issued, so no archive has been signed, registered or uploaded to the App Store. The private signing key is kept outside the repository and must never be committed. The PR lists the self-hosted GitLab project as the primary development repository and https://github.com/Kong-TH/Nextcloud-Media-Storage as its mirror.

The user captured five 1080x1080 screenshots of installed 0.8.0 on the local Snap host (Nextcloud 34.0.5 after an automatic Snap refresh): explorer, API tokens, selection toolbar, object details and Add from Nextcloud. They are stored in `assets/screenshot/` and shown in the README. `assets/` is not part of the release archive. No application code, schema or deployment changed.

Next release steps after the certificate is merged: sign the staged app (`occ integrity:sign-app`), register the app on apps.nextcloud.com, add `<screenshot>`/`<website>`/`<documentation>` metadata, and publish an anonymously readable HTTPS archive URL with its signature. The US-MS-08 open gates still apply.

## US-MS-08 exact-archive acceptance — 2026-10-10

User authorized committing US-MS-07 and proceeding to US-MS-08. Commit 938bd57 records US-MS-07 acceptance without push. Exact 0.8.0 archive installation, populated 0.2.0 upgrade and paired maintenance-mode SQLite backup/restore are now verified in disposable official-image containers. The release harness passed 197 checks; child suites passed 76 access HTTP, 31 streaming/policy HTTP and 19 native-player browser checks on the restored exact archive. Every installed archive member and served JS/CSS matches. Local packaging passed 66 checks, six frontend test files pass and npm audit reported zero advisories. No production PHP/schema/API/frontend change and no Snap redeployment are required by this slice.

Actual added target: Nextcloud 34.0.4 / PHP 8.5.11 / SQLite. Primary Snap target remains Nextcloud 34.0.4 / PHP 8.4.26 / MySQL. Local Nginx forwarding preserves range/conditional/error status and configured Apache/Nginx access logs omit known secrets. Original files, old nodes/bindings/tokens and grant authorization survive paired restore. Containers/anonymous volumes and private backup/credentials were removed successfully. Official image OPcache revalidation is 60 seconds; restart web workers after code replacement before acceptance. SELinux remains enabled; use Docker copy rather than denied host bind mounts for fixture configuration.

Read [the exact artifact report](release/0.8.0-readiness.md) before release. US-MS-08 remains open for actual production TLS/proxy/trusted-IP/error/tracing logs, load/memory/stalled-storage/crash behavior, production MySQL backup/restore, the chosen support matrix and manual UI-10 gates. Other database/version combinations are unclaimed. Screen-reader testing remains excluded. No signing/publication/push was performed.

## US-MS-07 installed acceptance — 2026-10-10

US-MS-07 is verified on installed Media Storage 0.8.0 / Nextcloud 34.0.4 / PHP 8.4.26 / Snap MySQL. No production code, schema, API or asset changes were needed for this acceptance slice.

- `tests/access_http.py`: **76 live checks**, including exact ranges, conditional precedence, HEAD, revoked metadata denial and the default native grant quota (120 HEAD requests, then 429 with Retry-After).
- `tests/streaming_http.py`: **31 live checks**, including a 64 MiB source with exact distant bytes, actual TCP-backpressured concurrent streams, per-grant/IP/issuer limits, cancellation/rejection lock cleanup, per-grant ETag isolation, configured hotlink allow/deny, invalid-policy failure and owner/original preservation.
- `MEDIASTORAGE_TEST_STREAMING_ONLY=yes node tests/frontend/live.mjs`: **19 installed browser checks**, including the displayed/server version check and anonymous native MP4/WebM metadata, exact ranges, HEAD/304, playback and seek. The harness clears cookies and uses a neutral same-origin page, disposing of app session-expiry navigation; it does not substitute the session DAV bridge or intercept candidate assets.
- `sh scripts/php-snap.sh tests/streaming.php`: **61 local streaming/protection checks**, plus 64 access and 76 token checks.
- `MEDIASTORAGE_TEST_PHASE=3 python3 tests/http_integration.py`: **130 live regression checks**; dedicated account/original cleanup completed.

All live harnesses exited successfully and removed their dedicated accounts/originals. The policy suite restored all five changed app settings, including absence of previously unset keys. These results establish the recorded direct local target, not a proxy/CDN/load or database/version matrix, memory benchmark, crash-recovery certification or independent security review. Those remain US-MS-08 gates. UI-10 physical mobile/keyboard, actual browser zoom and full-state contrast remain open; screen-reader testing remains excluded by user decision.

## UI-16 user acceptance and commit authorization — 2026-10-10

User confirms the deployed UI-16 works and authorizes committing 0.8.0. This records user acceptance after the deployment request, not an automated installed-byte or full installed-suite result. UI-01–16 feature implementation is complete; UI-10 physical mobile/keyboard, actual browser zoom and full-state contrast acceptance remains open (screen-reader testing excluded by user). Next technical work is US-MS-07 installed streaming/protection acceptance, followed by US-MS-08 exact-archive installation/upgrade, compatibility matrix, security/proxy/load review and backup/restore verification. Publishing/signing is a separate pending release action; no push is authorized by this checkpoint.

## UI-16 — Per-folder import review, prepared 0.8.0, 2026-10-10

User authorized committing UI-15/alignment and continuing to UI-16; checkpoint 7fe4612 was created without push. UI-16 replaces the picker body in the same dialog with independent official Material select fields for effective source roots. Keep folder preserves the wrapper; Import contents here removes only that wrapper and preserves nested folders. Selected descendants follow their ancestor once. Prepare builds a bounded plan and shows destinations, unsupported/empty outcomes and exact counts before confirmation. Back/Edit choices are available before writes; after writing starts only same-operation Retry/Close can change the lifecycle. Stop retains confirmed references and waits for an in-flight write. The task remains memory-only, explicitly disclosed; Close/reload cannot resume it. Originals are unchanged.

Duplicate planned sibling names and existing destination names are checked before writes, using revision-validated 25-row destination pages (maximum 10000 destination entries), then rechecked on confirmation. Per-entry authorization/atomic conflict checks remain authoritative under races. Existing 1000 scanned source / 128-level / 2 MiB listing bounds remain. Review/preview initially render 25 rows with scroll and button disclosure. No schema or endpoint changes.

Validation: build, six frontend test files (ten-file roots, all keep/contents combinations, nested-only/empty/unsupported folders, overlap, duplicate names, exact/over source and depth bounds, revision changes and partial continuation), 19 PHP import checks plus 69 baseline checks, and 66 archive checks pass. Combined fixture regression passed 441 checks (1040 CSRF-backed fixture requests) before the final heading-color correction; the final focused fixture suite passed 69 checks, and 26 actual-host candidate checks passed after correcting the host heading-color override. Dedicated Nextcloud test account cleanup completed; desktop/light and 320 px dark/RTL screenshots were visually inspected. Installed 0.8.0 acceptance requires privileged deployment. Physical mobile, full zoom/contrast and wider release gates are not claimed. No UI-16 commit/push.

## User checkpoint — 2026-10-10

User confirms picker alignment is correct after the 0.7.1 deployment request and authorizes committing UI-15/alignment before implementing UI-16. This is user-observed alignment acceptance, not a new automated installed-byte check. No push requested.

## Picker checkbox alignment — prepared 0.7.1, 2026-10-10

User reported checkboxes sitting above their file rows. Generic plugin dialog label/input rules overrode the selection label grid and added asymmetric 8px/24px input margins, expanding rows and displacing their centers. Restore grid centering and zero label padding/margins and checkbox margins only within multi-source picker rows; preserve independent navigation and selection targets. No API/schema/architecture changes. Regression assertion failed on 0.7.0 before the fix. Build, six frontend test files, 24 focused browser fixture checks and 66 archive checks pass. Candidate frontend on actual Nextcloud passed 14 focused checks with dedicated account cleanup, including checkbox/button center offsets below 1px at 1440/390/320 px; desktop/light and compact/dark/RTL screenshots were visually inspected. Candidate asset interception does not establish installed 0.7.1: root deployment remains pending. No commit/push.

## UI-15 — Multi-source Nextcloud picker, verified 0.7.0

Authorized after checkpoint d9f2d18 (UI-13/14 and UI refinements through 0.6.8). Implemented independent source checkboxes, select-all after Home, selection across folders and a single-file virtual alias field. Multi-item imports retain source names, preserve folder structures and include selected descendants only once. Unsupported descendants are counted; conflicting names are never overwritten. Sequential source-authorized writes use owner-locked request/source identities so lost-response retries reuse existing references. Official Material linear progress covers bounded enumeration and confirmed writes; Stop stops future writes and retains already saved metadata. No physical originals are moved/deleted and no schema migration is required. A task is limited to 1000 source entries (including unsupported entries), 128 levels, and 2 MiB per WebDAV listing. Local task state does not survive reload; UI-16 review/flatten choices and larger-operation lifecycle remain next, not implemented by UI-15.

Verified installed 0.7.0 after user deployment: 12 focused browser checks without asset interception and 19 HTTP checks passed, including real database concurrent replay, owner isolation, CSRF, nested references and preservation of original bytes/path. Dedicated test accounts and originals were removed. Installed desktop and 320 px dark/RTL screenshots were visually inspected. Local validation passed: 396 combined browser fixture checks, six frontend test files, 19 import checks on top of 69 baseline service checks, build and 66 release archive checks. Explorer, upload, paging, token, access, streaming and schema regressions also passed locally; MySQL/PostgreSQL schema checks cover SQL generation, not execution. UI-16 remains next. No commit/push.

## Object detail row alignment — 2026-10-10

Prepared 0.6.8 fixes the user-reported label/value offset. The compact grid used baseline alignment across a flex label containing an icon and a plain value, placing values about 6px lower. Align both 24px lines at the row center. Nextcloud core also supplies 12px definition-list/term/value padding; explicitly reset that padding within plugin metadata and allow labels to wrap. Regression fixtures adopt the actual host defaults, verify a control receives them, require label/value center offsets below 1px, and verify zero metadata padding. No API/schema changes. Validation passes: production build, five frontend test files, 11 focused detail fixture checks, 376 combined browser fixture checks (832 CSRF-backed requests), and 66 archive checks. Nine focused checks also pass on actual Nextcloud using candidate frontend asset interception and a disposable account that was removed successfully; desktop/light and compact/dark/RTL host screenshots were visually inspected. This verifies host CSS integration with the candidate, not deployment of 0.6.8. Privileged deployment and installed-byte acceptance remain pending.

## Detail metadata and long selection labels — 2026-10-10

Prepared 0.6.7 follows user screenshots: Object details uses aligned icon definition-list rows, compact scalar values and wrapped full paths, with the existing preview/sticky Close header and actions. All five Material selects keep selected values on one line with ellipsis. A version-specific Vue directive adds selected-label ellipsis and nested-field flex sizing to the official select shadow roots because Material Web 2.5.0 exposes no label CSS part; option labels and accessible display text remain complete. Resize/update/selection lifecycle measures actual overflow and supplies the existing app tooltip only when truncated, for hover/focus. Tooltips stay suppressed while the select listbox is open so Escape closes the listbox directly. No native title, remote icon, API/schema or shell changes. Validation: production build, five frontend test files, 373 combined built-frontend browser fixture checks (832 CSRF-backed requests), and 66 release archive checks pass. Desktop/light and compact/dark/RTL detail and ellipsis-tooltip screenshots were visually inspected. Installed Nextcloud acceptance remains pending root deployment; no commit/push.

## Consistent Material selection fields — 2026-10-10

Prepared 0.6.6 replaces all five production native selects with official @material/web 2.5.0 md-outlined-select/md-select-option: object sort, token status, token sort, Move destination and token access boundary. Preserve models, scopes, API authorization and field labels. Use top-layer popover positioning inside scrollports/native dialogs, plugin typography/color tokens and responsive widths. Escape from an open option list must not dismiss the enclosing task/details; a closed field still permits normal parent Escape. Existing scope selection retains its official md-menu. No schema/API or host-shell changes. Final local validation: build, five frontend suites, 61 focused / 341 combined browser fixture checks (828 CSRF-backed requests in the combined run), and 66 archive checks pass. Covers pointer/keyboard selection, Escape preserving parent dialogs, closed-field dismissal, async initial labels, scope enforcement UI, disabled busy state, sticky scroll preservation, viewport 320/390/1440, dark/light and RTL. Final screenshots visually inspected. Installed 0.6.6 acceptance pending root deployment; no commit/push.

## Two-row sticky header refinement — 2026-10-10

Prepared 0.6.5 follows the user request to pin the existing Objects/count/selected/Sort row together with the column header. Both existing rows share one opaque sticky wrapper; no additional visible row. Progress/errors remain outside that wrapper. Object details/Close now has a 72px minimum height and 12px vertical padding, with keyboard scroll clearance adjusted for both headers. Scope-menu focus restoration continues to preserve scroll. No API/schema or Nextcloud shell changes. Build, five frontend suites, 42 focused / 279 combined browser fixture checks and 66 archive checks pass. Desktop/light and compact/dark/RTL screenshots visually inspected. Tests verify both summary and columns remain pinned together, scroll stays unchanged after scope-menu closure, and the 72px detail header keeps Close clickable at the end. Installed verification requires root deployment.

## Sticky headers — 2026-10-10

User requests sticky checkbox/Name/Type/Binding and OBJECT DETAILS/Close headers. Prepared **0.6.4** uses scoped CSS sticky inside each independent scrollport, opaque theme-matched backgrounds and local z-index. Compensate existing scrollport padding (objects 16px, details 28px) so headers pin to the actual top, with keyboard scroll clearance. No extra rows, API/schema or Nextcloud shell changes; no commit/push. Build, five frontend suites, **279 combined fixture browser checks** and 66 archive checks pass. All 42 focused checks also pass, including scope-menu focus restoration without scrolling the sticky anchor back to its flow position. Desktop/light and compact/dark/RTL screenshots visually inspected. Installed 0.6.4 verification awaits root deployment. The user's latest screenshot shows v0.6.3; this is user-provided deployment evidence, not a fresh installed API/browser run.

## UI-14 header correction — 2026-10-10

User supplied a screenshot showing v0.6.2 and rejected the extra selection-control layer. Prepared **0.6.3** moves select-all into the checkbox column and the scope arrow immediately before Name in the existing column-header row. Removed the standalone selection row/visible scope label; scope remains in accessible label, tooltip and checked menu choice. Mobile retains the single compact header with Type/Binding hidden. Row columns/insets and selection behavior are unchanged. No commit/push. Build, five frontend suites, **268 combined fixture browser checks** and 66 archive checks pass. **32 focused browser fixture checks** also pass, including details-open single-header geometry. Desktop/details and mobile screenshots visually inspected; installed 0.6.3 verification awaits privileged deployment. Earlier 0.6.2 evidence remains historical, not a 0.6.3 installed result.

## UI-14 continuation — 2026-10-10

User authorized the next task, UI-14. Prepared source/build version is now **0.6.2**, including uncommitted UI-13 and UI-14 work after 39625cc; no push. UI-14 adds Loaded / All matching selection modes using official Material Web menu items, checked/mixed state and exclusions. All matching captures a lightweight parent/search/revision descriptor; commands resolve bounded pages and perform a final revision check before clipboard/writes. Copy/Paste/Move/Remove/Rename retain unloaded metadata. Context changes clear selection; sort preserves it. Existing per-object endpoints reauthorize and partial completion retains remaining IDs. No schema or new endpoint. See bulk-selection-and-import.md for the contract. UI-15/16 remain planned. Final local validation passes: **265 built-frontend browser fixture checks** (825 CSRF-backed fixture requests), five frontend suites, 30 actual SQLite QueryBuilder paging checks, 69 strict-double service checks, schema validation and 66 archive checks. Mobile RTL/dark screenshot inspected; official check/select_all font subset refreshed and ligatures verified. Keyboard regression exposed option activation using close-menu rather than click; fixed and full rerun passed. Installed 0.6.2 acceptance requires privileged Snap deployment. Do not treat the earlier 0.6.1 request as confirmed deployment.

## Previous UI-13 work — 2026-10-10

Latest user instruction: commit the pending packaging/backlog work, then implement **UI-13**. Commit `39625cc` records the prior changes; no push. UI-13 is now implemented in prepared source/build **0.6.1**: 25-object batches, global server sort/count, conservative root revision invalidation, bounded batch hydration, append progress/retry, keyboard fallback and bounded history restoration. UI-14–16 remain planned; do not implement them without a new instruction. See [requirements](design/bulk-selection-and-import.md) and the latest [UI task status](agile/ui-tasks.md).

UI-13 evidence: **30 SQL/service checks** using installed Nextcloud QueryBuilder + actual SQLite queries; **238 built-frontend browser fixture checks**, four frontend model suites, unchanged backend regressions/schema and **66 archive checks** pass. A browser regression found that explicit Reload objects restored old scroll and loaded multiple pages; the fix resets scroll/selection for that action while history retains deep-scroll restoration. Mobile screenshot inspected. These are local/fixture results, not installed 0.6.1 evidence. The user has been asked to deploy 0.6.1 via the Snap script because root/sudo password is required. Next: run `MEDIASTORAGE_TEST_DISPOSABLE=yes python3 tests/paging_http.py`, then installed browser acceptance, after confirmed deployment. The access HTTP harness now matches the package version so US-MS-07 can be validated on 0.6.1. UI-13 changes are uncommitted after 39625cc.

Committed US-MS-07 as `bfd532c` following the user's request; no push. US-MS-07 source baseline was **0.6.0**, with 61 streaming/protection + 64 access + 76 token local checks. After the user reported rebuilding, a fresh authenticated installed-page probe reported **0.6.0**. Deployment version is now observed; installed acceptance suites for 0.6.0 remain pending, including native player, parallel streams and configured policy checks. The page-version probe alone does not establish those results.

Continued independent **US-MS-08 packaging** work: `npm run package` produces `dist/mediastorage-0.6.0.tar.gz` plus checksum, a deterministic allowlisted archive with source/output fingerprint and internal manifest. `python3 tests/package_release.py` passed **66 checks**; frontend build passes. Packaging requires Python 3 standard library in addition to Node/npm. The packaging slice was committed in 39625cc before starting UI-13. Read [Sprint 04](agile/sprint-backlogs/sprint-04.md) and [Sprint 05](agile/sprint-backlogs/sprint-05.md); exact-archive installation, compatibility/security/proxy/restore and manual UI gates remain open. No release was published. Do not mark US-MS-07/08 complete from local checks.

The following sections retain the earlier installed baseline and historical decisions; the status above supersedes source-version/next-task statements below.

# Agent handoff — 2026-10-09

**Latest verified installed release: 0.5.1.** On 2026-10-10 the full temporary access HTTP suite passed **47 checks**, including anonymous exact-byte GET, HEAD with correct representation length/no body, expiry/revocation, scope/issuer/resource changes and owner recreation. The existing Phase 3 HTTP suite passed **130 checks** on the same installed release. Both suites cleaned their dedicated accounts/originals. Previous 0.4.1 browser evidence (305 checks) is historical; no 0.5.1 browser suite was run because this story changes delivery APIs, not UI behavior.

**Current source/build: 0.5.1, installed; US-MS-06 complete on the local target.** Session/CSRF and scoped-bearer temporary URL issuance/revocation, pinned per-resource GET/HEAD delivery, migration 000500 and owner cleanup are implemented and live-verified. Local evidence: 64 temporary access checks plus 76 token checks, 69 baseline + 62 bucket/copy + 46 upload checks, populated SQLite upgrade/re-entry, three frontend suites and build pass. MySQL/PostgreSQL schema generation is separate from actual target Snap MySQL execution. Source inspection identified Nextcloud's empty-response HEAD length rewrite; public ICallbackResponse fixes it without core changes. See [Sprint 04](agile/sprint-backlogs/sprint-04.md) and [US-MS-06](agile/user-stories/US-MS-06.md). Next is US-MS-07: Range/validators, rate/abuse and hotlink policy. Existing Copy virtual path remains metadata-only; this story adds APIs, not a new UI screen. The user authorized committing the accumulated UI-10 and US-MS-06 changes and continuing to US-MS-07 on 2026-10-10. Push was not requested.

## Start here

The app is `mediastorage` 0.3.3. The user approved production implementation and confirmed virtual buckets. Nextcloud 34.0.4 was initialized and the user installed 0.3.0. Current source includes a Vue/Material explorer, persistent virtual buckets, reference Copy/Paste and token management. Live HTTP: 91 checks passed. Final deployed frontend: **46 browser checks passed with installed assets, cache disabled and no candidate interception** after the user redeployed the host CSS/layout correction. Upload, previews, signed URLs and binary delivery remain deferred. The sections below record historical decisions; this current status and the production contract supersede their unresolved-bucket/unimplemented-UI statements.

Read the documentation index, current [Sprint 04](agile/sprint-backlogs/sprint-04.md), architecture decisions, schema, API contract, security design, and tests/README.md. The original `.chat/prompt1.md` is ignored by Git and may not exist on another machine; the tracked docs plus this handoff carry the continuation context. Do not require the original Downloads knowledge folders or screenshot to apply the tracked skills.

Latest correction: Copy means the plugin virtual_path, not a Nextcloud native URL. Corrected source is deployed; 96 browser checks passed against installed assets with cache disabled and no interception. See the latest clarification below.

Latest cache correction: 0.3.1 is installed. Replacing 0.3.0 assets under the same version left cache URLs unchanged; prior cache-disabled tests missed existing-browser behavior. The version bump changed both JS/CSS URLs. All 99 installed browser checks passed with cache enabled and no HTTP-cache clearing, including served-byte equality and existing dialog/theme/plugin-path regressions. No schema change or Nextcloud restart is needed.

## Latest user decisions

- 2026-10-10: exclude actual screen-reader testing from UI-10/release acceptance at the user's request. Retain physical mobile/keyboard, actual browser zoom and all-state contrast checks. Accessible names and existing keyboard/accessibility-tree tests remain in scope. This supersedes historical screen-reader pending notes without claiming those tests passed.

- 2026-10-10: the user accepted installed 0.4.1 without observed errors and requested continuation. UI-09 video and automated UI-10 acceptance now pass: 49 focused checks and 305 combined installed browser checks, plus 130 Phase 3 HTTP checks. This slice changes only tests/documentation; production remains 0.4.1. Physical device/keyboard, actual browser zoom and complete composited-state contrast remain manual gates; Phase 4 delivery is still planned. See [integrated acceptance](design/integrated-acceptance.md).

- UI-03: the user reports that the deployed UI works and restores the previously opened view. This is user acceptance, not an independently rerun installed browser suite.
- UI-09 upload storage (2026-10-10): each account receives its own `Media Storage/YYYY-MM-DD/` folder in its Nextcloud files. Group new uploads by calendar day, without hour-level folders. The plugin may add original files through upload; its Move/Rename/Remove/Clear/Delete actions continue to affect virtual metadata only. Users may move or otherwise manage original files later through Nextcloud. Upload and preview are verified in installed 0.4.1; see the current evidence above.

- Author: Kongphai Wutthichaiya. Licence: AGPL-3.0-or-later; retain third-party notices.
- The plugin's own area should feel friendly and easy to use through Google Material Design 3. Preserve Nextcloud's header, global navigation, and other host styling.
- Use Vue compatible with the target Nextcloud release. `@material/web` is the intended component direction; actual frontend dependencies/build integration are not installed yet. Check versions and real browser integration before claiming support.
- The user supplied navigation rail/drawer skills and prefers `md3-navigation-drawer` for bucket navigation, similar in structure to MinIO. Do not replace it with a rail merely because one is available.
- The reference layout has a left bucket list/filter/create action, main search, bucket heading and actions, breadcrumb, and object listing. It is a functional layout reference; the desired visual treatment is Material rather than an exact MinIO dark-theme copy.
- Buckets are a newly requested requirement in addition to folders. No bucket schema, migration, API, or production UI is implemented. The standalone study includes sample-only bucket creation.

## Responsive UI design study

The user requested mobile/desktop design using MinIO-like organization with Material styling. See [responsive plugin design](design/responsive-plugin.md), [interactive sample](design/prototype/index.html), [UI task backlog](agile/ui-tasks.md) and [study validation](design/validation.md). The proposal uses a standard drawer from 840px available app width, compact modal navigation below that, rows on narrow panes and optional desktop details from 1200px. Breakpoints use the plugin container, not device labels. The sample is standalone, uses in-memory data and changes no production template/API/storage. Preserve this distinction when reporting progress.

Use the Add FAB to open Add from Nextcloud or New folder; uploads/delivery remain unimplemented. Bucket destinations in the study are proposed only. Production can begin with the existing owner-root Library while bucket semantics are unresolved. Chrome study checks passed; actual Nextcloud integration, screen-reader, touch and full zoom/contrast validation remain pending.

## Latest action revision — documentation updated before code

The user requests a creation FAB combining Add from Nextcloud and New folder, contextual md3-toolbar for Move/Copy/Paste/Remove links and single-reference Rename, md3-tooltip hover/focus feedback without dismissing open menus, and approximately +3px small desktop text. See [reference action specification](design/reference-actions.md). These commands affect plugin metadata only; many independently named links may share one physical Nextcloud file. Dedicated source-reference Copy/Paste is not implemented and requires a validated backend contract. Existing move/rename/remove semantics remain virtual-only.

The user corrected the skill name and confirmed `.agents/skills/md3-extended-fab/`; use that skill with md3-menu for the creation menu. The standalone prototype now implements this action revision on sample data. In-memory reference-model tests and 71 Chrome/CDP UI checks passed; snapshots are refreshed. Production source/template/API behavior is unchanged, and backend Copy/Paste remains pending. See design/validation.md for exact evidence and limitations.

## Latest layout revision

The standalone study uses one title/search header, nested-only breadcrumbs, symmetric content insets and a bottom action band. See [layout refinement](design/layout-refinement.md), recorded before code changes.

Current user decision: hide Add FAB whenever selection or clipboard context displays the toolbar, on **every width**. This supersedes earlier compact stacking/menu-over-toolbar requests. The separate 56px trailing X clears selection and clipboard together, closes overlays and restores Add focus. Toolbar and X share the existing bottom action band without reducing list height or adding compact scroll-end padding. Mobile keeps equal 24px group insets and adaptive command packing (five commands fit at 390px); overflow contains only hidden commands. Actual footer space, resize/font/group changes and focus/menu stability are measured. FAB insets remain 29px desktop and 24px compact when visible.

The + Add button beside Buckets opens a sample-only bucket dialog with empty/duplicate validation and focus restoration. Sample destinations reset on reload; production storage semantics/persistence remain unresolved. Current study: 332 Chrome checks passed, including all-width FAB/toolbar exclusion, selection-only/clipboard-only/combined cancellation, both Add entries after cancellation, nine viewports, short heights, adaptive packing, keyboard, tooltip/menu, RTL and reduced motion. Snapshots were refreshed and mobile visually inspected. Production integration remains pending.

Latest menu correction: intrinsic width prevents fixed-position menus from changing size after placement. FAB menu trailing edges now align with FAB (RTL included), preserving the 29px desktop inset and compact geometry; very narrow menus clamp inside the viewport. Initial/repeated opens and live resize are measured. Current standalone evidence is **365 Chrome checks passed**, with desktop/mobile menu snapshots visually inspected. See design/validation.md; production integration remains pending.

## Bucket question still open

The user has not answered whether buckets are virtual namespaces inside this plugin or real S3/MinIO buckets. The existing product uses Nextcloud storage and must not duplicate its storage engine. The proposed default is **owner → virtual bucket → virtual folders → file references**, with a separate root per bucket, but this is a proposal, not an accepted architecture.

Resolve the meaning before implementing bucket persistence/storage. Continue independent work such as the frontend build, design tokens, or a clearly labeled UI prototype while awaiting that answer. Do not silently add S3 infrastructure or describe virtual buckets as real object-storage buckets.

For virtual buckets, document naming/uniqueness, stable IDs, default bucket and populated 0.2 upgrade mapping, cross-bucket moves/bindings, removal semantics, API compatibility, path/URL qualification, token boundary behavior, owner cleanup, and transaction/concurrency rules before implementation. Folder-scoped tokens must not gain access because a node moves between bucket boundaries. Bucket/root IDs remain owner-scoped; removal must preserve physical files.

## Verified baseline and limits

Historical execution on this host: Nextcloud 34.0.4, Snap revision 54326, PHP 8.4.26, SELinux enforcing, Snap-configured MySQL (exact server version not queried). App upgrade 0.1.0 → 0.2.0 succeeded.

- `sh scripts/php-snap.sh tests/run.php`: 69 checks.
- `sh scripts/php-snap.sh tests/tokens.php`: 61 checks.
- `sh scripts/php-snap.sh tests/schema.php`: passed, including populated SQLite schema upgrade and re-entry.
- `MEDIASTORAGE_TEST_DISPOSABLE=yes MEDIASTORAGE_TEST_PHASE=2 python3 tests/http_integration.py`: 70 live HTTP checks.
- All nine tracked Material skills passed `quick_validate.py`; this is documentation validation, not rendering/build verification of supplied navigation assets.

Existing backend: owner-isolated virtual hierarchy, Nextcloud file binding/rebind, virtual-only deletion, secure scoped token issue/list/revoke/rotate, bearer-only external metadata APIs, and owner-deletion/recreation cleanup. Browser management uses session authentication and CSRF. Restricted bearer scopes and physical File ID boundaries are already enforced.

Not implemented: bucket model; Vue explorer; upload transport; previews/player integration; token dashboard; signed media URLs; media streaming/ranges; rate limiting; hotlink policy UI. `media:upload` is reserved, not an available upload endpoint. Metadata resolution is not binary delivery. Other actual database/server deployments and wider lifecycle races remain unverified.

## Next implementation sequence

1. Resolve and document bucket semantics, then update schema/API/security/upgrade design and backlog before bucket code.
2. Establish reproducible Vue + Material Web frontend build and app asset loading compatible with Nextcloud 34. Verify CSP and locally bundled assets; no core edits or blanket document CSS reset.
3. Build an app-scoped theme and drawer/object-browser shell. Desktop drawer and compact modal drawer need keyboard/focus/RTL checks; use available plugin width rather than assuming the entire browser belongs to the app.
4. Implement approved bucket backend with incremental migration and regression checks, then connect bucket and folder navigation/CRUD to real session endpoints.
5. Add existing-file binding/recovery and token-management UI. Display new secrets once, never persist/log them in browser storage; keep external credentials out of browser calls.
6. Implement upload through supported Nextcloud Filesystem APIs with size/MIME/permission validation, followed by preview integration against real host APIs.
7. Add copyable media access only when its delivery path exists. Do not fabricate a working public or signed URL before Phase 4; label available metadata/path actions accurately.

For each slice, keep docs synchronized and record meaningful observed checks. Work incrementally; do not call the full explorer complete after building the shell.

## Skills available in the repository

`md3-button`, `md3-extended-fab`, `md3-card`, `md3-dialog`, `md3-divider`, `md3-list`, `md3-loading-indicator`, `md3-menu`, `md3-radio`, `md3-search`, `md3-switch`, `md3-text-field`, `md3-toolbar`, `md3-tooltip`, `md3-navigation-drawer`, `md3-navigation-rail`.

Each newly created component skill includes do/don't guidance and source limits. Cards need semantic custom HTML/CSS unless installed APIs prove otherwise. Extended FAB uses `md-fab` with `label`. Expressive loading morphs need custom work or an explicitly labeled baseline progress fallback. Some downloaded pages were duplicated/mislabeled/empty; provenance files record these gaps. The drawer skill has a contradictory width/padding arithmetic sentence; verify source measurements rather than blindly copying it. Library APIs/tokens must be verified against the installed version.

Menu preparation: `md3-menu` was added after studying all four supplied menu captures and cross-checking Material Web and WAI-ARIA. It distinguishes baseline web support from Expressive design, covers do/don't rules and accessibility, and records missing token details. This is skill preparation only; no menu UI or frontend build is implemented.

Radio preparation: `md3-radio` covers single-choice groups, default versus unanswered state, density, keyboard/form behavior and the Material Web label warning. The supplied apparent Overview is a duplicate Specs capture; provenance records this gap. Skill validation passed; no radio UI or browser integration was executed.

Search preparation: `md3-search` covers contained/divided styles, docked/full-screen layouts, focus/announcements, async query state and actual name-search scope. All four supplied Search captures were studied; Web availability is marked unavailable, so implementation requires custom composition rather than invented md-search APIs. Skill validation passed; no search UI or browser integration was executed.

Switch preparation: `md3-switch` covers independent binary settings, track/handle/target sizes, stable labels, keyboard/form behavior and async persistence. Supplied -3/-4 captures both contain Accessibility; Guidelines content remains unavailable. Material Web label and event-documentation caveats are recorded. Skill validation passed; no switch UI or browser integration was executed.

Text-field preparation: `md3-text-field` covers filled/outlined variants, persistent labels, helper/error regions, textareas, readonly fields, affixes, counters and accessible validation. All four supplied pages were studied. References record Material Web external-label limitations, image-source issues and the project UTF-8 byte limits. Skill validation passed; no text-field UI or browser integration was executed.

Toolbar preparation: `md3-toolbar` covers docked/floating Expressive designs, action hierarchy, responsive overflow, geometry, FAB pairing and composite keyboard focus. All four supplied pages were studied and relevant specification images inspected. References record web placement exceptions, Material/APG keyboard differences and the unavailable web component. Skill validation passed; no toolbar UI or browser integration was executed.

Tooltip preparation: `md3-tooltip` covers plain/rich variants, geometry, placement, transient/persistent behavior and accessible hover/focus dismissal. All four supplied pages and both measurement images were studied. References distinguish noninteractive tooltip semantics from interactive rich popups, record the exit-delay interpretation and unavailable web component. Skill validation passed; no tooltip UI or browser integration was executed.

## Environment and secrets

On this host the app URL is `http://127.0.0.1/index.php/apps/mediastorage/`. It is local test infrastructure, not a portable hosted URL. `/tmp/mediastorage-nextcloud-admin.json` held disposable test credentials; it is untracked, machine-local, and may disappear after reboot. Do not copy secrets into docs/Git or assume this file exists on another machine. Obtain authorized test credentials on the destination environment if necessary.

`php-snap.sh` uses the Snap PHP/base loader for local checks; it does not recreate the confined service environment. The PHP CLI live harness remains unexecuted; live evidence comes from Python HTTP tests. Live tests create/delete disposable fixture accounts/files; use the explicit disposable flag only against an authorized test instance.

Root deployment on this host: `sudo sh scripts/deploy-snap.sh`. The script disables the app, copies package files, then enables it to run migrations. Current sudo permissions may allow inspection only; do not assume passwordless deployment or request that the whole coding agent run as root. Discover the destination runtime afresh on another machine.

## Git continuation

Phase 1: `81a917e`. Phase 2: `f57a04c`. Material skills: `4441b57`. Branch: `main`. Remote: `https://git.kohtnas.com/publicgroup/nextcloud-media-storage.git`.

The user authorized committing and pushing the handoff and skills on 2026-10-09. Consult Git log/status for the final handoff commit and synchronization; do not reuse that authorization as an unconditional instruction to push future work. Inspect local changes before continuing and preserve unrelated edits.


Latest row feedback correction: the primary action extends through row whitespace and hover/press/keyboard focus feedback spans the whole row. Keep sibling checkbox/info actions independent and preserve dimensions/insets. Current standalone evidence: **383 Chrome checks passed**, including desktop/mobile, RTL/dark theme and existing regressions. Mobile row feedback screenshot visually inspected; production integration remains pending.


Latest visual correction: full-row feedback and the primary focus outline use 16px corners on desktop/mobile. Existing insets, dimensions, straight dividers and independent controls are preserved. 383 Chrome checks passed after the change; mobile row-feedback image refreshed and inspected. Standalone study only.


## Production work started — latest user decision

2026-10-09: User approved the prototype for implementation and explicitly confirmed virtual buckets. This resolves the previous bucket question. See software/08-production-explorer.md for the documentation-first contract. Current localhost Nextcloud was uninitialized despite historical evidence above; web setup has now initialized 34.0.4 using Snap MySQL. Admin credentials are in the private /tmp file (0600), never Git. sudo currently requires a password; do not claim deployment until verified. Production frontend/backend work is in progress.

## Current production evidence and next step

See software/08-production-explorer.md and tests/README.md. `tests/explorer.php` passes 69 baseline + 23 bucket/copy checks; tokens.php passes 66; schema.php verifies populated SQLite upgrades/re-entry and MySQL/PostgreSQL SQL generation. Build and frontend rules pass. Live browser tests create and delete a dedicated account/file, and cover real DAV binding, rename/copy/move/remove, bucket/folder navigation, token issue/rotate/revoke, ephemeral secrets, responsive geometry, drawer Escape and physical-byte preservation. Candidate assets were CDP-intercepted only for app JS/CSS during preparation. Final deployment has now passed the same 46 checks without interception and with cache disabled. No credentials belong in Git. No commit or push authorized for this implementation yet.

## 2026-10-10 UI correction

User reported dialogs at top-left and purple Material hover/focus/pressed states. Actual-host probes confirmed dialog margin:0 from Nextcloud core and absent Material system primary roles. Explicit scoped centering and app color-role mappings now fix both; heading colors also follow the plugin theme. Added Copy Nextcloud link beside Rebind for available bindings, using authenticated native `/f/{fileId}?openfile=true`, with clipboard-denied manual-copy fallback. This is a native viewer link, not public/signed/raw media delivery. Candidate assets passed 96 live browser checks; the user redeployed, and all 96 passed again against installed assets with cache disabled and no interception. No commit or push requested for this revision.

2026-10-10 user clarification supersedes the native file-link feature: Copy means the plugin's exact bucket-relative virtual_path, including virtual alias/folders. Replace Copy Nextcloud link with Copy virtual path, retain manual-copy fallback and show bucket context. This is metadata only; plugin browser media delivery is still deferred. Dialog and green interaction-state fixes remain. User redeployed the correction; 96 browser checks passed against installed assets with cache disabled and no interception.

0.3.2 latest source: user required replacing the drawer footer slogan with only the plugin version. PageController now supplies IAppManager version through escaped template data and a Vue prop. Both slogan lines are removed from the production UI; footer shows v0.3.2. Metadata increments preserve cache invalidation. Build/PHP syntax and 33 fixture checks pass; installed verification pending deployment.

## Material component correction — 0.3.3 (requirements before code)

The production explorer used native styled buttons for FAB, icon and toolbar commands despite bundling Material Web. Replace supported actions with actual `md-fab`, `md-icon-button`, `md-filled-tonal-icon-button` and `md-text-button`. Preserve responsive toolbar packing, independent cancellation, focus restoration and reference-only semantics. Use the official `md-ripple` on custom navigation, menu and file-picker controls. Attach the object primary ripple to its native button while drawing it over the full rounded row; checkbox and details actions remain independent. Do not add duplicate ripples to library buttons.

Replace the static SVG icon wrapper with `md-icon` and an official Google Material Symbols Outlined font subset. Bundle the font locally with its Apache-2.0 license and provenance, preserving Nextcloud CSP without external font requests. Update overlay event delegation and keyboard selectors for custom elements. Verify real pointer ripples, disabled controls, keyboard activation, light/dark states, compact packing, menus/tooltips and font loading under CSP. Retain the installed-version-only drawer footer. Release 0.3.3 combines this correction with the pending 0.3.2 footer change; deployment and installed-browser verification remain pending. No API or schema changes.

0.3.3 preparation verified: production build and frontend rule checks pass; 71 built-frontend HTTP fixture checks pass with 20 CSRF-backed requests. The final assets pass 134 browser checks in the actual Nextcloud host using candidate JS/CSS/font interception and disposable account cleanup. Both mobile and desktop candidate screenshots were visually inspected. Actual pointer animations, disabled suppression, keyboard/menu/tooltip interaction, full-row geometry, responsive packing and FAB/menu insets are covered. PHP bootstrap/template syntax checks pass. Source version is 0.3.3; privileged deployment, installed-version display and warm-cache upgrade verification are pending. Do not describe candidate results as installed evidence. Screen-reader, real touch and full zoom/contrast validation remain deferred.

0.3.3 installed verification (2026-10-10): after the user deployed, all **138 live Nextcloud browser checks passed with cache enabled and no candidate interception** (Chrome 154.0.8037.97). Both JS/CSS asset URLs changed from the recorded installed release and served bytes match the local build. The server supplies 0.3.3 and the drawer displays only v0.3.3. Official local icons/font and actual Material ripples load under host CSP; disabled/keyboard/menu/tooltip behavior, responsive toolbar/FAB geometry, light/dark dialog states and virtual-path/reference/token regressions pass. Installed mobile/desktop screenshots were visually inspected. The dedicated fixture account was removed and the harness exited successfully. Screen-reader, real touch and full zoom/contrast validation remain deferred.

0.3.4 preparation verified (2026-10-10): production build and frontend rule checks pass. 107 built-frontend fixture checks pass with 20 CSRF-backed API requests; 170 actual-Nextcloud candidate browser checks pass using local JS/CSS/font interception and disposable DAV folders. The original installed spacing failure was reproduced (53px Add bucket width, zero padding) before correction. Rendered Add bucket and labeled toolbar spacing, one-row picker navigation, root/pending disabled state, parent/Home keyboard behavior, focus return, long names, selection/name preservation and content-hashed font URL pass. Candidate desktop, dark compact picker and nested compact screenshots were visually inspected. Installed baseline is still 0.3.3; 0.3.4 deployment and installed warm-cache/font-byte verification remain pending. No API/schema changes.

0.3.8 changes only bucket editor Clear contents/Delete bucket colors to normal on-surface text/icons, as requested. The supplied screenshot shows bucket editing in use, but installed-version/API acceptance has not been independently rerun. Privileged deployment and installed acceptance remain pending.
