---
title: 'jetty/jetty.project CVE-2026-19204: memory-exhaustion'
description: 'Daily Mythos tracker. Newly revealed CVE. New project added. Funnel or bug-class shift. 5279 total disclosed.'
pubDate: 2026-12-08T20:10:33.582Z
triggers:
  - 'revealed'
  - 'new_project'
  - 'funnel_shift'
cve_ids:
  - 'CVE-2026-59267'
  - 'CVE-2026-90626'
  - 'CVE-2026-90629'
  - 'CVE-2026-40034'
  - 'CVE-2026-19204'
  - 'CVE-2026-32267'
  - 'CVE-2026-54914'
  - 'CVE-2026-62257'
projects:
  - 'bytecodealliance/wasm-micro-runtime'
  - 'craftcms/cms'
  - 'gitoxidelabs/gitoxide'
  - 'htslib'
  - 'jetty/jetty.project'
  - 'libreoffice/core'
  - 'poppler/poppler'
headline_snapshot:
  disclosed: 5279
  acknowledged: 3352
  fixed: 1424
  advisories: 910
---

Three out-of-bounds writes in **libreoffice/core** — CVE-2026-59267, CVE-2026-90626, and CVE-2026-90629 — headline today's disclosures from Claude Mythos Preview. All three share the same bug class and project, pointing toward a common code path rather than isolated defects.

The remaining five revealed findings span four projects:

- **CVE-2026-40034** (gitoxidelabs/gitoxide) — command injection. A Rust-native git implementation is an unusual host for this class of bug; details remain embargoed pending patch confirmation.
- **CVE-2026-19204** (jetty/jetty.project) — memory exhaustion. HTTP servers remain a steady target for resource-based denial-of-service.
- **CVE-2026-32267** (craftcms/cms) — authentication bypass.
- **CVE-2026-54914** (bytecodealliance/wasm-micro-runtime) — out-of-bounds write in a WebAssembly runtime.
- **CVE-2026-62257** (htslib) — out-of-bounds write in the genomics library underlying samtools and bcftools.

Mythos also added **poppler/poppler** to its active scope today; no CVEs have been assigned from that project yet.

**Dashboard snapshot (2026-12-08):** 5279 disclosed, 3352 acknowledged, 1424 patched, 910 CVEs/GHSAs published. The reveal-tier funnel across all 5072 findings stands at 237 revealed, 4835 sent. Median time from discovery to patch is 56 days over 216 findings carrying both dates; median discovery to reveal is 139 days over 237 findings.

Timing metrics shifted this cycle: median days-to-acknowledgement moved from 0.9 to 0.8, while days-to-patch widened from 15.3 to 19.1.

Of 70 findings where both Claude and a maintainer assigned severity, the two disagree on 41 of 70 (58.6%); Claude rated higher on 38 of 70, the maintainer on 3 of 70.

_Source: Anthropic's Mythos dashboard at https://red.anthropic.com/2026/cvd/_
