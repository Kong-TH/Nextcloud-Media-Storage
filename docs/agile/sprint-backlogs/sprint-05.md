# Sprint 05 — Release readiness

## 0.13.0 candidate continuation — 2026-12-15

The owner requested resuming the separated multi-destination feature. Baseline merge `a6c15a7` preserves released 0.12.6 and the WIP history. [Feature acceptance](../../release/0.13.0-multi-destination.md) records bounded multiple-target upload/import orchestration and local model/browser/HTTP cases. UI fixture acceptance passes 52 focused and 555 combined checks; the final exact archive passes 382 HTTP checks on isolated Nextcloud 35.0.4 / PHP 8.4.28 / SQLite with cleanup. Production Snap/MySQL upgrade/restore, actual proxy/logging/load/recovery and older manual UI/mount/lifecycle gates remain deferred. This candidate is not a published release or production deployment.

## GitHub Release 0.12.6 — 2026-12-15

The owner reported completing the release. GitHub confirms [v0.12.6](https://github.com/Kong-TH/Nextcloud-Media-Storage/releases/tag/v0.12.6) is published, with archive and checksum assets, targeting `fce7db5`. The archive digest matches the local package. App Store publication and production installation have not been independently verified. Existing production and manual acceptance gates remain open.

## Starting bucket label — 2026-12-15

The 0.12.4 candidate shows “Default bucket” or “บักเก็ตหลัก” in the closed Settings dropdown. The stored default and explicit bucket IDs retain the same format. The installed Settings suite passed 25 HTTP checks, and Chromium verified both labels, save and reload, and compact keyboard dismissal on the exact archive. See [regression cases](../../software/09-feature-test-cases.md#0124-starting-bucket-label).

## Local 0.12.3 acceptance — 2026-12-15

The owner reviewed the Thai UI in the 0.12.3 local preview and confirmed the wording was clear.

The exact 0.12.3 archive passed 395 installed HTTP checks across eight suites on Nextcloud 35.0.4, PHP 8.4.28 and SQLite. Chromium exercised the installed Settings page at 1200 and 390 px, including keyboard selection and Thai persistence. This review found the blank starting-bucket label subsequently corrected in 0.12.4. See [validation and remaining checks](../../software/09-feature-test-cases.md#installed-0123-regression-and-preview). US-MS-08 remains open for production Snap/MySQL upgrade, backup/restore, proxy, load and recovery acceptance.

## Settings accent preference

Preferences provides seven paired Material radio swatches. The first account default uses the existing green, and saving persists the selection to Nextcloud user configuration. Desktop and compact local browser checks passed alongside the 23-case installed Settings HTTP suite.

## Settings 0.12.0 — 2026-12-03

Implemented Preferences, Object display and administrator token policy. Nextcloud configuration stores account preferences and the administrator policy. New secret lengths are 16–64 characters, default 32. The local candidate passed the installed HTTP suites and desktop/compact Settings browser flows. See [feature test cases](../../software/09-feature-test-cases.md) for observed results and remaining gates. Production acceptance from earlier sprints remains open.

The 2026-12-04 Thai copy follow-up passed 464 Chromium fixture checks and 22 Settings HTTP checks on isolated Nextcloud 35.0.3. See [feature test cases](../../software/09-feature-test-cases.md) for the localization scenarios and pending installed UI review.

## Drawer bucket section (0.11.1) — 2026-11-25

The Buckets heading, Add action, filter and bucket list form a separate drawer section. The bucket surface and version footer share one color across the full drawer width. The controls share the workspace navigation inset. The Buckets panel starts 8 px below the workspace menu. The bucket heading has 12 px of bottom padding. Clearing a submitted folder search restores the current listing immediately, as verified with the native clear control on local Nextcloud. The live bucket filter uses the same rounded bar and leading icon as folder search. Typing and clearing were verified in the local Nextcloud preview at both widths. On the signed-in local instance, the bucket rows and workspace destinations had matching left and right edges at both viewport sizes. The built frontend passed 455 Chromium fixture checks. A signed-in local Nextcloud 35.0.3 preview confirmed the panel aligns with both drawer edges at 1077 and 390 px.

The owner approved the drawer changes. Keep the build and deployment for the release that includes the Settings page.

## Bucket-only token restrictions and complete delivery paths — 2026-11-24

The owner requires token restrictions at the bucket level and delivery paths that keep all virtual folders. Media Storage 0.11.0 restricts new token issuance and rotation to owned bucket roots or account-wide access. The token form offers those choices. Existing folder-bound records retain their original access and require complete bucket-relative paths for media reads and temporary-link issuance. Scoped node listings remain unchanged for these legacy records. No schema migration is required. No production deployment was performed. The 0.11.0 candidate passed 262 HTTP checks on isolated Nextcloud 35.0.3. The standalone Chromium UI fixture passed 445 checks. See [feature test cases](../../software/09-feature-test-cases.md) for coverage and remaining production verification.

Pre-push rerun: all 372 installed HTTP checks passed, including duplicate filenames across folders. A separate populated 0.10.0 to 0.11.0 upgrade passed on SQLite with an existing folder-bound token. Production Snap/MySQL acceptance remains pending.

## Library-bound path investigation — 2026-11-24

User reports production path lookup returning `Media reference not found` with a token restricted to Library. Added HTTP cases using a synthetic image and folder, without production credentials or data. On a disposable Nextcloud 35.0.3 / PHP 8.4.28 / SQLite instance with exact Media Storage 0.10.0 archive, all 49 path HTTP checks pass: Library-bound token reads the synthetic nested image using query key and bearer header; prefixing Library in the path gives 404; a bucket override on a restricted token gives 400. Owner-wide selection of Library succeeds. Fixture accounts and data were removed. This does not reproduce or resolve the production 404; inspect the actual virtual path, token boundary/owner, and installed version without collecting the secret. Production has not been accessed.

## Home continuation checkpoint — 2026-11-11

Owner requested a committed [portable handoff](../../manual/home-handoff.md), upload to MinIO and verified LATEST.json pointer. Carry source/history plus the exact tested 0.10.0 artifact, exclude private material, and verify remote hashes before publishing the pointer. Next work is authorized-server Snap/MySQL acceptance; no deployment or Git push is implied.

## Release-note wording correction — 2026-11-11

Remove the unsolicited signing warning from the public release-note template. Expected cases: future notes preserve package/checksum/install/change-list content without that paragraph; existing v0.9.0/v0.10.0 bodies lose only that paragraph; release assets remain unchanged. Template review and GitHub read-back passed; four release tests passed. This is a workflow documentation correction with no runtime version bump. Commit on dev and merge into main as requested; no push.

## Current continuation — 2026-11-11

Prepared 0.10.0 adds ID-free virtual-path reads and path-based temporary links. The [feature cases](../../software/09-feature-test-cases.md) map expected behavior to 30 local, 41 path HTTP and 76 legacy HTTP checks; see the [report](../../release/0.10.0-path-api.md) for target and limits. The owner now requires test cases and recorded outcomes for every feature, with connected Playground/browser UI checks when applicable. No connected session was available; no new visual acceptance or production deployment is claimed. Follow-up standalone Chromium fixture: 444 UI checks / 1036 CSRF-backed requests passed; compact and desktop screenshots inspected. This is fixture evidence, not remote installed-host acceptance. Final regression: all seven HTTP suites passed together, 353 checks on fresh isolated Nextcloud 35/PHP 8.4.27/SQLite; all local PHP suites, frontend, packaging and release tests passed. Owner authorized local commit for their own server trial; no push/deployment. Historical sprint sections below retain their original scope.

## UI-16 user acceptance and commit authorization — 2026-10-10

User confirms the deployed UI-16 works and authorizes committing 0.8.0. This records user acceptance after the deployment request, not an automated installed-byte or full installed-suite result. UI-01–16 feature implementation is complete; UI-10 physical mobile/keyboard, actual browser zoom and full-state contrast acceptance remains open (screen-reader testing excluded by user). At that checkpoint, the next technical work was US-MS-07 installed streaming/protection acceptance, followed by US-MS-08 exact-archive installation/upgrade, compatibility matrix, security/proxy/load review and backup/restore verification. Publishing/signing is a separate pending release action; no push is authorized by this checkpoint.


Status: US-MS-08 automated exact-archive acceptance verified; production/manual release gates remain open, 2026-10-10. US-MS-07 installed acceptance is complete on 0.8.0; see Sprint 04. No release publication is authorized by this work.

## Implemented and locally verified

`npm run package` builds frontend assets/notices and records source/output hashes, then emits an unsigned deterministic 0.6.0 archive and checksum. The artifact has one `mediastorage/` root, 52 runtime/manifest files and no development/private directories. `python3 tests/package_release.py` passes 66 checks: every manifest digest, archive checksum, normalized safe members, runtime input inclusion, repeat-build identity, version/source/asset mismatch rejection before output creation and file/directory symlink rejection. Metadata template is synchronized to 0.6.0 so rerunning identity configuration does not revert the version. Composer test commands now include streaming/protection tests.

This establishes local archive generation and validation only. It does not establish installation from the exact archive, app-store signature, vulnerability certification, compatibility beyond the recorded target, database restore or proxy behavior.

## Open acceptance gates

| Gate | Evidence/status |
| --- | --- |
| US-MS-07 installed HTTP / player / parallel stream / policy acceptance | Passed on installed 0.8.0: 76 access HTTP, 31 streaming/policy HTTP and 19 browser checks; see Sprint 04 |
| Install exact archive, upgrade populated data and compare installed bytes | Verified exact 0.8.0 archive on official Nextcloud 34.0.4 / PHP 8.5.11 / SQLite; populated 0.2.0 upgrade, all member hashes and served assets match |
| Database/version matrix | Actual targets: Nextcloud 34.0.4 / PHP 8.4.26 / Snap MySQL through 0.8.0; exact archive on Nextcloud 34.0.4 / PHP 8.5.11 / SQLite. PostgreSQL SQL generation is not a live deployment |
| Authorization and lifecycle security review | Developer source review, npm audit (zero reported advisories) and restored-archive owner/scope/revocation/preservation suites pass; no independent penetration-test claim |
| Proxy, logging and large-file behavior | Local Nginx forwarding and configured access-log redaction pass; actual production TLS/trusted IPs/error/tracing logs, memory/load/stalled storage/crash behavior remain open |
| Backup/restore consistency | Quiesced paired SQLite/config/files/code restore into a fresh container passes; actual MySQL backup/restore remains open. Copying older code alone is unsupported |
| Manual UI checks | Physical mobile/keyboard, real browser zoom and all-state contrast remain; screen-reader gate excluded by user |
| Publishing | Not performed; no app-store signing/upload or Git push |

## UI-13 continuation — 2026-10-10

User authorized commit and implementation of UI-13; commit 39625cc records prior packaging and UI-13–16 planned tasks, without push. UI-13 is implemented in prepared 0.6.1 source; no schema migration. Thirty local SQL/service checks pass with installed Nextcloud QueryBuilder and actual SQLite queries, covering 0/1/24/25/26/50/51/100, global name/type sorting, owner/search isolation, invalid inputs, stale revisions and changes between count/page reads. Frontend pager model tests and legacy backend regressions pass. Browser acceptance is being rerun after a regression exposed explicit Reload restoring old scroll; the fix resets scroll only for that action. Installed 0.6.1 verification remains pending. UI-14–16 remain planned.

UI-13 final local result: 238 built-frontend fixture browser checks pass after the Reload correction, including changed revision and deep-scroll restoration; 30 real SQLite QueryBuilder checks, four frontend suites and 66 archive checks pass. Prepared 0.6.1 package/build. Requested privileged Snap deployment for installed acceptance; no 0.6.1 installed result is claimed.

## UI-14 continuation — 2026-10-10

User authorized the next task. Prepared 0.6.2 contains Loaded/All matching selection, official Material scope menu, descriptor/exclusion counts and command-time bounded revision validation with progress. Commands cover unloaded selected objects and retain remaining IDs on partial failure. No new schema/API endpoint. Local validation passes: 265 built-frontend fixture browser checks, five frontend suites, 30 actual SQLite paging checks, 69 strict-double service checks, schema validation and 66 archive checks. Mobile RTL/dark screenshot inspected. Installed 0.6.2 acceptance pending root deployment. UI-15/16 remain planned.

UI-14 placement correction, prepared 0.6.3: user rejected a separate select-all row. Checkbox now occupies the existing checkbox header cell, with scope arrow before Name on the same header row. No visible extra scope-label layer; accessible label, tooltip and menu selected state retain the mode. Compact header hides only Type/Binding. Build, five frontend suites, 268 combined fixture browser checks and 66 archive checks pass; installed 0.6.3 acceptance pending.

Sticky header refinement (prepared 0.6.4): user requested the current object column header and Object details/Close to remain visible in their independent scrollports. Scoped sticky backgrounds/stacking compensate existing padding without adding rows. Build, five frontend suites, 279 combined browser fixture checks and 66 archive checks pass. Desktop/light and compact/dark/RTL scroll-end header/menu/Close checks included; scope-menu closure restores focus without moving list scroll. All 42 focused checks pass and final screenshots were visually inspected. Installed acceptance pending root deployment; no schema/API changes.

## Two-row sticky header refinement — 2026-10-10

Prepared 0.6.5 follows the user request to pin the existing Objects/count/selected/Sort row together with the column header. Both existing rows share one opaque sticky wrapper; no additional visible row. Progress/errors remain outside that wrapper. Object details/Close now has a 72px minimum height and 12px vertical padding, with keyboard scroll clearance adjusted for both headers. Scope-menu focus restoration continues to preserve scroll. No API/schema or Nextcloud shell changes. Build, five frontend suites, 42 focused / 279 combined browser fixture checks and 66 archive checks pass. Desktop/light and compact/dark/RTL screenshots visually inspected. Tests verify both summary and columns remain pinned together, scroll stays unchanged after scope-menu closure, and the 72px detail header keeps Close clickable at the end. Installed verification requires root deployment.

## Consistent Material selection fields — 2026-10-10

Prepared 0.6.6 replaces all five production native selects with official @material/web 2.5.0 md-outlined-select/md-select-option: object sort, token status, token sort, Move destination and token access boundary. Preserve models, scopes, API authorization and field labels. Use top-layer popover positioning inside scrollports/native dialogs, plugin typography/color tokens and responsive widths. Escape from an open option list must not dismiss the enclosing task/details; a closed field still permits normal parent Escape. Existing scope selection retains its official md-menu. No schema/API or host-shell changes. Final local validation: build, five frontend suites, 61 focused / 341 combined browser fixture checks (828 CSRF-backed requests in the combined run), and 66 archive checks pass. Covers pointer/keyboard selection, Escape preserving parent dialogs, closed-field dismissal, async initial labels, scope enforcement UI, disabled busy state, sticky scroll preservation, viewport 320/390/1440, dark/light and RTL. Final screenshots visually inspected. Installed 0.6.6 acceptance pending root deployment; no commit/push.

## Detail metadata and long selection labels — 2026-10-10

Prepared 0.6.7 follows user screenshots: Object details uses aligned icon definition-list rows, compact scalar values and wrapped full paths, with the existing preview/sticky Close header and actions. All five Material selects keep selected values on one line with ellipsis. A version-specific Vue directive adds selected-label ellipsis and nested-field flex sizing to the official select shadow roots because Material Web 2.5.0 exposes no label CSS part; option labels and accessible display text remain complete. Resize/update/selection lifecycle measures actual overflow and supplies the existing app tooltip only when truncated, for hover/focus. Tooltips stay suppressed while the select listbox is open so Escape closes the listbox directly. No native title, remote icon, API/schema or shell changes. Validation: production build, five frontend test files, 373 combined built-frontend browser fixture checks (832 CSRF-backed requests), and 66 release archive checks pass. Desktop/light and compact/dark/RTL detail and ellipsis-tooltip screenshots were visually inspected. Installed Nextcloud acceptance remains pending root deployment; no commit/push.

## Object detail row alignment — 2026-10-10

Prepared 0.6.8 fixes the user-reported label/value offset. The compact grid used baseline alignment across a flex label containing an icon and a plain value, placing values about 6px lower. Align both 24px lines at the row center. Nextcloud core also supplies 12px definition-list/term/value padding; explicitly reset that padding within plugin metadata and allow labels to wrap. Regression fixtures adopt the actual host defaults, verify a control receives them, require label/value center offsets below 1px, and verify zero metadata padding. No API/schema changes. Validation passes: production build, five frontend test files, 11 focused detail fixture checks, 376 combined browser fixture checks (832 CSRF-backed requests), and 66 archive checks. Nine focused checks also pass on actual Nextcloud using candidate frontend asset interception and a disposable account that was removed successfully; desktop/light and compact/dark/RTL host screenshots were visually inspected. This verifies host CSS integration with the candidate, not deployment of 0.6.8. Privileged deployment and installed-byte acceptance remain pending.

## UI-15 — Multi-source Nextcloud picker, verified 0.7.0

Authorized after checkpoint d9f2d18 (UI-13/14 and UI refinements through 0.6.8). Implemented independent source checkboxes, select-all after Home, selection across folders and a single-file virtual alias field. Multi-item imports retain source names, preserve folder structures and include selected descendants only once. Unsupported descendants are counted; conflicting names are never overwritten. Sequential source-authorized writes use owner-locked request/source identities so lost-response retries reuse existing references. Official Material linear progress covers bounded enumeration and confirmed writes; Stop stops future writes and retains already saved metadata. No physical originals are moved/deleted and no schema migration is required. A task is limited to 1000 source entries (including unsupported entries), 128 levels, and 2 MiB per WebDAV listing. Local task state does not survive reload; UI-16 review/flatten choices and larger-operation lifecycle remain next, not implemented by UI-15.

Verified installed 0.7.0 after user deployment: 12 focused browser checks without asset interception and 19 HTTP checks passed, including real database concurrent replay, owner isolation, CSRF, nested references and preservation of original bytes/path. Dedicated test accounts and originals were removed. Installed desktop and 320 px dark/RTL screenshots were visually inspected. Local validation passed: 396 combined browser fixture checks, six frontend test files, 19 import checks on top of 69 baseline service checks, build and 66 release archive checks. Explorer, upload, paging, token, access, streaming and schema regressions also passed locally; MySQL/PostgreSQL schema checks cover SQL generation, not execution. UI-16 remains next. No commit/push.

## Picker checkbox alignment — prepared 0.7.1, 2026-10-10

User reported checkboxes sitting above their file rows. Generic plugin dialog label/input rules overrode the selection label grid and added asymmetric 8px/24px input margins, expanding rows and displacing their centers. Restore grid centering and zero label padding/margins and checkbox margins only within multi-source picker rows; preserve independent navigation and selection targets. No API/schema/architecture changes. Regression assertion failed on 0.7.0 before the fix. Build, six frontend test files, 24 focused browser fixture checks and 66 archive checks pass. Candidate frontend on actual Nextcloud passed 14 focused checks with dedicated account cleanup, including checkbox/button center offsets below 1px at 1440/390/320 px; desktop/light and compact/dark/RTL screenshots were visually inspected. Candidate asset interception does not establish installed 0.7.1: root deployment remains pending. No commit/push.

## UI-16 — Per-folder import review, prepared 0.8.0, 2026-10-10

User authorized committing UI-15/alignment and continuing to UI-16; checkpoint 7fe4612 was created without push. UI-16 replaces the picker body in the same dialog with independent official Material select fields for effective source roots. Keep folder preserves the wrapper; Import contents here removes only that wrapper and preserves nested folders. Selected descendants follow their ancestor once. Prepare builds a bounded plan and shows destinations, unsupported/empty outcomes and exact counts before confirmation. Back/Edit choices are available before writes; after writing starts only same-operation Retry/Close can change the lifecycle. Stop retains confirmed references and waits for an in-flight write. The task remains memory-only, explicitly disclosed; Close/reload cannot resume it. Originals are unchanged.

Duplicate planned sibling names and existing destination names are checked before writes, using revision-validated 25-row destination pages (maximum 10000 destination entries), then rechecked on confirmation. Per-entry authorization/atomic conflict checks remain authoritative under races. Existing 1000 scanned source / 128-level / 2 MiB listing bounds remain. Review/preview initially render 25 rows with scroll and button disclosure. No schema or endpoint changes.

Validation: build, six frontend test files (ten-file roots, all keep/contents combinations, nested-only/empty/unsupported folders, overlap, duplicate names, exact/over source and depth bounds, revision changes and partial continuation), 19 PHP import checks plus 69 baseline checks, and 66 archive checks pass. Combined fixture regression passed 441 checks (1040 CSRF-backed fixture requests) before the final heading-color correction; the final focused fixture suite passed 69 checks, and 26 actual-host candidate checks passed after correcting the host heading-color override. Dedicated Nextcloud test account cleanup completed; desktop/light and 320 px dark/RTL screenshots were visually inspected. Installed 0.8.0 acceptance requires privileged deployment. Physical mobile, full zoom/contrast and wider release gates are not claimed. No UI-16 commit/push.

## US-MS-07 installed acceptance — 2026-10-10

US-MS-07 is verified on installed Media Storage 0.8.0 / Nextcloud 34.0.4 / PHP 8.4.26 / Snap MySQL. No production code, schema, API or asset changes were needed for this acceptance slice.

- `tests/access_http.py`: **76 live checks**, including exact ranges, conditional precedence, HEAD, revoked metadata denial and the default native grant quota (120 HEAD requests, then 429 with Retry-After).
- `tests/streaming_http.py`: **31 live checks**, including a 64 MiB source with exact distant bytes, actual TCP-backpressured concurrent streams, per-grant/IP/issuer limits, cancellation/rejection lock cleanup, per-grant ETag isolation, configured hotlink allow/deny, invalid-policy failure and owner/original preservation.
- `MEDIASTORAGE_TEST_STREAMING_ONLY=yes node tests/frontend/live.mjs`: **19 installed browser checks**, including the displayed/server version check and anonymous native MP4/WebM metadata, exact ranges, HEAD/304, playback and seek. The harness clears cookies and uses a neutral same-origin page, disposing of app session-expiry navigation; it does not substitute the session DAV bridge or intercept candidate assets.
- `sh scripts/php-snap.sh tests/streaming.php`: **61 local streaming/protection checks**, plus 64 access and 76 token checks.
- `MEDIASTORAGE_TEST_PHASE=3 python3 tests/http_integration.py`: **130 live regression checks**; dedicated account/original cleanup completed.

All live harnesses exited successfully and removed their dedicated accounts/originals. The policy suite restored all five changed app settings, including absence of previously unset keys. These results establish the recorded direct local target, not a proxy/CDN/load or database/version matrix, memory benchmark, crash-recovery certification or independent security review. Those remain US-MS-08 gates. UI-10 physical mobile/keyboard, actual browser zoom and full-state contrast remain open; screen-reader testing remains excluded by user decision.

## US-MS-08 exact-archive results — 2026-10-10

See [the release report](../../release/0.8.0-readiness.md) for exact SHA-256, immutable image identity, full commands, 197 release checks and child 76/31/19 HTTP/browser checks. All containers/anonymous volumes and private backups/credentials were cleaned. Packaging passes 66 checks and all six frontend test files pass. The prepared package remains unsigned and unpublished. Automated results do not close the remaining production/manual gates above. No production implementation, schema or API changes were needed.
