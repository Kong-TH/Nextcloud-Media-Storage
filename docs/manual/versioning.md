# Development and public release versions

Media Storage tracks an upcoming public version and a separate development build number for that target. Use the last actual public release as the baseline and classify the changes shipped together since that release.

| Example step | Public target | Development build label |
| --- | --- | --- |
| Latest public release | `0.13.2` | |
| First preview of the next patch | `0.13.3` | `0.13.3-dev.1` |
| Next preview | `0.13.3` | `0.13.3-dev.2` |
| Seventh preview | `0.13.3` | `0.13.3-dev.7` |
| Publish the approved patch | `0.13.3` | |

The example is hypothetical. Use the branch's actual target when preparing a preview. Within the project's current `0.x` series, bug-fix-only releases increment PATCH once. Compatible public features increment MINOR and reset PATCH to zero. Raise the target if the planned public scope changes. Leave published tags and artifacts intact.

## Preparing a development build

1. Retain the branch's public target during routine iterations.
2. Check the latest recorded development build for that target. Assign `dev.1` to the first distinct preview build, then increment `N` for each new preview build. Reset to `dev.1` when the target changes. Reuse the recorded label when redeploying the same artifact. Parallel jobs sharing a target must coordinate allocation before assigning a new number.
3. Record the label and its Git revision in the preview build record or handoff. For a build from a dirty tree, identify the built artifact by digest as well. Routine commits, docs edits, and test reruns without a new preview artifact do not consume a number.
4. Use the development label in preview build information or the preview UI when supported. Nextcloud metadata and stable packaging continue to use the three-part public target. Use asset content hashes for preview cache invalidation when available.

The current UI and packaging scripts do not yet generate or display a development counter. Record preview labels manually until that automation is implemented. Never work around the stable package validation by advancing the public PATCH on each preview.

## Preparing an authorized public release

Synchronize the three-part public version in `appinfo/info.xml`, `appinfo/info.xml.in`, `package.json`, and both root version entries in `package-lock.json`. Maintain one changelog entry for the public target. During development, add changes to that unreleased entry and preserve historical release entries. The public archive and tag use the three-part version, such as `mediastorage-0.13.3.tar.gz` and `v0.13.3`.

Before publishing, validate the package and record the actual release artifact and validation evidence. Follow the current [GitHub workflow instructions](github-releases.md). A commit, preview build, or merge request is separate from authorization to publish. Main pushes can currently trigger publication.
