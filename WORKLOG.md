# Worklog

Use this file only for durable intent that is not clear from the code or commit
message. Git history remains the source of truth. Add entries newest first and
commit an entry with the change it describes.

**All new entries go at the top of `## Entries`, above the previous newest entry — never below the `## Entry template` section at the bottom.**

## Entries

- 2026-12-07 - Collectr CSV imports compare printing identities and apply only
  positive quantity differences after preview. Browser-local saved targets make
  repeat exports idempotent and never reduce holdings. Unidentified overlaps,
  ambiguous renames, and unsupported identities remain outside owned totals.
  Private exports and operational guidance remain outside this repository.

- 2026-12-06 - Reconciled concurrent Card Lab fixes while preserving both histories.
  Product mappings are rebuilt from verified matches (3,026 of 4,715 rows),
  with stale IDs removed. Downloads validate before entering the cache and
  support Windows and Linux. Imports preserve printing uncertainty and remain
  transactional; ownership remains aggregated by playable card code.

- 2026-12-05 - Audited Card Lab against the Collectr export and fixed product-ID
  shopping, shared ownership allocation, price refresh, partial imports, local
  save failures, and review-panel mobile overflow. Removed unverified promo
  identifiers without changing owned quantities. The detailed Hermes handoff is
  maintained in private Hermes data, outside this public repository.

- 2026-12-05 — Card Lab moved to `/onepiece/` with the existing deck converter
  retained. The published collection is sourced from the owner-provided
  Collectr export; unconfirmed purchase records stay in a separate review
  list and do not affect owned totals.

- 2026-11-13 — `/deck-converter/` also prepares a One Piece TCGplayer Mass Entry
  list with quantities, English card names and set codes, while retaining the
  OPTCGSim output. The offline card-name snapshot comes from OPlay's public
  English `/api/deck/cards` catalog (2,371 IDs at collection); it is not a live
  inventory feed. Unknown newer IDs remain visible with a warning, and users
  must confirm TCGplayer's matches and printings before buying. A collapsible
  preview helps inspect the shopping list before copying it. The PWA install
  cache now uses reload requests to avoid recaching old browser HTTP assets.

- 2026-11-12 — Added `/deck-converter/`, an offline-ready, client-only converter
  from OPlay deck links/codes to OPTCGSim's `<quantity>x<card ID>` text format.
  It implements OPlay's current bit-packed v2 codec and legacy v1 imports, checks
  v2 checksums before output, and keeps deck data on-device. The Rocks.D.Xebec
  OPlay/OPTCGSim pair is the primary regression fixture.

- 2026-10-29 — `/waps/` back navigation + flag repositioning: a Back button in
  drill/study/mock (read already had Prev) revisits answered questions — drill
  shows the graded state, mock lets you change the saved answer. The flag star
  moved next to the Next button with a "mark for review" caption beneath it.

- 2026-10-29 — `/waps/` flag-for-review: a ☆ button on every question (drill,
  study, mock, read) toggles it into a per-profile "flagged" folder, reviewed
  together from Study and unflagged one by one. Flag state exports/imports with
  the profile and survives progress reset.

- 2026-10-29 — `/waps/` UX additions: a Read/browse mode (flip the whole bank as
  a study guide with answer+explanation shown, untracked), a "Drill 20 weakest"
  spaced-review shortcut, and per-chapter item counts. Nav grew to 7 tabs.

- 2026-10-29 — `/waps/` bank expanded to 949 items (849 knowledge + 100 situational
  judgment), +415 from a second self-verifying generation pass (25 new per chapter,
  40 new scenarios). All new items were machine-validated: unique ids/questions, no
  duplicates vs the existing bank, balanced answer keys, and every knowledge
  citation resolving to the exact AFH 1 paragraph supporting the answer.

- 2026-10-29 — `/waps/` citation audit: all 534 answer keys verified correct
  against AFH 1 (0 wrong, 0 ambiguous), then corrected 76 legacy-item section
  references that pointed at wrong/renumbered sections (one item, the E-8/E-9
  grade ceiling, re-filed from ch 8 to ch 9 §9.2 where it actually lives; two
  glossary items given descriptive refs). Every knowledge citation now resolves
  to the exact paragraph that supports the answer.

- 2026-10-29 — Added the public `/waps/` SSgt PFE trainer as an offline-ready
  static PWA. Its 534-item bank is independently written from the public 1 Nov
  2024 AFH 1 and latest published SSgt catalog (474 knowledge, 60 situational
  judgment); it contains no recalled test content. Progress stays in browser
  localStorage, with explicit export/import. The mock reproduces the published
  60+20/100-point format, while drill and spaced repetition provide cited
  explanations. Re-check chapter scope when the 27E5 catalog publishes.
- 2026-10-29 — `/waps/` multi-user support: per-person profiles (create/switch/
  rename/delete) with isolated localStorage namespaces, so a whole shop can
  share the trainer without mixing progress. No backend or accounts; data
  remains on-device. Export/import stays per profile.
- 2026-09-24 — Public-site readiness: added a custom missing-page response,
  page-specific metadata, a sitemap, and plain-language terms. Static response
  headers now block framing and object embeds while retaining the site's
  existing inline scripts and styles; a stricter script/style CSP requires
  moving those assets out of HTML first. WellDoneBets terms describe points
  as non-redeemable, without assuming a legal entity or jurisdiction.

- 2026-09-05 — Empty-poll support: zero saved options deliberately disables the
  landing voting card; restoring options shows it again. Empty and unavailable
  remain distinct (an API error shows retry, not a disabled poll). The admin no
  longer injects a blank row or rejects zero options. Requires the corresponding
  Worker array-validation change; frontend alone cannot enable empty saves.
  Tested offline with mocked KV, without clearing or voting in the live poll.

- 2026-09-05 — Fixed automatic scrolling fighting mobile native pan: mobile
  pointercancel no longer resumes motion mid-swipe, and momentum scroll events
  extend the quiet period before resuming. Width-only resize handling avoids
  rebuilding the loop on height changes. Removed the pause button at the
  owner's request; hover/focus, hidden-tab and reduced-motion pauses remain.
  Added gesture-lifecycle regression tests (not a physical-device QA claim).

- 2026-09-05 — Owner explicitly prefers the continuously scrolling recent-title
  shelf. Restored it with a time-based animation loop, hover/focus/touch pauses,
  a persistent pause control for the current page, reduced-motion support,
  and hidden-tab/off-screen suspension. Loop copies are excluded from keyboard
  navigation and the accessibility tree. This supersedes the manual-only shelf
  decision below; retain the motion feature in future design passes.

- 2026-09-05 — Landing-page usability and reliability: added direct Plex access
  and setup shortcuts; labeled forms and keyboard-native voting; native theme
  dialog with focus restoration; contrast-aware palettes and narrow-layout
  fixes. Replaced the perpetual duplicated poster ticker with a manual shelf.
  API calls time out without automatically retrying writes, preserve the
  Worker's text/plain submit/vote responses, and reject HTML fallback pages.
  Preview data is explicitly labeled and never simulates a production success.
  Backend and casino behavior are unchanged. Run `node --test
  scripts/test-landing.mjs` plus `node scripts/check-landing-page.mjs` before
  publishing. Browser visual acceptance is not claimed by these static/unit
  checks.

- 2026-08-31 — plaid-bridge: update-mode re-link + item removal (AFCU re-auth
  incident). The owner's AFCU item went `attention` (~30-day token expiry;
  Plaid+institution-side, cannot be prevented). The re-link via plain
  connect/start created a NEW item (duplicate + 5th Trial slot — deleting items
  does NOT free slots). Fixes shipped (bridge `20260831-update-mode`, 180
  checks green): (1) `/admin/connect/start` now accepts `item_id` → true Plaid
  update-mode → re-auth refreshes the SAME item in place, no new slot; (2) new
  `POST /admin/items/remove` (revokes at Plaid + cascades item/account-keyed
  tables — holdings/investment_transactions/liabilities/recurring key on
  account_id, NOT item_id). Deployed on NAS (no git remote; container is the
  artifact; rollback `plaid-bridge-rollback-20260831`). Stale duplicate AFCU
  item removed via the new endpoint; 4 items live, one AFCU set, balances
  fresh. Watchdog: Hermes cron `plaid item attention monitor` (every 6h,
  `no_agent`, script `plaid-attention-check.sh`) pings the chat ONLY when an
  item flips to attention — catch expirations early; re-link via
  connect/start with item_id (update-mode).

- 2026-08-30 — Plex collection curation + media repairs (another agent; Hermes verified live). Removed 9 discovery collections (Newly Released, IMDb Top 250, TMDb Popular, Top Rated, Trending) and disabled recreation via Kometa `use_released/use_top/use_popular/use_trending: false`. Added Fast & Furious (2009) only. Franchise collections (Matrix, John Wick, Hunger Games, Spider-Man split, Bourne, Die Hard, Mad Max, Predator, X-Men, LEGO Marvel, Evil Dead, Enola Holmes, Ice Age, PAW Patrol) with franchise overrides so future titles auto-join. 19–20 Radarr downloads queued (Bourne Ultimatum .iso → 1080p replacement; Matrix Reloaded re-matched to TMDb 604). Live-verified: 176 collections (87/48/41), zero same-library duplicates, all discovery toggles off, Matrix trio matched, recovery snapshots present. Recovery: `apps/ix-apps/app_mounts/plex/config@pre-curation-20260830`, `tank/data/media/movies@pre-bourne-replace-20260830`, `/mnt/tank/apps/kometa/config.yml.bak-pre-curation-20260830`.

- 2026-08-29 — Sonarr authentication reset (Codex). After the Sonarr upgrade, the
  UI demanded login but no credentials were recoverable (password = one-way hash
  in `sonarr.db` Users table; config.xml had `AuthenticationMethod=Basic` and no
  Username/Password — Sonarr v4 moved credentials to SQLite). Codex reset via the
  authenticated `/api/v3/config/host` API: username `chanceweldon`, new password,
  `authenticationMethod=forms`, `authenticationRequired=enabled` (the old
  DisabledForLocalAddresses mode now requires an AllowedHosts entry post-upgrade;
  Enabled avoids a wildcard). Login verified 302 → session cookie → 200. Recovery
  backups: `config.xml.auth-reset-20260829-154610`, `sonarr.db.auth-reset-20260829-154610`
  in the app config dir. Do not change auth settings again unless Chance asks.

- 2026-08-25 — DNS architecture hardened after TrueNAS reboot outage. Root
  causes: (1) TrueNAS host DNS pointed at AdGuard (app on the same host) →
  circular boot dependency, several apps failed to start; (2) DHCP Option 6
  supplied only 10.0.0.162 → no client DNS redundancy; (3) Windows PC accepted
  the Tailscale 10.0.0.0/24 subnet route → LAN traffic to the NAS went via
  Tailscale (looked like a NAS network failure; NAS was healthy). Fixes: host
  DNS → 1.1.1.1/9.9.9.9 (permanent), DHCP Option 6 → 10.0.0.162,9.9.9.9, PC
  `tailscale set --accept-routes=false`. Unbound stays on 5353, Dnsmasq on
  5354. All 26 apps running; claims live-verified by Hermes. Prevention rules
  in HOMELAB-HANDOFF.md.

- 2026-08-14 — Homelab: built + deployed `plaid-bridge` (self-hosted Plaid
  finance bridge). Repo `/opt/data/workspace/plaid-bridge`; live TrueNAS custom
  app on 10.0.0.162:31013; Hermes read-only client `/opt/data/finance/fb.sh`.
  Security boundary: Hermes → read-only `/v1/finance/*` (X-Finance-Token) →
  bridge → Plaid; access tokens Fernet-encrypted at rest (master key in
  secrets dir, never in DB); `/admin/*` owner-only; webhooks JWT-verified.
  Blocked on Phase 1: Plaid dashboard `client_id` + sandbox secret
  (Vaultwarden-only handoff; mounted 0600 secrets). Two sandbox tests defined
  in SPEC.md: TEST A First Platypus `user_good`/`pass_good`/2FA 1234; TEST B
  returning-user seeded phone 415-555-0011 / OTP 123456 (real phone numbers do
  NOT work in sandbox; real phone → `user.phone_number` in Trial/Production).
  Ownership: Homelab thread only — the Finance profile must not modify this
  repo (handoff 2026-08-14). Full spec:
  `private-homelab/PLAID-BRIDGE-SPEC-2026-08-14.md` (+ vault `homelab/`).

- 2026-08-08 — Massive Radarr/Sonarr import-list cleanup. Replaced three
  unfiltered lists (IMDb Popular, IMDb Top 250, StevenLu) that were pulling
  pre-1975 junk and foreign films with four filtered lists: TMDb Popular,
  TMDb Trending (6.0+/100 votes), Trakt Popular Movies, and Trakt Popular
  Animation — all gated to 1975+. In Sonarr, deleted "Trakt Watched Weekly"
  (global unfiltered garbage magnet — Russian, Chinese, Filipino kids shows)
  and kept only Trakt Popular Shows (first season) and Trakt Anticipated
  (first season). Added 62 curated shows from an MDBList high-ratings list
  with 3-episode monitoring. 241 Sonarr exclusions from the bad list were
  removed after the list was deleted. Radarr went from 341→389, Sonarr
  stabilized at 151 series. Gotchas documented below; if a list has no
  language/genre filter, it WILL import non-English content. Plex Intro/Credit
  detection enabled on all libraries. AutoEmptyTrash ON. Resend newsletter
  ready to send from noreply@welldonestreams.com to 12 users.

  Key gotchas for future agents:
  - TMDb ListImport (listId mode, e.g. top-rated) ignores year filters and
    will dump every Best Picture winner from 1927. Use Popular/Trending instead.
  - Trakt "Watched Weekly" has NO language filter — avoid entirely.
  - Exclusions survive list deletion; remove them after deleting a bad list.
  - MDBList is blocked by Cloudflare from the NAS IP; use Trakt/TMDb lists.
  - MDBList API key (redacted; rotate if still active) — only usable
    from outside the NAS.

- 2026-08-08 — **Unresolved conflict with the Sonarr entry directly above.**
  That entry records deleting the Trakt "Watched Weekly" list outright ("avoid
  entirely"); the entry directly below records keeping chart lists 1/4/7 and
  constraining them with a genre whitelist. Both were written on 2026-08-08 by
  different agents and their relative order is not recorded. Do not act on
  either account without first reading the live Sonarr import-list state
  (`GET /api/v3/importlist`) and then amending whichever entry is wrong in
  place.

- 2026-08-08 — Root-caused and fixed a Sonarr reality-TV/foreign junk flood in
  the queue. The junk (Cake Toppers, I'm a Celebrity…Unpacked, Saving Lives in
  Cardiff, Wildfire 2025, Sunset Grove, Nian Lun, etc., each pulling full
  seasons) came from loose Trakt chart import lists, not from the user's
  curated MDBList. Key trap: a genre filter set on the MDBList website has **no
  effect** — Sonarr imports from Trakt's built-in Popular/Watched charts
  (`TraktPopularImport`), which only honor a genre whitelist set in the
  Sonarr list's own `genres` field. Fix applied via the Sonarr API: set a
  scripted+documentary+anime genre whitelist
  (`drama,comedy,crime,thriller,mystery,science-fiction,fantasy,horror,action,adventure,animation,anime,documentary,history,war,romance,superhero,family,biography`)
  on the three chart lists (ids 1 Popular, 4 Top-Watched-Monthly, 7
  Top-Watched-Weekly); this whitelist excludes reality/game-show/talk-show/news
  and is validated against Trakt on save (works on Watched charts too, despite
  the "Only for Popular Lists" help text). Deleted duplicate list id 8 (it was a
  second copy of id 7's Top-Watched-Weekly chart); could not retype it to a real
  Recommended list because Trakt's `/shows/recommended/weekly` endpoint returns
  500 for this account. The user's curated list is now wired in properly as a
  `TraktListImport` user list (id 6, `chanceweldon/top-tv-stricter-trakt`) and
  needs no genre field. Left `monitor` blank + the pilot-3 automation intact:
  verified the live queue is all legitimate pilot-3 grabs (≈35 curated shows ×3
  episodes, series-level unmonitored) plus intentionally full shows (Ted Lasso,
  One Piece) and a Hunter x Hunter auto-expand. **Security:** reading the Sonarr
  config over SSH is blocked by the agent safety classifier, so the user pasted
  the Sonarr API key into the session, and the Trakt OAuth access/refresh tokens
  surfaced in an import-list API response — recommend rotating the Sonarr API
  key (Settings → General) and re-authing Trakt. No credentials were written to
  Git. Radarr's queue was reviewed from a user paste (all 1080p, clean); its
  import lists were not audited (no Radarr key this session).

- 2026-07-31 — Off-box backup is now live: Backblaze B2 bucket
  `Homelab-critical-welldonestreams`, restic repo created with native
  `/usr/bin/restic` on TrueNAS (no container). Scope: `/mnt/tank/apps` +
  `/mnt/tank/photos` only; the ~10.7T media is deliberately excluded.
  Retention 7 daily / 4 weekly / 6 monthly via nightly cron.
  Repo password exists ONLY in Vaultwarden + paper — never in this repo.
  Verified 2026-08-08: 10 snapshots, 51.7 GB encrypted, 3,090 data packs,
  266 index files. B2 creds in /opt/data/.env on Hermes machine (synced
  from NAS /root/.b2-env). Two stale restic locks from Aug 1 cleaned.
  Restore test still pending — needs sudo on NAS.
  Also added vault-export docs (HOMELAB-KB, HERMES-CONFIG-DECISIONS,
  HERMES-COST-REPORT, RUNBOOK-ANIME-CONSOLIDATION, RUNBOOK-BACKUP-STRATEGY)
  for cross-agent review. Anime consolidation verified live: `anime/movies`
  and `anime/series` subdirs are gone; Sonarr root re-point + Plex trash
  still pending desk-side.

- 2026-07-29 — Built a private homelab knowledge layer into the existing
  `gpt-oss-hermes` Ollama derivative instead of fine-tuning or copying private
  topology into a cloud model. The local source records verified network flow,
  canonical services, storage mappings, media policy, monitoring, recovery
  gaps, and strict read-only/security rules without credentials. Because both
  Hermes surfaces already use the same Windows Ollama model through the
  `local` route, they receive the same knowledge with no extra TrueNAS RAM
  cost. Added `HERMES-AI-SETUP.md` as the sanitized cross-agent deployment,
  routing, validation, update, and recovery guide.

- 2026-07-29 — Made TrueNAS the canonical Hermes backend and attached Windows
  Hermes Desktop to it through the authenticated remote-gateway flow. The
  Windows app now displays TrueNAS sessions and uses the same built-in memory;
  the native Windows backend is retained only as a separate offline fallback.
  Added and validated matching `safe-homelab-operator` and
  `deepseek-claude-code` skills on both sides, installed Claude Code and a
  credential-free DeepSeek launcher on Windows, and added a local embedding
  model. Revalidated a complete TrueNAS-to-Windows Ollama turn over Tailscale.
  Declined a duplicate TrueNAS Ollama deployment after the Apps page showed
  only about 3 GiB of free host memory. DeepSeek V4 Flash is now the canonical
  Hermes main and automatic auxiliary model; Claude Code uses V4 Pro with Flash
  subagents. Live tests passed on both routes. The Windows credential is
  DPAPI-encrypted and the TrueNAS credential remains in Hermes's secret store;
  no key or private endpoint was written to Git.

- 2026-07-29 — Moved both Hermes installations to a private local-LLM route.
  Windows Ollama now serves a 64K-context `gpt-oss:20b` derivative as the
  default model; the existing Codex OAuth route remains available as a manual
  `cloud` alias. TrueNAS reaches that model only through the existing private
  Tailscale network, with no public listener or LAN firewall exception added.
  Direct validation kept the model fully GPU-resident on the RX 7800 XT,
  produced a valid structured tool call, and generated about 94 tokens/second.
  A full TrueNAS Hermes turn also completed locally with a 14.5K-token prompt.
  `deepseek-r1:14b` remains an optional reasoning alias because it split across
  CPU/GPU, ran at about 14 tokens/second, and failed the structured tool-call
  test. Local inference requires the desktop, Ollama, and Tailscale to be on;
  Ollama's normal idle unload releases VRAM before gaming.

- 2026-07-29 — Deployed Hermes Agent 0.19.0 on both TrueNAS and Windows. The
  TrueNAS community app runs an authenticated LAN dashboard and gateway with
  public webhook binding disabled; Windows has desktop/Start Menu shortcuts and
  a login-started gateway. Each installation has its own OpenAI Codex OAuth
  session, uses `gpt-5.6-sol`, and passed a live response test. No paid API keys
  or Claude backend were enabled. Rotated the dashboard credential after its
  initial value appeared in automation output and saved the replacement in the
  user's browser password manager; no credential was committed.

- 2026-07-29 — Homepage's Seerr/Requests widget was returning HTTP 403 because
  its environment credential no longer matched Seerr's active API key. Rotated
  that credential, synchronized the Homepage deployment and Seerr settings,
  recreated only Homepage, and verified the request-count endpoint returns
  HTTP 200. The credential remains an environment reference in
  `services.yaml`; no secret was added to this repository.

- 2026-07-28 — Plex overnight maintenance: retained the existing 2:00–5:00 AM
  maintenance window and its database backup, database optimization, bundle and
  cache cleanup, and metadata refresh tasks. Seek-preview and chapter thumbnails
  are now generated only during that window, preserving timeline and chapter
  browsing without competing with daytime use. Intro and credit markers remain
  scheduled overnight. Ad markers, voice activity data, and extensive analysis
  remain disabled. AutoEmptyTrash was turned ON 2026-08-08 so Plex
  automatically cleans up content deleted by Radarr/Sonarr. Intro and credit
  detection are also now enabled on all three libraries and run during the
  overnight window.

- 2026-07-28 — Anime storage and Plex were consolidated at the user's request.
  After a clean copy comparison, the old Anime movie and series child datasets
  (and their snapshots) were removed; ordinary Movies and TV Shows were not
  modified. Sonarr's 11 affected series were moved to the unified root through
  its local API, with a database backup made first. The remaining anime film
  was moved to Movies and Radarr updated accordingly. Plex was reduced to
  exactly Movies, TV Shows, and Anime; Anime is a normal TV Shows library, not
  the short-lived mixed Other Videos workaround. Kometa's Anime mapping was
  restored and the obsolete Anime Movies mapping remains removed. The parent
  media snapshot remains relevant to the separate regular movie-orphan cleanup,
  but no longer represents an Anime rollback point.

- 2026-07-28 — Renewals: extended the self-hosted app's billing model with a
  `Custom months` cycle (1–120 months). It now stores the selected interval,
  displays it on the renewal card, and annualizes the price correctly instead
  of treating every nonstandard interval as yearly. Added only statement-backed
  recurring records to the live tracker; existing entries were de-duplicated.
  Cards now show the renewal cadence and charge followed by the calculated
  monthly average. The backend persists both custom intervals and lifetime
  purchase dates; lifetime purchases are excluded from both the UI and
  `/api/next` totals while their on-card monthly average falls over time from
  the original purchase amount.
  The bulk editor was patched to preserve custom interval values as well, after
  the initial version exposed a lost-interval regression during verification.
  A historical payment is not proof that a bill remains active: one closed
  payment was removed immediately after the user confirmed its status.
  Transfers, loan payments, utility usage, ordinary purchases, and ambiguous
  repeat merchants were deliberately excluded. No statement exports or
  financial identifiers were copied into this public repository.

- 2026-07-28 — AdGuard Home: verified local DNS forwarding through OPNsense
  (`10.0.0.1:5353`), DNSSEC, and the current managed blocklists. Tuned only
  the cache: raised it from 4 MB to 32 MB and enabled optimistic caching. This
  reduces repeat local-name lookups without changing rewrites, upstreams,
  filters, or client access. Filter protection remains enabled and all active
  lists had updated successfully the same day.

- 2026-07-28 — Plex: corrected an unsafe database-cache setting. The requested
  50,000 MB cache exceeded both the TrueNAS host's 15 GB RAM and Plex's 4 GB
  container limit while the host had under 1 GB available. Set it to 512 MB,
  retained enabled Intel hardware transcoding, moved intro/credit detection to
  the overnight maintenance window, and disabled ad detection, chapter-preview
  generation, and deep media analysis. Intro/credit detection and auto-trash
  were later enabled on 2026-08-08. This keeps
  playback responsive and protects library metadata from a transient mount
  issue without changing media files.

- 2026-07-28 — Homelab: replaced the previously fragmented Sonarr/Radarr
  quality-profile setup with one intentional policy in each app, at the user's
  request: `1080p with 720p Fallback`. It is assigned to all 92 series and 361
  movies, the one Sonarr and six Radarr import lists, and all 114 Radarr
  collection rules; the old selectors were removed only after those references
  moved. This is deliberately more than renaming profiles: automatic list and
  collection additions must inherit the same policy or the library drifts back
  to old settings. It allows normal 720p/1080p HDTV, WEB, and Blu-ray releases,
  retains the managed safety custom formats, allows upgrades, and excludes
  2160p and Remux qualities. Existing media was left untouched.
  The immediate Black Clover failure was thereby resolved: the old WEB-only
  Sonarr profile rejected otherwise-valid 1080p HDTV anime releases. A real
  episode-170 search then sent a valid release to NZBGet; only a small
  follow-up search batch was used, rather than repeating the rate-limit-prone
  full-series search. DOGnzb remains intentionally removed after repeated
  rate-limit failures.

- 2026-07-28 — Homelab: verified the media-import hardlink constraint before
  treating it as a defect. `zfs list -r -o name,mountpoint tank/data` confirms
  `tank/data/usenet` and `tank/data/media` are separate ZFS datasets. Hardlinks
  cannot cross a dataset boundary, so Sonarr/Radarr imports from the completed
  Usenet area are copies under the current design. Added the fact and a
  deliberate future migration decision to Phase 5 of `HOMELAB-GAMEPLAN.md`;
  no media, dataset, application, or path configuration was changed.

- 2026-07-27 — Homelab: added a Recyclarr tile to Homepage's Automation group,
  but **not** the way it was proposed. Another agent supplied a snippet with
  `href: https://recyclarr.welldonestreams.com`. That hostname is NXDOMAIN
  (verified against AdGuard), has no NPM proxy host, and could not have one:
  Recyclarr is a scheduled CLI container that exposes **no ports at all**
  (`docker inspect` shows no `ExposedPorts`). The snippet would have produced a
  permanently dead tile, and following it further would have meant creating a
  proxy host for a backend that does not exist.
  Durable point beyond this one tile: `*.welldonestreams.com` naming has been
  applied so consistently to this stack that a nonexistent name reads as
  plausible. Confirm a service actually serves HTTP before giving it a
  hostname — the trusted-name list in `HOMELAB-GAMEPLAN.md` is the set that
  does, and Recyclarr is deliberately absent from it.
  The tile points at `https://recyclarr.dev` instead, matching how Trakt/TMDb
  are handled — a reference destination that loads, rather than a LAN link that
  404s. Config backed up to
  `services.yaml.bak-before-recyclarr-20260727`; Homepage hot-reloaded it with
  no restart and the entry is live in `/api/services`.

- 2026-07-27 — Homelab: audit finding 8 (dead SNMP Trap alert route) closed —
  **the user disabled SNMP.** Durable lesson, and it is the opposite of what
  the docs briefly said: an agent safety guard blocked the unattended disable
  on 2026-07-26 because it reduces alerting, the item was left for a human,
  and the human did it a day later. The guard worked exactly as designed.
  Recording that because the interim reading was that the finding had been a
  false alarm and the guard had protected a no-op — wrong on both counts, and
  a future agent drawing that conclusion would learn to distrust both the
  audit findings and the guards.
  How the wrong reading happened is the transferable part. Codex's live review
  (commit `966dab9`) observed only the enabled E-Mail alert service and
  correctly recorded the observation, but inferred from it that the earlier
  "SNMP Trap enabled" claims had been mistaken. The state had simply *changed*
  between the two observations, via a user action neither agent saw. **A
  disappeared finding is more often a fixed finding than a false one** — check
  whether someone acted before concluding the earlier reading was wrong.
  Bookkeeping fixed alongside: that commit recorded its correction only as a
  new "Verified health" bullet, leaving three contradicting claims live in
  `HOMELAB-HANDOFF.md` (now amended in place per the stale-contradiction
  rule), and appended its `WORKLOG.md` entry below `## Entry template` at the
  bottom of the file, which the file's own header explicitly forbids (moved to
  the top of `## Entries

- 2026-12-06 - Reconciled concurrent Card Lab fixes while preserving both histories.
  Product mappings are rebuilt from verified matches (3,026 of 4,715 rows),
  with stale IDs removed. Downloads validate before entering the cache and
  support Windows and Linux. Imports preserve printing uncertainty and remain
  transactional; ownership remains aggregated by playable card code.`).

- 2026-07-27 — Homelab: measured the disputed 1080p orphan count on the box.
  **8 files remain, so both documents were wrong** — the handoff claimed all
  49 were still on disk, the gameplan claimed all 49 were deleted, and the
  deletion had actually run against ~41 of them and stopped short. Durable
  lesson, worth more than the number: when two agent-written documents
  disagree about physical state, the answer is usually a third thing, and
  neither is worth trusting even as a starting guess. The verification-first
  structure added earlier the same day is what surfaced it; a coin-flip
  between the two claims would have been wrong either way. Consequence
  recorded in the handoff: the `pre-1080p-standardize-20260726` snapshot must
  **not** be destroyed on the ~2026-08-09 expiry assumption while the count is
  non-zero — it is still the rollback for an unfinished purge, not dead weight
  holding 1.4 TB.

- 2026-07-27 — Homelab docs: reconciled a contradiction that could have cost
  1.4 TB, and recorded three verified facts. Durable reasoning:
  `HOMELAB-HANDOFF.md` said the 1080p orphan files were still on disk awaiting
  a human delete; `HOMELAB-GAMEPLAN.md`, written later the same session, said
  they were already deleted and only snapshot-held. Both described the same
  49 files / 1.42 TB. An agent reading the handoff first would have re-run a
  completed bulk media deletion. **Structural fix, not just a text fix:** the
  handoff is now the single source of truth for that operation and the
  gameplan is forbidden from restating on-disk status — one operation's state
  living in three sections across two files is what allowed the drift, and the
  same shape will cause it again. The status is written as a live verification
  command with both branches spelled out, because neither document could be
  trusted to know the answer.
  `/tmp/orphans.py` was promoted to `scripts/orphans.py` in this repo. The
  punch list depended on a script in `/tmp` — one reboot from gone — with a
  recovery pointer to a script that was never actually in the handoff. It is
  read-only by design and takes `RADARR_KEY` from the environment, since
  deleting user media is correctly a human action and the key must never be
  committed.
  Verified facts recorded: `tank`'s first-ever scrub finished clean
  (`0B repaired`, 0 errors, 10.7 TB) — the top-priority open risk is closed;
  a UPS **is** physically installed, correcting "no UPS" (that reading came
  from an empty `ups.config`, which only proves TrueNAS isn't reading the
  battery — the remaining gap is graceful shutdown, not hardware); and
  OPNsense SSH is confirmed disabled.
  Also promoted the audit's `midclt call ssh.config` lesson from a buried
  finding to a standing `AGENTS.md` security rule. It leaked private SSH host
  keys into a transcript, and "query specific fields, not whole config
  objects" generalizes past that one call — same category as the phone-number
  incident, so it belongs where agents actually read it.
  Stripped a UTF-8 BOM from `HOMELAB-GAMEPLAN.md` (PowerShell
  `Out-File -Encoding utf8` adds one; use `utf8NoBOM`). Same class of
  invisible-character bug as the U+2060 that got mobile uploads banned.

- 2026-07-26 — Homelab: standardized the library on 1080p (Radarr; Sonarr was
  already correct). Full state and the one unfinished step are in
  `HOMELAB-HANDOFF.md` under "1080p standardization". Durable reasoning:
  Moving movies to a 1080p profile is **not sufficient on its own** — Radarr
  ranks Remux/2160p *above* Bluray-1080p and never downgrades, so those
  files show as cutoff-*met* and are silently left alone. Confirmed
  empirically: after reassigning all 336 movies to profile 7, cutoff-unmet
  returned 106 and every one was a movie with no file at all. Reaching
  "strictly 1080p" therefore requires deleting the higher-tier files so
  Radarr re-grabs within profile. Anyone revisiting this should not expect
  a profile change alone to do anything to existing 4K/Remux media.
  Second trap, worth knowing before trusting the API: `DELETE
  /api/v3/moviefile/bulk` returned HTTP 200 and removed the database
  records, but **left every file on disk**. The library looked clean from
  Radarr's side while 2.28 TB of orphans remained in the movie folders.
  Always verify on-disk state after that endpoint rather than trusting the
  response code.
  A recursive `tank/data/media@pre-1080p-standardize-20260726` snapshot was
  taken before any deletion, deliberately converting an irreversible media
  purge into a reversible one — the established pre-work-snapshot pattern in
  this homelab, and the reason the unfinished cleanup is safe to leave
  pending rather than urgent.

- 2026-07-26 — Homelab: acted on the audit below. Full change list is in
  `HOMELAB-HANDOFF.md` under "2026-07-26 — Audit remediation"; the durable
  reasoning that the diff won't show:
  The `apps`-pool fix is deliberately **local replication to `tank`, not a
  second snapshot task**. Snapshots on a single-disk pool are worthless
  against that disk dying, which was the actual risk — so the value is in
  the copy landing on raidz2, and a snapshot task alone would have looked
  like a fix without being one.
  Radarr's BR-DISK fix was applied at **two layers on purpose**: import
  lists repointed to the Recyclarr-managed profile 7 (fixes new additions),
  *and* BR-DISK scored -10000 across profiles 1-6 (fixes the 332 movies
  already assigned to the old profiles). Doing only the first would have
  left the existing library still able to grab discs. Note that Radarr's
  BR-DISK custom format is a title-regex heuristic — it caught 26 items but
  is not a guarantee, so full-disc releases can still slip through under a
  mis-parsed quality.
  ARC was capped at 8 GB rather than left unset because this box is a
  15.4 GB N100 with **no swap**; an unbounded ARC plus ~9 GB of containers
  is how you get an OOM kill instead of cache eviction. Swap was
  deliberately *not* added — swapfiles on ZFS risk deadlock, so capping ARC
  is the correct lever here.
  SSH password auth was disabled only after verifying key auth works; the
  TrueNAS web shell is the documented fallback if a client ever loses keys.

- 2026-07-26 — Homelab: ran a full read-only audit of the TrueNAS box and
  cross-checked it against these documents. Findings recorded in
  `HOMELAB-HANDOFF.md` under "2026-07-26 — Full system audit"; nothing was
  changed on the system. Durable intent worth keeping out of that list:
  the audit was prompted by wanting an optimization pass, but what it
  actually surfaced were three data-durability gaps that outrank any new
  app — `tank`/`apps` have never been scrubbed, the single-NVMe `apps` pool
  holds three Postgres databases with no redundancy *and* no periodic
  snapshot task, and there is still no off-box backup. Treat those as
  blocking before installing anything else.
  Two documentation claims were corrected in place rather than appended to,
  per this repo's stale-contradiction rule: "TrueNAS has enabled SNMP" (the
  SNMP *service* is stopped; only the SNMP Trap *alert service* is on, so
  those alerts silently go nowhere) and "pool scrub tasks remain enabled"
  (enabled, but never actually run on `tank` or `apps`).
  Also recorded the hardware baseline for the first time — Intel N100, 4
  cores, 15.4 GB RAM, no swap — because several findings (memory headroom,
  ARC sizing, Immich lacking QuickSync passthrough) only make sense with
  that context, and no prior document stated it.

- 2026-07-26 — Homelab: deployed Paperless-ngx (document management/OCR) via
  TrueNAS's middleware API directly (`midclt call app.create`), not the Apps
  UI or raw `docker compose` — scripted equivalent of the UI flow, still
  fully middleware-tracked (shows in Installed Apps, covered by ZFS
  snapshots). Used the community catalog app (`paperless-ngx` 1.6.37 /
  app 3.0.2), which bundles Postgres 18, Redis (Valkey), Tika, and
  Gotenberg — no separate custom-compose stack needed. Pre-work recursive
  snapshot `tank/apps@pre-paperless-20260726`. Dataset
  `tank/apps/paperless` with host-path storage for `data/`, `media/`,
  `consume/` (standard `Group-apps`/`truenas_admin` ACL); `trash` and
  Postgres data use ixVolumes. DB/Redis/Django-secret-key values were
  generated server-side and never left the TrueNAS host. Web UI on
  `10.0.0.162:30070`.
  Hit two issues getting it reachable at `https://paperless.welldonestreams.com`:
  (1) the NPM proxy host's Forward Host was mistyped as `10.0.0.1`
  (OPNsense) instead of `10.0.0.162` (TrueNAS) — found by reading NPM's
  sqlite `proxy_host` table read-only, fixed in the NPM UI; (2) Django CSRF
  verification failed behind the reverse proxy until `PAPERLESS_URL` (and
  `PAPERLESS_CSRF_TRUSTED_ORIGINS`) were added via the app's
  `additional_envs` config and applied with `app.update` — the catalog
  app's schema has no dedicated field for this, so it has to go through
  `additional_envs` for any Paperless instance deployed this way.
  Admin bootstrap password was rotated by the user immediately after first
  login, as intended.
  Still open: Homepage tile, Kuma monitor, and the consume-folder SMB
  share vs. API-token decision from the original deploy brief.

- 2026-07-26 — Homelab: consolidated Beszel to a single hub. TrueNAS Apps had
  spun up a second hub (`ix-beszel-hub-beszel-1`, port 30333, middleware-
  managed) alongside the original raw `docker compose up -d` hub (`beszel`,
  port 8090, dataset `tank/apps/beszel`) — both had empty "No systems found"
  databases, so this was pure consolidation, not data migration. Kept the
  TrueNAS-Apps-managed hub since it survives upgrades cleanly; the old raw
  hub container is gone (removed outside this session, likely a manual
  `docker compose down` — its compose file at
  `/mnt/tank/apps/beszel/docker-compose.yml` is now stale reference only,
  left on disk). Deployed a fresh `beszel-agent` container on the TrueNAS
  host (`~/beszel-agent/docker-compose.yml`, host network, port 45876)
  registered against the new hub via a per-system public key/token pair
  generated from its "Add System" dialog (not reproduced here — treat as a
  credential-shaped string, same discipline as the phone-number redaction
  rule below). Repointed NPM's existing `beszel.welldonestreams.com` proxy
  host from `10.0.0.162:8090` to `10.0.0.162:30333`, keeping the existing
  cert and `LAN Only` access list. Verified `https://beszel.welldonestreams.com`
  returns HTTP 200 against the new hub. Homepage's `services.yaml` beszel
  widget already referenced the domain rather than a raw port, so it needed
  no change.

- 2026-07-26 — Docs/security, closing this incident: filed a GitHub Support
  ticket (via the Support Virtual Assistant flow, category "cached dangling
  commit removal") requesting a purge of cached views for the four dangling
  commits that showed the leaked phone number after the `git filter-repo`
  history rewrite: `3760f78`, `988d446`, `fbab899`, `33bc3b6`. Confirmed no
  forks of this repository exist and none of the four commits are referenced
  by any pull request, so this ticket covers every remaining known exposure
  surface GitHub controls. Ticket was accepted; no fixed SLA given. Also
  added a direct note in `AGENTS.md`'s Security section asking Codex to
  purge the number from any of its own resources outside this git repo
  (session memory, cached context, logs) — the git-level fix and the
  Support ticket only reach what's inside this repository.
  **Status: fully resolved.** GitHub Support confirmed the same day
  (2026-07-26, ~20:11 UTC) — cache clearance was run, all four dangling
  commit URLs now return 404, ticket marked Solved. Nothing further to do
  on this incident.

- 2026-07-26 — Docs/security: added a phone-number regex check to
  `.githooks/pre-commit` that blocks any commit staging content with `+1`
  followed by a 10-digit US number (with or without common separators), or
  the specific known-leaked digits. Rationale: two independent incidents on
  this public repo already, both from pasted third-party session content
  (a DeepSeek dump on 2026-07-25 and a Codex paste on 2026-07-26), where
  the phone number was not caught before push. Documenting the risk in
  `AGENTS.md` was not enough — this makes it a hard check, not a hopeful
  norm. Bypassable with `--no-verify` when there's a legitimate need to
  commit an example phone-shaped string.

- 2026-07-26 — Docs: corrected the SHA in the "phone-number exposure in
  git history" security flag entry below. Exposure is real — the leaked
  phone number appears four times in commit `3760f78` ("Revise WORKLOG
  with latest monitoring updates"), not commit `e59be91` as originally
  recorded. Verified by fetching both commits' `.diff` directly from
  github.com. Underlying content is the July 25 DeepSeek session summary
  that was cleaned out of the working tree the same day; the cleanup did
  not touch history.

- 2026-07-26 — Homelab: diagnosed and fixed Plex playback failing on the
  user's iPhone and TV over LAN wifi (works on PC over wifi and on
  cellular). Root cause was TrueNAS's Plex app running in Docker bridge
  mode (`ix-plex_default`) with only `32400/tcp` published to the host —
  GDM/broadcast discovery ports (`1900/udp`, `32410/udp`,
  `32412-32414/udp`, `32469/tcp`) never reached the LAN, so native Plex
  apps couldn't discover the server locally while browsers (which bypass
  GDM and hit `plex.welldonestreams.com` directly through NPM) and
  cellular (which skips LAN discovery entirely) both worked. Fix: enable
  Host Network in the TrueNAS Plex app's Networking config. Verified via
  `ss -tulnp` that Plex now binds `32400/tcp` and the GDM UDP ports
  directly on the host, and playback confirmed on iPhone wifi via the
  native app afterward. Full diagnosis chain — including five ruled-out
  theories worth naming so a future session doesn't repeat them — is in
  `HOMELAB-HANDOFF.md`. One durable side artifact: an AdGuard custom
  filter rule `||steak^` was added during diagnosis after finding real
  20-second DNS timeouts on DNS-SD queries under the OPNsense local
  domain `steak.`. That rule was not the fix here (`plex.welldonestreams.com`
  resolves via instant AdGuard rewrite, not through that upstream path),
  but it's a legitimate keep — those timeouts were unrelated dead weight
  slowing other queries.

- 2026-07-26 — **Security flag, unresolved, needs the user's decision:** a
  Codex commit pushed to `origin/main` (SHA `3760f78`, "Revise WORKLOG with
  latest monitoring updates" — **SHA corrected from an earlier version of
  this entry, which mis-attributed the leak to `e59be91`; verified by
  fetching both commits' diffs**) contained the user's phone number in
  cleartext **four times** inside a pasted DeepSeek session summary. This
  repo is public. The working-tree content has been cleaned up in later
  commits, but **the number is still visible in that commit's diff in git
  history on GitHub** — removing it from the working tree does not remove
  it from history. This is a repeat of an incident already documented
  elsewhere in this file (the July 25 Kuma/Signal cleanup entry, "leaked
  the user's phone number three times into a public repo") — same
  underlying DeepSeek dump, same leak, caught after push not before.
  Deliberately not force-pushed or history-rewritten by an agent — that's
  a destructive, hard-to-reverse operation on shared history that needs
  the user's explicit go-ahead. If the user wants it actually scrubbed:
  `git filter-repo --replace-text` targeting that one string, followed by
  a force-push and everyone re-cloning, would do it — but decide with the
  user first, and consider whether the number itself needs to be treated
  as compromised regardless (e.g. if it is not solely a Signal-relay
  burner number).
- 2026-07-26 — Homelab (user + Codex, earlier in the night than the entries
  below): finished the two remaining Phase 2 Kuma items — monitor
  dependencies configured (DNS/ping monitors as parents for hostname
  monitors) and the two ~50%-uptime monitors fixed, confirmed via 3 Signal
  notification test attempts before it worked as expected. Also added
  monitors for `mail-archiver.welldonestreams.com` and raw-IP checks on
  Tautulli/NPM. Not independently re-verified by Claude this session (no
  Kuma login available); treat as user-reported until someone with console
  access confirms the monitor list directly.
  Separately, the user attempted setting up Actual Budget by manually
  importing bank CSVs, but the resulting balances didn't match after
  import. Considering paying a one-time $1.50 for SimpleFin to do the
  initial import correctly, then handle ongoing updates via manual CSV
  uploads after that. Also asked for the Actual Budget hostname to change
  from `actual.welldonestreams.com` to `budget.welldonestreams.com` — done,
  see the rename entry below.
- 2026-07-26 — Homelab: deployed Beszel (host + container metrics dashboard)
  per `HOMELAB-GAMEPLAN.md` Phase 7's pre-approved "after uptime monitoring
  is stable" recommendation. Dataset `tank/apps/beszel` (standard ACL), hub
  container `beszel` (port 8090, data at `hub_data`) and agent container
  `beszel-agent` (host network, read-only Docker socket mount, data at
  `agent_data`). **Deployed via plain `docker compose up -d` over SSH, not
  the TrueNAS Apps UI** — the TrueNAS web session had expired and this was
  done late at night without prompting the user, so it won't appear in
  TrueNAS's Installed Apps list or get middleware-managed updates/backups
  the way Kuma/Tailscale/etc. do. Redeploying it through Apps -> Discover
  Apps -> Custom App with the same compose content (saved at
  `/mnt/tank/apps/beszel/docker-compose.yml`) would bring it under normal
  management if that's wanted later; not done here to avoid touching
  TrueNAS's app database without being able to verify the result end to end.
  Added AdGuard rewrite + NPM proxy host (`beszel.welldonestreams.com` ->
  `10.0.0.162:8090`, wildcard cert, LAN Only, matching every other internal
  name) and a Homepage tile with the widget wired to
  `{{HOMEPAGE_VAR_BESZEL_USER}}`/`{{HOMEPAGE_VAR_BESZEL_PASS}}`. Verified
  `https://beszel.welldonestreams.com` returns HTTP 200.
  **Not done — needs the user:** create the hub's first admin account at
  that URL, then Add System for the TrueNAS host to get a real TOKEN/KEY,
  edit those two placeholder values in
  `/mnt/tank/apps/beszel/docker-compose.yml`, and run
  `docker compose up -d --force-recreate beszel-agent` (it's currently
  stopped, not crash-looping, to avoid pointless log noise overnight). Also
  add the real `HOMEPAGE_VAR_BESZEL_USER`/`_PASS` env vars to Homepage's
  TrueNAS app config once the account exists, same pattern as every other
  Homepage credential. None of this involved the agent creating or knowing
  any account password — consistent with the credential boundary held all
  session (sudo password, Tailscale auth key, Tailscale API token).
- 2026-07-26 — Casino: `HOMELAB-GAMEPLAN.md`'s "non-homelab open work" note
  claimed the Worker already supported craps field/place/prop bets and only
  the frontend was missing. Checked the actual `welldonestreams-worker` repo
  (main and its only other branch) and found that claim was false — only
  Pass Line existed. Built both sides: added `betType`/`number` handling to
  the Worker's craps case (field 1:1 with 2:1/3:1 on 2/12, place bets at
  standard 9:5/7:5/7:6 odds, props at 30:1/15:1), merged as
  `welldonestreams-worker#2`, then built the matching `casino.html`/
  `js/games/craps.js` bet-type picker and committed it here. Not verified in
  a live browser this session — worth a smoke test of each new bet type
  before trusting it fully.
- 2026-07-26 — Homelab: renamed the Actual Budget hostname from
  `actual.welldonestreams.com` to `budget.welldonestreams.com` per user
  request. Updated the AdGuard Home DNS rewrite and the NPM proxy host
  (domain swapped in place, same backend `10.0.0.162:31012`, same wildcard
  cert — no new certificate needed). Verified `budget.welldonestreams.com`
  returns HTTP 200 and `actual.welldonestreams.com` now correctly fails to
  resolve. Updated hostname-list references in `HOMELAB-GAMEPLAN.md` and
  `HOMELAB-HANDOFF.md`; left the historical narrative entries describing the
  original 2026-07-25 rollout intact with an added rename note rather than
  rewriting history. **Not done:** the Uptime Kuma monitor still targets the
  old `actual.welldonestreams.com` hostname and will start failing health
  checks — Kuma requires its own login this session didn't have credentials
  for, so the monitor's URL needs updating by hand (Settings on the
  `actual.welldonestreams.com` monitor → change target to
  `https://budget.welldonestreams.com`).
- 2026-07-26 — Homelab: added Uptime Kuma, Tailscale, and Actual Budget tiles
  to Homepage's `/mnt/tank/apps/homepage/services.yaml` (Infrastructure
  group), matching the existing `HOMEPAGE_VAR_*` secret-reference pattern.
  Uptime Kuma is a plain link (no Kuma status-page slug exists yet, and Kuma
  "does not yet have a full API" per its own Homepage widget docs, so no
  live-stats widget was possible without one). Tailscale uses Homepage's
  official `tailscale` widget (`deviceid: nzXB3KcLVg11CNTRL` originally,
  a non-secret stable identifier, plus `{{HOMEPAGE_VAR_TAILSCALE_KEY}}` for
  the actual API access token, which the user added themselves as a new
  Homepage environment variable — not typed in by the agent). Verified live
  after a Homepage container restart: the Tailscale tile renders real device
  data (address, last-seen, key-expiry countdown). 2026-08-05: that deviceid
  went stale after the Tailscale node was recreated (custom app → official
  catalog app migration); widget updated to `deviceid: 7164212265981532`.
- 2026-07-26 — Homelab: deployed Tailscale as a subnet router on TrueNAS
  (container `tailscale`, dataset `tank/apps/tailscale`, advertising
  `10.0.0.0/24`), per a user-authored deployment brief now saved at
  `TAILSCALE-DEPLOY.md` (not committed — contains no secrets but is
  session-scratch in intent). Pre-work snapshot `apps@pre-tailscale-20260725`
  taken first. The brief's ACL command was wrong for this host's
  `nfs4xdr_setfacl` (0.3.3): its `-m` flag does an in-place single-ACE swap,
  not "set ACL" — used `-s` instead, which is the correct flag for a fresh
  dataset. `truenas_admin` had no working sudo automation path (interactive
  TTY password required on every call, blocking non-interactive SSH
  entirely); the user added passwordless sudo for that account themselves
  after being walked through it — the agent did not see or type the sudo
  password, consistent with never handling account credentials directly.
  Container is authenticated and running. **Not yet complete as of this
  writing:** the `10.0.0.0/24` subnet route is advertised but has not been
  approved in the Tailscale admin console — confirmed by checking both a
  Windows peer's and the container's own `PrimaryRoutes` (both empty) after
  the user believed it was done. Split DNS and a genuine off-LAN
  verification are also still open. See the 2026-07-26 section in
  `HOMELAB-HANDOFF.md` for full detail and the exact remaining steps.
- 2026-07-25 — Docs: rewrote `HOMELAB-GAMEPLAN.md` around a new "What to do
  next, in order" punch list so the user has one flat, prioritized view
  instead of needing to scan every phase for open checkboxes. Reordered by
  effort/urgency: quick checks first (TrueNAS test email, Sonarr/Elio queue
  items), then the two ~50%-uptime Kuma monitors and dependency setup, then
  the off-box backup provider decision (flagged as time-sensitive — the
  user's own first-week-of-August target is about a week out), then the
  remaining media-automation and network items, then non-homelab work.
  Corrected the Phase 5 Recyclarr item: `HOMELAB-HANDOFF.md` already records
  a successful manual sync with no material changes, so the only remaining
  step is turning on the schedule, not re-running the preconditions.

- 2026-07-25 — Docs: found the same stale "recovery notification not yet
  tested" contradiction also survived in `HOMELAB-HANDOFF.md` (two spots:
  the Open Kuma follow-ups list and the Intentional follow-ups summary),
  even though that same file's own Signal channel note says it was already
  confirmed by stopping and restarting an app. Amended both in place.

- 2026-07-25 — Docs: fetched origin and found Codex had already pushed 4
  commits reformatting `HOMELAB-GAMEPLAN.md`/`HOMELAB-HANDOFF.md`/`WORKLOG.md`
  (fast-forwarded locally, no conflicts). The local working tree separately
  still had the user's original raw Kuma/Signal scratch notes appended to
  `HOMELAB-GAMEPLAN.md`, already superseded by that reformat, so it was
  stashed and dropped rather than reapplied. One real gap remained: the
  reformatted Phase 2 open items still listed the Signal recovery
  notification test as not performed, but both the user's raw notes and
  Codex's own worklog entry below confirm it was tested (stop/restart an app,
  DOWN and UP both received). Checked that item off to remove the
  contradiction.

- 2026-07-25 — Homelab: deployed Uptime Kuma with 24 monitors and wired up a
  three-tier alerting design. Signal via a local `bbernhard/signal-cli-rest-api`
  container on `10.0.0.162:9922` (MODE=normal) is the primary channel — it's
  the only path that doesn't share a Gmail/WAN dependency with everything else.
  Gmail SMTP is the secondary channel. The T-Mobile email-to-SMS gateway was
  attempted and abandoned as unreliable; if SMS ever becomes necessary,
  Twilio/ClickSend rather than a carrier gateway. UptimeRobot free tier
  monitors `welldonestreams.com` and `requests.welldonestreams.com` from
  off-site as the required external watcher. Kuma sits behind NPM at
  `kuma.welldonestreams.com` with the wildcard cert and LAN Only access list.
  DOWN and UP alerts on Signal were confirmed by stopping and restarting an
  app. Phone number was intentionally not committed to this public repo.

- 2026-07-25 — Homelab: cleaned up `HOMELAB-GAMEPLAN.md` by merging the
  night's Kuma/Signal work into Phase 2 as checked items and removing the raw
  "delete below and reformat" scratchpad and a DeepSeek-generated session
  summary that had been appended below the definition of done. The DeepSeek
  summary contradicted the user's own notes on two points (Signal REST mode,
  and whether the T-Mobile SMS gateway worked) and leaked the user's phone
  number three times into a public repo. Kept only what was independently
  confirmed. Recorded the two remaining Phase 2 opens: monitor dependencies
  are not set up, and two monitors (`home.welldonestreams.com` DNS-type and
  the raw `tautulli` IP monitor) are sitting at ~50% uptime and need to be
  either fixed or removed.

- 2026-07-25 — Docs: corrected two stale contradictions in
  `HOMELAB-HANDOFF.md` that could cause an agent to redo finished work. The
  "wildcard certificate is required" note and the "`actual.welldonestreams.com`
  returns NXDOMAIN" gap were both already resolved elsewhere in the same file
  but had been left standing. Both are now struck through and marked RESOLVED
  in place. Convention going forward: when an item is resolved, amend the
  original claim rather than appending a contradicting one below it.

- 2026-07-25 — Homelab: reworked the Phase 2 Uptime Kuma plan in
  `HOMELAB-GAMEPLAN.md`. The original plan ran Kuma on `10.0.0.162` and
  monitored ~14 services that all live on `10.0.0.162`, resolved through
  AdGuard which is also on `10.0.0.162` — so it could not have alerted on a
  NAS, DNS, or WAN outage, and both notification channels shared one Gmail SMTP
  dependency that also fails when the WAN is down. Added a required external
  watcher (free tier, off-site), monitor dependencies to suppress alert
  storms, a container-DNS smoke test before building the full monitor set,
  the `tank/apps` ACL step, certificate-expiry monitoring ahead of the
  2026-10-23 wildcard expiry, and the missing vault/requests/npm monitors.

- 2026-07-25 — Homelab: verified OPNsense's split DNS listener design (Dnsmasq
  LAN:5354 and AdGuard upstream:5353), closing the documented DNS-loop review
  without changing firewall or DHCP policy.

- 2026-07-25 — Homelab: confirmed the restored `actual.welldonestreams.com`
  AdGuard rewrite and LAN-only HTTPS proxy route end to end; updated the shared
  Phase 6 checklist to remove the stale NXDOMAIN exception.

- 2026-07-25 — Homelab: user decided Uptime Kuma's alert channels (email via
  existing Gmail SMTP + SMS via T-Mobile's email-to-SMS gateway) and deferred
  the off-box backup provider decision to roughly the first week of August
  2026. Neither the phone number nor email address was written to this repo
  since it's public; both go only into Kuma's own notification config.

- 2026-07-25 — Homelab: worked Phase 6 of the gameplan (network/access review)
  from a LAN client. Verified 16 of 17 internal HTTPS hostnames resolve and
  respond correctly and confirmed none have a public DNS record. Found
  `actual.welldonestreams.com` is missing its AdGuard rewrite despite being
  listed as created — needs a follow-up fix. OPNsense-side checks (DNS loop,
  DHCP bypass) remain open; no OPNsense access this session.

- 2026-07-25 — Refreshed `HOMELAB-GAMEPLAN.md`'s environment section (stale
  since the internal HTTPS rollout in commit e53db04) and verified from a LAN
  client that both open items in that rollout — Homepage's allowed-hosts
  setting and `switch.welldonestreams.com` routing — already work end to end.
  Recorded both as resolved in `HOMELAB-HANDOFF.md`.

- 2026-07-25 — Added `scripts/check-landing-page.mjs` and a shared
  `.githooks/pre-commit` hook (wired via `core.hooksPath`) so a future
  `index.html` minification/cleanup pass can't silently drop the onerror
  badge fallbacks, preview-mode mock poster URLs, or the double-rAF poll-bar
  animation again — the exact three regressions found in commit 35478c6 and
  fixed in commit 9863ab4.

- 2026-07-25 — Homelab firewall protection: exported and XML-validated a fresh
  OPNsense configuration backup outside the appliance; the private backup file
  is intentionally excluded from Git.

- 2026-07-25 — Homelab media correction: verified Radarr's intended title is
  *The Invite* (2026), not *The Invitation*; preserved its current CAM file as a
  temporary correct-title match and recorded the future quality-upgrade path.

- 2026-07-25 — Homelab follow-up: retargeted and retested TrueNAS email alerts,
  replaced the Elio full-disc Blu-ray job with a protected 2160p WEB-DL regrab,
  recorded the still-blocked OPNsense export, and added Claude's PC crash
  questions and verified diagnostic boundaries to the shared handoff.

- 2026-07-25 — Homelab: completed the live baseline, protected and upgraded four
  apps, verified current snapshots/scrubs/SMART health, added non-overlapping
  SMART cron schedules, tested email alert delivery, diagnosed media queue
  exceptions without destructive imports, verified remote paths and categories,
  and confirmed Recyclarr profiles are current.

- 2026-07-23 — Homelab: added `HOMELAB-GAMEPLAN.md` as the shared Codex/Claude
  execution plan. It records the real NZBGet and `/data/usenet` environment,
  current import/unpack issues, Uptime Kuma as the next application, storage
  health checks, off-box backup priorities, and the definition of done.

- 2026-07-23 — Homelab: migrated Homepage secrets to environment variables,
  repaired Renewals ownership/orchestration, added ZFS snapshot schedules,
  deployed LAN-only trusted HTTPS names, and hardened OPNsense administration.
  See `HOMELAB-HANDOFF.md` for verified state and follow-ups.

- 2026-07-22 — Keep shared handoff context current after important decisions,
  while minimizing routine narration and token use.

- 2026-07-22 — Added shared agent guidance. Verified that commit `4510bdc`
  already synchronizes casino navigation `aria-pressed` state and dispatches a
  game-leave event; those items must not be treated as open work.

## Entry template

```text
- YYYY-MM-DD — Scope: decision, reason, and any important follow-up.
```
- 2026-07-27 — Homelab: applied OPNsense Dnsmasq DHCP option 6 to distribute
  AdGuard Home (`10.0.0.162`) as the DNS server to renewed client leases.
