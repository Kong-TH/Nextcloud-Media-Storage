---
name: semantic-versioning
description: Choose the Media Storage public release target and assign separate development preview build numbers. Use for version updates, preview builds, changelogs, and releases.
---

# Media Storage versioning

Follow the [project versioning policy](../../../docs/manual/versioning.md) and [AGENTS.md](../../../AGENTS.md).

1. Check the branch's target version, the last actual public release, and the scope planned for publication. Examples in documentation are illustrative.
2. For routine development, keep the public target fixed. Assign the next `X.Y.Z-dev.N` only when producing a distinct preview build. Start at `dev.1` for each target. Record the label and source revision, plus the artifact digest for dirty builds.
3. Choose the public increment once for the set of changes being released. Use PATCH for backward-compatible fixes and MINOR for compatible features. Keep this project in the `0.x` series until the owner deliberately chooses a stable API release.
4. Keep the Nextcloud app metadata and template, npm manifest and lockfile roots, and public archive and tag on the three-part target. Maintain one unreleased changelog entry per target. Preserve historical release entries and artifacts.
5. For an authorized release, verify that the package and public tag agree with the synchronized metadata. Check the current publication triggers before pushing or integrating.

A hypothetical public `0.13.2` followed by seven patch previews yields `0.13.3-dev.1` through `0.13.3-dev.7`, then public `0.13.3`. The suffix stays in preview build records while automation is pending.

Reference: [Semantic Versioning 2.0.0](https://semver.org/).
