# Feature test cases and completion evidence

## Required workflow

Every feature needs explicit behavioral test cases before it is considered complete. Record setup/input, expected output, executable coverage or a repeatable manual procedure, and the observed result. Include the normal workflow, relevant failure and permission boundaries, and regressions affected by the change. Use disposable fixtures and generated credentials; never copy production tokens into cases or logs.

Run the applicable cases and record commands, app/server/runtime/database versions, results and limitations in the feature report and current sprint/handoff. An implemented feature with blocked acceptance checks must retain those pending checks. Historical evidence must not be presented as a current deployment result.

For UI work, exercise actual interactions and inspect the rendered result using a connected Playground/browser plugin when available. Include relevant compact layouts, keyboard interactions and loading/error states. Identify whether the test uses fixtures, intercepted candidate assets or an installed package. If no suitable session is connected, mark UI acceptance pending and identify the missing environment. Backend-only changes do not require invented visual results.

## 0.10.0 virtual-path API cases

Setup: disposable Nextcloud 35.0.2 / PHP 8.4.27 / SQLite with two generated owners, a media reference, owner-wide and folder-restricted tokens, and a named bucket. The HTTP suite creates and removes its own fixtures. Counts below group related assertions rather than representing one assertion per case.

| Case | Input/action | Expected behavior | Executable coverage | Observed result |
| --- | --- | --- | --- | --- |
| PATH-01 | Read an encoded virtual path using query key and Authorization header forms | Exact original bytes; private/no-store and no-referrer headers | `tests/path_media_http.py` | Passed |
| PATH-02 | HEAD, byte range and matching ETag requests | Empty HEAD body with length; exact 206 bytes; authorized 304 | `tests/path_media_http.py` | Passed |
| PATH-03 | Missing credential, foreign owner or token without read scope | Denied with endpoint-appropriate 401/404 or 403; no session fallback | `tests/path_media_http.py` | Passed |
| PATH-04 | Folder-restricted relative path; owner-root path; bucket override | Relative path succeeds; no root fallback; bucket override denied | `tests/path_media_http.py` | Passed |
| PATH-05 | Traversal, empty JSON segments, Unicode and literal percent names | Invalid paths denied; names decoded exactly once; host slash normalization never changes the authorized resource | `tests/path_media_http.py`, `tests/path_media.php` | Passed |
| PATH-06 | Exact named bucket and unknown bucket | Named reference succeeds; unknown bucket is 404 | `tests/path_media_http.py` | Passed |
| PATH-07 | Create temporary link using path, then open it | No caller node ID needed; JSON contains only url/expires_at; legacy delivery works | `tests/path_media_http.py` | Passed |
| PATH-08 | Rename media, then revoke issuer token | Old path stops resolving; new path works; revoked token and derived link denied | `tests/path_media_http.py` | Passed |
| PATH-09 | Stream-open failure and movement outside boundary | Lease/stream cleanup and authorization denial | `tests/path_media.php` | Passed |
| PATH-10 | Existing temporary-link lifecycle and streaming | Existing expiry/revocation, ranges and permission behavior retained | `tests/access_http.py` | Passed |

Evidence and reproduction commands: [0.10.0 validation report](../release/0.10.0-path-api.md). Recorded totals are 30 new local checks, 41 path HTTP checks and 76 legacy temporary-access HTTP checks. They establish the isolated target, not the user's remote Snap/MySQL server.

## UI and remaining target checks

This feature changes backend routing/services, not the frontend layout. On 2026-11-11 the document-control plugin reported no connected sessions, so no new Playground visual result is claimed. Existing frontend unit/build checks pass as recorded in the feature report. Remote Snap/MySQL deployment, the new candidate's Nextcloud 34 matrix execution and production proxy behavior remain unverified. Existing manual UI acceptance gates remain open.

Follow-up after the owner authorized tool installation: standalone Chromium 158.0.8127.18/CDP fixture checks passed 444 assertions with 1036 CSRF-backed requests. Compact and desktop screenshots were inspected. This supplies new fixture UI evidence without a connected Playground session; installed-host and remaining manual gates stay open. See the [updated report](../release/0.10.0-path-api.md).

## Library-bound production report — 2026-11-24

Synthetic folder/image inside Library with a Library-bound read token: query and header forms return exact fixture bytes; prefixing Library in the path returns 404; overriding bucket returns 400. Owner-wide token selecting Library also returns the fixture bytes. `tests/path_media_http.py` passed 49 checks on isolated Nextcloud 35.0.3 / PHP 8.4.28 / SQLite; cleanup completed. Production 404 remains unconfirmed and unresolved.

## Bucket-only token creation and complete delivery paths (0.11.0)

| Case | Setup | Expected behavior | Coverage |
| --- | --- | --- | --- |
| Token boundary | Create tokens for Library, another bucket and one of its folders | Owned buckets work. Direct folder issuance is rejected with 409. The UI lists account-wide access and owned buckets | `tests/path_media_http.py`, `tests/tokens.php`, `tests/frontend/browser.mjs` |
| Nested media | Create media in a child folder in Library and another bucket and use their scoped tokens | The complete path returns the exact fixture bytes. An omitted folder fails. A named bucket token cannot read Library | `tests/path_media_http.py` |
| Duplicate filenames | Upload different bytes with the same filename into two folders in Library | Each complete path returns the bytes from its folder. The basename alone returns 404 | `tests/path_media_http.py` |
| Legacy scope | Load a stored folder-bound token and a root-level reference with the same file name | The full path inside the original scope succeeds. The abbreviated path and rotation are rejected. Moving the file outside the scope denies access | `tests/path_media.php`, `tests/tokens.php` |
| Temporary links | Issue a capability from a complete nested path and try the abbreviated path | The full path issues a working URL. The abbreviated path gives 404. Existing capability behavior and revocation still work | `tests/path_media_http.py`, `tests/access_http.py` |

Backend results on isolated Nextcloud 35.0.3 / PHP 8.4.28 / SQLite: 56 path HTTP checks, 130 integration HTTP checks and 76 temporary access HTTP checks passed with the exact 0.11.0 package. The fixture was removed. The token (78), access (64), path (30) and streaming (61) PHP checks passed. Six frontend unit files and 68 package checks passed. Production deployment and production verification are pending.

Run the exact package check with `MEDIASTORAGE_TEST_DISPOSABLE=yes python3 tests/nextcloud_compatibility.py --port 18118 --source /snap/nextcloud/current/htdocs --archive dist/mediastorage-0.11.0.tar.gz --php 'sh scripts/php-snap.sh' --suite path_media_http --suite http_integration --suite access_http`. The standalone Chromium HTTP fixture (`node tests/frontend/browser.mjs`) passed 445 checks with 1,018 CSRF-backed requests. The compact token boundary dropdown was visually checked and showed only account-wide access and bucket choices.

### Pre-push regression and upgrade rehearsal (2026-11-24)

The 0.11.0 archive passed all seven installed HTTP suites on Nextcloud 35.0.3, PHP 8.4.28 and SQLite. The 372 checks comprise 60 path, 130 integration, 26 upload, 76 access, 19 import, 30 paging and 31 streaming checks. Run the command above with the four additional suite arguments `--suite upload_http --suite imports_http --suite paging_http --suite streaming_http` on an unused port. All ten PHP suites listed in the release workflow, six frontend unit files and 68 archive checks passed.

Populated upgrade procedure (passed on a second isolated instance): install the 0.10.0 archive, create an Album folder and upload a logo with the same name both there and at the bucket root. Issue a folder-bound key and confirm the abbreviated URL returns the image on 0.10.0. Replace the app files with the checksummed candidate, run `occ upgrade` and verify the installed version. On 0.11.0 the existing key returned the original bytes at the complete Album path and 404 at the abbreviated path despite the root duplicate. New folder-bound issuance returned 409 and bucket-bound issuance returned 201. Production Snap/MySQL upgrade and proxy behavior remain unverified.

## Drawer bucket section (2026-11-25)

Open the drawer with a Library bucket. Verify Objects and API tokens appear above the rounded Buckets header, with Add aligned to the right. Enter an unmatched filter and confirm the empty message stays inside the bucket group. Clear the filter and confirm Library returns. Use Add to create and select a bucket. On compact screens repeat with the navigation menu open.

Ran `npm run build`, `npm test` (six files) and `node tests/frontend/browser.mjs` (448 Chromium fixture checks). Inspected the rendered drawer at 1440 and 390 px in light mode and 1044 px in dark mode. Installed Nextcloud visual verification remains pending.

Full-width refinement: the browser suite checks both drawer edges, space above the footer and filter height on desktop and compact screens. All 454 fixture checks and six frontend unit files passed. In the installed local Nextcloud 35.0.3 preview, both panel edges aligned with the drawer (0 px inset) at 1077 and 390 px, and the filter measured 42 px high in both layouts.

Horizontal alignment: compare the first bucket row with the Objects destination in the expanded desktop and compact drawers. Both row edges must coincide while the panel continues to touch the drawer edges. Verified on the signed-in local instance at 1077 and 390 px.

Bucket padding: inspect the section in the signed-in drawer at 1077 and 390 px. Computed padding was 18 px top, 12 px on each side and 8 px bottom. The header started 18 px below the panel edge at both widths.

Bucket search styling: type an unmatched name and clear it without submitting. The empty state appears immediately, then Library returns. Verified in the installed local preview at 1077 and 390 px. The 56 px rounded bar shares the folder search styling, aligns with the bucket rows and has a leading search icon. The control has no submit button.

Bucket row spacing: with Library and Portfolio visible, measure the distance between the bottom of the first row and the top of the second. The signed-in local preview measured 8 px at viewport widths of 1077 and 390 px. Typing an unmatched filter and clearing it restored the list.

Folder search reset: submit a query with no matches, then click the native clear control. The signed-in local preview restored the original listing and removed the search parameter without a second submit. The computed bottom padding of the bucket heading was 12 px at 1077 and 390 px. The nested-folder case in `tests/frontend/navigation-checks.mjs` also checks that clearing preserves the current folder and sort.

Workspace navigation spacing: measure from the bottom of Objects to the top of API tokens on the desktop drawer and the open mobile drawer. The signed-in local instance measured 8 px at both 1077 and 390 px.

Workspace-to-Buckets spacing: measure from the bottom of the workspace navigation to the top edge of the Buckets panel. After rebuilding with `npm run build`, the signed-in Nextcloud 35.0.3 preview measured 8 px at 1077 and 390 px. The same geometry is covered in `tests/frontend/browser.mjs`.

Version footer: in the signed-in Nextcloud 35.0.3 preview, inspect the footer and Buckets panel at 1077 and 390 px. Chromium verified identical background colors and horizontal edges, a 0 px gap and full coverage to the drawer bottom at both widths. The preview CSS was updated directly.


## Account preferences and token policy (0.12.0)

| Case | Expected result | Observed |
| --- | --- | --- |
| Account settings read and write | English and 25-object defaults, isolated persistence, owned starting bucket, CSRF on writes, invalid size rejected | Passed in `tests/settings_http.py` on local Nextcloud 35.0.3 / PHP 8.4.28 / SQLite |
| Administrator token policy | Ordinary account denied, invalid lengths and suggested lifetime rejected, new issuance and rotation use the configured length, old credentials still authorize | Passed in the same HTTP suite. The 43-character legacy verifier case also passed in `tests/tokens.php` |
| Expanded object batches | 50 and 100 return complete pages without duplicates, 101 is rejected, legacy listing remains compatible | Passed in `tests/paging.php` with actual SQLite queries. Installed paging regression passed separately |
| Settings UI | Preferences always visible, English/Thai dropdown persists on reload, Space expands Object display, size and thumbnail preference save, administrator policy saves | Passed in Chromium against the installed local 0.12.0 preview at 1200 and 390 px. Desktop and Thai compact screenshots inspected |

Installed HTTP acceptance passed 22 Settings, 30 pagination and 60 path-delivery checks. Run `MEDIASTORAGE_TEST_DISPOSABLE=yes python3 tests/nextcloud_compatibility.py --source /snap/nextcloud/current/htdocs --archive dist/mediastorage-0.12.0.tar.gz --php 'sh scripts/php-snap.sh' --suite settings_http --suite paging_http --suite path_media_http`. The built frontend passed 462 Chromium fixture checks (1,043 CSRF-backed requests). Frontend unit tests passed (six files); token (79), pagination (34), package (69) and release (4) checks passed. Physical mobile, full Thai copy review, and production compatibility and acceptance remain pending.

### Thai localization follow-up (2026-12-04)

- Set the language to Thai in Settings, save, reload and open Objects. Open the upload dialog with no file selected. Expect a Thai dialog name, display-name label and empty-file message.
- Cancel Upload, select one object and open its removal confirmation. Expect one fully translated message containing the selected count. Cancel without deleting and switch back to English.
- `npm run build`, `npm test` (six files), and `node tests/frontend/browser.mjs` with local Chromium (464 fixture checks, 1,071 CSRF-backed requests) passed. The disposable Nextcloud 35.0.3 / PHP 8.4.28 / SQLite installation passed all 22 `settings_http` cases using the temporary candidate archive.
- The new localized dialog checks ran against the HTTP fixture. Full signed-in Thai copy review, physical mobile acceptance, and production verification remain pending. Unmapped server errors can still display English.

### Material Web token policy fields

Open Settings as an administrator. Verify the three policy inputs have visible outlined labels in the dark desktop and 390 px layouts. Enter 15 for secret length and a suggested expiry above the configured maximum, then attempt to save. Both values must be rejected before the policy request. Enter valid values, save and verify the response, then restore the original policy.

The build, six frontend test files and Chromium checks on the signed-in local Nextcloud 35.0.3 preview passed. The preview served the newly built JS/CSS, and the original policy was restored after the test.

### Responsive account accent choice

Open Preferences in a signed-in browser. Select a paired swatch by pointer and move to an adjacent color with an arrow key. Check the plugin preview, leave Settings without saving and check that the saved color returns. Save a different color and reload. Check the selected radio and active color. At 390 px, verify the swatches wrap without horizontal overflow. Switch between light and dark and verify the chosen palette uses its corresponding tone. Compare the Nextcloud header before and after changing the app accent.

Chromium on local Nextcloud 35.0.3 passed those checks at 1200 and 390 px with the current preview assets. The separate installed Settings HTTP suite passed 23 checks, including default green, account isolation, persistence and rejection of an unsupported palette. The frontend build and six unit test files passed. Physical-device and production acceptance remain pending.

## Installed 0.12.3 regression and preview

On 2026-12-15, the checksum matched the existing `dist/mediastorage-0.12.3.tar.gz`. The harness installed the exact archive on an isolated copy of Nextcloud 35.0.4 with PHP 8.4.28 and SQLite and enabled the app without forcing compatibility.

```sh
MEDIASTORAGE_TEST_DISPOSABLE=yes python3 tests/nextcloud_compatibility.py \
  --source /snap/nextcloud/current/htdocs \
  --archive dist/mediastorage-0.12.3.tar.gz --php 'sh scripts/php-snap.sh' \
  --port 18120 --suite http_integration --suite upload_http --suite access_http \
  --suite streaming_http --suite paging_http --suite imports_http \
  --suite path_media_http --suite settings_http
```

All 395 HTTP checks passed: integration (130), upload and preview (26), temporary access (76), streaming and policy (31), pagination (30), import (19), path delivery (60) and Settings (23). The harness removed the test instance on exit. `npm test` also passed all 25 reported tests.

For browser acceptance, sign in as a local preview administrator and open Settings. At 1200 px, click Blue, move to Yellow with the right arrow, save and reload. Expect Yellow to remain selected. At 390 px, select Thai, save and reload. Expect the translated Settings heading, a wrapped swatch grid without horizontal overflow and radios inset 16 CSS px from their cards. Open Objects through the drawer, then Add → Upload and check the translated dialog name, display-name label and empty-file message. Chromium passed these cases against a separate installed 0.12.3 preview, and the desktop and compact renders were inspected. The sampled dark Yellow text contrast ratios were 12.97:1 for primary text and 8.90:1 for secondary text on the settings surface. English and Green were restored afterward.

The owner reviewed the Thai UI in the 0.12.3 local preview and confirmed the wording was clear. Their feedback covers the screens they reviewed.

Observed issue: the closed Starting bucket dropdown shows a blank value when the default bucket is selected. The control should show “Default bucket” or its Thai translation in that state. The full browser zoom and contrast matrix, physical mobile and keyboard, live shared/external mounts, account-lifecycle race review and production Snap/MySQL, proxy, load and recovery acceptance remain open.

Palette spacing follow-up: measure the visible radio and Material touch target against each color tile. Chromium on the signed-in Nextcloud local preview measured a 16 px start inset and a 17 px bottom inset at both 390 and 1200 px. The center of the radio aligned with the label and its 48 × 48 px touch target stayed inside the tile. Swatch selection, arrow-key selection, save and reload also passed.

## 0.12.4 starting-bucket label

Start with an account using the implicit default. Open Settings in English and verify that the closed Starting bucket dropdown shows “Default bucket”. Select Library explicitly, save and reload. Expect the field to show “Library” and the API to save the selected bucket ID. Switch back to Default bucket and change the language to Thai. Save and reload at 390 CSS px. Expect “บักเก็ตหลัก” in the closed field and an empty string in the persisted `starting_bucket` preference. Open the dropdown with Enter and dismiss with Escape. Expect the saved selection to remain visible.

Run `npm run package`, the standalone Chromium suite in [the test guide](../../tests/README.md#standalone-chromium-ui-fixture), and the isolated Nextcloud compatibility harness against `dist/mediastorage-0.12.4.tar.gz` with `--suite settings_http`. The HTTP suite also checks that a foreign bucket ID is rejected and that restoring the default preserves the account's other display and language preferences.

The 0.12.4 build, checksum and 69 archive checks passed. All six frontend test files passed. Chromium 147.0.7727.15 passed 475 browser fixture checks with 1,075 CSRF-backed requests. The Settings HTTP suite passed 25 checks on isolated Nextcloud 35.0.4, PHP 8.4.28 and SQLite. Chromium also passed the English and Thai browser procedure on that exact installed archive, and the 1200 px and 390 px renders were inspected. The harness removed its isolated instance. Physical-device and production acceptance remain open.

## 0.12.4 desktop detail-pane actions

At a plugin width of 1200 CSS px or more, open Object details with no selection. Expect the Add FAB to move with the list's trailing edge and its menu to fit in the list pane. Open Upload, cancel it, and create a test folder. Expect the details panel to stay open and the folder to appear. Close details and verify focus returns to its row button.

Select an object, then open its details. Expect the selection to remain active, the toolbar to use the list's remaining width, and the Add FAB to stay hidden. Rename the inspected reference and verify its displayed name and virtual path update. Remove the link or move the inspected reference outside the folder and verify its detail route clears. Resize below the split-pane breakpoint and to a phone-sized viewport. Expect the details view to replace the list and its controls until the list is visible again.

Run `npm run package`, `npm test`, `python3 tests/package_release.py`, and `node tests/frontend/browser.mjs` with the [Chromium fixture instructions](../../tests/README.md#standalone-chromium-ui-fixture). The browser fixture exercises compact and desktop layout, command availability, and creation/rename/removal while details is open. Installed acceptance uses a separate local instance and disposable references.

Chromium 147.0.7727.15 passed the focused checks on the exact updated 0.12.4 archive installed on isolated Nextcloud 35.0.4 with PHP 8.4.28 and SQLite. At viewport widths of 1230 and 390 CSS px, it verified pane anchoring, the Upload dialog entry, folder creation, toolbar packing, rename with refreshed virtual path, and removal. The narrower split pane kept filename space by showing metadata beneath the name. Desktop and compact renders were inspected. The isolated installation was removed on exit. Moving an inspected item was outside the focused installed run. Physical-device and production acceptance remain open.

The final built-frontend Chromium fixture passed 487 checks with 1,092 CSRF-backed requests, including focus restoration after creation. All six frontend unit test files, 69 archive checks and the package checksum passed.

## 0.12.5 Add in the selection toolbar

Select a reference at desktop, 390 px and 320 px widths. The compact toolbar keeps Add reachable and puts reference commands that do not fit in More reference actions. Open Add and verify the shared menu contains Upload media, Add from Nextcloud and New folder. Dismiss with Escape and verify selection and focus remain. Activate a creation command and verify the task targets the current folder. The reference selection ends when the task starts. With desktop details open, ensure the menu remains inside the object-list pane and the inspected reference stays visible after upload.

Run `npm run package`, `npm test`, `python3 tests/package_release.py` and `node tests/frontend/browser.mjs` using the [Chromium fixture instructions](../../tests/README.md#standalone-chromium-ui-fixture). Installed acceptance uses an isolated Nextcloud account and a disposable PNG.

Chromium 147.0.7727.15 passed the focused procedure on the exact 0.12.5 archive installed on isolated Nextcloud 35.0.4 with PHP 8.4.28 and SQLite. It uploaded a real PNG while details stayed open, opened the Nextcloud picker, created a folder and verified Escape and focus return. The 1230 px and 390 px renders were inspected. All six unit test files and 69 archive checks passed. The separate owner preview was upgraded and verified with its original account and bucket root. Physical-device and production acceptance remain open.

The built-frontend Chromium fixture passed 502 checks with 1,098 CSRF-backed requests, including keyboard activation, selection retention when dismissing the Add menu, and toolbar overflow at 390 and 320 px.

## 0.12.6 toolbar Add label and order

Select an object in the wide toolbar. Expect Add, or “เพิ่ม” in Thai, immediately before Remove links and rendered with the same labeled Material button as the other actions. Resize to compact width and verify Add uses the same icon-only variant as the other commands and retains its accessible name. Open the menu by pointer or keyboard, then dismiss it without invoking a task. Expect the existing menu choices, focus return and the same selected object.

Run `npm run package`, `npm test`, `python3 tests/package_release.py` and `node tests/frontend/browser.mjs` with the [Chromium fixture instructions](../../tests/README.md#standalone-chromium-ui-fixture). The installed check repeats the procedure on an isolated Nextcloud account in English and Thai.

Chromium 147.0.7727.15 verified English and Thai labels and order, menu behavior, compact layout, upload, the Nextcloud picker and folder creation on the exact archive installed in isolated Nextcloud 35.0.4 with PHP 8.4.28 and SQLite. The Thai desktop render was inspected. The built-frontend fixture passed 505 checks with 1,097 CSRF-backed requests, and all six unit test files and 69 archive checks passed. The 0.12.6 preview on port 18118 serves the verified JS and CSS with the original account and bucket root.

## 0.13.0 multi-destination additions

The [feature validation report](../release/0.13.0-multi-destination.md) lists setup/input, expected outcomes, exact test scripts, commands and pending environments. Cases cover current/selected destination modes, empty subset, radio keyboard/Escape, compact layout, independent destination trees, combined bounds, one physical upload with multiple references, response loss/partial retries, cancellation, foreign ownership/CSRF/invalid UUID/MIME and original-file preservation. Seven frontend test files and 69 archive checks pass; PHP imports pass 19 plus baseline 69 and uploads pass 46 plus baseline. Chromium built-frontend fixture acceptance passes **52 focused checks / 105 requests** and **555 combined checks / 1170 requests**. Desktop and compact destination screenshots were inspected. No connected Playground session was available; new-dialog acceptance on an installed Nextcloud browser remains pending. The exact final archive passed **382 HTTP checks across seven suites** on isolated Nextcloud 35.0.4 / PHP 8.4.28 / SQLite: imports 35, uploads 26, integration 130, access 76, paging 30, path media 60 and Settings 25. Cleanup succeeded. The streaming-policy suite was not rerun; installed new-dialog UI and production/manual gates remain pending.

## Destination option order — 2026-12-16

The destination picker opens with all candidate folders checked. A single select-all toggle clears or restores the selection. Cancel, Use current folder, and Use selected folders are direct Material actions. The selected-folders action is disabled when the list is unchecked. Build and seven frontend test files passed. Chromium fixture command `node tests/frontend/browser.mjs --destinations-only` passed 70 checks and 105 CSRF-backed requests at 390 and 1440 px. Coverage includes initial selection, keyboard toggle, row clicks, empty selection, cancellation, and retry. The compact render was inspected. The local Nextcloud preview serves the updated 0.13.0 assets. Installed browser interaction remains pending.
