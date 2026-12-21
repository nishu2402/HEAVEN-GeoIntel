# Changelog

All notable changes to HEAVEN-GeoIntel will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [3.7.0] — 2026-12-21

This release adds an offline, air-gapped distribution and refreshes the
dependency tree. The app can be packaged with its dependencies and its own Node
runtime into a self-contained bundle that installs and runs on a machine with no
internet, where a local Ollama server keeps the AI analyst working.

### Added

- An offline, air-gapped distribution. `npm run pack:offline` builds a
  self-contained bundle for each operating system (Linux, macOS and Windows)
  that carries the app, its dependencies and an official Node runtime, verified
  against its published checksum. A machine with no internet and nothing
  installed can unpack the matching archive and run `run.sh` (Linux and macOS)
  or `run.cmd` (Windows). The AI analyst keeps working through a local Ollama
  server, and `npm run pack:ollama-model` carries a model across to the
  air-gapped box. Live recon (DNS, breach lookups, the username sweep, IP
  intelligence) needs the internet and reports as unreachable without it, so
  everything that runs without a connection still does. The full per-OS
  walkthrough, with checksums and Ollama setup, is in `OFFLINE.md`.

### Changed

- Refreshed the dependency tree to its current releases: Next.js 16.5.3,
  framer-motion 15.0.3, lucide-react 1.94, Radix Tabs 1.2.6, jsdom 31.3.0,
  puppeteer-core 26.3, Playwright 1.66.1 and the supporting type and tooling
  packages. TypeScript stays on 6.0.3: the ESLint stack's typescript-eslint
  still does not support TypeScript 7, which otherwise typechecks the project
  cleanly.

## [3.6.0] — 2026-12-15

A maintenance and polish release. It brings a readability pass to the result
dashboards, gathers the decorative motion under the effects toggle, and gives each
lookup mode its own accent colour. It also moves the dependency tree to its current
releases, clears three development-toolchain advisories, makes the keyless container
signing step resilient to a transient Sigstore outage, and draws the audit log's
pseudonymisation salt from a CSPRNG.

### Added

- A docked section rail on the result dashboards. The jump navigation used to
  sit inside the "at a glance" card and scrolled away as soon as you entered the
  panel stack. It now stays below the header for the whole scroll, marks the
  section you are reading, and groups the panels so a long result reads as a few
  clusters. The phone, email, domain and IP dashboards share one rail.
- An animated demo at the top of the README's "See It In Action" section
  (`docs/assets/demo.gif`), recorded from one real offline lookup. Run
  `npm run demo` to regenerate it.
- An accent colour for each lookup mode. Every mode (phone, email, username, IP,
  domain, wallet, hash and the rest) now carries one of the neon accents, and the
  active tab, the input focus ring and the section rail take that colour, so the
  console recolours as you move between modes and each reads as its own. Data,
  labels and headings keep their palette; only the active chrome changes.

### Changed

- Set multi-sentence copy across the dashboards in a sans-serif face so
  paragraphs read like text, while data, labels, headings and badges keep
  JetBrains Mono. The face is a system stack, so the app stays fully offline.
- Gathered the decorative motion under the header effects toggle. It now governs
  the whole ambiance, not just the Canvas "matrix rain": the drifting scanlines,
  the holographic border on the input card, the wordmark colour sweep and the
  card-hover glow. With effects on (the default) the console feels alive; turning
  them off leaves a calm, still version with a lighter grid and no motion, which
  is also what the operating system's reduced-motion setting selects.
- Unified the corner radius. `rounded-lg`, `rounded-md` and `rounded-sm` were 0
  while panels and inputs were already rounded in CSS; the scale now matches the
  surfaces at 10, 8 and 6 pixels.
- Grouped the header controls into three clusters, divided by thin rules that
  collapse on a phone, so the icons read by purpose.
- Refreshed the dependency tree to current releases: Next.js 16.5.1, ESLint
  10.17.0, framer-motion 15, lucide-react 1.91, jsdom 31.2.0, Vitest 5.1.2,
  puppeteer-core 26.1 and the supporting type and tooling packages. TypeScript
  stays on 6.0.3: the ESLint stack's typescript-eslint does not yet support the
  TypeScript 7.0 compiler API (typescript-eslint issue 10940).

### Fixed

- Dropped two outbound username-sweep targets whose domains stopped resolving,
  which the weekly link-health probe had been flagging (apps.runescape.com for
  RuneScape and beta.cent.co for Cent). Both are recorded as `drop` overrides in
  `scripts/refresh-username-sites.mjs`, so a future catalog refresh keeps them out
  rather than silently restoring a dead link.
- Made the keyless container-signing step tolerant of a transient signing-service
  outage. The image publish job signs the pushed manifest with cosign over OIDC;
  a brief Sigstore or Rekor blip was enough to fail the whole job even after the
  multi-arch image had already been pushed, so the signing step now retries with
  backoff before it gives up, and a short outage no longer reds a release.

### Security

- Cleared three npm advisories in the development toolchain, returning
  `npm audit` to zero. `cross-spawn` is pinned to `7.1.2` (Windows command and
  argument injection, reached only through ESLint), `ws` to `8.23.1` (memory
  exhaustion through unbounded pong replies, reached only through the screenshot
  tooling's `puppeteer-core`), and the `minimatch` override floor is raised from
  `11.0.4` to `11.0.12`, which clears the quadratic compile-time regression
  (CVE-2026-140008) and two companion advisories. None of the three is bundled
  into the published app.
- Hardened the audit log's target pseudonymisation. Each lookup target is stored
  as a salted SHA-256 by default rather than in the clear; the per-process salt is
  now drawn from a CSPRNG (`randomBytes`) instead of a process-id and timestamp
  value, so the salted hashes hold up against a rainbow-table guess over a
  low-entropy target such as a phone number or a common email address.

## [3.5.0] — 2026-11-16

A feature and maintenance release. It self-hosts the interface font so a
production build fetches nothing from Google Fonts, updates every dependency to
its current release, and refreshes the bundled intelligence snapshots. It also
adds the citation, support and ownership files that prepare the repository for
publication. The self-hosted font is the new capability behind the minor bump.

**Upgrade notes.** No breaking changes, and nothing to migrate. Every default is
unchanged; the interface font now loads from the app's own files instead of
Google Fonts, with no configuration.

### Added

- Self-hosted the JetBrains Mono interface font. The woff2 subsets (latin,
  latin-ext, cyrillic, greek and vietnamese) and their `@font-face` rules now
  ship in the repository, so a production build no longer fetches anything from
  Google Fonts and the app renders in its own typeface fully offline.
- Repository publication files. A `CITATION.cff` gives GitHub a Cite this
  repository button and lets tools export APA and BibTeX; a `SUPPORT.md` points
  to where questions, bug reports and private security advisories each go; and a
  `CODEOWNERS` file requests the maintainer's review on every pull request. The
  README status badges are now links to what they describe.

### Changed

- Updated every dependency to its latest release: Next 16.4.6, Tailwind 4.3.5,
  framer-motion 14.13.0, lucide-react 1.72.0, jsdom 31, @playwright/test 1.65.0,
  puppeteer-core 25.17.0 and libphonenumber-js 1.13.16. TypeScript stays on
  6.0.3 because the ESLint TypeScript stack does not yet support the next major.
- Refreshed the bundled, keyless intelligence snapshots to current data: the
  OFAC SDN crypto list (now 1,077 addresses across 20 chains), the Have I Been
  Pwned and XposedOrNot breach catalogs, and the Wikipedia notable-breaches tier.
- Added the three North American area codes that entered service in 2026 (465,
  471 and 483), so the offline NPA database now covers 400 area codes.

### Fixed

- Brought the README back in step with the code. The NPA database badge and the
  capability table now read 400 area codes (they still said 397), and the four
  "ESLint 9" references now read ESLint 10, which is the version the toolchain
  has been running. The `SECURITY.md` dependency note gives the Next.js floor as
  `^16.4.6`, matching the manifest.

## [3.4.0] — 2026-11-04

A maintenance and security release. It clears the one outstanding dependency
advisory, brings every dependency up to its latest release, and folds in the IP
threat-score reasons and the clean example numbers that landed after 3.3.0.

### Added

- IP threat scores now explain themselves. The IP lookup returns the specific
  reasons behind each score and the dashboard lists them, so a network-risk read
  is transparent instead of a single opaque number.

### Changed

- Updated every dependency to its latest release, including Next 16.4.5, Tailwind
  4.3.4, framer-motion 14.9.1, lucide-react 1.68.0, and Vitest 5.1.0. TypeScript
  stays on 6.0.3 because the ESLint TypeScript stack does not yet support the next
  major.
- Broadened the breach data-class classification so more exposed-data types are
  labelled correctly in the merged breach view.
- Swapped the phone example chips to regulator-reserved demonstration numbers
  (the NANP and Ofcom ranges kept for drama and documentation), so the built-in
  examples never attribute breach or infostealer data to a number a real person
  could hold.

### Fixed

- Removed the vmst.io Mastodon instance from the username catalog. The instance
  shut down and its host no longer resolves, so the deep sweep was probing a
  dead link and the weekly link check kept reporting it. The catalog is now 686
  sites.
- Versioned container images publish again. Automated release tagging creates
  the tag with the Actions token, which does not start the image build, so the
  semver image tags had stopped at 2.0.1 while latest kept updating. The release
  now builds the image for the tag, so the 3.4.0 and 3.4 tags publish next to
  latest on ghcr.io.
- Documentation brought back in step with the code and the dependency tree.
  `SECURITY.md` still described the retired `minimatch@3` and `brace-expansion@1`
  chain as the live resolution; the 3.4.0 `minimatch` pin (`"minimatch":
  "^11.0.4"`, GHSA-g3hv-75wg-m249) replaced it, so the tree now carries
  `minimatch@11.0.4` and `brace-expansion@5.0.12`, and the advisory note and the
  Next.js floor (`^16.4.5`) now read as the current state. `CONTRIBUTING.md`
  named ESLint 9 where the toolchain is on 10. The README's three untested prose
  counts were corrected to their source arrays: 22 email OSINT pivots (not 26), a
  40+ provider-name map (not 50+), and 11 phone number-permutation formats (not
  12).

### Security

- Resolved the minimatch denial-of-service advisory (globparts amplification,
  GHSA-g3hv-75wg-m249) by pinning the ESLint toolchain's transitive minimatch to
  the patched 11.x line. The advisory was development-only and never reached the
  published artifact, and the dependency audit is now clean.

## [3.3.0] — 2026-09-23

A correctness and hardening release. It folds in every issue three consecutive
security and robustness audits turned up, makes the headless CLI careful about
which running instance it answers from, corrects the Tailwind dark-mode setting,
and brings a batch of documentation counts back in step with the code. The minor
bump reflects the audit work adding the `ALLOWED_HOSTS` host allowlist and
tightening several request limits; none of it changes how an existing install
runs.

**Upgrade notes.** No breaking changes, and nothing to migrate. The one new
setting, `ALLOWED_HOSTS`, only applies when you reach the console through a real
domain name rather than an IP address, `localhost` or a bare machine name (see
**Security**); leave it unset otherwise. Every other default is unchanged.

### Changed

- **The headless CLI answers from the instance you named, or from none.** With
  `--server`, the CLI now probes that one instance patiently before giving up:
  three attempts, a five-second health timeout, half a second apart. A server
  that is only busy mid-lookup, so health answers but slower than a discovery
  probe waits, is no longer declared down on a single fast probe. It also never
  falls back to a different instance that happens to be up on a discovery port,
  which would return the answer from the wrong machine. Without `--server`,
  discovery stays cheap: one short probe per candidate port, so a dead guess
  does not hold up the run.
- **Docker multi-arch digests upload under a fixed per-platform name.** The
  release image is built for `linux/amd64` and `linux/arm64` in parallel, and
  each build's digest is uploaded as its own artifact for the publish job to
  merge. That artifact name was computed at runtime from the platform string; it
  now comes from a static `slug` in the build matrix, so the name is fixed in one
  place and the shell step no longer rewrites an environment variable to derive
  it.

### Removed

- **Two obsolete agent-tooling notes.** `AGENTS.md` and the one-line `CLAUDE.md`
  described an in-repo agent workflow that no longer applies, and are removed so
  the repository root does not carry stale instructions.

### Fixed

- **The Tailwind dark-mode setting used the wrong form.** The class strategy is
  configured as the string `darkMode: "class"`; it had been written as a
  single-element array (`["class"]`), which is the shape Tailwind reads when a
  custom selector is supplied alongside it. It is now the plain string form the
  class strategy expects.
- **Reserved IPv6 space was reported as Public.** Only nine special-purpose
  blocks were known, so `::127.0.0.1` (the deprecated IPv4-compatible form),
  anything else outside `2000::/3`, 6to4, Teredo and the IETF protocol blocks,
  benchmarking (`2001:2::/48`), the newer documentation prefix (`3fff::/20`) and
  local-use NAT64 all classified as ordinary public hosts.
- **HTML report pivots link only `http(s)` URLs.** Anything else is shown as
  text.
- **Evidence capture over 512 KB was impossible.** The locker documents a 4 MB
  artifact, but the proxy applied one flat body cap to every route and answered
  **413** to anything larger, so a capture of a real lookup response was
  refused. Body ceilings are now per-route: the evidence locker and case import
  get the room their own limits promise, everything else keeps the small one.
- **Pasting a large block into AI Text Intel froze the tab.** Entity extraction
  runs on every keystroke, and its email and domain patterns are quadratic in
  the length of a whitespace-free run: 100 KB of one measured 14.6 seconds of
  blocked main thread, 200 KB measured 58.8 seconds. Runs longer than any
  address (254 bytes) or hostname (253) can be are no longer scanned by those
  two patterns, which leaves every realistic input identical (verified across
  229 samples) and takes the same 100 KB to 2.6 ms.
- **The bulk CSV served by the API could execute in a spreadsheet.** A cell
  beginning with `=` `+` `-` `@` is a formula to Excel, LibreOffice and Sheets,
  and the summary columns carry page titles, WHOIS organisations and ASN
  descriptions written by the subject of the lookup. The two other CSV builders
  already prefixed those with a quote; `?format=csv` did not.
- **A capture the evidence locker refused could still cost 436 MB.** The
  artifact is serialised with `JSON.stringify(payload, null, 2)` and only then
  measured, and pretty-printing pays indentation per line, so its output grows
  with nesting depth as well as with the body. A 4.26 MB request, inside the
  route's own ceiling, serialised to **436 MB** before reaching the size check
  meant to refuse it; past roughly 500 levels it exceeded V8's maximum string
  length and threw, turning the intended **413** into a **500**. The payload's
  shape is now bounded before anything is serialised (at most 64 levels deep
  and 500,000 values, against a measured worst-case real response of depth 6
  with 21,592), so the refusal happens in 44 ms and allocates nothing.
- **The audit log grew forever.** Every guarded route appends a row and a
  500-row bulk job appends 500, with nothing to bound the file: `readAudit`
  read all of it to return the newest 200 (measured 208 ms and 163 MB of
  resident memory at 200 MB of log). It now rolls over at 8 MB and keeps one
  previous generation, which the reader falls back to so a rollover does not
  make recent history briefly disappear. The "delete all my data" wipe takes
  the rotated generation too.
- **The test suite wrote into the real `.data/audit.log`.** `vitest.config.ts`
  points `HV_DATA_DIR` at a throwaway directory so a run cannot touch your
  cases, keys or audit log, but 36 route suites set their own temp directory
  and then `delete`d the variable in teardown, which unsets it rather than
  restoring the default. Route handlers never await their audit write, so a
  write landing after teardown resolved `./.data`: a measured seven junk entries
  per run. Teardown restores the suite directory, and a new test fails the
  build if any suite deletes the variable again.
- **An audit-trail test could read another test's row.** The same fire-and-forget
  write is why: the block above it posts a dozen times and waits for none of
  them, so one landing after `clearAudit` was read as the next test's own entry,
  carrying that test's status. It failed roughly one run in four once the
  rotation check above lengthened every append. Each case now ignores anything
  stamped before it started, which is exact rather than timing-based, because
  the timestamp is written when the entry is built and not when it lands.
- **The README's security table claimed a caller can never choose the host the
  server connects to.** True of the enrichment routes, but the domain probe, the
  takeover check, avatar downloads and the username sweep all connect to a host
  the *target* controls, and what protects those is the resolver guard rather
  than a fixed URL. The table now says so, and lists the controls it had never
  mentioned: CSRF, the DNS-rebinding Host check, the body and work-admission
  caps, audit rotation and `safeExternalUrl`. Contributors adding a source are
  now told which guard to use when a probe has to reach a target-controlled
  host.
- **The deep sweep's second tier was documented one site too high.** Three
  documents advertised "393 more on request" where the route itself computes
  392, and the REST summary described the 242 default sites as a per-page figure
  when a page is 60. That count is a subtraction between two catalog filters, so
  it moves whenever the catalog is re-vendored and nothing in the build checks
  it.
- **Other counts that had drifted:** the project tree said 217 Vitest suites
  (219), `npm run brand:release` was missing from Available Scripts,
  CONTRIBUTING said `npm run brand` chains two generators (three),
  `IP_CACHE_TTL_MS`, `IP_CACHE_MAX_ENTRIES` and `FORCE_HTTPS` were in
  `.env.example` but in no document, and the release banner still printed 3397
  tests.

### Security

- **Nothing bounded how many bulk jobs could run at once.** One row of a bulk
  job fans out to a dozen upstreams, `MAX_BULK_ROWS` caps a job at 500 rows and
  the runner keeps 4 rows in flight, but the number of *jobs* was unbounded,
  and starting one is a single cheap request. The rate limiter allows 60 of
  those a minute, so one minute of scripted POSTs could commit the process to
  ~360,000 outbound calls: a self-inflicted flood that gets the operator's
  address banned by every free source it depends on. Four concurrent jobs are
  admitted (already ~190 upstream calls in flight); a fifth gets **429** and a
  `Retry-After`, and a slot frees as soon as a job finishes or is cancelled.
- **The rotated audit log could inherit looser permissions.** `rename` carries
  the old file's mode across, and the append path only sets `0600` when it
  *creates* a file, which is precisely why it also chmods, "even if the file
  pre-existed with looser bits". The archive holds exactly the same targets as
  the live log, so it now gets the same treatment.
- **The evidence size cap counted UTF-16 units, not bytes.** The constant is
  named in bytes and the manifest records `byteLength`, but the check used
  `String.length`, so an artifact of multi-byte text could be up to three times
  the cap it was measured against.
- **The self-call token was compared with `===`.** The token grants the
  rate-limit bypass, and string equality exits at the first differing byte.
  Guessing a per-process UUID through a throttled endpoint is not a practical
  attack, but the codebase already compares its other tokens in constant time
  and this one now matches.
- **DNS rebinding could read every case and spend your saved keys.** A web page
  that re-points its own domain at your machine is same-origin with itself, so
  it passed the CSRF guard and the browser let it read the answers: `GET
  /api/cases`, runs of the AI analyst on your provider keys, lookups on your
  quotas. The one thing it cannot change is the `Host` header. With no
  `AUTH_PASSWORD` set, the proxy now answers **421** to a Host that is not an IP
  address, `localhost`, a bare machine name, a `.local`/`.internal`/`.home.arpa`
  name, or a name listed in the new **`ALLOWED_HOSTS`** setting. Set it when you
  reach the app through a real domain name.
- **The CSRF guard refuses `same-site` writes too.** Only `cross-site` was
  refused, but every other port on localhost and every sibling subdomain of a
  hosted deployment is the same site. The app only ever calls its own origin.
- **The subdomain-takeover check followed redirects blind.** It fetched each
  candidate with `redirect: "follow"`, so a hostile subdomain could bounce it to
  169.254.169.254 or anywhere else, and it read the whole body before trimming
  it. It now goes through the same hand-followed, per-hop-checked redirect walk
  as the HTTP probe, and reads at most 8 KB.
- **Hostnames that resolve inward are refused, as are inward addresses.** The
  probe, its redirect hops and avatar downloads checked a host by spelling
  only, so `instance-data` (the EC2 metadata alias), `metadata.google.internal`
  or any public name aimed at 127.0.0.1 passed. Every host is now resolved with
  the system resolver (the one fetch uses) and every address must be globally
  routable. A redirect to a non-`http(s)` scheme is refused, and an avatar body
  is capped as it streams rather than after it has all arrived.
- **The username probes followed any redirect and read whole bodies.** Both the
  username lookup and the deep sweep probe hundreds of third-party sites with
  `redirect: "follow"`, so a catalog domain that lapses and is re-registered
  could point, or redirect, the probe at 127.0.0.1 or the metadata address.
  They now use the same vetted walk, and read at most the 60,000 characters
  they classify on.
- **A Gemini model name could walk the request path.** It was placed in the URL
  unencoded, so `../../` reached other paths on Google's API with your key
  attached. It is now one encoded path segment.
- **Two workflow steps spliced expressions into shell.** The release tag and the
  cosign digest now reach their scripts through `env:`, and a tag that is not
  `vMAJOR.MINOR.PATCH` stops the release.
- **The screenshot script no longer uses `new Function()`.** It rebuilt a match
  function from its source text inside the page. The label is now read out of
  the page and matched in Node.
- **Guessing the password cost nothing.** `AUTH_PASSWORD` is what you set before
  putting the console on a LAN or a tunnel, and the gate had no throttle at all:
  300 wrong passwords took 2.2 seconds against the built server, every one
  answered 401 at full speed. The per-route rate limiter could not help, because
  the proxy refuses long before any route runs. A wrong password is now held
  back for a moment, doubling up to a one-second ceiling. The same 300 guesses
  take 299 seconds. The first few failures are free, so mistyping is not
  punished, and a correct password is never delayed: it still answered in 16 ms
  after 300 failed attempts. It is a delay rather than a lockout precisely so
  that nobody can lock you out of your own tool.
- **The body-size cap could be skipped entirely.** The proxy could only check
  `Content-Length`, and a `Transfer-Encoding: chunked` request does not send
  one: measured against the built server, such a request walked past the 512 KB
  gate and was buffered whole up to somewhere between 8 and 16 MB. The bytes are
  now counted as they arrive, which is the one check a client cannot opt out of.
- **A dataset overlay answered for keys it never defined.** `overlayLookup`
  indexed a `JSON.parse` object directly, so `constructor` or `toString` came
  back as an inherited function rather than as "nothing here". No caller can
  reach it today (all three pass digits or an upper-cased country code), but it
  is the shared door every future dataset walks through.

## [3.2.0] — 2026-09-15

Application fixes found by an end-to-end run against live targets (the
username sweep, phone validation, Docker persistence, DNS failures in the domain
lookup, bulk validity, and rate-limit headers on errors), an AI Analyst that
sets itself up in the panel, a rebuilt report and case-dossier export where PDF
and HTML are finally two different documents, plus CI and documentation work.

Then a second pass over the findings themselves: what the tool asserts about an
identity, how much of the internet it actually reaches for a domain or a handle,
and what an analyst can do with a result once it exists. Identity fusion now
requires proof, breadth went up by an order of magnitude on several modes
without adding a single key, and a finished lookup can be preserved, verified,
watched for change, bulk-run, or driven from a shell.

And then the release pipeline itself, which is what held this version up: 3.2.0
was finished, gated and tagged a day before it appeared here, and did not
publish, because a tag is not carried by `git push`. A push to main now tags
itself.

### Added

- **Settings: one place for every API key.** The keys had two homes and neither
  was a settings pane. A source key was entered in the sources dialog, and an AI
  provider's key only in the analyst panel, which is itself reachable only
  underneath a finished lookup, so the way to give the app a Gemini key was to
  run a lookup first. The new **Settings** pane in the header lists every key the
  server accepts, source keys and provider keys together, each with where it is
  currently configured, a link to that provider's key console, and a Remove
  button for the ones saved on this machine. It is driven by the server's own
  allow-list, so a key added to the store appears here without anyone
  remembering to list it, and a saved value is still never read back to the
  browser: the field stays blank and the status says "saved here". Every row is
  named by its provider rather than by its environment variable, taken from the
  same source manifest the rest of the app reads, so the Have I Been Pwned key
  is not listed as "Hibp"; a provider that needs two credentials says which one
  each row is, and every row links to the page that issues its key.

- **The analyst offers the models your key can actually call.** Once a provider
  has a key, its model dropdown is the list that provider published for that
  key, labelled as such, filtered to models that can answer a text prompt and
  led by the vetted default. `GET /api/ai-analyst?models=<provider>` is the
  endpoint behind it.

- **File mode reads every format properly, instead of naming it and stopping.**
  A file was identified by its bytes and then, for most kinds, described by its
  size and little else: a PDF gave its version and whatever the Info dictionary
  held, an executable gave nothing, and a font, a database, a packet capture, an
  SVG or a saved email gave nothing at all. Each family now has a real reader.
  A **PDF** states its page count and paper size, how many times it has been
  saved (every incremental update leaves its own `%%EOF`, so a document on its
  fourth revision says so and still carries the earlier three), the typefaces it
  embeds, the active content it declares, its encryption algorithm, and the XMP
  identifiers that make two files provably revisions of one original. **Legacy
  Office** files (`.doc`, `.xls`, `.ppt`, `.msg`) are opened as the compound
  files they are, down to the FAT, the mini stream and the property sets, which
  is where Word records the author, the account that last saved it, the company,
  the manager, the revision number and the minutes the document was open. A
  **photo** gives its IPTC block (the photographer's byline, the agency credit,
  the caption, the city and country) and its XMP identifiers and camera serial,
  neither of which EXIF holds. A **PNG** gives its text chunks, which is where
  editors write their name and where image generators write the prompt, model
  and seed. **Archives** give their member list, every distinct owner, the
  compression they achieved, the members that would execute, and the members
  whose paths escape the extraction directory; a `.tar.gz` is decompressed so
  the tar inside it is read too. **Audio** gives the frame header, the real
  duration, the full ID3 or Vorbis tag set, and the Broadcast Wave block a field
  recorder writes. **Video** gives its track list with codec, resolution and
  language. **Executables** give their build timestamp, architecture, mitigations,
  signature, imports and the symbol-file path that names the machine they were
  built on. And **fonts, SQLite databases, packet captures, SVG, HTML, XML,
  JSON, CSV, RTF and saved email** are read for the first time.
- **File mode exports a report, like every other mode.** A file analysis could
  only be read on screen. It now exports the same five formats through the same
  model: the paged PDF, the interactive HTML dossier, text, Markdown and a STIX
  2.1 bundle carrying the file's SHA-256. It is the one report whose evidence
  came from no source at all, so it prints no risk score and no source table,
  and its evidence-basis line, cover paragraph and methodology say what actually
  happened: the bytes were read in the browser, nothing was uploaded, and
  metadata states what the producing software recorded rather than what is true.
- **The filesystem's own timestamp.** The panel now shows when a file was last
  modified on disk, which is the one fact about a file that its bytes never
  state.

- **Identity fusion now needs proof, and says what the proof is.** A shared
  handle was being treated as evidence that one person owned every account
  carrying it. Looking up `torvalds` presented "Portland, OR" (GitHub), "GT"
  (Chess.com) and "Bern" (Lichess) as one person's locations. There are now
  exactly two keyless proofs of a link: a **self-link**, where one profile
  publicly points at the other, and an **avatar** match by perceptual hash. An
  identity that rests on a proof is RESOLVED and names the proof; one that does
  not is a CANDIDATE, capped at 40 confidence, with the unmerged values listed
  separately as leads. Where two proven-linked accounts disagree, the
  contradiction is printed instead of averaged away. Live: `bagder` fuses GitHub
  and Mastodon on a 100% avatar match and resolves at 86; `torvalds` no longer
  fuses anything.
- **Avatar correlation moved to the server, where it can actually work.** The
  panel compared profile photographs in the browser, which the same-origin
  policy makes impossible: reading pixels from another origin's image taints the
  canvas, so the feature could never have produced a match. Avatars are now
  fetched through the same SSRF guard as every other outbound request and hashed
  server-side with a dHash over a 9x8 grey grid, with PNG and JPEG decoded in
  process and no native dependency. Known placeholder art (the Gravatar default,
  identicons, lettered initials) is recognised and never used as a link, because
  two identical default avatars prove nothing.
- **A deep username sweep of 242 more sites, and 393 more on request.** The
  bundled WhatsMyName catalog was used for links only. Its **detection
  contract** (the status and body string that mean "exists", and the pair that
  mean "free") is now read, so a probe is classified only when the response
  matches one of those pairs and reported `unknown` otherwise. The sweep is
  paged, explicitly started and stoppable, with a bounded fan-out that
  serialises requests to one host. Measured on `bagder`: 56 of 60 sites on one
  page classified either way.
- **Passive DNS and reverse IP, keyless.** The roadmap had recorded passive DNS
  as a keyed capability and parked it. Mnemonic answers without a key (1,000
  records on `wordpress.org`), as does HackerTarget reverse IP (499 hostnames on
  one address). Both are read defensively: HackerTarget serves its quota notice
  as plain text, so every line has to survive hostname validation and a quota
  message parks the source rather than being parsed as a hostname; Mnemonic
  sometimes answers with flattened rows (all timestamps zeroed, every record
  type reported as `A`, including answers that are plainly IPv6), which is
  detected, retried once, and if it persists the type is kept only where the
  answer proves it.
- **Subdomains now come from three sources, and the panel says what each one
  found.** crt.sh was consulted only when Certspotter returned fewer than five
  hosts. On `wordpress.org`, Certspotter's recent-issuance window held 9, so the
  threshold never tripped, while crt.sh held 25, and the tool reported 9 as
  though it were the answer. Both CT sources now always run, joined by reverse
  IP and passive DNS, with a per-source coverage strip so a thin result reads as
  a thin source. The same domain now yields 494 distinct hosts, and the first 40
  are resolved so a dead CT entry is visibly dead.
- **Port and CVE exposure for a domain's own addresses.** The tool knew how to
  ask what is exposed on a host and never asked it about the host it had just
  resolved. The apex addresses now go through the same keyless Shodan InternetDB
  and GreyNoise path the IP mode uses, bounded to three so a round-robin A set
  cannot multiply one lookup into a dozen calls.
- **Legal-entity identifiers, from the half of WHOIS that GDPR did not
  redact.** An OV or EV certificate carries an organisation a CA actually
  verified, and GLEIF's register can be queried with it keylessly. The lookup
  runs on the WHOIS registrant when there is one and the certificate
  organisation when there is not, and the answer says which. `paypal.com` has no
  registrant in RDAP and resolves through its certificate to LEI
  `LBQ3CAGQB6M55WHL3G85`. The register does word matching ("PayPal, Inc." alone
  returns 76,760 hits), so only an exact normalised match is reported as the
  entity and the rest are offered as candidates.
- **Internationalised domains and addresses, in both spellings.** `münchen.de`
  and `test@münchen.de` were rejected as invalid while their punycode spelling
  passed, which is backwards for a tool whose users investigate homoglyph
  phishing. Every domain-shaped input is normalised once to its ASCII A-label
  form through the platform's own UTS-46 implementation, and A-labels are
  decoded back for display (a label that will not decode is shown exactly as it
  arrived). The look-alike generator gained Cyrillic, Greek and Armenian
  homoglyph variants, each carrying the punycode name to resolve and the Unicode
  name a victim sees.
- **Look-alike domains are generated and then resolved.** "Resolve every
  look-alike" runs the candidates through DNS and reports which answer, which
  take mail, and how old the registration is, so a name registered days ago
  reads differently from one a brand has held since 2009. Unanswered queries are
  retried once, because a burst draws throttling and an unanswered candidate is
  a hole in the scan rather than a result.
- **OFAC sanctions screening for wallet addresses, offline.** A snapshot of the
  US Treasury SDN list ships with the app: 1,056 addresses across 20 chains,
  parsed from the XML export because the CSV's remarks column is truncated and
  loses half of them. The screen runs before the balance lookup and reports the
  designated entity, OFAC's entry id and the listing programs, so a hit is
  traceable to the list. It answers for chains whose balance the tool cannot
  read: a listed Tron address returns the match plus a plain statement of that
  limit. Scope is stated rather than implied, since a negative result means "not
  on this list", never "clean".
- **Wallet results carry activity and holdings.** Bitcoin addresses report first
  and last transaction seen, how many were sampled, distinct counterparties and
  whether there is more history than the sample covers. Ethereum addresses
  report ERC-20 balances for ten assets read from a keyless public RPC, with
  zero balances simply not reported. The token list is deliberately fixed and
  short, because no keyless way exists to enumerate every token an address
  holds.
- **An evidence locker.** A case snapshot holds a handful of scalars by design,
  which means a challenged finding could only be re-run against upstreams that
  have since changed. Pinning with preserve now writes the API response exactly
  as returned, hashes it with SHA-256 and records it in a per-case manifest;
  verify recomputes every hash and reports each artifact as ok, modified or
  missing. What is preserved is stated exactly rather than implied, and it is
  opt-in, case-scoped, capped at 4 MB and 500 artifacts per case, and behind the
  same lock as the case store.
- **A change inbox.** Snapshot history knew a breach count had grown and told
  nobody. Every fact that moved across every case is now one list, newest first,
  with a per-case reviewed mark; a first snapshot is reported as a baseline
  rather than as a change, and a diff involving a cached side is flagged as
  soft. Set `CHANGE_WEBHOOK_URL` and new changes are also POSTed there, best
  effort, to an https host that is not on a private network.
- **Bulk runs the real lookup, for every mode, as a job.** Bulk was phone-only,
  offline-only and capped at 25 rows, so triaging 200 domains meant 200 manual
  lookups. It now queues up to 500 mixed identifiers and runs the actual route
  for each, with the same validation, sources and provenance as a single-target
  search: `POST` starts it and returns an id, `GET` polls progress and rows,
  `GET …&format=csv` exports, `DELETE` stops it. Rows that cannot be looked up
  as their resolved kind are reported as skipped with a reason immediately,
  instead of spending a slot and failing minutes later.
- **A headless CLI.** `geointel` started the web app and nothing else, which
  ruled the tool out of shells, pipelines and cron jobs. `geointel domain
  example.com --json | jq`, `geointel bulk targets.txt --csv` and the rest now
  talk to the same HTTP API the console uses, reusing a running instance or
  starting a private one and shutting it down. Exit codes distinguish a failed
  lookup from bad usage.
- **The graph renders any case, across all seven identifier kinds.** It drew
  only the current session and knew five kinds; wallets and hashes were
  unroutable nodes. Both graphs now cover phone, email, username, IP, domain,
  wallet and hash, each with its own colour.

- **PDF and HTML are two different documents.** Both export buttons handed out
  the same file: `reportToHtml()` rendered one page that was downloaded as the
  HTML export and printed as the PDF, so neither reader was served well. They
  are now built separately from one model. The PDF is a paged A4 document with a
  cover sheet, a document-control block, a risk stamp, a contents page, numbered
  sections, ruled tables, and ink chosen to survive a monochrome laser printer.
  The HTML is an interactive dossier in the app's own palette: a sticky contents
  rail with scroll-spy, a filter that narrows every field in the report as you
  type and says how many entries still match, foldable sections, a copy button
  on every value, and a light toggle. One self-contained file either way, with
  no network calls, no external stylesheet and no external font.
- **Every report carries the evidence it always had but never showed.** The
  builders were reading a fraction of what the lookups collect. A domain report
  now includes TXT records, CNAME, DNSSEC, the live HTTP posture (final URL,
  status, redirect chain, HTTPS upgrade, and each security-header check with the
  note that scored it), the TLS certificate (issuer, protocol, validity, days
  remaining, trust), technology fingerprints, version disclosures, cookie flags,
  the Internet Archive first snapshot, and the breaches catalogued for the
  domain. A phone report leads with the assignability verdict, so a number no
  subscriber can hold is not read as one with a carrier, and adds SIM and caller
  fields, all timezones, and the breach and credential evidence. A username
  report adds the sites that are open to verify (listed apart from the confirmed
  accounts, because a probe cannot decide them), profile metrics, and the
  locations, biographies and avatars it was already collecting but printing only
  names from. An IP report adds the address scope, the GreyNoise classification,
  hostnames and exposure tags. An unknown file hash, which used to produce an
  empty report, now says what a catalog miss does and does not mean. On one live
  `github.com` lookup this took the report from 4 sections and 12 fields to 12
  sections, 38 fields and 76 list entries.
- **A source that was never called is no longer reported as one that failed.**
  Provenance carries `skipped`, and every format prints three states in words:
  `answered`, `failed`, `not configured`. An optional source with no API key
  reads as a setup fact rather than an outage or a negative finding.
- **Reports say how to read themselves.** Each one ends with a methodology
  section, a legend explaining the score, the bands, the confidence and the
  omission rule for a reader outside this tool, an observables appendix carrying
  the same STIX identifiers the bundle uses, and a collection-statistics
  appendix (sources queried and answered, median source latency, recorded
  fields, factors, pivots). Every document also carries a Document ID derived
  from the subject and the generation time, so two runs of one subject are two
  distinguishable artefacts.
- **The case dossier is a document rather than a memo in a `<pre>` tag.** It was
  Markdown wrapped in a monospace block and printed. There are now two: a paged
  dossier with a cover sheet, the SHA-256 payload hash in its document control,
  per-identifier change history, methodology, and a prepared-by / reviewed-by /
  date signature strip; and an interactive one in the app's palette with
  kind-coloured identifier chips. Both render from a single normalised case
  model, which also feeds the Markdown export, and the panel gained an HTML
  button next to PDF.
- **The AI Analyst reports what this machine can actually run.**
  `GET /api/ai-analyst` probes the local Ollama server for the models it holds
  and checks every cloud provider for a saved or environment key. It reports
  that a key exists and where it came from, never the value. The panel opens on
  a provider that works, prefers the local one because it is keyless, and offers
  Ollama's installed models rather than a suggestion list, so the first run
  cannot ask for a model that is not there.
- **A cloud key can be saved from the AI Analyst panel.** The seven provider key
  names joined the allow-list behind `/api/keys`, so a pasted key is kept in
  `.data/keys.json` (mode 0600, git-ignored) alongside the OSINT keys and is
  entered once instead of on every run. The relay resolves a key in the order
  pasted, saved, environment, so a key can still be tried for a single run and
  forgotten. The panel also removes a saved key, and never writes one to browser
  storage.

- `tests/releaseNotes.test.ts`: eight assertions pinning the release page's
  shape: no repeated heading in any version, Keep-a-Changelog ordering for the
  version being released, the title template, the awk that strips the version
  heading, the Install/verification/scope footer, and the `dist/*` assets whose
  absence was the most visible difference between the hand-written v3.1.0 page
  and its predecessors. Each was verified to fail when its regression is
  reintroduced.

- **A release banner for the GitHub release page and the social preview.**
  `docs/assets/heaven-release-banner.png` (1280x500 at 2x) carries the mark, the
  wordmark, the four-stage collect/enrich/correlate/report pipeline and six
  counts read off this release: 3397 tests, 100% coverage, 7 identifier types,
  34 sources, 11 modes, 30 API operations. It is generated by
  `scripts/generate-release-banner.mjs` (`npm run brand:release`, also chained
  into `npm run brand`), which reads the geometry from `src/lib/brand/logo.ts`
  and the version from `src/lib/version.ts` so neither can drift from the app.
  It is a release and social-preview asset, deliberately not embedded in the
  README, which already opens with the animated poster.

### Changed

- **The 100% coverage gate now covers the whole component tree, by glob rather
  than by list.** Components were enrolled one file at a time, and a list of
  filenames silently omits whatever nobody remembered to add: a panel could ship
  with a full test suite, never be measured, and carry an uncovered branch that
  nothing reported. The last six components were brought to 100% and the list
  became `src/components/**/*.tsx`, which cannot forget one. A new component now
  ships with tests or fails the build, the same bargain the library layer has
  always had.

- **One threat score became two figures, because it was answering two
  questions.** A number appearing in four breaches and a number used by a scam
  call centre both scored high, and the label said the same thing about both, so
  the White House switchboard read as a threat. Phone and email results now
  carry **abuse risk** (reputation verdicts: blacklisted, malicious, spam,
  known-fraud, disposable) and **exposure** (named breaches, credential records,
  infostealer captures) as separate 0-100 figures, each listing the signals
  behind it. Exposure's bands say what they measure (`NONE OBSERVED`, `LIMITED`,
  `SIGNIFICANT`, `EXTENSIVE`) rather than borrowing the language of danger. The
  switchboard now reads abuse 0 CLEAN, exposure 46 SIGNIFICANT. Responses that
  predate the split still render, with the older single score read as abuse.
- **Hudson Rock failures are reported in our own words, and 400s name the field
  that was wrong.** The upstream's message was passed through verbatim, which
  put a third party's phrasing in our error surface, and a validation failure
  said only that the body was invalid. Errors are now phrased by this tool, and
  a 400 carries the field it rejected.
- **The configured fan-out concurrency is actually used.** `FANOUT_CONCURRENCY`
  was read by nothing. Every multi-target fan-out (the sweep, subdomain
  resolution, the typosquat scan, bulk rows) now runs through one bounded worker
  pool that also serialises requests to a single host, so three probes of the
  same site are three sequential requests rather than three simultaneous ones.
- **The case-panel tests wait for outcomes instead of counting event-loop
  turns.** `<CasesPanel>`'s import and export handlers hash the payload with
  `crypto.subtle.digest`, which resolves on a threadpool, so how many turns the
  chain needs depends on how loaded the machine is. The suite spun a hardcoded
  three turns and then asserted, which passed on an idle machine and failed on a
  busy one: the v3.1.0 release gate failed on `does not select a case when the
  import request fails` for the exact commit whose `main` CI had gone green
  minutes earlier. Each of the seven affected tests now waits for the thing it
  is actually asserting (the flash message, the confirm prompt, the fifth
  download) so it takes as long as the machine needs and no longer. Charging
  the digest extra turns to simulate a loaded runner failed all seven before and
  none after, up to 120 turns.
- **The export test no longer depends on which hash finished first.** JSON and
  Markdown hash before writing while CSV, STIX and Maltego are synchronous, so
  on a slow enough machine the async pair announced themselves *after* Maltego
  and overwrote its message. The async pair is now allowed to finish before the
  synchronous three are clicked, making the last flash deterministic rather than
  a race the fast path happened to win.

- **Every GitHub action is on its current major.** The runner had been forcing
  `actions/checkout`, `setup-node`, `upload-artifact`, `download-artifact`,
  `github-script` and the four `docker/*` actions onto Node 24 and printing a
  deprecation warning on every run, because all of them still declared Node 20.
  Each one is now on the major that declares Node 24, after reading what each
  release changed: nothing this repository passes to any of them moved. That
  clears the warning from every workflow run and takes the eventual removal of
  the Node 20 runtime off the list of things that can break a release.

### Fixed

- **The accuracy section named the wrong sites as unverifiable.** It said 19
  sites answer HTTP 200 for every handle and are never auto-claimed, and gave
  X and Reddit as examples. There are 15 such sites, X has been auto-verified
  since it was the only platform to survive a wider validation run, and Reddit
  is not in the fast catalog at all. A reader checking the tool's own claim
  against its output would have found the claim wrong, on the one page that
  exists to state what the tool will and will not assert.

- **Documented counts that no longer matched the code.** The NPA table holds 397
  area codes and was advertised as "400+", the country dataset holds 99 and was
  advertised as 100, and the bundled timezone map covers 144 countries and was
  advertised as "110+". The summary still described the tool as covering five
  identifier types, two releases after wallets and hashes were added, and still
  credited breach enrichment to one offline catalog rather than three. Every
  count in the README is now the number its registry reports.

- **The project tree in the README described an older application.** It listed
  eight API routes out of twenty-one, called `/api/bulk-lookup` "bulk phone
  (max 25)" in the same document that explains bulk now runs every mode for up
  to 500 rows, and omitted the wallet, hash, file, AI, evidence and change-inbox
  code entirely. The security policy had the same gap: it declared ten routes in
  scope and is now anchored to the endpoint registry, so it cannot fall behind
  the code again.

- **Screenshot and script inventories.** The screenshots guide described six
  images when seven ship, and the Available Scripts table was missing seven of
  the twenty-three npm scripts, including both audit gates and the three catalog
  refreshers. The pull-request template told contributors to re-run
  `npm run brand` (which needs Chrome) after adding a source; the poster and
  banner that such a change invalidates come from `npm run brand:poster`, which
  does not.

- **Four platforms' profile photos were blocked before they could be shown.**
  A username lookup pulls rich profiles from six platforms, fetches each avatar,
  and perceptually hashes them to spot the same face across accounts. The
  browser's image allow-list named only two of the six hosts, so Bluesky,
  Mastodon, Codeberg and Chess.com photos were fetched and correlated on the
  server and then refused in the page. The card hides an image that will not
  load, so there was no broken icon to notice: just a console error and four
  platforms that never showed a face. All six hosts are allowed now, each read
  off a live profile, and a test holds the list to the platforms that have one.

- **A platform's "no photo" placeholder was drawn as the subject's face.**
  Mastodon serves one file to every account without a picture, and a profile
  card rendered it like any other avatar. The tool already knew that file by
  name and refused to use it as identity evidence; the card simply never asked.
  It now applies the same check, so an account with no photo shows no photo.

- **A breach count the source stopped counting was printed as a total.** The
  public breach index answers a phone or username search with at most 1,000
  records, and a saturated count came back looking like any other figure: a
  heavily indexed number reported "1,000 RECORDS" and "1000 indexed breach
  records" as though both were exact. Six unrelated numbers and three common
  handles all answer with precisely 1,000 while naming entirely different
  breaches, which is a ceiling, not a coincidence. A saturated count now reads
  "1,000+" in both places and the panel says why, so the figure is a floor the
  analyst can quote. Email searches answer well past that ceiling and are left
  exact.

- **The lookup mode buttons read their decoration aloud.** Each mode carries a
  small glyph beside its name and nothing marked the glyph as decorative, so a
  screen reader announced the phone tab as "satellite antenna PHONE" and the
  wallet tab as "coin WALLET". The glyph is now hidden from assistive
  technology; the button announces the mode and nothing else.

- **A dev server no longer warns about storage it never needed.** The update
  banner read its "already dismissed" flag in a `useState` initializer, and an
  initializer runs during server rendering too, where there is no such flag to
  find. On Node 26 that prints an experimental-feature warning every time the
  page renders. The read now happens only in the browser, which is the same
  answer it gave on the server anyway.

- **The AI Analyst could not run on Google Gemini at all.** Every Gemini model
  the panel offered had been withdrawn: 1.5 was removed outright and 2.5 is
  refused to new keys, so the shipped default answered each run with a 404, and
  the relay reported that as "The AI provider was unreachable or returned an
  error". Three changes make it work and keep it working. The model list is now
  asked of the provider once a key exists, so it is what that key may actually
  call rather than a snapshot of what existed when the code was written. The
  fallback catalog was rebuilt from models run against the relay first, ordered
  by what answered rather than by what is newest, because the free tier returns
  503 for the newest flash model and 429 for pro. And a failure now carries the
  provider's own sentence about it, which for a retired model names the model
  that replaced it.

- **A refused request is no longer reported as an unreachable gateway.** A 404
  from a cloud provider (a model the key cannot call) is a 400 the operator can
  fix in the dropdown, not a 502; an overloaded provider passes its 503 through,
  so waiting a minute is visibly the fix rather than checking a key that was
  never wrong.

- **A Gemini answer no longer arrives truncated or empty.** The request asked for
  800 output tokens, which a thinking model spends on its reasoning before
  writing a word: measured against a real evidence bundle it used about 1,100
  and the brief came back cut off mid-sentence. The budget now has room for
  both. An answer that still stops at the ceiling, or one a safety filter
  blocked, says which it was instead of reporting an empty response, and a
  multi-part answer is read whole rather than from its first fragment.

- **The brand mark is in colour on paper.** The printed report and the printed
  case dossier drew the logo in one flat ink, because the screen palette is
  tuned for a near-black background: `#00ff85` measures about 1.4:1 against
  white, and a hexagon stroked in it all but vanishes. Both documents now use
  the same two hues re-mixed for paper, at 4.2:1 and 5.4:1 against white, so the
  masthead carries the brand rather than a silhouette of it.

- **A username lookup no longer invents a person.** The identity card merged
  every profile the sweep found under one heading, so three unrelated people
  holding one handle were presented as one subject with three locations. Nothing
  is merged now without a proof, and what is not merged is shown as what it is:
  a lead.
- **An address at an internationalised TLD is no longer called malformed.** Both
  the email field and the analysis tested the whole address against a pattern
  ending `\.[a-zA-Z]{2,}`, which cannot match an A-label, so `a@пример.рф`
  (`xn--e1afmkfd.xn--p1ai` once encoded) was flagged invalid as you typed it and
  classified `unknown` if you ran it anyway. `.рф` alone has millions of
  registrations. There is now one shared `isValidEmailFormat`, so the field and
  the result cannot disagree again.
- **An internationalised corporate domain was named by its encoding.**
  `test@münchen.de` was labelled "Xn--mnchen-3ya (Corporate)", which names
  nothing that exists. It reads "München (Corporate)".
- **A domain that refuses mail was reported as receiving it.** RFC 7505 lets a
  domain publish a null MX, one record of preference 0 whose exchange is the
  root label, to state that it accepts no mail at all. `example.com` publishes
  exactly that. The MX parser stripped the trailing dot every other record type
  needs, which turned the root label into an empty string, so the panel drew a
  blank MX row, the report dropped the field, and the email-security card read
  the phantom record as a mail server and said "Receives mail". The record now
  keeps its wire form, `emailSecurity.nullMx` says the refusal was declared, and
  the panel and the report both state it. Email mode had the same hole from the
  other end: its MX fingerprint dropped the root label while parsing and then
  printed "No published MX records", a false statement about a domain that
  publishes one, so `MailProviderData.nullMx` now carries the same distinction.
  In the same line, an MX preference of 0 was being discarded because
  `parseInt(...) || undefined` reads 0 as falsy, so ordinary exchangers at
  preference 0 lost their priority. `github.com` is one of them.
- **A domain no longer names three companies as its registrant.** The legal-entity
  lookup flagged a register row as the exact match when its name matched the
  queried organisation, and the comparison dropped every corporate suffix before
  comparing. So "PayPal, Inc.", "PAYPAL HOLDINGS, INC." and "PAYPAL LIMITED" all
  reduced to "paypal", and one lookup of `paypal.com` presented three separate
  companies, in two countries, holding three different LEIs, as the identified
  registrant. The suffix is now normalised rather than removed, so a certificate
  writing "Incorporated" still matches a register writing "Inc." while a parent,
  a subsidiary and a foreign arm stay three companies.
- **A keyless source is no longer reported as "not configured".** GLEIF, reverse
  IP and the host-exposure scanners need no key, but a lookup that gave them
  nothing to ask about (no resolved address, no registrant organisation) marked
  them the same way a missing API key does. An exported report therefore told
  its reader that a key would have produced an answer, which was false. They are
  now reported as `not applicable`, counted separately in the collection
  statistics, and explained in the report's own note.
- **A bulk run from the CLI dropped unclassifiable rows in silence.** The web UI
  and the API both listed them with a reason; piping a list through
  `geointel bulk` gave you a short file and no way to tell which rows were
  missing. Skipped rows now go to stderr, so a redirected CSV stays clean data.
- **`geointel bulk` on a path that does not exist started a whole server before
  failing**, and exited 1 rather than the documented 2 for bad usage.
- **The avatar panel was reporting on a comparison that never ran.** It was
  written against browser-side pixel reads that the same-origin policy forbids,
  so it could only ever report "no match". It now renders clusters the server
  computed.
- **`münchen.de`, `xn--mnchen-3ya.de` and `test@münchen.de` are one target.**
  The first and third were rejected outright as invalid input.
- **A domain's subdomain count is no longer whatever one source happened to
  hold.** See the coverage change above: 9 reported where 494 exist.
- **A bulk row that cannot be looked up is skipped with a reason instead of
  burning a lookup.** Mode detection always fell back to `username`, so a line
  of spreadsheet noise became a username lookup that failed several seconds
  later. Each row is now pre-validated with the same validator its route uses.
- **The deterministic STIX identifier generator collided on 6% of its inputs.**
  `detUuid()` ran a 32-bit linear congruential generator through floating-point
  multiplication, which pushes the product past the exact-integer range and
  rounds away exactly the low bits it then read four at a time. It produced
  identifiers like `d8888888-8888-4888-8888-888888888888` and repeated itself
  1,258 times over 20,000 distinct seeds. In a STIX bundle that means two
  unrelated observables sharing one id and a consumer merging them. It now fills
  the 128 bits from four independently-seeded FNV-1a rounds with a murmur3
  avalanche, multiplied through `Math.imul`: no collisions over 200,000 seeds.
  The shape is unchanged; the ids themselves differ from previous exports.
  Found by reading a generated document, not by a failing test: the old tests
  checked that the function was deterministic and UUID-shaped, which it was.
- **The AI Analyst no longer opens on a provider that is not installed.** It
  defaulted to a local Ollama server whether or not one was there, so on a
  machine without it the panel's first answer was a red error and two terminal
  commands, a dead end inside a tool meant to be used from one window. It now
  asks the server what is available before offering anything, and a provider
  that cannot run says what is missing and links the one page that fixes it: the
  provider's own key console for a cloud model, the Ollama download and its two
  start commands for the local one. A key pasted into the panel runs immediately
  or saves with one press, Check again re-probes without a reload, and a run
  that fails against a configured provider reopens the key field instead of
  leaving the error with nowhere to go. The relay's messages were part of the
  problem too: a missing Ollama model and an Ollama that is not running were one
  message with one fix, and they are now separate, while a 400 (which is what
  Gemini returns for a bad key) names both the key and the model name rather
  than guessing.
- **The AI-analyst relay answers by cause instead of calling everything a bad
  gateway.** Every failed run returned `502`, including the two that never
  reached a gateway at all: a provider with no key configured, and a key the
  provider itself rejected. A key the operator could retype in the panel showed
  up in the browser console as a server fault. The status now follows the cause.
  A missing key, a rejected key or a model the provider does not have is a `400`
  the caller can act on; a provider that is rate-limiting has its `429` passed
  through so a client backs off instead of retrying into the same wall; and
  `502` is left meaning what it says, a provider that was unreachable or
  returned nothing usable.
- **The AI-analyst audit entry recorded a success for runs that failed.** It was
  written before the relay had even been called, with `200` hardcoded, so a
  provider that was down or a key that was rejected was filed in the log as a
  completed analysis. It is now written after the run with the status actually
  returned, which is what the lookup routes already did. The entry still carries
  nothing but the provider name, salted and hashed like every other target,
  and never the prompt, the subject or the key.
- **Stopped attributing breach and infostealer hits to numbers nobody can
  hold.** Placeholder numbers are typed into signup forms constantly, so they
  sit in the leak corpora like any real line, and the tool was reporting those
  records as the number's own exposure. Live on 2026-09-12, `+1 999-999-9999`
  came back with five infostealer captures and a thousand breach rows and scored
  100/CRITICAL, while `+44 20 7946 0958`, a number Ofcom reserves for television
  drama and never assigns, scored 73/CRITICAL with a named Vidar infection. Both
  now resolve as NOT ASSIGNABLE: the breach, credential and infostealer sources
  are not queried at all, the score is withheld rather than zeroed silently, and
  the panel says whether the number is invalid or inside a reserved block. The
  rule covers libphonenumber's own invalid verdict, the NANP 555-0100 to
  555-0199 fiction range and Ofcom's twenty drama blocks. Bulk mode gets the
  same verdict as a third result bucket, so a reserved number no longer sits in
  a triage list looking like a live one.
- **The Wayback probe no longer reports "never archived" when the archive
  simply did not answer.** It asked an endpoint that returns HTTP 429 under any
  load and, when it does answer, hands back an empty result for domains archived
  thousands of times: github.com and example.com both reported no history at
  all, and a rate-limit response became a stated fact about the domain. The
  probe now reads the first capture out of the replay endpoint's redirect, which
  answers in about a second, and only a definitive 404 is reported as never
  archived. Anything else leaves the field unknown.
- **Subdomain-takeover candidates are probed before they are shown.** Matching
  a takeover-prone service was enough to raise a red panel, which on a real
  target meant raising it for nothing: a sweep of github.com flagged twelve
  hosts and every one of them was serving real content. Each candidate is now
  fetched and checked against the provider's own unclaimed-resource page, hosts
  that answer with anything else are dropped, and the ones that answer nothing
  are labelled unverified instead of being presented as findings. That sweep now
  reports zero. The AI risk signal and the exported report follow the same
  distinction.
- **DNS answers are filtered to the record type that was asked for.** A
  resolver returns the whole chain, so querying A on a host behind a CNAME
  brought the CNAME back too, and every answer was labelled with the requested
  type. A hostname was being carried as an A record, which is what stopped the
  takeover verifier from probing anything.
- **Removed an intermittent test failure from the release gate.** The crypto
  workbench assertions ran a fixed number of microtask turns after clicking Run,
  which is enough on an idle machine and not always enough on a loaded runner.
  They now wait for the output instead.
- **The release title no longer has to be corrected by hand.** Every published
  release is titled `HEAVEN-GeoIntel <tag>`; the workflow's template said
  `HEAVEN <tag>`.
- **Merged the duplicate `### Security` section in the 3.1.0 entry.** The
  section for a version is copied verbatim onto its release page, so a duplicate
  heading splits related entries there too. The 2.1.0 entry records the same
  defect being fixed once already, under `[Unreleased]`; that fix shipped
  without a guard, so it came back. No wording changed, the two blocks were
  joined and the section put back into the file's declared
  Added → Changed → Fixed → Security order.
- **The username sweep no longer claims an X account for a handle X cannot
  hold.** x.com answers any path that is not a valid X handle with a 200 page,
  so a handle with a dot, a hyphen or more than 15 characters came back FOUND:
  `john.doe`, `john-doe` and a 30-character handle all did in a live sweep. X
  handles are 1-15 letters, digits and underscores, and a handle outside that is
  now reported not found without sending a request. Catalog entries take an
  optional `pattern` for this. A regression test holds X to it with every
  upstream answering 200, and fails on the old code.
- **Phone analysis validates strictly and reports the line type for every
  country.** It imported libphonenumber's default *min* metadata, which has no
  number-type patterns and checks length only. Mobiles in India, France,
  Germany, China, Brazil and most other countries came back as type Unknown, and
  a malformed Indian number (`+91 22 1234 5678`) passed as valid. The analysis,
  both phone routes and the input's valid/invalid mark now use the *max*
  metadata, so the input can no longer disagree with the result it leads to. A
  test fails if any file imports the default again. The browser bundle grows by
  about 20 KB gzipped. The existing ambiguous-type test asserted inside an `if` on
  the number's type, so its assertions only ran when libphonenumber happened to
  classify the sample that way; it now uses a US number and always runs.
- **The Docker image can save cases and API keys.** `/app` is created by root and
  the app runs as uid 1001, so the first write to `/app/.data` failed with
  EACCES and every case or key save returned a 500. The runner stage now creates
  that directory for the app user, and `docker-compose.yml` mounts it on a named
  volume, so cases and keys also survive `docker compose up --build`, which
  recreates the container.
- **A DNS query that fails no longer reads as a record that is missing.** The
  domain lookup's DoH helper returned an empty list for a timeout, a network
  error, a non-2xx and a SERVFAIL alike (Cloudflare answers a failed lookup with
  HTTP 200 and the RCODE in `Status`). One timed-out TXT query on a real domain
  therefore showed "No SPF: spoofable", raised the AI `domain.spoofable` anomaly
  and `infra.no_dmarc` signal, printed "missing" in the exported report, and
  stored "missing" in the case snapshot, so the next re-run reported a change
  that never happened. A failed query is now unknown: `emailSecurity.hasSpf`,
  `hasDmarc` and `hasMx` are `null` when their query got no answer, `dnssec` is
  `null` when the DNSKEY query did, and a new `dnsFailed` array names the
  queries. The dashboard shows them as Unknown in neutral grey, shows `?` rather
  than 0 for their record counts, and says which records are unknown rather
  than absent. The report prints "unknown (no DNS answer)", the snapshot leaves
  the fact out instead of storing 0 MX or a missing SPF, and neither AI detector
  fires on an unknown. NXDOMAIN is an answer, so a domain that does not exist no
  longer marks the `dns` source as failed, and a partial failure names the
  unanswered queries in that source's error. Email mode's MX lookup read a
  SERVFAIL as "No published mail exchangers" the same way and now reports it as
  a failure; `src/lib/server/doh.ts` decides what counts as an answer for both.
- **Bulk triage flags invalid numbers.** A number that parses and has the right
  length but is not assigned (`+91 22 1234 5678`) came back as an ordinary row,
  and the summary counted it as OK. Each row now carries `valid` (strict
  libphonenumber validity), the table has a VALID column, the CSV has a `valid`
  column after `e164`, and the summary counts valid, invalid and failed
  separately.
- **A 400 from a rate-limited route now carries the `X-RateLimit-*` headers.**
  The quota is charged before the body is validated, so a 400 has already spent
  a request, but eight of the ten rate-limited routes (all but email and bulk)
  answered it without the headers, leaving a client unable to see the budget it
  had just used. The OpenAPI spec now documents them on the error responses too,
  and `tests/rateLimitOnErrors.test.ts` drives every rate-limited route in the
  endpoint registry with malformed JSON, a missing field and an invalid value.

  The tests added for these three fail on the previous code (23 assertions) and
  pass on this one.

- **The README's lead screenshot showed an empty input box, not a result.** The
  capture script scrolled to the panel containing "THREAT SCORE", a string this
  codebase has never had (the panel reads INTELLIGENCE SCORE), and a miss simply
  left the page at the top, so the first image under "Screenshots" was the form
  before anyone had searched anything while its caption described a scored
  number. The bulk shot failed the same way one control later: it clicked a
  button matching `RUN BULK`, which is now just `Run`, so it captured five
  numbers pasted into a box above no table at all. Neither failure could be seen
  from a green build, because screenshots are not test-gated. Both lookups now
  go through helpers that throw and name what they could not find, the bulk shot
  waits for its five rows instead of sleeping for 1.2 seconds, and all seven
  PNGs were re-captured. Two captions that had drifted from the interface were
  rewritten with them: bulk takes five hundred rows of any identifier rather
  than twenty-five numbers, and the phone shot no longer claims to show the mode
  bar it does not include.

- **Screenshots carried the dev server's own badge and the photographer's API
  key state.** Every committed PNG had Next's floating dev-tools button burned
  into the bottom-left corner, and the AI Analysis shot announced "Google Gemini
  is ready (key saved on this machine)", which is a fact about the machine that
  took the picture and not about the tool anyone else installs. The script hides
  the dev overlay, and the documented way to run it points `HV_DATA_DIR` at a
  scratch directory, so the AI Analyst is captured in the first-run state a new
  reader will actually meet and the capture never touches the real key store.

- **The weekly link probe now reports rot instead of failing over it.** The
  Monday run went red and filed issue #3: `myspreadshop.de`, the host
  WhatsMyName's Myspreadshop entry probes, had stopped resolving. Two separate
  things were wrong. The link really was dead, confirmed by the probe's own
  retry and again by hand, and the platform has moved: `honey.myspreadshop.com`
  still serves a shop and an unclaimed name serves "404, Shop not found", but
  every scripted request to that host is answered 403 by its CDN while a browser
  loads the page, so no detection contract can be honoured from a probe that is
  refused. The entry therefore keeps a link that works and joins the manual
  "open to verify" list rather than being auto-classified, which takes the
  auto-classifiable catalog from 672 sites to 671. Because the catalog file is
  generated, the correction lives in `scripts/refresh-username-sites.mjs` as an
  override keyed by site name, with what was measured and when: the upstream
  entry is still unchanged, so a refresh would otherwise restore the dead URL.
  The other half was the workflow. Finding rot is `link-health` succeeding at
  the one thing it exists for, and marking the run failed for it trains everyone
  to ignore a red weekly job that nobody can fix from inside this repository. A
  run that finds rot now files or updates the issue, writes the dead list to the
  run summary, and passes; the first clean run afterwards comments on that issue
  and closes it; and the job still fails when the probe itself broke, which was
  always the only outcome worth a red X.

- **A transient CDN failure can no longer end a publish or a release.** The
  Docker workflow failed on 2026-09-14 after it had already built, pushed,
  signed and verified the image: `anchore/sbom-action` downloads syft from
  GitHub's release CDN, that download answered HTTP 504, and the checksum check
  then failed on the truncated tarball. Nothing was wrong with the build, and
  the SBOM in question is the third copy of one the image already carries as an
  attestation. Both SBOM steps, here and in the release workflow, now take a
  second attempt before giving up, so a hiccup costs fifteen seconds instead of
  a re-run. A persistent failure still fails the job. The release workflow is
  the one that matters: its tag is already pushed by the time it runs, so a
  failure there has to be re-dispatched by hand.

- **A bulk-job test waited a fixed fifteen milliseconds.** It cancelled a
  six-row job after that sleep and then asserted that not every row had started,
  but the whole job is sixty milliseconds of work, so a loaded runner that
  stalled the test between two turns would have cancelled a job that had already
  finished starting everything. It now waits for the first row to start, and
  then for the row in flight to settle, which is the shape the rest of this
  suite already uses after a fixed-turn wait failed the v3.1.0 release gate.

- **A push to main now carries its own release tag.** This version was bumped,
  gated, committed, tagged and pushed a day before it appeared, and none of that
  published it: `git push` does not carry tags, the release workflow triggers on
  the tag push, so no run was ever started. Nothing went red. There was no
  failure to read and no run to open, only a Releases page still naming v3.1.0
  as latest and no signal anywhere that it was wrong. Two habits hid it.
  `git push --follow-tags`, the usual guard, carries annotated tags only, and
  `git tag -f` creates a lightweight one, so the safety net skipped the exact
  tag it exists for. And `npm run release:verify` answered "Ready to publish
  v3.2.0" with every check green, having read nothing but the local repository.
  A new `release-tag` workflow closes it: a push to main declaring a version
  that has a dated CHANGELOG section and no tag on the remote gets an annotated
  tag and hands it to the release workflow, which still re-verifies the tag and
  runs the full gate before anything is published. It stands down silently when
  the commit is not a release, and when the tag is already on the remote,
  so tagging by hand still works exactly as before. `release:verify` now asks
  origin whether the release actually exists, and its closing line names what is
  still undone instead of declaring victory over a laptop.

### Security

- **Raised the `next` floor to `^16.3.4`, above two unauthenticated-RCE
  advisories.** The declared range was `^16.2.12`, which admits 16.2.12 through
  16.3.2, every one of them inside the affected range of GHSA-2xp9-vwfh-vxw4
  (RCE in the Image Optimization API via AVIF) and GHSA-p293-qw3h-jr36 /
  CVE-2026-75604 (RCE on Windows-hosted servers), both critical and both fixed
  in 16.3.3. Nothing shipped vulnerable and nothing was running vulnerable: the
  lockfile has held 16.3.4 throughout, so `npm ci`, the Docker image and the
  standalone tarball all resolved a patched version, and `npm audit` reported
  zero because it resolves the lock. The manifest was the exposure: a fresh
  install without this lock could have taken a version with a published exploit.
  The floor now sits above the fixed-in version, matching what was done for
  `postcss` in 3.0.0. No dependency resolution changed: `next` and
  `eslint-config-next` were already installed at 16.3.4, so only the declared
  ranges moved.
- **A check for the class of defect that hid it.** `npm audit` resolves the
  lockfile, which is the right question for "what does the artifact contain" and
  cannot answer "what could a fresh install of this manifest produce". Those
  answers had now come apart twice (`postcss`'s `^8` and `next`'s `^16.2.12`)
  and nothing in the repo asked the second question. `npm run audit:floors`
  resolves the lowest version every declared range admits and checks it against
  the OSV advisory database, blocking only on a floor that ships. It is
  deliberately not wired into the release gate: it needs an advisory database
  that changes with no commit to this repo, which is the same property
  `audit-gate.mjs` argues should keep something out of a tag-time gate. An
  offline assertion in `tests/releaseGate.test.ts` pins the two floors that have
  already had to be raised, so neither can be lowered again without the ordinary
  test run failing.
- **`wallet-lookup`, `hash-lookup`, `pwned-password` and `ai-analyst` now send
  `X-Robots-Tag: noindex` and `Cache-Control: no-store`**, as the README already
  said every lookup route did. The headers came from one hand-copied block per
  route in `next.config.mjs`, and the copies stopped at the first seven. One list
  drives them now, and `tests/apiHeaders.test.ts` fails the build if a
  rate-limited or case route in the endpoint registry is missing from it.


- **Host names are matched by label rather than by suffix.** The SVG metadata
  reader leaves out the hosts an editor writes into every file it saves, and it
  did that with `endsWith("w3.org")`, which also matches `evilw3.org`: a drawing
  that phoned home to a look-alike host had that host quietly dropped from the
  "External hosts" field, which is the one field a reader consults to find out
  exactly that (CodeQL js/incomplete-url-substring-sanitization, alerts 58, 59
  and 60). Matching is now exact or on a full parent label, against a set. A
  fetch mock in the typosquat tests routed on the same kind of substring (alerts
  56 and 57) and now reads the question out of the DoH query string, so it
  answers the request the code actually made.

- **The XML root element is found by scanning the prologue, not by deleting
  it.** Stripping every declaration, comment and doctype in one `replace()` pass
  cannot promise its own output is free of them (alert 61): on
  `<!<!-- -->-- x --><real/>` the inner comment goes and the halves either side
  close up into a new `<!-- x -->`, behind the point the pass has already read.
  Measured rather than assumed, the name it returned was still correct, because
  the regex that reads it skips whatever it does not recognise, so no file was
  ever described wrongly. The strip simply was not doing the job it looked like
  it was doing. A forward scan reads each token where it starts, so there is
  nothing to reassemble.

- **The evidence locker proves its own containment.** Every file operation on a
  case folder already went through an id check that refuses anything but
  `[A-Za-z0-9_-]`, which is why the recursive delete behind "delete this case"
  was never reachable with a traversal (alert 55). The check was in another
  function, though, so neither a reader nor a scanner could see it from the call
  site. The folder path is now resolved and asserted to be inside the locker
  where it is built, so containment is a property of the path itself.

- **The optional auth gate stopped returning early on a length mismatch.** The
  comparison behind `AUTH_PASSWORD` began by comparing lengths, which is the one
  difference in that function large enough to be worth measuring: it separates
  "wrong length" from "right length, wrong characters" in a single request. The
  lengths are now folded into the same accumulator as the characters. This is
  hardening, not a fix for a reachable attack: the gate is off by default and
  single-user, and a password's length is not the password.

## [3.1.0] — 2026-09-08

### Added

- **One-click PDF export and a Contents index on every report.** The report
  toolbar now has a dedicated PDF button that opens the print-optimised report
  and hands it to the browser's own PDF engine (Print, then Save as PDF), so a
  polished PDF is one click away without any external service. Every format (PDF,
  plain text, Markdown, HTML, and the STIX 2.1 bundle) now opens with a Contents
  index that links straight to each section, and the printable HTML gained a
  cover, anchored headings, and clean page breaks. The same professional
  structure is identical for all seven lookup modes.
- **One shared copy control across every result dashboard.** Copy buttons behaved
  slightly differently per mode and one path silently failed on plain-HTTP or LAN
  origins; they now share a single control with a reliable clipboard fallback, and
  the wallet, hash, IP, and domain dashboards gained a copy button on their
  primary identifier.
- **A one-time welcome guide for first-run visitors.** A single dismissible card
  points a brand-new user at the mode tabs, the example chips and command palette,
  and the keyless data sources, then never shows again.
- **AI analysis: an explainable, grounded risk read-out on every lookup.** A new
  "AI Analysis" panel runs a deterministic analysis engine over the result on
  screen and shows a 0 to 100 risk score with the exact signals that produced it.
  It works in three layers: a feature extractor that turns real fields (breach
  counts, leaked-credential and infostealer evidence, network and TLS posture,
  reputation and identity signals) into weighted features; a logistic risk model
  with checked-in coefficients, so the score decomposes back into the factors that
  drove it rather than arriving as a black box; and a cross-field anomaly detector
  that names actionable combinations (a password both breached and captured by
  malware, an exposed service carrying a live CVE, a spoofable mail domain). Every
  factor cites the field it came from, so nothing is invented and the number is
  auditable. The whole engine runs in the browser and leaves the machine untouched,
  and it reads only data the deterministic lookups already collected. It is the
  grounded scoring core the rest of the AI and machine-learning stack below builds
  on.
- **On-device text intelligence: extract identifiers from any pasted text,
  keyless and offline.** A new "AI Text Intel" panel (in the Graph tab, and
  reachable from the command palette) runs a bundled machine-learning model
  entirely in the browser. Paste a credential dump, a threat report or an email
  body and it pulls out every identifier it contains: emails, IP addresses,
  domains, URLs, crypto wallets, file hashes, E.164 phone numbers and handles,
  each matched verbatim from the text and shape-checked so there are no false
  positives. It also labels the topic (a small bag-of-words classifier with
  checked-in weights recognises credentials, network, financial, threat and
  personal-data text) and detects the language, each with a confidence. Every
  extracted identifier can be run as a lookup or dropped into the session graph in
  one click. The model weights ship with the app, so it needs no network and no
  key, and it invents nothing: the identifiers are grounded in the text you
  provide and the topic and language are labels about that text, never claims
  about a subject.
- **Optional AI analyst: a grounded natural-language read-out, local by default.**
  The AI Analysis panel now has an opt-in "AI Analyst" that turns the evidence
  bundle into a short plain-language assessment using a language model. It is off
  until you press run. You pick the provider and the model from dropdowns: a
  curated, current model list per provider, plus a "custom" option to type any
  model name. The default provider is a local Ollama server, so nothing leaves the
  machine and no key is needed. A cloud provider (OpenAI, Anthropic, Google Gemini,
  Groq, DeepSeek, Mistral or OpenRouter) is optional and set up entirely in the
  panel: paste the provider's key straight into the key field (a one-click link
  opens the provider's key console), or set it in the server environment instead.
  The pasted key is held in the tab for the session only and is never written to
  disk, because a stored secret is a liability. Either way the key rides only in
  the request you trigger, going to your own relay, which forwards it and never
  stores it on the server or writes it to the logs. A
  disclosure states plainly, before the first run, that a cloud provider is the
  only feature that transmits a subject's data off the machine. The prompt hands
  the model only the grounded bundle and
  forbids invention, and every identifier the model writes back is re-validated
  against that bundle: anything it made up is flagged as unverified rather than
  shown as fact. Served by a new opt-in `POST /api/ai-analyst` relay.
- **AI wiring across cases, reports and the command palette.** A whole-case AI
  briefing summarises what a case holds and reads the analyst's notes with the
  on-device model. Every lookup mode now exports the same professional intelligence
  report in one shared format (plain text, Markdown, a printable HTML page for "Save
  as PDF", and a STIX 2.1 bundle): a cover, an executive summary, the grounded AI
  risk assessment, the evidence sections, data-source health, investigative pivots
  and a methodology note. A phone report and a domain report now read identically,
  so a handoff carries the reasoning as well as the raw fields. The command palette gained an AI entry
  that jumps straight to the text-intel tool.
- **Update checker: "new version available" in the header and a top banner.** A
  refresh button in the header compares the running build against the latest
  release published on the project's GitHub and lights an amber dot when a newer
  version exists, and a full-width bar across the top of the app announces the
  same update. The bar can be dismissed and stays gone until a still-newer
  release ships. Both surfaces read one shared check, so they never disagree and
  the page makes at most one request no matter how many show it. Opening the
  header button shows the installed and latest versions with a link to the release
  notes, and a "Check for updates" button that forces a fresh check. It is served
  by a new `GET /api/version` endpoint that queries the GitHub Releases API,
  caches the answer for an hour (so a busy instance makes at most one call an hour
  and cannot exhaust the unauthenticated quota), and needs no API key. It is
  conservative by design: a missing release, a rate limit or an offline host all
  report "could not check" rather than a false alarm, and it only ever shows a
  version GitHub actually returned. The last answer is cached in the browser for
  six hours so the badge is present the instant the page loads.
- **Universal file-metadata mode (formerly Image/EXIF).** The former image mode
  is now a keyless, in-browser metadata reader for any file, where it once read
  only JPEG and PNG. It identifies about 70 formats from their actual bytes, so a mislabelled
  file is still named correctly, and it flags an extension that disagrees with the
  content (a real tampering signal). For each format it reads the genuine embedded
  metadata: EXIF and GPS from JPEG, PNG, WebP and TIFF; dimensions from GIF and
  BMP; GPS, capture time and device make/model from iPhone HEIC photos and from
  MOV, MP4 and M4A media; author, last-saved-by, company and created/modified
  timestamps from PDF and from Office, OpenDocument and EPUB packages; ID3, FLAC
  and WAV audio tags; the original filename and source OS from GZIP; and the
  owner, group and member names from TAR. Every file also gets a real SHA-256 and
  SHA-1 digest, a Shannon-entropy reading that flags likely compression or
  encryption, and the extension check. Nothing is uploaded and nothing is
  invented: a field appears only when it was read from the file itself. The mode
  is renamed from "image" to "file" (its tab now reads FILE), and existing
  `?mode=image` share links still resolve to it.
- **Browsable Notable Breaches reference.** The vendored Wikipedia
  notable-breaches tier used to sit in the bundle with no way to see it: its large
  government and institutional incidents never match a per-account or domain
  lookup, so nothing ever surfaced them. A new keyless header panel now lists them
  as a searchable reference, largest first, served from a new
  `/api/notable-breaches` route that reads the bundled snapshot with no key and no
  upstream call. It is explicitly a reference of known breaches by size, not a
  presence check: it never claims any identifier appears in one. That brings the
  spec to 21 documented API operations across 16 endpoints.
- **Third keyless breach-enrichment catalog: Wikipedia notable breaches.** The
  offline breach catalog gains a scoped third tier vendored from Wikipedia's
  "List of data breaches": large government and institutional incidents (national
  population registries, health ministries, tax authorities) that never entered a
  credential corpus, so the HIBP and XposedOrNot catalogs do not carry them and no
  keyless per-account index returns them. Only rows with a clean numeric record
  count are vendored, so a prose, ranged or footnoted figure is skipped rather
  than guessed at, and a name the credential tier already describes richly is
  dropped so nothing is double-counted. It carries no data classes and never
  overrides a credential description; it only fills a record count and year for a
  breach a source named. The "describable breaches" figure still counts the rich
  credential tier alone, with the notable tier reported separately. Refresh all
  three with `npm run breaches:refresh`.
- **Keyless mail-exchange fingerprint in email mode.** Email lookups now resolve
  the target domain's MX records over Cloudflare DNS-over-HTTPS (the same keyless
  source domain mode uses) and name where the mail actually lands: Google
  Workspace, Microsoft 365, Proofpoint, Mimecast, Zoho, Proton, a self-managed
  server, and more. It is strict corroboration about the domain's infrastructure,
  never a claim that a specific address is valid, and it is read from a public
  record so it never guesses an unrecognized host into a brand. No key, and the
  count stays at 29 sources (20 keyless) because it reuses the existing DNS
  source rather than adding one.
- **Keyless Pwned Passwords check in Hash mode.** A new "has this password ever
  leaked" tool that answers the credential half of breach intelligence without a
  key. The password is hashed with SHA-1 in the browser and only the first five
  hex characters of that digest are sent, relayed through the tool's own
  `/api/pwned-password` endpoint to Have I Been Pwned's range API. The suffix is
  matched locally, so the password and its full hash never leave the tab, and the
  prefix that does leave maps to hundreds of candidates (k-anonymity). A real
  breach count is shown for a hit and a true zero for a miss; a service failure is
  surfaced as an error, never as a false clean. That is 20 documented API
  operations across 15 endpoints.
- **Crypto Workbench in Hash mode.** Alongside the file-hash reputation lookup,
  Hash mode now carries a local workbench for arbitrary text. Hash it (MD5, SHA-1,
  SHA-256, SHA-384, SHA-512, HMAC-SHA256/512), encode and decode it (Base64,
  Base64URL, hex, URL, binary, Morse, ROT13, Atbash), run a classical cipher
  (Caesar, Vigenère, repeating-key XOR), or encrypt and decrypt a whole paragraph
  with AES-256-GCM behind a passphrase (PBKDF2-SHA256, authenticated, so a wrong
  passphrase fails rather than returning garbage). Everything runs in the browser
  over Web Crypto plus a pure MD5, so it works offline and the text and key never
  leave the tab.
- **Have I Been Pwned as an optional breach source for email.** The free indexes
  (XposedOrNot, LeakCheck) each know a subset of the breach world, so for some
  addresses they list fewer breaches than HIBP does. Add a HIBP API key and its
  per-account breaches join the same deduplicated union as every other source, so
  the breach count can match HIBP directly. Without a key nothing changes: the
  source reports as not configured and the free union stands on its own. No breach
  is ever invented to close the gap. The source manifest is now 29, 20 of which
  need no key.
- **A second keyless breach catalog: XposedOrNot.** Breach enrichment (the
  "what data leaked" detail that fills a breach a source named without it) now
  reads two vendored public catalogs, HIBP plus XposedOrNot, merged into one
  index. XON carries breaches the HIBP snapshot omits, including regional leaks
  (Flipkart, BDV, CouponMom) and combo or stealer lists, so more named breaches
  show their data classes, record counts and dates. Both are keyless and refresh
  together with `npm run breaches:refresh`.
- **The unified breach view now states its keyless ceiling.** The panel says the
  union is a floor, not a ceiling: paid indexes can list more for the same
  identifier, HIBP's results join the count automatically when a key is set, and
  the OSINT matrix links the paid options for a manual deep dive.

### Changed

- **The breach catalog now unions overlapping descriptions instead of discarding
  one.** When HIBP and XposedOrNot both describe the same breach, their data
  classes are merged and any field one row lacks is filled from the other, so a
  breach both catalogs know ends up with the combined, more complete description
  rather than one row winning and the other's exclusive data classes being lost.

### Fixed

- **Dropped a junk "id" chip from the exposed-data types.** LeakCheck lists
  `id`, a leaked table's internal row identifier, among its exposed fields. It is
  not exposed personal data, so it no longer appears as a data class in the
  unified breach view. The raw per-source panel still shows LeakCheck's fields
  verbatim for provenance.
- **Command palette showed the IP mode as "Ip".** The "Switch mode" list rendered
  each label by lowercasing it and letting CSS re-capitalize the first letter,
  which is right for an ordinary word but turned the "IP" acronym into "Ip". Mode
  labels now render in their own proper case, so an acronym stays whole.
- **The weekly outbound-link check reports real link rot again.** The checker
  filled only one of the two username placeholders the source uses, so several
  hundred live sites were probed with a literal `{account}` still in the URL and
  came back looking dead. It now fills both placeholders and re-checks a failure
  with a second request before flagging it, so the report shows links that have
  actually stopped resolving instead of a datacenter being throttled on the first
  try.

### Security

- **Hardened the file-metadata reader against hostile uploads.** The in-browser
  parsers now bound every place a crafted file could exhaust memory or stall the
  tab. A ZIP or Office/EPUB member is refused once it inflates past 32 MB, so a
  decompression bomb (DEFLATE can reach roughly 1000 to 1) can no longer expand a
  few kilobytes into gigabytes. The PDF reader caps each string value and the
  number of times one key is scanned, turning what was a quadratic scan on a file
  full of unterminated strings into a linear one. The EXIF reader caps an
  over-long text field instead of reading every byte a hostile tag declares. And
  the panel now shows a clear message if a file cannot be read rather than leaving
  a blank result. Legitimate files are unaffected: the caps sit far above any real
  value.
- **Closed a redirect-based SSRF in the domain HTTP probe.** The probe already
  refused a target that resolved to an internal address, but a public site could
  still redirect the probe onward, and that next hop was fetched with no check.
  Each redirect hop is now re-checked, so a redirect into a loopback, private, or
  cloud-metadata address (169.254.169.254) is refused before it is ever requested.
- **The AI Analyst API key is no longer written to the browser.** The optional
  cloud key you paste is held only in memory for the current tab. It is never
  saved to `localStorage` or any other on-disk store, so the secret does not sit
  at rest where another script, an extension, or the next person on a shared
  machine could read it. It still travels only in the request you trigger, to
  your own relay, which forwards it and keeps no copy.
- **More code-scanning cleanup.** The exported HTML report now escapes the double
  quote inside a link's `href`, so a value can never break out of the attribute.
  An offline breach-catalog script shed a slow regular expression and a tag strip
  that a single pass could defeat, and two test helpers were tightened, clearing
  the remaining static-analysis findings.
- **Markdown report escaping now escapes the backslash before the pipe.** A cell
  value that held a backslash right before a pipe could otherwise reopen a live
  table delimiter, because the doubled backslash consumed the escape. Backslashes
  are handled first, then pipes (CodeQL js/incomplete-sanitization).
- **Code-scanning cleanup.** Routing and matching that keyed on a URL substring
  now compares the parsed hostname, so a lookalike host such as
  "rdap.org.example" cannot satisfy a check meant for "rdap.org" (CodeQL
  js/incomplete-url-substring-sanitization, in the report escaper and the test
  mocks).

## [3.0.0] — 2026-09-03

3.0.0 is a feature release, and the reason for the major bump. It widens the
tool from five identifier types to seven, adds a set of analysis features (image
EXIF with GPS pulled in the browser, perceptual avatar matching across
platforms, typosquat and subdomain-takeover checks, an HTTP and TLS posture
probe), folds every free breach source into one deduplicated view, and grows the
source manifest to 28, 20 of which need no key. It also carries a security-only
dependency bump and the release-tooling fixes the `v2.1.0` tag surfaced. Nothing
was removed: every existing route and lookup behaves as before, so the upgrade
is additive. The v2.1.0 image itself published, signed and attested correctly;
the workflow notes further down are about the tooling around it.

### Added

- **Crypto wallet lookup, a new identifier type.** Paste a Bitcoin or Ethereum
  address, or an ENS name, and the tool reads balances and activity off the
  public ledger: mempool.space for Bitcoin and a keyless public Ethereum RPC for
  Ethereum. ENS is resolved both ways, an ETH address reverse-resolved and
  forward-verified, an ENS name resolved to its address. The figures are factual
  reads off the chain, so an address either has a balance and a history or it
  does not. New route `/api/wallet-lookup` with a wallet results dashboard.
- **File-hash lookup, a new identifier type.** Paste an MD5, SHA-1 or SHA-256
  digest and the tool asks CIRCL hashlookup the one question it can answer with
  authority: is this a known file, present in NSRL and similar known-good
  databases? A hit clears the file as catalogued software. A miss means only
  that those databases do not know it, so it is reported as unknown with a prompt
  to pivot to a verdict engine, never as a detection; VirusTotal and abuse.ch are
  offered as manual pivots. New route `/api/hash-lookup`.
- **Image mode: EXIF read in the browser.** Drop in a photo and the tool pulls
  camera make and model, capture time, and GPS coordinates out of the file's own
  bytes. The image is never uploaded, so it and any location it carries never
  leave the machine. JPEG carries full EXIF and GPS; PNG gives dimensions, plus
  EXIF from an `eXIf` chunk; HEIC is stated as out of scope rather than parsed
  wrongly.
- **Domain intelligence beyond the record lookup.** For a domain the tool now
  also surfaces subdomain-takeover candidates (a dangling CNAME classified
  against the can-i-take-over-xyz catalogue and returned with the HTTP
  fingerprint to verify, never as a confirmed takeover) and typosquat and
  homoglyph variants (the dnstwist technique set, each offered as a one-click
  domain lookup), both derived without a network call. It also reads RDAP
  registration data and runs a direct HTTP and TLS posture probe: status, title
  and redirects, a security-header grade, a technology fingerprint, and the
  headers and cookies the target leaks.
- **Deeper email tooling.** A header trace parses a raw header block and walks
  the delivery path, every Received hop oldest-first with its sending IP and
  timing, alongside SPF, DKIM and DMARC verdicts, and hands the recovered origin
  IP off to IP mode. A permutation generator expands a name into the candidate
  address formats an organisation tends to use, with the pattern inferred from a
  known address. Both parse locally.
- **Cross-platform username intelligence.** Reused profile photos are matched by
  a perceptual dHash, so one avatar links accounts across sites even after it has
  been re-encoded or resized, and a match is only asserted from a real perceptual
  hit. A resolved-identity card distils the most likely real name from
  cross-profile signals, with a confidence set by how many platforms corroborate
  it. A breadth overlay offers 600-plus WhatsMyName sites as manual
  open-to-verify links, kept apart from the auto-verified catalogue so it never
  inflates the found count.
- **One breach view, deduplicated across sources.** The free breach indexes each
  cover a different slice of the world. Against one heavily-exposed test address
  XposedOrNot listed 212 breaches and LeakCheck 213, yet they agreed on only 12,
  for a union of 413. The breach panels and the header count now show that union
  rather than one source's share of it. It adds no network call and invents no
  data: a breach appears because a source named it, and each entry records which
  sources did.
- **A universal report export.** Every mode's result can be exported as plain
  text, Markdown, a print-optimised HTML page (the browser's Save as PDF
  finishes it), or a STIX 2.1 bundle for a threat-intelligence platform.
- **An opsec panel.** The footprint every lookup leaves, in one place: the
  instance-wide facts (server-side proxying, no notification to the subject, the
  keyless option) and a per-mode table of who sees a query and whether the target
  is contacted. A pivot row turns any finding into the next lookup in one click,
  each link tagged with the access tier it needs.
- **New keyless sources.** RIPEstat, RDAP (rdap.org, then the IANA-bootstrapped
  registry), ProxyNova (COMB), mempool.space, a public Ethereum RPC, CIRCL
  hashlookup, and the GitHub, GitLab, Hacker News, Reddit and Bluesky APIs. The
  manifest is now 28 sources, 20 of which need no key.
- **A larger launcher banner, in 24-bit colour.** The launcher, installer and
  uninstaller now open on a centred crest: the hexagon monogram above the full
  product name, HEAVEN over GEOINTEL, set as a two-line block logotype in a
  shadowed 3D face, then the tagline, a rule, the four verbs of the workflow,
  the live source counts, the version with its pipeline, and the owner's credit.
  On terminals that advertise `COLORTERM=truecolor` (the VS Code terminal,
  iTerm2, kitty, Alacritty) it is painted as a green-to-cyan gradient that
  matches the SVG logo and the README poster, with the block bevels dropped to a
  darker shade so the 3D face reads as extruded; anything else keeps the flat
  256-colour banner, and a pipe or `NO_COLOR` still prints plain text. It is
  generated from `src/lib/brand/banner.ts`, so it stays in step with the version
  and the source counts it prints.
- `tests/dockerPublish.test.ts`: 14 assertions pinning the workflow changes
  below, each verified to fail when its regression is reintroduced.

### Changed

- Tagging a release starts this workflow twice on one commit (a push to `main`
  and a push of the tag). The two runs raced for a single `type=gha` cache scope
  and each slowed the other down; they are now serialised on the commit SHA, so
  the second finishes off the first's cache.
- Layer caches are scoped per platform. Sharing one scope had each architecture
  evict the other's layers, so neither ever hit.
- The publish job asserts that the merged manifest really does carry both
  architectures and both attestations, instead of assuming the merge preserved
  them.
- `.dockerignore` is an allowlist. `COPY . .` was sending `tests/`, `docs/`
  screenshots, `coverage/` and stray scan output into the build (13 MB, now
  2.3 MB), and any edit to a test file invalidated the `next build` layer behind
  it. Nothing the image needs was removed; the built image serves `/api/health`
  and `public/` assets identically.
- `data/` is git-ignored. It holds scan output written by the sibling HEAVEN
  pentest tool; nothing in this repo reads it.

### Fixed

- **The ghcr.io publish job no longer fails after a successful push.** The
  v2.1.0 tag run built, pushed and signed the image, then died on its last step
  with `Resource not accessible by integration`. `anchore/sbom-action` defaults
  to attaching its SBOM to the GitHub Release for the tag, which needs
  `contents: write`; the job holds `contents: read`. It had passed for v2.0.0
  and v2.0.1 only because no release existed for it to find; release.yml
  starting to publish releases is what exposed it. The action is now told not to
  attach, rather than the token being widened: the image already carries an SBOM
  as an OCI attestation, release.yml attaches a source SBOM to the release, and
  the workflow keeps a third copy as a build artifact.
- **The `main` build no longer times out.** It was killed at 30 minutes with
  linux/arm64 still emulating `npm ci` under QEMU: 17 seconds on amd64 against
  minutes on arm64, with total build time drifting from 1m47s at v2.0.0 to past
  the limit. Each architecture now builds natively on its own runner and the two
  are merged into one manifest list by digest.

### Security

- **postcss raised to `^8.5.28`.** The floor was `^8`, and the lowest version
  that satisfies it (8.0.x) carries seven advisories: CVE-2021-23382,
  CVE-2021-23368, CVE-2023-44270 and four 2026 advisories, the two worst scored
  7.5. Nothing in the app parses untrusted CSS, so the real exposure was
  limited, but a scanner reads the version floor, not the reasoning. The floor
  now sits above every fixed-in version, the existing `$postcss` override pulls
  Next's own pinned copy up with it, and `npm audit` reports zero. No
  application code changed.

## [2.1.0] — 2026-08-11

**Four defects a passing test suite could not see: IP lookups that failed in
bursts, a version the UI truncated, a light theme that hid its own controls, and
a release process nothing automated.** One source was added (`ipwho.is`, keyless);
no API surface changed, the routes, the on-disk case format and the OpenAPI
document are identical to 2.0.1. **Upgrading is a reinstall; there is nothing to
migrate.**

### Fixed

- **IP lookups failed in bursts, and retrying made it worse.** ip-api.com's free
  tier allows **45 requests per minute per source IP** and reports what is left in
  an `X-Rl` header on every response. The app ignored it, treated the geo source as
  mandatory, and so the 46th lookup in a minute showed `[ IP LOOKUP FAILED ]`, with
  Shodan's ports and CVEs and GreyNoise's classification fetched, then discarded.
  The natural response to a failing button is to press it again, and ip-api's
  documented answer to sustained over-limit traffic is a **one-hour ban on the source
  IP**, which is how "some IP lookups fail" became "the tool is broken for an hour".
  Four changes, none of which is a retry loop:
  - The budget is now respected rather than discovered. `upstreamBudget` records what
    a provider says about its own quota and stops calling it once spent, a request
    never sent cannot earn a ban. Applies to Shodan and GreyNoise too, which have
    their own limits.
  - `ipwho.is` (HTTPS, keyless, separate quota) answers when ip-api cannot. Its
    fields are narrower, so `isProxy`/`isHosting`/`isMobile`/`reverse` come back
    `null` rather than a fabricated `false`, an invented negative on a risk flag is
    worse than an empty cell.
  - A dead geo provider no longer voids the whole lookup. IP mode was the only route
    that discarded a response when one upstream failed; it now returns what it has
    with per-source provenance, and fails only when nothing was learned.
  - IP results are cached (1 h, `IP_CACHE_TTL_MS`), like phone and email already
    were, so a repeat lookup, a refresh or a re-opened share link costs no quota.

- **A server error told the user to check their internet connection.** All five
  lookup runners called `res.json()` before checking `res.ok`, inside a `try` whose
  `catch` read *"Couldn't reach the server. Check your connection and try again."*
  Any error response without a JSON body, an HTML 500 page, a 502 from a reverse
  proxy, an empty body, threw at the parse and landed there, so the one message
  that sends someone to reboot their router was shown precisely when the fault was
  ours. `postLookup` now reads the body defensively and distinguishes the two, and
  rewrites the 429 as *"Too many lookups in a row. Try again in 37s."* instead of
  quoting an environment variable at the analyst.

- **A rate-limited source showed no reason for being down.** `fetchJson` set its
  `error` field only on the path that `allowNon2xx` skips, so GreyNoise answering
  429 produced a red source with an empty tooltip. Non-2xx now always carries a
  reason, and a body that fails to parse on a non-2xx reports the status rather than
  `invalid JSON from source`, ip-api answers its 429 in plain text, which sent the
  reader hunting for a parser bug instead of a rate limit.

- **The app displayed `v2.0` while running 2.0.1, every version surface now shows
  the full semver.** `src/lib/version.ts` exported an `APP_VERSION_SHORT`
  (`major.minor`) and the header, the boot sequence, the launcher banner, the Docker
  tag and the outbound `User-Agent` all used it. The stated reason was that a patch
  release should not read as a new client in a free upstream's logs, but it
  recreated the exact problem the module exists to prevent. A screenshot of the app
  could not tell you which build produced it, which is how bugs actually get
  reported, and an upstream operator correlating a behaviour change to a release
  could not tell 2.0.0 from 2.0.1 either. The short form survives as
  `APP_VERSION_BRANCH` for the one place that genuinely means a *range*, the
  supported-versions table in [`SECURITY.md`](SECURITY.md). `versionSync` now fails
  if anything under `src/` imports it.

- **Light theme: controls rendered between panels were invisible.** The theme was
  built on "every surface that holds text stays dark", and that was not true. The
  skip link, the provenance strip (`SourceStrip`) and the add-to-case button render
  on the page background, and they wore `--hv-ink-dim` (`#8fb6a4`) and
  `--hv-glass-border` on `#e9edf6` paper, **1.9:1 text and 1.0:1 border**, measured
  on a live render. "ADD TO CASE" was a working button occupying blank space. A new
  `--hv-*-page` token set gives those controls dark ink (13.4:1) and darkened status
  accents (5.6 to 6.2:1), and the components that sit outside a panel now use it.

- **Light theme: panels were paler than the dark theme's, so greys failed on one
  and passed on the other.** At 90% opacity the bright page lifted the panel to
  `#222734` against the dark theme's `#090d18`. Mid-greys landed at 4.0 to 4.2:1 in
  light and ~5.5:1 in dark, so checking a colour in dark mode said nothing about
  light mode. Panels are now 96% opaque (`#121521`) and the two themes agree to
  within a tenth of a ratio point.

- **93 text colours across 24 components were below AA at their chosen opacity.**
  A house style of alpha-modulated accents (`text-[#00ff41]/30`, `/45`, `/55`) put
  descriptions, hints and category headers between 1.8:1 and 4.4:1, in **both**
  themes, dark as well as light. Each was recomputed against the composited panel and
  raised to the minimum opacity that clears 4.5:1 for its own base colour rather
  than to a blanket value. The OSINT pivot matrix's category headers stacked a 52%
  hex alpha under an `opacity-80` wrapper for an effective 42%; Signal and Viber's
  brand hues were under 4.5:1 at full opacity and were lightened.

- **`.badge-neutral` and `.badge-unconfigured` carried hardcoded `#333`/`#555`/`#888`
  with no theme variant.** "NOT CONFIGURED" and the env-var name that tells you how
  to fix it measured 2.7:1 and **1.6:1**, the one thing an analyst needs to read in
  that state. Both are token-driven now.

### Added

- **`ipwho.is`, a keyless standby geolocation source.** Reached only when
  ip-api.com is out of budget or down, so a healthy lookup never calls it. The
  manifest gained a `standby` flag to say so, and the alignment guard proves a
  standby really is reached when its primary fails rather than being a declaration
  nothing honours. **14 of 22 sources now need no API key.**

- **`npm run audit`, a dependency gate that blocks on reachability, not severity.**
  A bare `npm audit --audit-level=low` in a release workflow has a failure mode that
  only appears once releases are automated: the gate runs *after* the tag is pushed
  and its input is the advisory database, which changes with no commit to this repo.
  A `low` advisory published overnight against an eslint transitive would fail a
  release for something that cannot reach a single user, and the way out is to patch
  a dev dependency, amend, force-move the tag and push again. `scripts/audit-gate.mjs`
  blocks on anything in the production tree that `.next/standalone` bundles (any
  severity) plus anything `critical`, and reports the rest onto the release page
  instead of hiding it. `.github/audit-allowlist.json` is the escape hatch for a
  shipped advisory with no upstream fix: each entry needs a reason and an `expires`
  date, after which it stops suppressing, a suppression nobody renews is a decision
  nobody re-made. The release page's "0 vulnerabilities" badge is now rendered from
  this gate's measured output rather than typed by hand.

- **`.github/workflows/release.yml`, the GitHub release is now built by CI, not by
  hand.** Pushing a `v*` tag runs the full gate (lint, type-check, 100% coverage,
  build, dependency advisories) and then, only if it passes, packages the release,
  extracts the matching section from this file as the release notes, and publishes. It refuses to
  publish a tag whose `src/lib/version.ts` disagrees with the tag name, the same
  check `npm run release:verify` runs locally, enforced where it cannot be skipped.
  Attached to every release: a reproducible source tarball, a runnable Next.js
  standalone bundle, an SPDX SBOM, and `SHA256SUMS.txt` covering all three.

- **`tests/upstreamBudget.test.ts`, `tests/postLookup.test.ts` and
  `tests/releaseGate.test.ts`, 74 tests over the states a healthy run never
  reaches.** A quota that is already spent, a provider banned for an hour, a 500
  serving HTML, a production advisory, an expired suppression: none of these occur
  when everything works, so a gate exercised only against a healthy tree is a gate
  whose blocking paths are first tested on the day they fire.

- **`tests/themeContrast.test.ts`, a WCAG guard over the token system.** It parses
  `globals.css`, composites the translucent panels over their own page backgrounds
  and asserts AA on both themes, so a token edit re-runs the arithmetic instead of
  quietly invalidating a comment. It also asserts that the *panel* ink still fails on
  the page background, documenting the trap rather than only avoiding it.

### Security

- **Four high-severity advisories patched** (lockfile only; all dev-tooling
  transitives, none bundled into the app):
  `brace-expansion` 5.0.8 → 5.0.9 ([GHSA-rgw5-rvv9-x895](https://github.com/advisories/GHSA-rgw5-rvv9-x895),
  unbounded intermediate arrays, bypassing the CVE-2026-14257 mitigation that 2.0.1
  shipped), `js-yaml` 4.3.0 → 4.3.1 ([GHSA-5p4m-2wfm-xmqj](https://github.com/advisories/GHSA-5p4m-2wfm-xmqj)),
  `nanoid` 3.3.16 → 3.3.18 ([GHSA-2v37-7h3g-55p8](https://github.com/advisories/GHSA-2v37-7h3g-55p8)),
  and `undici` 7.28.0 → 7.29.0 (five advisories, including
  [GHSA-8xcm-r25x-g524](https://github.com/advisories/GHSA-8xcm-r25x-g524) response
  desynchronization). **`npm audit`, full tree and `--omit=dev`: 0 vulnerabilities.**

## [2.0.1] — 2026-08-02

**A dependency security patch, and the documentation that describes it.** No application
logic changed, the only edit under `src/` is the version literal itself, so the API
surface, the data sources, the on-disk case format and the OpenAPI document are all
identical to 2.0.0. **Upgrading is a reinstall; there is nothing to migrate.**

### Security

- **The `brace-expansion` chain that 2.0.0 disclosed as unfixable is now fixed.**
  [GHSA-mh99-v99m-4gvg](https://github.com/advisories/GHSA-mh99-v99m-4gvg) /
  CVE-2026-14257 (high), a crafted brace pattern expands without bound and crashes the
  process out of memory; affects `<1.1.17`. It is reached only through
  `eslint` → `minimatch@3` → `brace-expansion@1.1.16`: dev tooling, never bundled into
  the app, and driven only by a glob pattern the repo owner writes. 2.0.0 left it open
  because no patched 1.x release existed and forcing the patched 5.x breaks
  `minimatch@3`'s API (lint crashes). Upstream has since backported the fix onto the 1.x
  maintenance line, so a lockfile bump to **1.1.18**, already inside `minimatch@3`'s own
  `^1.1.7` range, closes it with no `overrides` entry and no API change. Lint re-verified
  against the bumped tree. **`npm audit`, full tree and `--omit=dev`: 0 vulnerabilities.**

### Added

- **`npm run release:verify`, a release pre-flight that checks the git tag, not the
  working tree.** `versionSync` proves every file in the repo agrees with
  `src/lib/version.ts`, but a tag is created outside the tree, so a perfectly
  consistent checkout can still be published under a tag pointing at the commit
  *before* the bump, which happened twice here, once shipping a `v2.0.1` tag whose
  `src/lib/version.ts` still read `2.0.0` and whose lockfile still held the vulnerable
  `brace-expansion`. The script reads `git show <tag>:src/lib/version.ts` and refuses
  the release when the two disagree, alongside a clean-tree check, the CHANGELOG
  heading and `npm audit`. The full procedure, including the conventions for the
  GitHub release page, is in
  [`.github/RELEASE_CHECKLIST.md`](.github/RELEASE_CHECKLIST.md).

### Documentation

- [`SECURITY.md`](SECURITY.md) claimed "0 vulnerabilities" while the tree carried a high.
  A status line is only worth having if it is checked. `brace-expansion` now sits in
  the resolved-advisory list with the reason it was reachable and the reason it closed.
- The audit record's §3.1 keeps its original "Residual, disclosed" paragraph as the
  record of what was true at audit time, with the closure written underneath it rather
  than over it. §9's open-items list marks the chain closed and points back at §3.1.

## [2.0.0] — 2026-08-01

**A full audit of the codebase, and everything it turned up.** 2.0 is the result of
reading all 17,275 lines of `src/`, running every mode against live upstream APIs on a
production build, and fixing what that found, then closing the gap between what the
tool *did* and what its own README said it was *for*. Every number below is measured,
not estimated.

The headline: **a lookup no longer ends at its own result.** Every finished lookup
offers the identifiers it derived as one-click pivots, those links persist into a case
carrying the reason they were drawn, and re-running a case tells you what changed since
last time. Phone, the weakest mode without API keys, went from 1 keyless source to 2.
The suite grew from 718 to **1,285 tests**, and the 100% coverage gate now covers every
API route and the auth/CSRF proxy, which were previously outside it.

### Breaking / upgrade notes

- **`/api/sources` ids were renamed and split 1:1 with what the routes report.**
  `hudsonrock` → `hudsonRock`, `xposedornot` → `xon`, `fullcontact` → `fullContact`,
  `rapidapi` → `breachDirectory`; the composite `ipapi` became `ip-api.com` +
  `Shodan InternetDB` + `GreyNoise Community`, `doh` became `dns` + `whois` +
  `subdomains` + `wayback`, and `usernames` became `usernameSweep` +
  `usernameProfiles`. The old ids never matched the ids the lookup routes emit, so
  `/api/sources` reported sources as "never called" moments after they had answered.
  A script that keys off these ids needs updating; the browser UI needs nothing.
  The response also gained `runtime` (live rate-limit and cache settings) and a
  per-source `lastSeen`.
- **Docker image tag:** `heaven-geointel:1.3` → `heaven-geointel:2.0`, in both
  `docker-compose.yml` and the README's plain-`docker` commands.
- **The default rate limit is now 60 requests/min per client** (was 10, shared by
  *every* client). If you relied on the old ceiling as a brake on upstream free-tier
  usage, set `RATE_LIMIT_MAX` back to 10 explicitly, and note there is now a separate
  server-wide `RATE_LIMIT_GLOBAL_MAX` (default 600/min) for exactly that job.

Everything else is backward compatible. Lookup responses only gained fields, and case
reports exported by 1.x still import and still verify as untampered, the integrity
hash for a v1 file is deliberately re-computed against the v1 payload shape.

### Added: cross-identifier intelligence

- **Auto-pivot: every result hands you its next lookup.** A finished result now
  surfaces the identifiers it already contains as one-click lookups, a domain's MX
  host and NS records, a Gravatar-linked handle, an IPQS-associated email, a
  FullContact phone, an XposedOrNot breach domain, an unmasked infostealer IP.
  `lib/analysis/autoPivot.ts` holds itself to four rules, each enforced by a test: it
  is **pure** (no network, no clock, the panel paints with the result); it **never
  invents** a value, so an email is never synthesised from a username; it **validates
  by kind**, so a malformed upstream field can't produce a dead-end lookup; and it
  **drops masked values**, Hudson Rock's free tier returns `82.167.***.**` and
  `i****@gmail.com`, which are evidence that something was captured, not identifiers
  you can pivot on. Confirmed links (an upstream asserts the association) render
  separately from related ones rather than being flattened into one list.
- **Phone finally has free enrichment, 1 keyless source of 7 became 2 of 8.**
  LeakCheck's public endpoint (`lib/server/leakCheck.ts`) reports how many indexed
  breach records mention an identifier, which field types were exposed, and the named
  breaches. It returns no credentials, that is the paid tier, so everything shown is
  exposure metadata. It answers for **three** modes (phone, email, username), which is
  why it is a shared module rather than route-inline. Two accuracy details, both found
  by probing the live endpoint rather than reading its docs: a phone in `+E.164` form
  is *rejected* ("could not determine search type automatically") so the route sends
  bare digits with an explicit `type=phone`; and the endpoint answers **HTTP 200 with
  `success: false`** for both "no records" *and* a refused query, so only the
  not-found message is treated as clean, without that split a malformed query would
  have been shown to the analyst as "this identifier is clean". Measured, keyless:
  `+919876543210` → 78 records across 13 named breaches.
- **Infostealer exposure for email, as well as phone.** The source registry advertised
  Hudson Rock for phone **and** email while the email route never called it. Cavalier
  needs a different endpoint per identifier shape (`search-by-email` for an address;
  the `search-by-username` endpoint the phone route uses returns HTTP 400 *"Email is
  required"*), so both now go through `lib/server/hudsonRock.ts` and `InfostealerPanel`
  was made mode-agnostic. Measured: `test@example.com` → 5 infections.
- **The link graph is now server-side, per case, and records *why*.** A case gained
  `edges: { from, to, reason, addedAt }`, where `reason` is the verbatim auto-pivot
  string, so the stored graph says *what linked these two identifiers*, which the old
  `localStorage` graph could never answer. `LinkGraph` draws them as dashed edges on
  top of the membership spokes. Only links whose **both** ends were actually pinned are
  persisted; an edge to an identifier you chose not to pin would put a phantom node in
  the case graph.
- **Change tracking, "re-run this and tell me what moved".** Pinning a lookup to a
  case records a small bag of scalars worth watching (breach counts, open ports,
  subdomain totals, registrar, DMARC policy), deliberately *not* the whole response,
  which would balloon the case file and pin PII on disk indefinitely. Three choices
  worth naming: the diff is computed **server-side against what is on disk**, because a
  client-side diff can only compare against what that browser happens to still hold; a
  first snapshot is a **baseline**, never "no change", because those are different
  claims; and `fromCache` is recorded, because otherwise an empty diff is ambiguous
  between "nothing moved upstream" and "we compared a cached result with itself".
  Facts a source couldn't answer are dropped, so "we don't know" never diffs as "zero".
  Verified live: a re-run reported `subdomains 1 → 4`, and DNSSEC newly `signed`.
- **Case export schema v2, the whole case where v1 held only its identifiers.** Exports now
  carry the derived graph and the snapshot history, and the Markdown report gained a
  **Derived links** table and a **Change history** section. v1 exports still verify
  (see the upgrade notes above). One subtlety the tests surfaced: because the hash
  covers the *canonical* payload, junk appended to a report that doesn't survive
  sanitisation leaves the hash matching, correct about the **case**, silent about the
  **file**, so import now also reports `dropped`, the count of unparseable rows
  discarded. A verified report with `dropped > 0` means the file was edited even though
  nothing an analyst would act on changed.
- **Optional case lock (`CASE_PASSWORD`).** `AUTH_PASSWORD` gates the whole app, which
  is all-or-nothing. Cases are the only thing on disk that accumulates investigation
  targets and survives restarts, so `CASE_PASSWORD` seals `/api/cases` while leaving
  lookups open. Unset, the default, is a complete no-op. It uses a cookie rather than
  HTTP Basic because the cases UI talks to `/api/cases` with `fetch()`, and a 401 from
  `fetch()` does **not** make the browser prompt for credentials, so a Basic realm here
  would simply break the panel. The token is an HMAC over its own expiry keyed by the
  password: no session table, rotating the password invalidates every outstanding
  token, and the expiry cannot be extended by editing the cookie. `CASE_UNLOCK_TTL_MS`
  tunes its lifetime.

### Added: the poster

- **The README banner is generated, and it tells the truth about the build.**
  `lib/brand/poster.ts` renders an animated, self-contained SVG from the same
  geometry module as the favicon and the report letterheads, and every number on it
  is read out of the thing it describes at generation time: the version module, the
  source manifest, the mode registry, the endpoint registry, the username catalog,
  and the coverage threshold in `vitest.config.ts`. "13/21 sources need no key"
  therefore cannot become a lie by adding a 22nd source. Three files ship,
  `poster.svg`, `poster-light.svg` (GitHub switches with the reader's theme) and
  `poster-still.svg` for print, each with no external font or image to fetch,
  because GitHub will not proxy one. It stops animating under
  `prefers-reduced-motion`, and the still frame is a finished poster rather than a
  blank canvas waiting for keyframes.
- **The launcher, installer and uninstaller open with the same mark and the same
  numbers.** The generator also writes `scripts/banner.sh` from
  `lib/brand/banner.ts`, sourced by all three scripts. Colour on a TTY, plain text
  when piped or under `NO_COLOR`, padded on visible width so an escape code can
  never break the box, and the frame grows rather than truncating a number. Every
  script degrades gracefully when the generated file is absent, a launcher must not
  fail over decoration.
- **`npm run brand:poster`** regenerates the poster and the banner with no browser
  involved, so it works in CI and on a machine with no Chrome; `npm run brand` does
  that plus the rasters. `tests/posterAssets.test.ts` re-derives the numbers and
  fails the build if the committed artwork is older than the registries it quotes,
  "remember to regenerate the assets" is now a gate rather than a hope.

### Added: runtime configuration & operations

- **Every operational knob is an environment variable now** (`lib/server/config.ts`).
  Rate limits, cache TTLs and sizes, the per-source fetch timeout, fanout concurrency
  and snapshot history were compile-time constants; changing any of them meant editing
  TypeScript and rebuilding. Values are read on every call rather than frozen at module
  load, junk falls back to the default, and everything is clamped, so a typo cannot
  disable rate limiting. Defaults are the previous hardcoded values, except the rate
  limit (see the upgrade notes).
- **Dataset overlays, update the data without a rebuild.** Drop a JSON file in
  `.data/datasets/` to add, replace or remove entries in any of the five bundled
  datasets (country intel, NPA, MCC/MNC, disposable domains, username sites), then
  `POST /api/datasets` to reload without restarting. A malformed overlay is ignored
  with a warning rather than being fatal, and username-site entries are validated
  individually, a `body`-check site with no absence marker would claim every handle as
  FOUND, so it is rejected rather than trusted. Verified live: added a site, removed a
  bundled one, and changed a third from `manual` to `status`, with no rebuild.
- **One source manifest** (`lib/sources/manifest.ts`) that `/api/sources`, the OpenAPI
  description and the UI all derive from, plus `tests/sourceManifestAlignment.test.ts`,
  which drives every mode and asserts the manifest and the routes agree in *both*
  directions. Adding a provider can no longer leave a registry stale.
- **The OpenAPI spec is generated, not hand-written.** `/api/docs` is now built at
  request time from a declarative endpoint registry plus the source manifest, 12
  paths, 17 operations, up from 3 hand-maintained paths, and it states the limits
  *this instance* is running rather than numbers baked in when the doc was written.
  `tests/openapiCoverage.test.ts` walks `src/app/api/**/route.ts`, extracts the
  exported HTTP methods, and fails the build if the registry and the routes disagree
  either way.
- **Uniform per-source provenance on every mode.** Each lookup returns
  `sourceHealth: { source, ok, ms, fetchedAt, error?, skipped? }[]` alongside its typed
  payloads, replacing three different shapes across three routes. `skipped`
  distinguishes "no API key configured" from "called and failed", colouring an
  unconfigured optional source red made a healthy keyless install look broken.
  `/api/sources` now reports each source's last observed call, and whether a key
  is present.
- **One version, one place** (`lib/version.ts`). The version was typed out by hand in
  eight files and had already drifted three ways, `package.json` and `/api/health`
  said 1.3.0, the OpenAPI spec said 1.4.0, and the outbound User-Agent said 1.3.
  Everything now derives from a single constant, and `tests/versionSync.test.ts` fails
  the build if `package.json`, `package-lock.json`, `docker-compose.yml`, `SECURITY.md`,
  `scripts/start.sh`, the README's docker commands or this changelog fall out of step
  with it.
- **`.env.example` documents the whole surface**, API keys included: the auth gate,
  the case lock, all rate-limit / cache / timeout / concurrency knobs, the data
  directory and the audit-log mode, each with its real default and the range it is
  clamped to.
- **A real uninstall.** `npm run uninstall-global` already removed the `geointel`
  command in every form it can be installed; it now also answers the obvious next
  question by telling you exactly what it deliberately left on disk. Pass
  `-- --purge-data` to delete the data directory too (cases, audit log, UI-saved API
  keys, dataset overlays), it prints the contents and the case count and makes you
  type `yes`, and refuses outright when it isn't a terminal unless `--yes` is also
  given. `.env.local`, `node_modules` and the build output are never removed.
  Verified in a sandboxed `HOME` over a real pty: `yes` deletes, `n` and an empty
  answer keep, and the RC file comes out with the user's own lines intact.
- **`geointel --help`.** And unknown flags now fail with usage instead of silently
  starting a production build, which is what `geointel --help` used to do.

### Added: workspace, brand & quality-of-life
- **A real brand mark, synced end to end.** The app shipped with the stock
  `create-next-app` favicon and no logo of its own; it now has a proper one. A
  pointy-top hexagon frames a wireframe globe, and the **H** of HEAVEN is built
  from *chords* of that globe, its stems terminate exactly on the sphere at
  `±√(16²−9²)` and its crossbar is the equator, with a 20°-tilted orbit ring
  behind it. Every coordinate derives from the hexagon's circumradius (30) and
  the globe's radius (16). The construction lives once in `lib/brand/logo.ts`
  and is rendered four ways so it can never drift: as React (`<Logo>` /
  `<LogoLockup>`, hook-free so it works in server *and* client components), as
  static assets (`npm run brand` → favicon.ico with real 16/32/48 entries,
  `icon.svg`, `apple-icon.png`, `opengraph-image.png`, `public/brand/*`), as an
  inline SVG in HTML and printable reports (full-colour on screen, single-ink on
  paper), and as monospace art (`asciiLetterhead()`) heading the plain-text
  exports. Wired into the header, boot splash, consent gate, 404, phone + email
  reports, printable case reports, the exported link-graph PNG (stamped with the
  mark, wordmark and timestamp so a chart stays attributable once it leaves the
  tool), the web manifest and the OpenAPI spec. Verified by capturing the real
  export blobs from a live lookup, not by reading the code.
- **`geointel` sets itself up on first launch.** The very first `bash scripts/start.sh`
  now auto-registers the `geointel` shell function in your shell config (`~/.zshrc` /
  `~/.bashrc`), so after one run you can start the app from any directory just by
  typing `geointel`, exactly as the README describes (previously that required a
  separate `npm run install-global`). It is interactive-only (never edits a shell
  config under CI, the Playwright e2e web-server, or the editor preview), fully
  idempotent (does nothing if `geointel` already exists), never asks for sudo, and
  writes the same marker + function block as `install-global.sh` so
  `npm run uninstall-global` removes it. Opt out with `NO_GLOBAL=1`. Verified in a
  sandboxed `HOME`: registers once under a real TTY, stays a single entry on repeat
  runs, is cleanly removed by the uninstaller, and is skipped when piped/non-TTY or
  when `NO_GLOBAL=1` is set.
- **The app opens in your browser on launch.** Starting the dev server (`npm run dev`)
  now pops the app open in your default browser once it's ready, Next has no built-in
  flag for this, so a thin zero-dependency wrapper (`scripts/dev-open.mjs`) spawns
  `next dev`, reads the Local URL from what Next actually prints (so a bumped port is
  handled), and opens it exactly once. `scripts/start.sh` does the same in both `--dev`
  and production modes. It only fires for real interactive launches, piped/non-TTY
  runs (CI, the Playwright e2e web-server, the editor preview) are skipped, and
  `BROWSER=none` / `NO_OPEN=1` opt out explicitly. Verified: the exact ready URL is
  opened under a TTY, suppressed when non-interactive or opted out, and the dev server
  still serves and shuts down cleanly through the wrapper.
- **The session graph now survives a reload.** The **Session Link Graph** you build
  up as you work is persisted to `localStorage` and re-hydrated on mount, so a page
  refresh (or coming back later in the same browser) keeps the web of identifiers
  instead of resetting to a blank canvas. Persistence is a pure, 100%-covered client
  helper (`lib/client/sessionGraph`) that validates every stored node (kind + non-
  empty value), caps the graph at 200 nodes, and is SSR-safe/best-effort (never
  throws, no hydration mismatch). Graph edits and one-click "clear" persist too.
  Verified live: a `dns.google` lookup's 5-node graph reloaded intact from a bare
  URL with no query string.
- **Case-to-case merge.** From an active case you can now **fold another case into
  it**, its identifiers and notes merge in and the source case is deleted (after a
  confirm). Duplicate identifiers are kept once, with the **earliest sighting**
  (`addedAt` and its note) winning so discovery times are never rewritten; the
  source's notes are appended under a labelled "Merged from" divider. The
  merge logic is a pure, 100%-covered helper (`lib/analysis/caseMerge`) wired
  through the file-backed store (`mergeCases`, serialised like every mutation) and a
  new `merge` action on `/api/cases`. Verified end-to-end: merging "Bravo" into
  "Alpha" combined 3 distinct identifiers (shared phone deduped), folded the notes,
  and deleted "Bravo".
- **The session graph now draws itself.** Every lookup seeds the **Session Link
  Graph** with its primary identifier *and* the identifiers the result derived (a
  domain's resolved IPs, an IP's reverse host, an email's domain, a username's
  confirmed profile handles), reusing the same pure `entityExtract` logic. One
  `dns.google` lookup renders a 5-node graph (domain + 4 A/AAAA IPs) with zero
  manual entry. Verified live.
- **Case timeline.** Each case now shows a **chronological "TIMELINE"**: when it
  was opened and when each identifier was pinned, with per-event timestamps and
  colour-coded kind badges. Pure derivation of the case's existing timestamps
  (`lib/analysis/caseTimeline`, 100% covered); stable-sorted so same-instant pins
  keep their order. Verified live: a 5-identifier case renders 6 ordered events.
- **Phone → in-app pivots on discovered identities.** When FullContact enrichment
  ties a number to real social handles or emails, the phone Identity panel now
  offers one-click **"sweep as username"** / **"look up email"** jumps (gated to
  plausible handles / valid emails, so nothing fabricated), and those identities
  are captured when you pin the phone to a case.
- **Turn a lookup into a linked case in one click.** Every result (phone / email /
  username / IP / domain) carries an **"ADD TO CASE"** control that lazily lists your
  cases and pins the identifier, or creates a case inline and pins to it. Beyond the
  primary identifier, it now offers to pin the result's **derived** identifiers too
  (a domain's resolved IPs, an IP's reverse host, an email's domain, a username's
  confirmed profile handles) via an opt-in "also pin N related" toggle, so a single
  click can seed a case graph with real edges. Extraction is pure and 100%-covered
  (`lib/analysis/entityExtract`); the control is decoupled from the Cases panel (the
  `/api/cases` server is the single source of truth, so nothing drifts). Verified
  end-to-end: one click on a `dns.google` result created a case holding the domain +
  its 4 resolved A/AAAA IPs.
- **Email → username cross-tool pivot.** When an email's local-part is a plausible
  handle (and not a generic role inbox like `info@`), the email result shows a
  one-click **"Sweep '<handle>' as username →"** button that jumps straight into a
  full username sweep. Derivation is a pure, 100%-covered helper
  (`emailToUsernameCandidate`) that strips `+tag` sub-addresses. Verified live:
  `janedoe@gmail.com` → sweeps `janedoe`.
- **Rich, API-verified username profiles (GitHub · GitLab · Hacker News · Reddit).**
  The username lookup no longer treats every site as a bare found/notfound probe.
  Four platforms expose a **keyless public JSON API**, so they're now promoted to a
  **"VERIFIED PROFILES"** tier that pulls the account's real data, display name,
  bio, repos/followers/karma, join year, location, rendered as profile cards
  instead of a link chip. This upgrades two previously fragile checks (Hacker News
  moved from HTML scraping to the official Firebase read API; GitLab from a
  reserved-path-prone status check to the users API) and rescues **Reddit** from the
  "manual, can't verify" bucket via `about.json` (a datacenter block just yields no
  profile, never a false claim). All parsing lives in a pure, 100%-covered
  `lib/analysis/usernameProfiles` module.
- **Identity signals synthesis (username).** A new **"IDENTITY SIGNALS"** panel rolls
  the verified profiles up into the distinct **name / location / avatar / bio**
  candidates an analyst wants at a glance, each tagged with the platform it came from
  (case-insensitive dedupe, first-seen wins). Pure derivation, no extra network
  calls, no guessing. Verified live: a handle present on GitHub + GitLab correctly
  collapses to a single "Justin Dorfman · GitHub" name candidate.
- **Username results, quality-of-life.** The header now leads with a **confirmed
  account count** (rich profiles + sweep hits) instead of a single presence %, a
  colour-coded **category tally** summarises the footprint at a glance, and a
  copyable **CLI deep-sweep** block (`sherlock` / `maigret`) hands power users a
  400+-site local sweep. Profile links/avatars run through `safeExternalUrl`.
- **Cross-case entity correlation.** The Cases panel now surfaces a **"CROSS-CASE
  LINKS"** section listing every identifier that appears in more than one
  investigation, the "have I seen this before?" signal that turns a pile of cases
  into an investigation graph. Each row shows the identifier, how many cases it
  spans, and clickable chips that jump straight to those cases. Matching is
  kind-aware and case-insensitive (a value counts each case once), and it's a pure
  offline derivation of the case store (`lib/analysis/caseCorrelation`, fully
  tested, 100% covered). Verified end-to-end: a phone shared by two cases renders
  with both case chips.
- **Offline IP scope classification (IANA special-purpose registries).** A new
  `lib/analysis/ipClassify` classifies any IPv4/IPv6 against the IANA
  special-purpose address registries, **private (RFC 1918), loopback, CGNAT
  (RFC 6598), link-local, documentation (TEST-NET), benchmarking, multicast,
  reserved, IPv6 ULA/link-local, …**, with zero APIs (pure RFC ranges → no false
  data). The IP lookup now **short-circuits a non-routable address entirely
  offline**: instead of firing three geolocation upstreams that can never resolve a
  `10.x`/`127.x`/`100.64.x` address and returning a confusing "lookup failed", it
  returns an instant, precise **"NON-ROUTABLE ADDRESS"** card naming the scope + RFC
  (measured ~0.09s vs. multi-second upstream timeouts, and 3 fewer wasted calls).
  Routable public IPs carry a `global` classification and geolocate as before.
  Deterministic and fully tested (43 classifier cases, both IP versions + edge
  parsing), 100% covered, and verified end-to-end.
- **Manage API keys in the web app.** A new **Sources & keys** panel (🗄 header
  icon) lets you paste your optional provider keys (IPQS, NumVerify, Twilio,
  Hunter, FullContact, …) directly in the UI instead of editing `.env.local`.
  Keys are stored server-side in `.data/keys.json` (mode `0600`, git-ignored) via
  an allow-listed `/api/keys` endpoint, are **never returned to the browser**
  (the UI sees only a configured/source flag), and a UI key takes precedence over
  the matching env var. All lookup routes now resolve keys through `lib/keyStore`
  (UI → env → none), so existing `.env.local` setups keep working unchanged.
- **"At a glance" + jump nav on every result.** The summary card (extracted into
  a shared `GlanceCard`) now appears on **IP, Domain and Email** results too, not
  just phone, and every non-phone result gained a **Copy link** button.
- **User-friendliness overhaul** (no data/accuracy logic touched):
  - **Boot animation plays only on the first visit.** Persisted flag + lazy init,
    so returning visitors land straight on the console (no replay, no flash).
  - **Example chips** under every empty input (`Try +1 415 555 2671`, `torvalds`,
    `8.8.8.8`, `github.com`…) that fill + run in one click.
  - **Shareable / bookmarkable results in every mode.** Each lookup writes
    `?mode=…&q=…`; opening that URL re-runs it (older bare `?q=` phone links still work).
  - **"At a glance" summary card + jump nav** on phone results, line type · carrier ·
    location · breach · infostealer up top, with a section jump past the ~12 panels.
  - **Plain-language tooltips** (`components/shared/Term.tsx`) for E.164, NPA, CNAM,
    MCC/MNC, infostealer, etc.
  - **Sources & keys panel** + **`/api/sources`.** Shows which sources are live and
    which optional keys are configured (**booleans only, values never leave the server**).
  - **Keyboard shortcuts.** `1` to `8` switch mode, `/` focuses the input; a **`?` help
    popover** lists modes + shortcuts.
  - **Visual-effects toggle** honouring **`prefers-reduced-motion`.** The Canvas
    matrix-rain stops for reduced-motion users and via the header toggle.
  - **Honest scan progress** (`ScanProgress`) for slow lookups, label + elapsed timer
    + indeterminate bar (no fabricated "X of N").
  - **Friendlier error copy** replacing the dev-oriented "is the dev server running?".
- **Bigger email-intelligence datasets** (`lib/disposableEmailDomains.ts`):
  - **Disposable / throwaway domains: 871 → 1,224** (+353), temp-mail, 10-minute,
    and wegwerf service families, the **1secmail alias pool**, mailinator-style
    sinkholes, and the ivolo/mailchecker long tail.
  - **Free-webmail providers: 232 → 378** (+146), ISP/regional mail and
    Yahoo/Outlook/Live ccTLD variants (so genuine regional mail is classed
    `free`, not left `unknown`).
  - **Privacy providers: 53 → 70** (+17), known privacy mail hosts.
  - All sets are sorted, deduped (case-insensitive), with **zero cross-set
    overlap**, no domain can be classified two ways. Pure data: `analyzeEmail()`
    is unchanged (`Set.has`), so the bigger lists strictly widen coverage of the
    DISPOSABLE / PRIVACY / WEBMAIL badges, the email threat score, and exports.
- **Editable link-analysis graph:** the graph is now interactive: click any node
  to **relabel it, change its type, or remove it**, and **add new nodes** from a
  type picker + value field (with a **CLEAR** all). It is a controlled component
  (optional `onChange`), so edits in the **session graph** update session state and
  edits in a **case graph persist** straight to the file-backed case store via the
  existing `addEntity`/`removeEntity` API (a relabel = remove old + add new). PNG
  export is unaffected (edit chrome is HTML, outside the exported SVG).
- **Case report export + re-import (chain-of-custody):** export any case as
  **JSON** (machine-readable, re-importable, carrying a **SHA-256 integrity hash**
  of the payload) or as a **Markdown** report (entity table, analyst notes,
  timestamps, integrity hash). Re-import verifies the hash and **warns on
  tampering** before loading. `lib/caseReport.ts` (+7 unit tests).
- **More free, no-key sources:**
  - **Shodan InternetDB** (IP): open ports, **known CVEs**, hostnames, tags →
    "Internet Exposure" card + clickable CVE→NVD links, folded into the risk score.
  - **GreyNoise Community** (IP): benign/malicious/RIOT scanner classification badge.
  - **DNSSEC** (domain): DNSKEY-based signed/unsigned check.
  - **Wayback Machine** (domain): first-archived snapshot (Internet Archive CDX).
  - **GitHub profile** (username): name, bio, company, followers, repos for the handle.
- **Interop case exports:** in addition to JSON + Markdown, export a case as
  **CSV**, **STIX 2.1 bundle** (SCOs per identifier), **Maltego** paste-table CSV,
  or a **printable HTML → PDF** report. (+3 unit tests.)
- **Per-source provenance strip:** every IP lookup shows which sources were
  queried, whether each answered, and its latency, so a missing value is
  explained ("source unreachable"), never a bare `N/A`.
- **First-run permitted-use consent gate** (`ConsentGate`): a one-time, locally
  remembered authorized-use acknowledgement (no stalking/harassment; metadata only).
- **Cross-mode lookup history** (`lib/lookupHistory.ts` + `RecentLookups`): every
  successful lookup is remembered locally; a header **RECENT** dropdown re-runs any
  of them in one click (auto-switches mode). Clearable; live-updates across tabs.
- **Field-source "evidence" strips** (`SourceStrip`): the phone, email and IP
  result dashboards now show a per-source provenance row (answered / no-record /
  unreachable / no-API-key), making "where each value came from" explicit.
- **End-to-end tests (Playwright):** `e2e/smoke.spec.ts` covers the consent gate,
  the editable graph (add → remove), case creation + all interop export buttons,
  and the recent-lookups control. `npm run test:e2e` (run `npx playwright install
  chromium` once). 4/4 green.
- **`/api/health`** liveness/readiness endpoint (used by the Docker healthcheck;
  left open even when the auth gate is on).
- **Footer credit:** "Created & developed by **Nisarg Chasmawala (Shroff)**".

### Changed

- **Rate limiting is per client, and the default ceiling is 6× higher.**
  `getClientIp()` returned a hard-coded `127.0.0.1` unless `TRUST_PROXY=1`, so the
  whole installation shared **10 lookups per minute across all modes and all users**,
  measured before the fix: 12 requests across 6 modes, 429 at request 11. Clients are
  now keyed by trusted-proxy IP → a first-party `hv_rl` cookie (one bucket per browser,
  minted by `proxy.ts`) → a shared bucket for non-browser clients, with the default
  raised to 60/min *each* and a separate server-wide ceiling of 600/min so a
  cookie-discarding script can't exhaust a free upstream tier. A request rejected by
  the ceiling is **not** charged to the client, and a new `X-RateLimit-Scope` header
  says which limit is binding. One `guardRateLimit()` helper serves all six lookup
  routes, so the headers are now identical everywhere and on every status,
  `bulk-lookup` previously sent none at all. Measured after, same 12-request trace: all
  200, `remaining` counting 59→48, and a second client's first request still at 59.
- **Domain lookups: the crt.sh fallback is capped at 2.5 s** (was given the full 8 s
  source timeout, and a slow crt.sh spent all of it). It only ever *adds* to an
  already-usable Certspotter set, so cutting it short costs at most some extra
  subdomains. `example.com` **8.16 s → 0.42 s**; `nasa.gov` 2.42 → 2.28 s;
  `github.com` 0.83 → 0.64 s. **The faster design was tried and rejected:** firing both
  CT logs concurrently and aborting crt.sh once Certspotter proves sufficient is better
  on paper, but it sends a query to a free public CT front end on *every* domain lookup,
  and an abort only stops us reading the response, crt.sh has already started the work.
  Staying sequential keeps the common case at zero crt.sh requests, and a test asserts
  it. **Honestly reported:** `cloudflare.com` still takes 7.2 s, and the per-source
  timing attributes that to Certspotter itself (7.16 s), the primary source on a
  certificate-heavy domain, not the fallback that was fixed. Still open.
- **The 100% coverage gate now includes every API route and `src/proxy.ts`.** Tests
  existed for them; nothing enforced that they covered the error paths. Bringing them
  in went from 94.31% statements / 89.99% branches to 100%/100% and took 299 new tests
  across 11 files, every provider success path, every HTTP error code, every timeout,
  every sparse-payload default, and the auth/CSRF gate, which had **zero** direct
  tests. Genuinely unreachable defensive branches carry a `/* v8 ignore */` naming why.
  Suite total: **718 → 1,285 tests across 95 files.**
- **Docs corrected where they overstated the tool.** Username badge 44 → **43** sites
  (the catalog's real size, an earlier pass "corrected" it to 47, which was also wrong,
  and the release pass counted it from `usernameSites.ts` rather than from prose);
  `/api/docs` "8 endpoints" → **17 operations across 12 endpoints**; "the 15 sites that
  return HTTP 200 for every handle" → **19**; the rate-limit badge, and the caching and
  rate-limiting prose.
- **Housekeeping / docs.** Removed a dead, empty top-level `data/` directory (the app
  has always stored runtime state under `.data/`, created lazily by the server) and
  stray `.DS_Store` files, and brought the README in line with the shipped behaviour,
  the `geointel` auto-registration is now documented accurately, and
  `npm run uninstall-global` / `npm run doctor` are listed under **Available Scripts**.
  Corrected several README facts that had drifted from the code: the **Project Structure**
  tree now reflects the real `src/lib` layout (`analysis/` · `data/` · `server/` · `client/`)
  and the `health` / `keys` / `sources` API routes; the cache is described accurately
  (24 h, **1000 phone / 500 email** entries, **FIFO** eviction, not "500, LRU"); the rate
  limiter is called what it is (a **fixed-window counter**, not a "token bucket"); and the
  `.nvmrc` pin is shown as **22**. No runtime code changed, docs only.
- **Silenced the dev-startup module-type warning.** Declared `"type": "module"` in
  `package.json` so Node/Turbopack loads the ESM config files (`tailwind.config.ts` et al.)
  directly instead of parsing them as CommonJS, failing, and reparsing, which emitted a
  `MODULE_TYPELESS_PACKAGE_JSON` warning on every `npm run dev`. Safe because the project
  has no CommonJS `.js`/`.cjs` files; every config is already ESM (`.mjs`/`.ts`). Verified:
  the warning is gone, and lint · typecheck · 702 tests @ 100% coverage · build · e2e all
  stay green with styling intact.
- **Every React component is now under the 100% coverage gate.** Coverage was
  previously enforced only over `src/lib`; the config (`vitest.config.ts`) now lists
  **all 47 components** in its `include`, each with a dedicated interaction test suite
  proving 100% statements/branches/functions/lines (or an explicit `/* v8 ignore */`
  with a stated reason for a defensive/SSR-only branch, matching the lib convention).
  Suites cover the shared controls (inputs, popovers, share/copy, error boundary,
  tilt), the `useSyncExternalStore` components (theme/consent/effects/history,
  including their server-snapshot paths via `renderToStaticMarkup`), the command
  palette, add-to-case flow, the link-analysis graph, the decorative canvas/boot
  sequence, the OSINT pivot matrices, and the full result dashboards for phone, IP,
  domain, username and email, including the large branch-heavy panels
  (`EmailResultsDashboard`, `PentesterPanel` with its time-dependent call-window logic
  frozen via fake timers, and `BreachPanel`). The suite is now **702 tests** (up from
  373), still 100% across every gated file and verified deterministic over repeated
  runs.

### Fixed

- **Adding an API key did not invalidate cached results.** A keyless result stayed
  cached for 24 h, so adding a key in the UI appeared to do nothing and the reasonable
  conclusion was "the key is broken". Both caches now live in `lib/server/cache.ts` and
  are cleared by any successful `setKey` / `clearKey` / `clearAllKeys`; a *rejected*
  mutation deliberately leaves them alone. Env-supplied keys need a restart, which
  empties the in-memory maps anyway.
- **A dropper filename was being rendered as a malware family.** `malwareFamily` fell
  back to the executable's bare filename when it recognised no known strain, so a live
  Hudson Rock record for `.../45AmJcDpU.exe` put **"45AMJCDPU"** in the malware badge,
  a random token presented as an identification. It now returns Cavalier's own
  `stealer_family`, a name from the known-family list, or **null**. The infection is
  still reported; an empty badge is the honest answer about the strain.
- **`threatScore` could serialise as `null`.** An IPQS `success: true` response that
  omitted `fraud_score` reached the threat maths as `undefined` → `NaN` → JSON `null`,
  rendering a broken bar. Only a finite number is accepted now; otherwise the field is
  honestly `null` and the score stays a number.
- **The username sweep reported itself healthy when every probe had failed.** The
  health predicate counted all hits, but `manual` sites are never contacted, so a
  total outage of the auto-checked sites still read as healthy. Judged on auto-checked
  sites only.
- **`/api/sources` showed sources as "never called" moments after they answered.** The
  hardcoded registry's ids didn't match the ids the routes emit. See the upgrade notes.
- **The test suite could write into the developer's real `.data/`.** Route handlers
  persist through `HV_DATA_DIR`, so any test exercising a route without setting its own
  temp dir wrote into `./.data`, polluting real cases and the audit log. This bit
  during the audit itself. Fixed two ways: the vitest run now points `HV_DATA_DIR` at a
  git-ignored `.vitest-data/` so no test can reach the real directory even if it
  forgets, and the four duplicated `dataDir()` definitions (audit log, case store, key
  store, dataset loader) were consolidated into `lib/server/dataDir.ts` with its own
  tests.
- **The OpenAPI spec documented 3 of 11 endpoints**, and drifted every time a route was
  added. Fixed structurally, see the generated spec above.
- **The version had drifted three ways across eight files.** See `lib/version.ts` above.
- **The README advertised 47 username sites; the catalog holds 43.** It also claimed
  28 were auto-verified when the real split is 24 auto / 19 manual, and the live
  sweep had been reporting `checked: 24` all along. Corrected in all seven places it
  appeared, and the poster now derives the number instead of repeating it.
- **`geointel` could serve the previous release's bundle after an upgrade.** The
  launcher only rebuilt when `package.json` was newer than the last build, so pulling
  a release that changed `src/` but not the manifest started the stale bundle with no
  hint that it had. It now rebuilds when anything that ends up *in* the bundle,
  `src/`, `public/`, `next.config.mjs`, the Tailwind/PostCSS config, is newer than
  `.next/BUILD_ID`.
- **`public/` was never copied into the Docker runtime image.** The runtime stage
  copied `.next`, `node_modules`, `package.json` and `next.config.mjs` but not
  `public/`, and Next does not bundle `public/` into `.next`, it serves it from
  the working directory at runtime. Nothing referenced `public/` before, so the
  omission was invisible; the brand assets made it load-bearing (the web
  manifest's icons and the OpenAPI spec's logo both point at `/brand/*`). Added
  the missing `COPY`, and verified it against a real build: with the line, all
  twelve brand/metadata routes serve 200 and every asset is byte-identical
  (sha256) to the committed file; with the line removed, `/brand/*` 404s while
  `/manifest.webmanifest`, `/icon.svg` and `/api/health` all still return 200,
  so the healthcheck and the manifest stay green while every icon they point at
  is missing, which is why the omission would have shipped silently.
- **The dependency layer's `--omit=dev=false` was invalid npm config.** npm
  rejected it (`invalid config … Must be one or more of: dev, optional, peer`)
  and ignored it, which happened to produce the right result, dev
  dependencies stayed installed, as `next build` requires. Replaced with the
  correct `--include=dev` so the intent survives a stricter npm.
- **The healthcheck passed `-O` twice** (`wget -qO- … -O /dev/null`); the last
  flag won, so it worked by accident. Rewritten as `wget -q -O /dev/null …`.
- **The Dockerfile claimed the image was "small (<200 MB)".** Measured, it is
  ~205 MB compressed and ~1 GB on disk. Comment corrected to the real figures
  and points at `output: "standalone"` as the lever for reducing it. The same
  stale claim appeared twice in the README (plus a `node:20-alpine` layer table
  entry, three Node majors out of date), all corrected.
- **The README told you to set `PORT` for a custom port, which breaks the
  container.** `PORT` moves the port the app listens on inside the container,
  while the published mapping stays pinned at 3000; following the tip produced
  a container that starts cleanly, reports nothing wrong, and answers no
  requests. Compose now pins `PORT=3000` in `environment:` (which takes
  precedence over `.env.local`, verified) and the host port is set with
  `GEOINTEL_PORT`.
- **`docker compose up` failed outright on a fresh clone.** `env_file` entries
  are mandatory by default, so with no `.env.local` compose aborted with
  `env file .env.local not found` before creating the container, flatly
  contradicting the file's own "every key is optional" comment and the
  project's zero-keys-required promise. Now declared `required: false`.
- **The compose healthcheck ran a real OSINT lookup every 30 seconds.** It
  POSTed a live phone number to `/api/lookup`, which fans out to seven
  third-party APIs, roughly 2,880 lookups a day against free-tier rate limits,
  purely to answer "is the container up?". The override is removed entirely so
  the image's own `HEALTHCHECK` (`GET /api/health`, no outbound calls) is
  inherited; keeping one definition is what stops the two drifting apart again.
- **Compose published the console on `0.0.0.0`.** A bare `3000:3000` exposes a
  working OSINT console, backed by the operator's API keys and case store, to
  anyone on the LAN. Now bound to `127.0.0.1` by default, which leaves the
  documented reverse-proxy deployment working unchanged. Both sides of the
  mapping are overridable without editing the file, `GEOINTEL_BIND=0.0.0.0`
  and `GEOINTEL_PORT=8080`, so the safe default costs nothing to depart from.
  Note these are read from the shell or a `.env` file in the repo root, not
  from `.env.local` (which is only forwarded into the container).
- **CI never enforced the 100% coverage gate.** The workflow ran `npm test`, which
  does not evaluate the thresholds in `vitest.config.ts`, so gated code could
  merge uncovered despite the documented gate. CI now runs `npm run test:coverage`.
- **Duplicate `### Fixed` sections under `[Unreleased]`** in this file: two
  separate blocks had accumulated, so related entries were split across the
  document. Merged into one, restoring Keep-a-Changelog ordering
  (Added → Changed → Fixed → Security).
- **The header logo collapsed at narrow widths.** As a flex child the mark has an
  auto min-width, so a declared 30px mark was being crushed to ~5px whenever the
  header ran out of room; it is now `shrink-0` at the component level so this
  cannot recur at any usage. The wordmark is `nowrap` and was silently overflowing
  its shrunk flex item and colliding with the header controls, a bounding-box
  check on the *container* does not catch that, since the text escapes the box
  rather than widening it. The lockup now reveals progressively instead (mark →
  wordmark at `md` → tagline at `xl`, the tagline waiting an extra breakpoint
  because at `lg` it lands flush against the controls with zero gap).
- **Username sweep accuracy, verified every check against live probes.** Each site
  was re-tested with a known-real handle vs. a known-nonexistent one (via the app's own
  Node `fetch`, not a browser), and the catalog corrected to match reality:
  - **Removed `GitHub Sponsors`.** `github.com/sponsors/{u}` 302-redirects to the plain
    `github.com/{u}` profile for *any* existing GitHub user, so it fired on every account
    as a misleading "found" that merely duplicated the rich GitHub profile card.
  - **Reclassified `npm`, `Codeberg`, `CodePen`, `Product Hunt`, `Last.fm` to `manual`**,
    all sit behind an anti-bot challenge (Cloudflare / Anubis / Fastly WAF) that 403s a
    keyless server fetch for real and fake users alike, so a status check only ever
    produced an "unverified" wall. They are now honest open-to-verify links.
  - **Fixed `Medium`.** The profile page is Cloudflare-walled to server fetches, but the
    public RSS feed is not, so the check now probes `medium.com/feed/@{u}` (clean 200/404)
    while still linking the reader to the pretty `medium.com/@{u}` profile.
  - **Added `Lichess`, `itch.io`, `Tumblr`, `Buy Me a Coffee`.** Each confirmed to return
    a clean 200 (exists) / 404 (free), double-checked against two real handles and two
    nonexistent ones so they can never false-positive.
  - Net effect for a nonexistent handle: **`found: 0`** (zero false positives), and no
    perpetual "unverified" noise. The now-unused `crypto` category was dropped.
- **Domain recon, replaced two sources that were timing out on every lookup.** Probed
  live and swapped both for fast, equivalent APIs:
  - **Subdomains: Certspotter primary, `crt.sh` as a bounded fallback.** crt.sh returns
    the complete CT-log set but routinely exceeds 25s on busy domains (google.com never
    returned), so subdomains silently came back empty. Certspotter returns the same
    certificate-transparency names in well under a second (github.com → 39 real
    subdomains); when it comes back sparse (<5, a small/new domain, or a Certspotter
    rate-limit) we still consult crt.sh and merge the results, and if crt.sh is
    slow/unavailable it simply adds nothing. crt.sh also stays as the "full history"
    pivot link.
  - **First-archived: Wayback CDX → the `available` endpoint.** The CDX API took 15s+
    (over its 9s cap → always failed); the availability endpoint, anchored to 1996,
    resolves the oldest snapshot in ~0.5s (github.com → 2008-05-14).
- **EmailRep no longer shows a permanent "rate limited" error.** Its keyless tier is
  throttled to an instant 429 for server-side callers, so every email lookup surfaced a
  red "Rate limited, try again" row (retrying also 429s). EmailRep now behaves like every
  other keyed source: `NOT_CONFIGURED` (with an "add a key" hint) when no `EMAILREP_API_KEY`
  is set, and the doomed keyless request is skipped entirely.
- **Country dropdown was painted under the "Recent queries" card.** The `.terminal-card`
  glass style sets `backdrop-filter`, which creates a stacking context, so the phone
  country picker's `z-50` was trapped inside the input card and the sibling History card
  below (its own `backdrop-filter` context) punched through the middle of the open
  dropdown list. The input card now carries `relative z-10`, lifting it above the cards
  that follow it while staying below the sticky header (`z-20`), so the dropdown overlays
  them cleanly.
- **Import integrity could be misreported as "verified".** `verifyCaseImport` now
  distinguishes three outcomes, hash matched (`verified`), hash present but wrong
  (`tampered`), and **no hash at all**, instead of treating a hash-less report as
  clean. `CasesPanel` no longer announces "Imported, integrity verified" for a report
  that carried nothing to verify against; it warns and labels the import UNVERIFIED.
  The import path is also hardened against malformed files (non-array/typed-wrong
  `entities`, non-string fields) so a bad JSON payload is sanitised rather than throwing.
- **Case delete/save/wipe could desync the UI from the server.** `CasesPanel` now only
  drops a case (or clears all cases) from local state once the server confirms the
  request; a failed `DELETE` or unreachable server surfaces an error and keeps the
  case visible instead of hiding one that is still on disk. Every mutation reports a
  server error, and a failed initial load shows a retry instead of a misleading
  "No cases yet".
- **`LocationPanel` showed the region twice.** The API-region row was de-duplicated
  against the *formatted* state string (`"California (CA)"`), so a raw region of
  `"California"` never matched and rendered as its own redundant row; it now compares
  against the raw state name.
- **`SourcesPanel` silently discarded a rejected key.** A failed key save used to clear
  the input as if it had succeeded; it now only clears the field once the server
  accepts the key, and surfaces save/clear/load failures. `keyLabel` also stopped
  flattening the `RapidAPI` acronym back to `Rapidapi`.
- **`MatrixRain` never widened on resize.** The drop-column count was recomputed inside
  the draw loop where it had no effect; it now resizes with the window.
- Removed dead/unreachable UI branches surfaced by the coverage work (a `BootSequence`
  "STANDBY" style that no line used, a never-`disabled` breach crack button, an always-
  populated email-pivot empty guard).
- **Regression tests for the recent fixes** (56 tests, up from 47): `ipValidation`
  guards the compressed-IPv6 acceptance; `caseStore` covers CRUD + a 20-way
  concurrent-write race (proving no lost updates); `keyStore` gained write-path +
  concurrency coverage (previously only reject paths were tested). The file-backed
  stores now honour an **`HV_DATA_DIR`** override (default `./.data`) so they can be
  tested against a hermetic temp dir, and so deploys can keep state outside the app
  directory. The `/api/ip-lookup` IP validation moved into a shared, tested
  `isValidIp`/`ipVersion` helper in `lib/server/validation`.
- **CI now runs the Playwright e2e smoke suite** as a parallel job (build + typecheck
  + lint + unit already ran); the 4 smoke tests gate every push/PR to `main`.
- **Runtime bumped Node 20 → 22 (active LTS)** across `.nvmrc`, the Dockerfile (all
  three stages) and CI, with `@types/node` aligned to `^22` to match. The `engines`
  floor stays `>=20.9.0` so existing setups aren't locked out.
- **Dependencies refreshed to latest in-range**: Next `16.2.10`,
  `libphonenumber-js 1.13.8` (fresher carrier/numbering metadata → better accuracy),
  `framer-motion`, `lucide-react`, `postcss`, `vitest`, Playwright, radix-tabs.
  `npm audit` remains at **0 vulnerabilities**.
- **Major-version upgrades:**
  - **Tailwind CSS 3 → 4.** Moved to the `@tailwindcss/postcss` plugin and the
    single `@import "tailwindcss"` entry, keeping the existing design tokens via
    `@config` (the classic `tailwind.config.ts` stays authoritative, so colours,
    fonts and the zero-radius scale are byte-identical). Added the v4 border-colour
    compatibility layer so bare `border` utilities keep their v3 default. Verified
    with a before/after visual pass (home dark+light, phone results, breach/OSINT
    cards), no visual drift; the lockfile carries all Linux/macOS/Windows native
    `oxide`/`lightningcss` binaries so CI and the Alpine image build unchanged.
  - **TypeScript 5.8 → 6.** Clean upgrade (in `typescript-eslint`'s supported
    `<6.1.0` range); typecheck, lint, build and all 56 tests pass unchanged.
  - **puppeteer-core 22 → 25** (screenshot tooling), updated the dropped
    `headless: "new"` option to `headless: true`; smoke-tested a real launch.
  - **ESLint 10 held back on 9.** `eslint-config-next`'s bundled
    `eslint-plugin-react` still calls the `context.getFilename()` API that ESLint 10
    removed (hard crash), so ESLint stays on 9 until Next ships v10-compatible
    plugins. (`typescript-eslint` already supports ESLint 10; the Next plugin set
    does not yet.)
- **Test coverage: 56 → 244 tests, now 100% of `src/lib`.** Statements, branches,
  functions and lines are all 100%, enforced by a vitest coverage `threshold` so it
  can't silently regress (new lib code must ship with tests or an explicit
  `/* v8 ignore */` for genuinely-defensive branches). Reaching 100% surfaced the
  MTN carrier fix above and let two redundant/defensive spots be simplified
  (`rateLimit`'s cleanup timer body extracted to a testable `purgeExpired`;
  `freePhoneIntel`'s always-true VOIP-carrier guard removed). Highlights of the
  added suites:
  - **Verdict logic:** `emailAnalysis` (disposable/privacy/webmail/gov/edu
    classification + the conservative name-guesser), `hashDetect` (every scheme +
    hex length), the `validation` request-body gate (`parseBody` + schema bounds),
    and the `modes` registry / `detectMode` classifier.
  - **Server layer:** `fetchSafe` (timeout/reason mapping, never-throws contract),
    `rateLimit` (fixed-window + no-trust-of-proxy-headers), `cache` (TTL + eviction),
    and `auditLog` (default hashing, `HV_DATA_DIR`, plaintext override).
  - **API route integration, now every one of the 11 routes:** end-to-end handler
    tests driving the real POST/GET/DELETE through the shared middleware with all
    upstreams mocked. Beyond the earlier `ip-lookup` / `username-lookup` / `sources`:
    the core `POST /api/lookup` (offline happy path, the full IPQS+breach+Hudson-Rock
    enrichment merge → CRITICAL threat, caching short-circuit, rate-limit), the
    609-line `POST /api/email-lookup` (Gravatar/EmailRep/XposedOrNot merge + breach
    parsing), `domain-lookup` (DoH/RDAP/crt.sh/Wayback recon merge + URL
    normalization), `bulk-lookup` (offline triage rows), `cases` (full CRUD dispatch
    + error mapping), `keys` (secrets **never** echoed back), and the `health` /
    `docs` metadata endpoints. These live in `src/app` (outside the `src/lib`
    coverage gate), pure behavioural value, not coverage-chasing. The `lookup` +
    `bulk` suites also lock in the timezone fix above (`415 → America/Los_Angeles`).
  - **Client + data + import paths:** `lookupHistory` (dedupe/cap/event, 0 → 100%),
    `caseStore.importCase` (the untrusted re-import: kind allow-list, dedupe,
    non-finite `addedAt` guard, length caps, fresh-id/no-clobber), and data-integrity
    invariants over `countryIntel` + `mccMnc` (which caught the MTN fix above).
  - **Remaining lib to 100%:** `utils` (`cn`, `copyText` secure + legacy paths),
    `effects` (reduced-motion + unavailable-`matchMedia`), `phoneAnalysis`
    (country-less/short-subscriber edge numbers), `caseReport` (STIX for every
    entity kind, printable HTML, minimal/tampered import envelopes), `usNpaDatabase`,
    and the file-store error paths (corrupt file, failed atomic rename).
  This coverage is what surfaced the `hashDetect`, `detectMode`, `proxy`, `auditLog`
  and MTN-carrier fixes above.
- **Server-layer robustness:** the `rateLimit` cleanup timer is now `unref()`'d so a
  background housekeeping interval can't by itself keep the process alive; and a
  full security review of the app's surfaces (SSRF, injection, XSS, secret leakage,
  CSRF, auth) found no critical/high issues, every outbound `fetch` uses a fixed
  host with `encodeURIComponent`'d input, so there is no user-controlled-host SSRF.
- **Client hydration hardening, lint clean, 9 → 0 warnings.** The
  `react-hooks/set-state-in-effect` warnings across 8 client components were resolved
  on their merits, not silenced. The four that read **external client state**
  (localStorage / the `data-theme` DOM attribute), `ThemeProvider`, `ConsentGate`,
  `EffectsToggle`, `HistorySidebar`, now use React's purpose-built
  **`useSyncExternalStore`** with a `getServerSnapshot`, which removes the mount
  effect entirely *and* is SSR-safe by construction (first client render always
  matches the server, then React swaps in the real value). `HistorySidebar` also
  gained an instant same-tab refresh event (was previously only picked up on window
  focus). The `CasesPanel` notes-draft reset moved to React's "adjust state during
  render" pattern. The three genuinely-correct side-effecting cases (mount data-fetch
  in `CasesPanel`/`SourcesPanel`, the boot/deep-link runner in `page.tsx`, the async
  QR-canvas draw in `QrCodePanel`) keep their effects with a **one-line justified
  `eslint-disable`** each. Behaviour verified end-to-end in a browser: theme + effects
  toggles flip and persist across reload, the consent gate shows/dismisses/persists,
  a lookup lands in Recent Queries instantly, with **zero console hydration warnings**.
- **Accessibility + first real component tests.** The UI now carries the same
  standard as the logic layer. A11y fixes: added the page's single `<h1>` (the app
  had **no headings at all**, a WCAG/screen-reader gap), and made the command
  palette a properly-named **modal dialog** (`role="dialog"` + `aria-modal` +
  accessible name) that **returns focus to its trigger on close** so keyboard users
  aren't dumped at the top of the document. A scripted audit of the live DOM
  confirmed all buttons/inputs/links already have accessible names, images have alt,
  and the 8 mode tabs sit in a labelled `tablist` with `aria-selected`. New
  interaction tests (React Testing Library, jsdom) lock in the four
  `useSyncExternalStore` refactors, `ConsentGate` show/dismiss/persist,
  `ThemeProvider`+`ThemeToggle` flip/persist/reflect-to-`<html>`, `EffectsToggle`
  persist, `HistorySidebar` live-update/clear, plus `CommandPalette` routing
  (smart-run classifies a typed IP as IP, mode switch, the new dialog a11y). Verified
  end-to-end in a browser; the header is visually unchanged.
- **Docs:** README now reflects the Node 22 `.nvmrc` pin (was still documented as v20).
- **Recent-lookup history could silently stop recording after a single corrupt
  write** (`components/dashboard/HistorySidebar.tsx`). `saveToHistory` read the
  existing history with a bare `JSON.parse`; if the stored blob was ever corrupt
  (a partial write, manual tamper), the parse threw and the whole save was aborted,
  so **no future lookup was ever recorded** until `localStorage` was cleared. It
  now tolerates a corrupt/non-array existing blob the same way the read path
  (`readHistory`) already did, overwriting it with a clean array containing the new
  entry. Regression-covered.
- **US/Canada phone numbers showed the wrong timezone for ~half the country**
  (`lib/analysis/phoneAnalysis.ts`). Timezone/UTC-offset were derived from a single
  country default (`COUNTRY_TZ["US"] = America/New_York`), so a `415` (San Francisco)
  number reported **Eastern** instead of Pacific, even though the bundled NPA
  database already knew the correct per-area-code zone (`415 → America/Los_Angeles`).
  The analyzer now prefers the NPA-specific zone whenever it has one, for both the US
  and Canada (a Vancouver `604` number is now Pacific, not the Toronto default). The
  offset map (`TZ_UTC`) was also completed with the **28 NANP zones** the NPA DB uses
  but the map lacked (Arizona/Phoenix has no DST, Yukon/Whitehorse is permanent UTC-7
  since 2020, Turks & Caicos/Grand Turk observes EST/EDT since 2018, the
  Eastern-Caribbean AST islands, Guam/Saipan/Pago Pago, …) so every area code renders
  a correct offset instead of falling back to the country default. Verified end-to-end
  against the live API and regression-tested. This is a direct application of the
  no-false-data rule: we already had the accurate value and were showing a wrong one.
- **Carrier lookup returned the wrong operator for MTN South Africa**
  (`lib/data/mccMnc.ts`). PLMN `655-10` was mapped to *Vodacom* (Vodacom is
  `655-01`, which was also present), and the intended MTN row had been added under
  a malformed key `655-10-mtn` that `lookupMccMnc` can never build, so it was dead
  data. `655-10` now correctly resolves to *MTN South Africa* and the malformed
  duplicate is removed. Surfaced by a new data-integrity test that asserts every
  `MCC-MNC` key matches `MCC(3)-MNC(2 to 3 digits)`.
- **Basic-auth check was not fully constant-time** (`proxy.ts`). The gate used
  `safeEqual(user) && safeEqual(pass)`; the `&&` short-circuits, so a wrong
  username skipped the password comparison and response timing could reveal that
  the username alone was correct. Both comparisons are now evaluated before being
  combined. (Low severity, only relevant when the optional `AUTH_PASSWORD` gate
  is enabled, but free to fix.)
- **Audit log ignored `HV_DATA_DIR`** (`lib/server/auditLog.ts`). Its data-dir was
  resolved once at module load, unlike `caseStore`/`keyStore`, so an operator who
  relocated state via `HV_DATA_DIR` would silently keep writing `audit.log` to
  `./.data`. It now resolves the path lazily like the other file-backed stores.
- **Hash identifier mislabelled MySQL 4.1 hashes as "Partial Plaintext"**
  (`lib/analysis/hashDetect.ts`). A MySQL 4.1+ hash is `*` followed by 40 hex
  chars, but the generic "contains `*` → masked password" branch ran first and
  swallowed it, so the dedicated MySQL detection was **unreachable dead code** and
  the algorithm was reported wrongly. The specific `*`+40-hex pattern is now
  matched before the generic `*` check (regression-tested).
- **Smart-run misrouted IP addresses to a phone lookup** (`lib/client/modes.ts`).
  `detectMode` checked the (very permissive) phone pattern before the IP pattern,
  and a dotted IPv4 like `8.8.8.8` also matches the phone regex (`8` + `.8.8.8`),
  so the command-palette "smart run" sent Google/Cloudflare-style IPs to the phone
  API. IP (and email) are now classified before phone (regression-tested).
- **IPv6 lookups were rejected for the most common address form.** The hand-rolled
  IPv6 regex in `/api/ip-lookup` only matched full 8-group addresses and pure `::`
  forms, it rejected any compressed address with hex groups on **both** sides of
  `::`, which is how nearly every real IPv6 address is written. That included the
  app's **own placeholder** `2606:4700:4700::1111`, Google/Cloudflare public DNS
  (`2001:4860:4860::8888`), and link-local `fe80::1`, all returned
  *"Not a valid IPv4 / IPv6 address"* (HTTP 400). Validation now uses Node's built-in
  `net.isIP()` (fully RFC-correct, returns 4/6/0), so every standard IPv6 form is
  accepted and the IPv4/IPv6 type flag is derived from the same source of truth.
- **File-backed stores: lost-update race + write-queue poisoning** (`lib/server/caseStore.ts`,
  `lib/server/keyStore.ts`). Each mutation did `read → modify → write` with only the
  *write* half serialised, so two overlapping requests (e.g. a notes auto-save racing
  an `addEntity`, or two open tabs) both read the same snapshot and the later write
  clobbered the earlier one's change, silent data loss. Separately, the write queue
  used `chain = chain.then(op)`: a **single** failed write (disk full, `EACCES`, a
  transient FS error) left the chain permanently rejected, so **every** later write was
  silently skipped for the life of the process. Both stores now run each mutation as a
  **serialised read-modify-write** whose queue self-heals (the op runs whether the prior
  op resolved or rejected, and the retained tail is always resolved). Writes are now
  **atomic** (stage to a temp file, then `rename()` over the target), so a reader never
  sees a half-written file and a mid-write crash keeps the previous good copy. Verified
  at runtime: 12 concurrent `addEntity` calls to one case now persist all 12 (previously
  some were lost). Also hardened `importCase` to reject a non-finite `addedAt` (`NaN`).
- **Username search no longer reports false positives.** 15 JS-app / bot-walled
  sites (Instagram, TikTok, X, Reddit, Telegram, Spotify, …) return HTTP 200 for
  *every* handle, so a status check wrongly marked them "found" (a nonexistent
  username produced 14 false hits). They are now a `manual` check, never
  auto-claimed, shown as **"VERIFY →"** links, and excluded from the presence
  count. A nonexistent handle now yields **0** false positives (regression-tested).
  The structurally-broken **Stack Overflow** entry (`/users/filter?search=` always
  returns 200) was replaced with **Codeberg** (real 404).
- **Removed all dead Google "dork" links** (`site:` / quoted queries that returned
  "did not match any documents") project-wide and **deduplicated** the phone OSINT
  links into a single matrix, every link now lands on a real results page.
- **Network/LAN access:** `scripts/start.sh` now defaults to **production mode**
  (`next build` + `next start -H 0.0.0.0`) and prints the real LAN IP. Next 16's
  `next dev` blocks cross-origin requests to dev internals (`/_next/*`), and its
  matcher only matches DNS subdomains, never raw IP octets, so `allowedDevOrigins`
  wildcards like `192.168.*` can never work. Production mode has no such block, so
  the Network URL now loads fully (HTML/CSS/JS/API all 200) from phones and other
  devices. `--dev` flag still runs hot-reload for local development.
- **Network URL clarity + self-test:** Next's own startup banner prints
  `Network: http://0.0.0.0:<port>`, which is **not** an address a phone can open,
  this was the source of the confusing `0.0.0.0` URL. `start.sh` now pipes the
  server's output through `awk` and **rewrites every `0.0.0.0` to the real LAN IP**,
  so the banner reads `Network: http://192.168.x.x:<port>` (it still binds
  `0.0.0.0` internally, so localhost *and* the LAN both work). It also **actively
  self-tests** the Local and LAN URLs with `curl` and prints an unambiguous box:
  `http://<LAN-IP>:<port>  <-- open THIS on your phone`. If `qrencode` is installed
  it renders a scannable QR of that URL. Dev mode now binds to `127.0.0.1`
  (loopback only), so it never prints a misleading `0.0.0.0` line either.
- **Network doctor:** added `scripts/start.sh --doctor` (`npm run doctor`), checks
  Node, the active interface/LAN IP, any active VPN tunnel, the macOS Application
  Firewall (incl. whether the *current* `node` binary path is allowed, the allow
  rule is path-specific and breaks on Node upgrades), and prints the exact remedies
  for the real-world blockers: phone on a different/Guest Wi-Fi, or the router's
  "AP isolation / client isolation" being on. Clarifies that when localhost works
  but the phone can't connect, the server is healthy and the block is the network.
- **Hydration error:** `ThemeProvider` no longer reads `document`/localStorage in
  its `useState` initializer (that made the client's first render differ from the
  server's when a non-default theme was stored). Server + client now both render
  `"dark"` first, then adopt the persisted theme in an effect after mount;
  `ThemeToggle` is mount-gated. Console is clean in both themes.
- **Boot version label:** `BootSequence` showed `v2.0`; corrected to `v1.3` and
  refreshed the module list for the unified platform.
- **Uninstall:** `scripts/uninstall-global.sh` rewritten to remove the binary
  even when root-owned (auto-sudo), strip every marker + function line (including
  legacy/duplicate installs) from all RC files via an explicit line loop (no awk
  rule-order bug that previously ate an adjacent line), back up each RC, and
  verify nothing remains. Added `npm run uninstall-global`.

### Security

- **`next` 16.2.10 → 16.2.12, closing 9 high-severity advisories, one of them aimed
  squarely at how this app authenticates.**
  [GHSA-6gpp-xcg3-4w24](https://github.com/advisories/GHSA-6gpp-xcg3-4w24) is a
  *middleware/proxy bypass in App Router applications using Turbopack*, and this app
  implements its CSRF guard and HTTP Basic gate in `src/proxy.ts`, builds with
  Turbopack, and documents `AUTH_PASSWORD` as the control for exposing the console on a
  LAN. The installed version was confirmed to be in the affected range and to use the
  affected feature combination; no exploitation was attempted. `postcss` and `sharp`
  were resolved via overrides (`sharp` is unreachable anyway, `images.unoptimized` is
  on and the app renders plain `<img>`), and the dead `@eslint/eslintrc` devDependency
  was dropped. **`npm audit --omit=dev` is now clean: 0 vulnerabilities.**
- **Disclosed, not fixed:** the full tree still reports 9 **dev-only** advisories, all
  rooting in `brace-expansion` reached via `minimatch@3`, which is bundled inside
  `eslint-config-next`'s own plugins. No fixed 1.x to 4.x of `brace-expansion` exists,
  only 5.0.8, and forcing it breaks `minimatch@3`'s API (verified: lint crashes).
  ESLint 10 also fails (`eslint-plugin-react`: `contextOrFilename.getFilename is not a
  function`). This chain is dev tooling only, never bundled, and reachable only through
  a glob pattern the repo owner writes. It needs an upstream `eslint-config-next`
  release.
- **Per-client rate limiting is a security fix as much as a UX one.** A single shared
  bucket meant any one client could deny the tool to every other user of the same
  instance with 10 requests.
- **`CASE_PASSWORD` seals the case store** without gating lookups, see above.
- **HSTS on HTTPS deployments.** When the app is served over TLS
  (`FORCE_HTTPS=1`), responses now carry
  `Strict-Transport-Security: max-age=63072000; includeSubDomains`. It is gated on
  the exact same condition as `upgrade-insecure-requests` so it is **never** sent on
  the default HTTP (localhost/LAN) deployment, where a cached HSTS entry would
  otherwise make the browser refuse the very origin serving it. Verified live: the
  header is present on an `FORCE_HTTPS=1` build and absent on the default build.
  (Note: Next bakes `headers()` into the build, so `FORCE_HTTPS` must be set at
  **build** time, not at `next start`.)
- **Full security audit + hardening.** From a fresh review of the whole codebase
  (SSRF, injection, XSS, CSRF, path traversal, ReDoS, prototype pollution, secrets,
  headers):
  - **CSRF guard** in middleware, cross-site `POST/PUT/PATCH/DELETE` are rejected
    (`Sec-Fetch-Site` + `Origin`/`Host` fallback), so a malicious page can't drive
    `/api/keys` or `/api/cases`. Verified: a cross-site write returns 403 and
    persists nothing; same-origin and curl are unaffected.
  - **`unsafe-eval` removed from the production CSP** (dev-only now), the prod
    bundle contains zero `eval()` / `new Function()`, verified in-browser with no
    CSP violations.
  - **Request-body cap** (512 KB, HTTP 413) against memory-exhaustion DoS.
  - **Generic 500s** on `/api/cases` (no internal paths/stack in responses).
  - **DOM-XSS via third-party links closed.** Results include URLs a *target*
    can control (Gravatar profile / linked-account URLs, FullContact "social
    profile" URLs). React does not block `javascript:`/`data:` hrefs and the prod
    CSP keeps `script-src 'unsafe-inline'`, so such a URL was a click-to-XSS on our
    origin (which could then drive same-origin `/api/keys` / `/api/cases`). Every
    remote-supplied `href` now goes through `safeExternalUrl()` (`lib/utils.ts`),
    which admits only absolute `http(s)` URLs and renders anything else inert.
    (+ regression tests, `tests/safeUrl.test.ts`.)
  - **No runtime fingerprinting.** `/api/health` (reachable even with the auth
    gate on) no longer reports the Node interpreter version.
  - **Normalised source errors.** Per-source failures shown in the UI are mapped
    to a small safe set (`timed out` / `aborted` / `request failed` / …) via
    `describeError()`; a raw exception string is never returned to the browser.
  - Confirmed safe (no change needed): no SSRF (every outbound host is fixed;
    input is validated + URL-encoded), no path traversal (fixed file paths), no
    prototype pollution (allow-listed keys + fresh-object construction), no secrets
    in the client bundle (only public env-var *names* for setup hints). Remaining
    XSS surface (text nodes, HTML/CSV/print exports) is React-escaped /
    entity-escaped / formula-guarded.
  - Documented accepted risk: NumVerify (`apilayer.net`) and `ip-api.com` are
    HTTP-only on their free tiers, so on the free tier the NumVerify `access_key`
    travels in cleartext, noted in `SECURITY.md` (use a paid HTTPS plan or omit).
  - **Migrated the CSRF/auth interceptor to Next 16's `proxy` convention**,
    `src/middleware.ts` → `src/proxy.ts` (`middleware()` → `proxy()`), clearing the
    deprecation warning. Same matcher, same behaviour; CSRF re-verified after the move.
- **`npm audit`: 0 vulnerabilities.** Next's nested `postcss@8.4.31`
  (GHSA-qx2v-qp2m-jg93, `</style>` XSS in CSS stringify) is pinned forward to the
  patched `8.5.x` line via an npm `overrides` (`"postcss": "$postcss"`) that dedupes
  it to the already-patched top-level copy. The earlier `esbuild`/`vitest`
  dev-server advisory was cleared by upgrading to **Vitest 4**.
- **Upgraded React 18 → 19.2 and Vitest 2 → 4.** Current, supported, advisory-free.
  No code changes were required (no `defaultProps`, string refs, `findDOMNode`, or
  legacy context in the tree).
- **CSV formula-injection guard** on every CSV export (case + bulk): a cell starting
  with `= + - @` (or tab/CR) is prefixed with a single quote so it can't run as a
  formula in Excel / Sheets. (+ regression test.)
- **Case-store length caps.** File-backed case `name` / entity `value` / `note` are
  length-bounded so a malformed request can't bloat `.data/cases.json`.
- **Resilient outbound fetch (`lib/fetchSafe.ts`):** every third-party call now
  runs through a hard-timeout `AbortController` wrapper that never throws, a
  slow/dead source can no longer hang a lookup, and each result carries
  provenance (source · fetchedAt · latency).
- **Optional auth gate (`src/proxy.ts`):** set `AUTH_PASSWORD` to require
  HTTP Basic auth on the whole app + API (constant-time compare). **Off by
  default** (single-user self-host); `/api/health` stays open for probes.
- **Append-only audit log (`lib/auditLog.ts`):** records that a lookup happened
  (type · salted-SHA-256 of the target · time · status) to `.data/audit.log`.
  Targets are **hashed by default** so the log isn't fresh PII (`AUDIT_PLAINTEXT=1`
  to override). Wired into all six lookup routes.
- **Data hygiene:** `.data/*` is written `0600` (owner-only); a **"WIPE ALL"**
  control + `DELETE /api/cases?all=1` erases every case **and** the audit log
  ("delete my data"). Case import validates kinds + de-dupes.
- **Schema validation with zod (`lib/validation.ts`):** every lookup route now
  parses its body against a typed schema with **length bounds** before doing any
  work, rejecting malformed/oversized payloads (e.g. a 5 KB "IP") with a 400.
  Domain-specific checks (libphonenumber, IP/domain regex, username charset) still
  run afterwards.
- **Supply chain (CI):** the GHCR publish workflow now attaches an **SBOM** +
  **SLSA provenance** to the image and **signs it with cosign** (keyless OIDC);
  an SPDX SBOM is also uploaded as a build artifact.

## [1.3.0] — 2026-05-29

### Added: three new identifier types (all free, no API key)
- **Username OSINT** (`/api/username-lookup`): checks a handle across ~45 high-signal
  sites in parallel (developer, social, creative, gaming, forum, professional),
  classified found / unverified, grouped by category, with a presence score.
- **IP intelligence** (`/api/ip-lookup`): geolocation, ASN/ISP, reverse DNS, and
  VPN/proxy/hosting/mobile risk flags via ip-api, plus a 0 to 100 IP-risk score and
  9 free pivots (Shodan, Censys, AbuseIPDB, GreyNoise, …).
- **Domain intelligence** (`/api/domain-lookup`): DNS-over-HTTPS records
  (A/AAAA/MX/TXT/NS/CNAME), RDAP WHOIS, certificate-transparency subdomains
  (crt.sh), and an SPF/DMARC/MX email-security posture panel.

### Added: platform & UX
- **Unified 8-mode workspace**: Phone · Email · Username · IP · Domain · Bulk ·
  Graph · Cases, with a shared mode registry and auto-detection.
- **Command palette (⌘K)**: smart-run any identifier (auto-detects type),
  switch modes, toggle theme, built on `cmdk`.
- **Light + dark themes** with a persisted toggle and an anti-flash boot script;
  a full CSS design-token system (glassmorphism, neon glow, 3D parallax-tilt
  cards, holographic borders, animated grid background).
- **Link-analysis graph**: interactive SVG node graph connecting every
  identifier looked up in a session (or a case's entities) to a central target,
  with PNG export.
- **Persistent investigation cases** (`/api/cases`): file-backed store
  (`.data/cases.json`) that survives restarts, group identifiers, edit analyst
  notes, visualise each case as a graph. Cross-session, zero native deps.

### Added: data
- **MCC/MNC operator database** (`lib/mccMnc.ts`): resolves Twilio network codes
  to a real carrier name offline; wired into the phone aggregation as a fallback.

### Changed
- App version → v1.3. README rewritten to document all five identifier types,
  the 8-mode workspace, command palette, link graph, and cases; OpenAPI surface
  updated for the new endpoints.
- **Minimum Node bumped to 20.9** (Next.js 16 requirement); `.nvmrc` → 20,
  `engines` updated, `requirements.txt` removed in favour of `package.json`.
- `terminal-card` re-skinned as a glass surface (theme-aware), every existing
  panel inherits the new look with no per-component changes.
- Screenshots regenerated against the v1.3 UI.

### Security
- **Upgraded Next.js 14.2.35 → 16.2.6** (latest stable), which resolves the
  entire high-severity Next.js advisory cluster (image-optimizer DoS, RSC DoS,
  cache poisoning, request smuggling, CSP-nonce XSS, WebSocket SSRF, …). The
  only breaking change relevant to us: `NextRequest.ip` was removed, so
  `getClientIp()` now relies on `x-forwarded-for` / `x-real-ip` (opt-in via
  `TRUST_PROXY=1`).
- **Migrated ESLint 8 → 9** with flat config (`eslint.config.mjs`, required by
  `eslint-config-next@16`); `next lint` was removed in Next 16 so the `lint`
  script now invokes the ESLint CLI directly. Replaced an SSR-unsafe
  `Math.random()` skeleton width (hydration mismatch) with deterministic
  widths, and made `ThemeProvider` initialise from the `data-theme` attribute
  instead of a `setState`-in-effect.
- **Disabled the Next image optimizer** (`images.unoptimized: true`), the app
  only renders plain `<img>`, so this removes the `/_next/image` endpoint and
  its attack surface entirely.
- Light theme reworked to a legible **light-backdrop + dark-glass-panel** scheme
  so every text surface keeps full contrast.
- **`npm audit`: 0 vulnerabilities.** The `postcss@8.4.31` advisory
  (`</style>` XSS in CSS stringify) that Next pins as a nested dependency is now
  pinned forward to the patched `8.5.x` line via an npm `overrides` entry
  (`"postcss": "$postcss"`), deduping it to the already-patched top-level copy.
  The earlier dev-only `esbuild`/`vitest` advisory was cleared by upgrading to
  `vitest@4`.

### Fixed
- Restored the `import "./globals.css"` side-effect import in `layout.tsx` (an
  import-organizer had dropped it, which silently disabled ALL global styles).
- Reworked the holographic border to avoid `@property` / animated custom
  properties, which the production CSS minifier (SWC) was silently stripping.

## [1.2.0] — 2026-05-24

### Added
- **Hudson Rock infostealer search** for phone numbers, free, no API key,
  always-on. New `InfostealerPanel` shows infected devices, captured passwords,
  and the sites the credentials were used on.
- **Offline reputation engine** (`lib/freePhoneIntel.ts`), derives carrier
  hints, VOIP/premium-rate flags, and recommended free lookups from the
  number structure alone, without calling any API.
- **Dork generator rebuild.** 58 dorks across 8 colour-coded categories,
  hit-rate badges (HIGH/MED/LOW), search-engine selector (Google /
  DuckDuckGo / Bing / Yandex / Brave), per-category and top-picks batch
  "open all in tabs" actions.
- **OSINT pivot matrix rebuild.** 66 links, all URLs audited and re-verified,
  each tagged with FREE / CAPTCHA / LOGIN / PAID; filter chips default to
  FREE + CAPTCHA so users only see auth-free links.
- **`NumberAnatomyPanel`** consolidates three older overlapping panels into
  one clean card (visual breakdown · type description · validity checks ·
  all four standard formats).
- **Action-centre empty states.** When an API key is missing, the breach
  and identity panels now show 8 to 10 free, no-key lookup buttons instead of
  an empty "add a key" wall.
- **Docker support.** Multi-stage `Dockerfile`, `docker-compose.yml`,
  `.dockerignore`. `docker compose up -d` and you're live.
- **`LICENSE`, `SECURITY.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`**,
  standard open-source repo hygiene.

### Changed
- Threat-score model now factors in Hudson Rock infostealer hits (each
  infection floors the score at 60).
- README rewritten to describe the new panels, Docker section added, OSINT
  pivot table updated with access tiers.

### Removed
- Dead components `NumberBreakdown.tsx`, `NumberTypePanel.tsx`,
  `FormatPanel.tsx`, replaced by the consolidated `NumberAnatomyPanel`.

## [1.0.0] — 2026-05-12

Initial public-ready release of HEAVEN-GeoIntel.

- Phone OSINT engine with libphonenumber, NPA database, country dataset.
- Email OSINT engine with disposable-domain detection, Gravatar, XposedOrNot.
- Optional API enrichment via NumVerify, IPQS, AbstractAPI, Twilio,
  BreachDirectory, FullContact, Hunter.io, EmailRep.
- Matrix-themed UI with Canvas katakana rain, terminal cards.
- In-memory cache (24 h TTL) + per-IP token-bucket rate limiter.
