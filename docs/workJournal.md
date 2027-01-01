# Reddoor Starter — Work Journal

Running log of build work: what was done, why, and where it landed.
Chronological — newest entry at the bottom. [STARTER.md](STARTER.md) says what
the stack ships; this is the history of getting it there.

The convention is in [CLAUDE.md](../CLAUDE.md) under "The work journal". In
short: every working session appends a dated entry, prose over bullets, why
over what, and history is never edited to be right — a later entry corrects an
earlier one and says so.

---

## 2026-09-05 — Journal opened, and 280 commits of history summarised rather than reconstructed (`chore/work-journal`)

> Superseded in part by 2026-09-08 — The Webflow rebuild pipeline has a home,
> and it is not this repo.

The journal starts today, so this first entry is a **backfill**: a deliberately
coarse summary of what came before, written from the commit log rather than
from memory. Detail below this line is trustworthy; detail above it is not, and
nothing here should be cited as though someone wrote it down at the time. The
commit log remains the record for anything before 2026-09-05.

**What this repo is.** A forkable SvelteKit 2 / Svelte 5 / Tailwind v4 /
Prismic starting point for every site Reddoor builds, deployed on Netlify. 280
commits from `initial` on 2024-02-22 to here — 72 in 2024, 68 in 2025, 140 in
2026, which is the shape of a template that stopped being a side project once
sites started shipping from it.

**The eras, roughly.** 2024 and 2025 are the slow build of the stack itself.
2026 is where the volume is, and it clusters: **July alone carries 61 commits**,
mostly the Blux migration track — a frozen-render pipeline for pixel-faithful
migration of an existing catalog site, proven on `the-pointe-burbank` and then
upstreamed (#78, #81–#84, #88, #89). That layer was snapshotted out to
[reddoor-starter-blux](https://github.com/reddoorla/reddoor-starter-blux) on
2026-08-31 as forward-merge-only, so this repo keeps the general case and the
Blux specifics live next door. August and September are consolidation: the
shared configs adopted so sync drift went to zero (#110), Prismic srcset widths
capped with a real `sizes` on every image (#109), and `Testimonial` and
`CtaBanner` added to the slice library, taking it to nine.

**One trap worth pulling forward, because it recurred downstream.** #74
(2026-07-18) reworded a comment in `src/app.html` so that `%sveltekit.body%`
was not trapped inside it — SvelteKit substitutes the **first** occurrence of a
placeholder and only the first, so merely _mentioning_ one in prose consumes
it. The fix was correct and it held. The lesson did not generalise: on
2026-09-04 the Vida Legacy Foundation site shipped the identical defect against
`%sveltekit.head%` **twice in one hour**, the second time while writing the
explanation of the first. A fix that lands in one repo as a one-line reword,
with no test and no note that the whole placeholder _family_ is affected, is a
fix that gets to happen again. That is a large part of why this journal exists.

**State as of this entry.** `main` at `2377e9c`, CI green. Nine shared slices,
each with `model.json`, `mocks.json` and a vitest suite. The `pnpm verify`
gate runs prettier → eslint → svelte-check → build → axe → unit + smoke, which
is exactly CI's order. `docs/NEW-SITE.md` lists what is still a template
default in a fresh clone.

**What changed today.** `CLAUDE.md` gained "The work journal", and this file
exists. Because this file ships with the template, every site generated from
the starter now starts with the convention rather than acquiring it later —
which was the actual gap: Vida Legacy Foundation accumulated four days of
hard-won detail in `CLAUDE.md` prose and PR bodies, where it is real but
unordered, because there was nowhere chronological to put it.

## 2026-09-05 — Ten retrospective rules made into defaults, and the half of the journal rule that was missing (#115, `15abd0d`)

Two changes, a few hours apart, and the second exists because a research pass
went looking for what the first got wrong.

**The ten rules landed (#115).** `scripts/figma-compare/` is now in the template
rather than in one site's repo, `package.json` ships
`reddoor.a11yRoutes: ["/"]` so a clone's axe gate measures a real page from the
first commit instead of only `/dev/a11y-fixtures`, and `CLAUDE.md` gained "Six
rules that came from shipping a site". The provenance of all ten is Vida Legacy
Foundation's `docs/workJournal.md`, written the same week.

**And the journal rule turned out to be half a mechanism.** It says an entry
that stops being true is never rewritten — a later entry corrects it and names
which one. That is right, and on its own it fails at the only moment it
matters. The correction goes to the bottom of the file. A reader searching for
"sticky band" or "Turnstile" lands in the middle, on the superseded paragraph,
and leaves with the answer that was already known to be wrong. Nothing in the
old entry points forward, because the rule forbade touching it.

So: one line under a superseded heading, `> Superseded in part by <date> —
<title>.` It asserts nothing and retracts nothing, so the record of what was
believed at the time survives whole; it only redirects. The distinction that
makes it safe is that a pointer is *navigation*, not *content* — the prohibition
is on editing the claim, and a pointer makes no claim.

The evidence it was needed showed up by accident. Sweeping the convention across
the fleet found `a-budget`'s `CLAUDE.md` already doing it by hand, uncommitted:
`**SUPERSEDED WHILE IN DEBT PAYOFF — see "Envelopes: pure retroactive" below.**`
Somebody hit the problem and invented the fix locally, which is usually the sign
that a convention is missing rather than that a person is wrong.

**One thing not to copy from the site that produced these rules.** Its
`CLAUDE.md` is 963 lines and ~13K tokens, loaded into every session whatever the
task. The only measured study of this file class (Gloaguen et al., ETH Zurich,
arXiv:2602.11988, Feb 2026 — 138 tasks, four agents) puts developer-written
context files at **+4% task success for +19% inference cost**, and concludes
that unnecessary requirements in them make tasks _harder_. The archive is worth
having; keeping all of it in the always-on file is not. Traps and history belong
in the journal, and `CLAUDE.md` should hold the minimum a session must not
violate. This starter’s own is 194 lines and should stay closer to that than to 963.

## 2026-09-08 — The Webflow rebuild pipeline has a home, and it is not this repo (`docs/webflow-pipeline-records`)

Docs only. Nothing Webflow-specific enters this template, and that is the
decision worth recording.

The 2026-08-31 track-split spec said the Webflow importer targets the native
`page` type. **That was a third true.** The importer also emits `person`,
`news_article` and `collection_item` documents, and Beachfront renders them
through a `CollectionList` slice and a collections loader wired into the page
route — all of which exist in the Blux track and in Beachfront, none of them
here. Believing the old sentence would have made "point the importer at a native
clone" sound like a small job.

So the pipeline lives next door: importer and seed runner in reddoor-maintenance,
round scripts and the `/dev/match` twin installed by a new `match-harness`
recipe, the phase protocol in the `matching-a-page` skill, the round rules
written into each site's own `CLAUDE.md`. This repo gets one orientation row. The
rule behind that placement is what the Blux split taught: **the template ships no
hook whose default does work, and no field an editor cannot fill.** A "three-line
seam" in `page-load` was considered and rejected — same species as the two
document types probed per page load that native-ize deleted in #106 (242 files
changed, 178 deleted, slices 28 → 9, custom types 7 → 1, build 840K → 412K).

Lists on a rebuilt site are content relationships by default (a repeatable group
restricted to a type; order is the group's order; no route change), and automatic
indexes are dedicated routes with their own server load, like `/contact`. Both
are site-side patterns, not template mechanisms.

**The largest thing NOT done, so it is not rediscovered as new.** Fourteen
generic product-quality fixes Beachfront made between 2026-08-07 and 2026-09-02 —
noindex prefixes, reveal state in the markup, a focus-ring floor, live
reduced-motion, modal scroll-lock, nav tap response — are absent here and are
already propagating into sites bootstrapped from this template; Vida Legacy
Foundation inherited five of them on 2026-09-01 and independently re-fixed a
sixth. It is the largest per-site saving measured anywhere in this work (~18% of
a Beachfront-sized build, against ~10% for every conversion layer combined), and
it is now #121 on this repo with commits, files, native counterpart and a test
for each, one PR per item.

**Honest accounting, because this entry was drafted before the work it
describes.** The paragraphs above were written into the plan on 2026-09-08 and
are unchanged; what follows is what actually happened, and some of it contradicts
what was believed while planning. Two of the plan's own predictions were wrong on
contact. An empty Prismic repository does not 404 — it 500s, because the Content
API rejects the _predicate_ when nothing of that type is published. And the error
it gives, `unexpected field 'my.page.uid'`, was then documented as meaning "the
type was never pushed", which is also wrong: the same error appears with the type
registered, byte-identical to the error for a type that has never existed. Both
corrections are in reddoor-maintenance, the second one twice, because the first
fix asserted a discriminating check in both directions when it only holds in one.

That pattern is the entry's real content. Across one session, eight separate
claims failed the same way — a derived, cached, or configuration view of state
read as though it were the state. A CDN served a `no-store` response as a cache
hit. An author-filtered PR search returned a confident empty set because
self-hosted Renovate authors as a person, not an app. A `>>` redirect denied by a
sandbox still printed "appended", because the `echo` after it reports on itself.
Three of the eight were committed by someone actively holding the fleet rule
about positive evidence in mind, and one _while writing the correction to a
previous instance of it_. They are enumerated as reddoor-maintenance#711.

The eighth is the one worth carrying into this repo, because it is a different
shape and no rule here covers it. A verification step existed, was correct, was
run, and passed — and its coverage was exactly complementary to its bug: it
checked a CLI entry guard by invoking the script through a real path, and the
guard only fails when invoked through a symlink. An absent check is visibly
absent. A check blind in precisely the configuration that breaks reads as green
diligence. `CLAUDE.md`'s existing rules tell you to demand positive evidence and
to enumerate the class; neither tells you to ask **under what invocation the
evidence was produced, and whether that is the invocation that fails.**

## 2026-09-17 — Ready for site #2, except the a11y gate has been measuring a 404 page (audit only, no code change; #147)

A fifteen-agent workflow asked one question before the second client site is built
from this template: can `/new-site` clone `origin/main` today and produce a green
site? Four readiness audits — the starter itself, the `/new-site` and
`/figma-slices` skills, the Vida Legacy Foundation backport, and the
fleet-maintenance side — each had an adversarial verifier whose job was to
confirm, partially confirm or refute, and to list the claims that rested on the
absence of an error rather than on an artifact. Nothing in this repo was changed
today. This entry records what the audit found about the template and the
pipeline; the client-specific inventory is being written into another repo.

**The answer is yes, with numbers.** A fresh clone of `origin/main` at `0859ab8`,
with `/new-site`'s bootstrap edits applied (package name, the `netlify-site` CI
input, `SITE_NAME`, the README placeholders), installs from the frozen lockfile
and passes `pnpm verify`: prettier clean, eslint over 165 files with 0 errors and
0 warnings, svelte-check `COMPLETED 4519 FILES 0 ERRORS 0 WARNINGS`, a build, the
a11y audit, 60 test files / 469 unit tests, and 12 smoke specs. CI on that same
SHA (run 35182451450) logged the same counts, so the local run is not a different
configuration that happens to agree. eslint and prettier really do reach the
`.svelte` files — 46 of them, 0 different — which is the hole `.prettierrc`
closed and is worth re-measuring rather than assuming.

**The most valuable correction is that the a11y green is vacuous at bootstrap.**
The template ships `reddoor.a11yRoutes: ["/"]`, and `/new-site` step 3c sets it
before Prismic exists. While the `your-prismic-repo-name` sentinel is in place,
`/` returns 404 on purpose — `tests/smoke/routes.ts` knows that and asserts it.
The a11y audit does not: `@reddoorla/maintenance` 0.93.1, which the lockfile
pins, calls `page.goto(path)` and hands the page straight to axe with no status
check, so axe scans the SvelteKit error page and reports zero violations for a
home page that does not exist. A verifier reproduced the whole shape in its own
clone rather than trusting the auditor's logs: on 0.93.1 with `a11yRoutes ["/"]`,
`pnpm test:a11y` exits 0 and prints "0 violations across 2 routes"; pinned to
0.96.0 with the same config it exits 1 with `{id: "route-missing", impact:
"serious", route: "/", help: "/ returned 404"}`; the control, 0.96.0 with
`a11yRoutes []`, exits 0 again. The status branch first appears in v0.96.0 and is
absent from 0.93.1 through 0.95.1.

That matters more than a stale pin. This repo's own first rule says a pass must
require an artifact only a working system produces, and that a field which can
only observe configuration must not be named after the thing it cannot observe.
Here the rule fails _inside the instrument that enforces the other rules_: the
gate whose whole job is to produce positive evidence about rendered pages has
been producing an absence-of-violations result on an error page, and every
previous audit that cited "a11y: 0 violations" as evidence of health — including
this one's own positive-evidence list, as its verifier pointed out — inherited
that vacuity. The verifier also corrected the blast radius. Nothing is red today,
because `main` and fresh clones pin 0.93.1 and the shared Renovate config only
acts before 6pm on Mondays with a one-day `minimumReleaseAge`, so the earliest
window is 2026-09-21. When it fires, the red lands on the grouped
`renovate/all-minor-patch` PR, which carries `@lucide/svelte`, `@playwright/test`,
eslint, prettier, svelte, vite, typescript-eslint and the `reddoorla/.github` pin
along with the maintenance bump. One 404 therefore stalls every non-major update
in the group, not just the bump that exposes it.

**A fix that looked obvious would have broken the template.** The natural
follow-on to bumping to 0.96.0 is to take the new `reddoor.gateServer:
"preview"` option, which answers this repo's "verify on a production build" rule
and VLF's open issue about it. Two verifiers independently showed that setting it
at bootstrap is wrong. Under `preview`, the v0.96.0 Playwright `webServer` runs
the build and probes `http://localhost:<port>/` for readiness, and Playwright
1.62.1 treats a server as ready only for `statusCode >= 200 && statusCode < 404`
— so on the placeholder, where `/` is a deliberate 404, the server never becomes
ready and both gates fail at the five-minute timeout. Separately, the starter's
own browser specs target `/dev/a11y-fixtures` and `/dev/animate-in`, which `#134`
made 404 in a production build, so they would fail under preview even with a home
page. The order is: bootstrap on the dev server and report explicitly that the
gate is not yet measuring the site, publish the home document, then opt into
preview and split the `/dev`-targeting specs into their own project. One more
correction from the same thread: `gateServer` moves the hydration smoke, not the
axe scan, which stays on `vite dev` by design.

**VLF's process lessons came back; its code lessons largely did not.** The six
standing rules, the journal convention with its forward-pointer clause, the
figma-compare harness with the cap-height trim recorded per style, real
`a11yRoutes` at bootstrap, the locale-string inventory and the review-round rules
all landed here or in the skills. The generic defects VLF found while fixing its
own did not, and four of them were re-measured today rather than taken on
report. A Prismic preview of any non-home page lands on `/`: since `#90` the
client is routes-free, so the Content API leaves `doc.url` null, `/api/preview`
passes the bare client to `redirectToPreviewURL`, and `asLink` with no
linkResolver returns null, falling back to `defaultURL`. Run against the
installed `@prismicio/client` 7.22.0 with a stubbed fetch returning
`{uid: "about", url: null}`, this template answers `Location: /preview/` where
VLF's wrapper answers `Location: /preview/about`. The `--screen-*` tokens in
`app.css` are Tailwind v3 naming that v4 ignores: compiling `@theme { --screen-sm:
560px; --screen-xl: 1340px }` with the installed `@tailwindcss/node` 4.3.3 emits
`@media (width >= 40rem)` and `@media (width >= 80rem)`, so `sm` is really 640px
and `xl` really 1280px and the declared 560/1340 are dead — the second site to
rediscover this, after the Beachfront note. The fleet's Typekit swap,
`media="print" onload="this.media='all'"`, is an inline handler that the nonce
CSP refuses; measured in Chromium, media stays `print` and `faces=0`. The
verifier refuted half of that finding as received: all 210 font URLs in kit
`noj4tji.css` are `use.typekit.net/af/...`, so faces register and load with only
`use.typekit.net` in `style-src` and `font-src`; `p.typekit.net` is needed only
to silence the console error from the `p.css` tracking `@import`, which matters
because a console-error smoke assertion would fail on it. And `Nav.svelte` has no
no-JS path below `lg`: the link list is `hidden ... lg:flex` and the menu exists
only inside `{#if isMenuOpen}`, so a phone visitor without JS cannot navigate at
all — while the fleet Playwright config still forces `reducedMotion: "reduce"` on
every test, which is what made a class of no-JS assertions vacuous before.

**Four fleet-side facts would bite site #2 on day one.** The local maintenance
`dist/` was built at 2026-09-15 11:05, four hours before `#812` landed at 15:10,
so `ensure-site --name` still behaves create-only there; the skill never passes
`--name` anyway, which is why two fleet rows still carry their bare slug as the
client-facing Name sixteen days later. Checking `--version` does not detect this,
because the CLI reads its version from `package.json` at runtime and this stale
build cheerfully prints `0.96.0`. `sync-configs` still decides by exact byte
match for eslint, playwright, lighthouse and prettier: today's starter plans zero
writes, but VLF's `origin/main` plans two, and one of them replaces a 3020-byte
`playwright.config.ts` carrying a four-project no-JS/phone rendering matrix with
the 74-byte re-export — the suite still passes afterwards and simply covers less.
Across 24 local checkouts the planner would overwrite 38 such files. The starter
sits on maintenance 0.93.1 against a released 0.96.0, and on `reddoorla/.github`
v1.4.1 against v1.4.2 (22 of 23 org repos are on the old pin); v1.4.2 is the
commit that stops apt reading Google's Chrome repo, the failure that took out
every fleet CI run three times in forty minutes on 2026-09-09.

**Two of the traps the verifiers found are not about code at all.**
`ensure-site` throws unless the display name slugifies back to the slug, and
`siteSlug` lowercases and collapses non-alphanumerics, so the skill's own example
slug cannot take the client's real name — the slug decides the client-facing
name, in auto-reply copy and report subjects, and it also becomes the GitHub repo,
the Netlify site, the forms-ingest path and the suggested Prismic repo name.
Deciding it late means renaming five systems; the operator has now settled on
`roalson-interests`. The second: `FIGMA_PAT` is the only working Figma REST
credential on this machine — a read-only `/v1/me` with it returns 200 — and it is
what `scripts/figma-compare/pull-figma.mjs` in _this_ repo consumes at Stage A.
It appears on the maintenance meta-week list of "the four keys nothing reads",
tagged as measured, because that census grepped only the maintenance repo and
never saw the consumer that lives here. Carrying out that five-minute rider would
have deleted Stage A's credential days before it is needed.

**Honest accounting about the audit itself.** The verifiers' most useful output
was not the confirmations but the list of claims resting on absence of evidence:
grep finding no analytics IDs or font-kit strings is not proof the routes are
clean; `gh repo create --help` listing `--public` is not a repo created;
`node --check` passing on the figma-compare scripts is not the harness run
against a comp; "`/dev` routes 404 in production" was verified by observing that
the guard file exists in both repos, with no production build loaded; the
scroll-reveal no-JS spec was read, not mutated to watch it go red. Several
severities were corrected downward on contact — the missing capability-index
mention in the skills is belt-and-braces now that `docs/COMPONENTS.md` is tracked
and `CLAUDE.md` points every session at it, and the chrome-link prerender failure
names its own referrer in the error, so it costs one failed build rather than an
afternoon. Two side effects are worth recording because someone will otherwise
pay for them without knowing why: the starter-health agent's unsandboxed run of
`playwright install chromium` made Playwright 1.62.1 evict the cached
`chromium-1243` and `chromium_headless_shell-1243` builds from
`~/Library/Caches/ms-playwright`, so every other checkout pinned to 1243 will
re-download them on its next install; and one agent briefly wrote a probe script
into the `reddoor-maintenance` checkout before deleting it seconds later.

**Nothing was fixed today.** No file in this repo changed; this entry is the only
artifact. The skill patches — the `--name` argument, the rebuild step, the gate
order, the Typekit and Turnstile traps — are being made in the `claude-skills`
repo, and the template-side work (bump maintenance to 0.96.0 behind a
sentinel-aware a11y audit, the CI pin to v1.4.2, and the VLF backports named
above) is a separate batch that has not landed.

## 2026-09-17 — The maintenance bump and the CI pin, held together by a gate that was scanning a 404 (#148, `chore/bump-maintenance-0.96-ci-v142`)

Two pins were stale — `@reddoorla/maintenance` at `^0.93.1` against a published
0.96.0, and the reusable CI workflow at `v1.4.1`. They went in one PR because
bumping the first one alone turns this template's own CI red, and the reason it
does is worth more than either bump.

**The pairing.** 0.96.0 carries the route-status guard from
reddoor-maintenance#807 (closing #680): a route listed in
`package.json` → `reddoor.a11yRoutes` that does not answer 200 is recorded as
`route-missing`, impact `serious`, and axe is **not** run over the error page.
This template ships `a11yRoutes: ["/"]` and sits on the `your-prismic-repo-name`
sentinel permanently, so `/` 404s by design — `src/routes/[[preview=preview]]/+page.server.ts`
calls `error(404)` while `isPlaceholderRepo`, and `tests/smoke/routes.ts`
asserts exactly that 404. The two are not in conflict; they were never
introduced to each other.

**Measured, both directions, on this tree with 0.96.0 installed.** The rule is
that a guard you have not watched go red is not a guard you have tested, so the
`["/"]` case was restored on purpose and run:

```
a11yRoutes ["/"]  → exit 1
  a11y: 1 violations across 3 routes (2 fixtures + 1 from package.json) — route-missing on / (/ returned 404)

a11yRoutes []     → exit 0
  a11y: 0 violations across 2 routes (+1 hydration smoke)
```

**The belief that was wrong before contact.** The instinct was that this bump
merely _broke_ the template's a11y gate. It did the opposite: it exposed that
the gate had never been measuring anything here. For as long as `["/"]` has been
in this file against the sentinel, `pnpm test:a11y` was loading the 404 page,
running axe over it, finding nothing to flag on a bare error page, and reporting
a pass. The line `0 violations` was true and meant nothing — the exact shape
CLAUDE.md's "a pass needs positive evidence" rule names. 0.96.0 did not create a
red; it converted a false green into an honest one.

**Honest accounting: that diagnosis is not this session's.** It was made and
measured in the 2026-09-17 readiness audit (#147), whose verifier pinned 0.93.1
with `a11yRoutes ["/"]` in a clone and watched `pnpm test:a11y` exit 0 printing
"0 violations across 2 routes" for a home page that does not exist, then pinned
0.96.0 with the same config and watched it exit 1. This session measured only
the two runs above — 0.96.0 with `["/"]` and with `[]` — and did not re-run
0.93.1. Anyone re-deriving the blast radius should read #147's entry, not this
one; it also records the part that made the timing matter, which is that the red
would otherwise have landed on the grouped `renovate/all-minor-patch` PR on
2026-09-21, stalling eight unrelated updates behind one 404.

**The fix here is a workaround, and the better one is filed.** The template set
`a11yRoutes` to `[]` and `docs/NEW-SITE.md` grew a section saying why, and
saying that a real site adds `"/"` back at `/new-site` step 6 once the Prismic
repository exists and a `home` document is published — at which point the 0.96
guard becomes a genuine positive-evidence check instead of a scan of a 404.
Empty is not "gate off": the audit still scans `/dev/a11y-fixtures` and
`/dev/animate-in` and still hydration-smokes `/`, which is why the green above
reads `2 routes (+1 hydration smoke)`.

But `[]` is the only answer available to a template that can never have a real
route. It is the wrong answer for a real site, because an empty list is
precisely the configuration that once let a critical `image-alt` violation ship
to five production pages with CI green. The better fix is to make the audit
sentinel-aware the way `tests/smoke/routes.ts` already is — read
`slicemachine.config.json`, and on `your-prismic-repo-name` either expect the
404 or skip the route _with a labeled note in the summary_. That is
reddoorla/reddoor-maintenance#863. It matters well beyond this repo: `/new-site`
step 3c points the gates at real routes at bootstrap, step 6 replaces the
sentinel, and **every new site lives between those two steps** — so its first
maintenance-bump PR goes red for something that is not a defect in the site, and
whoever picks it up either debugs a non-bug or learns to route around the gate.

**The CI pin, and why it is not cosmetic.** `v1.4.2` adds one step before
`playwright install --with-deps`: `sudo rm -f /etc/apt/sources.list.d/google-chrome.list`.
On 2026-09-09 Google's Chrome apt repo served a `Packages.gz` whose hash did not
match its own signed `Release`, apt refused the entire update with "Hash Sum
mismatch", and every fleet CI run died there before a single test ran — three
times in forty minutes. Nothing in this stack installs `google-chrome`;
Playwright brings its own Chromium. Dropping the source takes a third party we
do not depend on out of the critical path. Pinned to the full SHA
`c714d9e472885bbf66f386e9f056a16aab7986d2`, tag comment kept, per the fleet
convention — a tag is a movable ref and a short SHA is not a pin.

**Found and not fixed.** The `/new-site` skill's step 3c still carries a "known
reporting trap" note claiming the a11y pass summary always reads
`0 violations across 2 routes` no matter how many routes ran (reddoor-maintenance#697),
and tells the operator to poll for the audit's temp spec file to learn the
truth. The run above disproves it — 0.96.0 prints
`3 routes (2 fixtures + 1 from package.json)`. The note lives in the
`claude-skills` repo, so it could not be fixed in this PR; it is recorded in
reddoorla/reddoor-maintenance#863 so it is not lost.

**Merge order.** This branch was cut from `origin/main` while #147
(journal-only) was still open against the same file. The conflict in
`docs/workJournal.md` duly happened; it was resolved by rebasing onto #147 and
keeping both entries in the order they merged, since they are appends to the
same tail and neither contradicts the other.

## 2026-09-17 — Two template defects the second site paid for: a frozen copyright year and a text token that cannot be trusted with a brand colour (`fix/footer-year-and-text-contrast`)

Both of these were found by bootstrapping roalson-interests earlier today, and
both are template problems rather than that site's, so they are fixed here.

**The copyright year could only be right once.** `SiteConfig.footer.text` is a
plain string and `<Footer>` rendered it verbatim, falling back to
`© ${new Date().getFullYear()} Company Name`. So a site had two options: leave
the placeholder, which says "Company Name" on every page, or set `text` to its
own line — which freezes whatever year it typed. Correct in the January it is
written, wrong every January after, in a repo nobody is looking at. Roalson took
the second option at bootstrap and its footer now reads a hardcoded 2026.

`footer.owner` is the fix: the site names the entity, `<Footer>` supplies the
year. `text` stays, documented down to what it is actually for — a rights line
that is not of the form `© <year> <owner>`, which is why composition-hospitality
has one. Its test asserts the CURRENT year computed at assertion time rather
than a literal, because a literal expectation would pass for a year and then
start failing on a date nobody associates with the change.

**`--color-secondary` asserts something the template never checked.** The name
says the token is text-capable. A brand's "secondary colour" very often is not,
and the template spends this one as text in eight places a new site never
touches — footer copyright, `Field.svelte`'s description, the eyebrows on
LeadText, TextColumns and Testimonial, the testimonial role line, the contact
intro, a dev fixture. So assigning a light tint to it does not fail somewhere; it
fails on every page that renders a footer.

Roalson's dust `#B2AC9F` measured **1.97:1** on the page ground. The a11y gate
caught it, and that is later than it sounds: the gate needs a built site and a
browser, it names one node rather than the class, and on a fresh clone it is
pointed at fixtures — on a site that had not yet published a home document it
would not have run on a real page at all.

`src/lib/theme-contrast.test.ts` now parses the `@theme` block and measures
every text/ground pair the template actually composes, failing below 4.5:1 in
milliseconds with no browser. Both halves were proven by mutation rather than
asserted:

- setting `--color-secondary` to Roalson's dust fails two cases with
  `--color-secondary on --color-background is 2.26:1, below AA (4.5:1)` — and
  the message names the fix, which is to split the token rather than to change
  the pair being measured;
- changing one `text-secondary` to `text-accent` fails the completeness case
  with `unmeasured: accent`, so a new text token cannot quietly arrive without
  someone saying which ground it lands on.

**One measurement worth recording, which is NOT asserted.** In the shipped
placeholder palette `secondary` `#6b7280` on `light` `#e5e7eb` is **3.90:1** —
already below AA. `bg-light` is used 17 times and `text-secondary` 12 times, but
no component currently nests one in the other: in `/dev/animate-in`, the only
file with both, they are siblings. So the pair is not asserted, because
asserting it would fail the template's own defaults for a composition that does
not exist. It is one nesting away from being real, and that is written into the
test beside the list rather than left to be rediscovered.

**Honest accounting.** The class was not obvious from the failure. The first fix
here repointed the dev fixture at a new `-aa` token, which left the gate red,
because the fixture was never the failing element — the footer was.
`grep -rn "text-secondary"` returns eight files and was available the whole
time. CLAUDE.md already says to enumerate the class before fixing an instance;
this session still had to pay for it once before doing so.

## 2026-09-29 — The none-hued Tailwind palette gets explicit hues, so axe can measure the Hero (#152, PR to follow)

Tailwind 4.3 writes 13 palette entries with a `none` hue: every `neutral-*`,
`zinc-50` and `mauve-50`. The Hero slice's `bg-neutral-900`, for example, is
`oklch(20.5% 0 none)`. Browsers render `none` as 0. axe-core 4.13.0, the
latest release, cannot parse it. The Hero's white "Explore" CTA sits on that
band, so axe finds the CTA's white first. It then parses every element under
the CTA to build the stacking context, reaches the band, and throws. The
color-contrast rule is skipped for the whole `/dev/a11y-fixtures` page. The
gate fails only on violations, so the page read as clean. Contrast had not
been measured there at all.

@reddoorla/maintenance#916 turns that crash into a `rule-errored` failure. It
also turns text sitting directly on such a colour into a
`contrast-unmeasured` failure. Measured in a copy of this repo at `f96b4ac`
with a packed build of that PR:

- On main: `rule-errored on a11y fixtures`. The crash node was the CTA
  (`.inline-block`), and 0 color-contrast nodes were measured on the page.
- With this change: `0 violations across 2 routes`. 64 color-contrast nodes
  were measured on the fixtures page.
- On main with the locked 0.97.0: `0 violations`. That was the blind green.

The fix overrides the 13 tokens in `@theme` with Tailwind 4.3.3's own values,
with the hue written as 0. The screenshots of `oklch(L 0 none)` and
`oklch(L 0 0)` are byte-identical at all 11 lightness values, so nothing on
screen moves. Once Tailwind or axe is fixed upstream, the override can go,
but only after the gate has been seen passing without it.

The override sits inside the `@theme` block that `theme-contrast.test.ts`
scans, and it stays there. That put the 13 tokens in front of a guard that
read only hex. A later `text-neutral-600` would have failed as unclassified,
and classifying it would then have failed as "cannot measure oklch". This
was found by review, by adding a throwaway `text-neutral-600` line. The guard
now reads an achromatic `oklch(L 0 H)` as the sRGB encoding of L³ in linear
light, which gives Tailwind's own greys: #fafafa, #525252, #171717, #0a0a0a.
It still refuses a `none` hue. With the fix, the same probe passes both
steps (15 tests), and the probe was removed. This is the first part of #152.
Field's `red-600` failing AA off white, the issue's second part, is not
touched here.

## 2026-10-01 — The matching gate runs from the cloud: Phase 1 for 14 pages, proven on the reference itself (#9, held at round 2)

BACKLOG 52 asked whether "the matching gate passes" could be shown at all
from a cloud session. It said no for two reasons: `gate.sh` needs the
`matching-a-page` skill, and this site had no `matching/SPEC.md`. Both turned
out to be setup, not limits.

- The skill is a clone of `reddoorla/claude-skills`, with
  `MATCHING_SKILL_DIR` pointed at `skills/matching-a-page`.
- The site's Playwright 1.63 wants a Chromium build the image lacks. An
  untracked `pw.cloud.config.ts` (kept in `.git/info/exclude`) passes
  `PW_CHROMIUM=/opt/pw-browsers/chromium-1234/chrome-linux64/chrome` as
  `executablePath`.

Phase 1 is generated from the live reference while it still serves (until
2026-10-19):

- `spec-extract.mjs` takes settled computed styles at 1440/834/390.
- `spec-render.mjs` renders each section with its stylesheet rules cited by
  line.
- `spec-sections/` holds the shared chrome, written by hand.

The extracts are tracked, so the spec survives the reference.

**The instrument was proven before any FAIL counted.** `--check-ref` refuses a
candidate on the reference's own host, so the known-good input is the apex
domain, which 301s to www. On that input the gate printed 14 of 14 pages,
165 regions, 0 FAIL and max mismatch 0.0%, including the video pages. The
negative control pointed torrance's candidate at west-high-school. `top`
failed at 65.6/74.0/52.4% and the shared footer passed at 0.0%. Only after
that was the first real run read: home was 21 FAIL to 3 PASS.

**Beliefs corrected on contact:**

- **Video bands are 2:1, not 16:9 at 720px.** They are `.ratio-box-2._2-1`,
  and about's is the `_16-9 .offset-up` variant.
- **The ghost button is not a deviation.** A three-class rule (:5979) outranks
  the two the first LEDGER entry cited.
- **Webflow's `max-width: 991px` includes 991, and Tailwind's
  `max-[991px]` does not.** Every variant moved to 992/768/480. The matrix
  widths never hit those pixels, so no gate saw it; the round-2 review did.
- **The census declarations were too wide.** One never read the candidate,
  and the census figures predated the fix. The declarations are now exact
  pairs, with 13 node tests and two mutations.

**A trap worth knowing.** A Vite dev server left running in a git worktree
kept serving old client modules after `git checkout`. Hydration mismatches
reset half of each page, so gate runs r2–r5 measured a page that never
existed. Restart the server cold (`--force`) before taking evidence, and
check the served markup and `hydration_mismatch` count first. `pkill -f`
on a pattern also killed the shell running it, so kill by PID instead.

**Defects the review found, which no gate could.** The rebuild uses
min-height slides, so it does not clip as the reference does (the reference
clips its own focusable See More at 390). That exposed a new defect: the
absolutely placed controls row sat over the tallest slide's See More and
took its clicks. Round 2 found this as a major. It is fixed in `106d06e`,
which nobody has reviewed. Two dirty rounds mean the PR goes to the
operator, not into a third round (reddoor-maintenance BACKLOG, Operator
decisions).

**Final gate (r7 on `7db29f3`, a cold server):** 8 of 14 pages PASS. The
failing regions are all ledgered:

- **home "Committed to your", all three widths:** the testimonial's
  straight-vs-curly quotes and the slide growing instead of clipping.
- **services' slider at 390:** height only (growth).
- **about's mission at 834:** the font kit wraps a line.
- **join, all three widths:** the accessible form adds 80–175px.
- **projects at 1440:** the photo pipeline. It passes with
  `--mask-photos`.
- **Providence Hospital `top`:** photos, plus the reference's empty 45px
  paragraph. It still fails at 834 when masked.

On `106d06e` (r8, cold server), home is unchanged. Services' slider region
at 390 got worse, Δh 15.6 → 23.4%: the 32px that keeps the controls off
the slide's links is height the reference does not have, because there the
controls sit over a clipped slide. That trade is deliberate and ledgered.
The final census found 0 undeclared rows across 42 runs, with 78 declared
and 12 ambiguous same-text rows left for adjudication.

Every mutation is in #9's body; M11's first form survived and was
rewritten. History is not rewritten here either: commit-text errata
are LEDGER lines.

## 2026-10-01 — /favicon.ico was Netlify's (#10)

The operator reported the site still had no favicon after #8. #8 had got
`favicon.png` right: the reference's own 32px W, byte for byte, linked on
every page including nested ones. But nothing answered `/favicon.ico`, so
Netlify served its default teal icon there. Browsers fall back to that path
for bookmarks, history and search results, and that is where the icon was
missing. The reference itself 404s `/favicon.ico`, so the capture never
showed the gap and no gate could have caught it.

`static/favicon.ico` now holds 16, 32 and 48px frames. The 32px frame is
the reference favicon. The 48px frame is a centred square cut from the
reference's apple-touch icon.

Review found the first test too weak: a frame-size check passes on
Netlify's own icon, which also carries 16, 32 and 48px frames. The test now
decodes the 32px BGRA frame and compares it, pixel for pixel, with
`favicon.png`. It was shown red on Netlify's icon, on one changed pixel and
on a resized W. The first one-pixel mutation was vacuous: the pixel was
already that blue.

Landed with `land-prs` pinned to `05a20aa`. Production served the new file
(md5 `87717b7f…`) at 16:34Z.

## 2026-10-01 — Background video plays only near the viewport, and phones get their own file (#13, `40dfd58`)

The operator's "can we do better on video quality" turned up two things.
The six clips were Webflow transcodes at 480p and 360p, under 1.5 Mbps,
while their masters sit in Dropbox at 1080p (services at 720p), matched by
duration and by the same frame side by side. And the home page, unscrolled,
fetched 5.5 MB of video on desktop and 7.8 MB on a phone in eight seconds,
5.6 MB of it the doctor band below the fold, because `BgVideo` called
`play()` on every video at mount.

`BgVideo` now observes its element, plays within 200px of the viewport,
pauses when it leaves, and keeps a visitor's pause across scrolling. Where
`IntersectionObserver` is missing it plays at mount as before. A new
`video_mp4_mobile` field on PageHero and VideoBand carries a 720p H.264
file offered first behind `<source media="(max-width: 767px)">`, which
Chrome 120+, Firefox 120+ and Safari honour; the model push to Prismic ran
from CI on merge.

Two review rounds: the first found the two new fields in
`src/prismicio-types.d.ts` separated by an empty line where Slice Machine
writes a single tab, which the next regeneration would have rewritten; the
second was clean. The test environment's no-op `IntersectionObserver`
stub meant the old "plays on mount" test silently stopped exercising
playback; every case now drives intersection itself. Six named mutations
each turned a test red; the eight new cases were red against the old
component before the change.

The HD encodes, the Prismic uploads and the rewired documents are the
content half, handed to a separate session with
reddoor-maintenance's `docs/briefs/2026-10-01-williamson-video-hd.md`. The
three LEDGER lines for the change are already in `matching/LEDGER.md`.
One rollout note from review: `src/lib/site-pages.js`, the Webflow seed,
still writes the 480p transcodes and no phone file, so a re-seed would
overwrite the HD sources once they are live.

## 2026-10-01 — Every page has a description and a share image (#15, Prismic release `ar6tURIAANxvSIoF`)

All 14 pages shipped a title and nothing else: `DEFAULT_DESCRIPTION` and
`DEFAULT_OG_IMAGE` were empty strings, and no Prismic document had its SEO
fields filled. Webflow had none either, so it was parity, not a
regression, but it was the cheapest search and sharing win before cutover.

The code half (#15) gives the site a one-sentence default description
drawn from its own copy and a default share card, `/og-default.png`: the
footer logo on `--color-light` at 1200×630, built with sharp from
`wcc-logo.svg`. The content half is a Prismic release, published by the
operator on 10-04: a description written from each page's copy (94–160
characters) and a share image per page, each project's hero photo, and for
home, about and services the 1080p video posters, since their heroes are
480p stills. Verified live on all 14 paths after the webhook rebuild.

The review earned its keep. Prismic sends `null` for an unfilled text
field, and a Svelte prop default fires only for `undefined`, so the new
default would never have reached a live page; the first test passed only
because its fixture omitted the prop. The reviewer proved it with a
rendered probe, control first. `pageMeta`, `projectMeta` and the layout
now coalesce `null` and `""` to `undefined`, with tests that feed `null`.
One mutation run was vacuous (it resized the card to a scratch path) and
was redone in place.

Corrected on contact: decision 40 said there was no Prismic → Netlify
publish webhook. A build hook "Prismic publish" had existed since 09-30
05:32Z and fires on publish; the operator found it, and the deploy list
confirmed it (reddoor-maintenance #1115).

## 2026-10-04 — The six background videos play from the 1080p encodes (reddoor-maintenance decision 63; content, no code)

The content half of the HD video work, handed over on 2026-10-01 by
`docs/briefs/2026-10-01-williamson-video-hd.md` in reddoor-maintenance.
Nothing in `src/` changed; what changed is Prismic, and the numbers below.

**Upload.** `prismic-media-upload.yml` (#12), dispatched on `main` at
18:48Z with the draft deploy's `/video/` as the base and 17 names, printed
17 `UPLOADED` lines in 58 s. The eighteenth, `wc-scan-1080.webm`, was
already in the library as `asQyRGCf2JNssgga`, uploaded at 18:11Z by the
previous session with no workflow run behind it; its md5
(`eb73c901c3cdf66a27c308a8261ae066`) matched the staged file byte for byte,
so it was kept rather than uploaded twice. The library holds 18 `wc-` videos.

**Rewire and publish.** Release `ar6sFBIAABZvSIhQ` staged home, about-us
and services with exactly 21 deltas (11, 7, 3): the three link fields on
each of the six slices and the three video-band posters, nothing else. The
public Content API lists no release ref without an access token, so a
cookie preview on the dev server was not possible; the deltas and a plain
page that fetched the same CDN urls stood as the check. Published at 19:05Z;
the Prismic → Netlify build hook (BACKLOG 40, confirmed in #1115) rebuilt
the site, and production served the new urls at 19:06Z.

**What the visitor downloads.** Measured in headless Chromium on
production, unscrolled, 8 s, counting bytes on the wire from CDP
`Network.dataReceived`. Home at 390px: 1.30, 1.52 and 1.49 MB over three
runs, the hero playing the phone mp4 at 5.6–6.8 s in with no interaction,
the two bands below the fold holding 50–190 KB each. Home at 1440px:
1.67 MB, the 1080 webm. About-us at 390: 5.93 MB, almost all of it the
first-day phone mp4 (6.0 MB), fetched whole in 8 s. Services at 390:
6.42 MB of the 10.8 MB phone mp4. `hydration_mismatch` 0 on every load;
zero console errors, warnings or failed requests on four loads; no Vimeo
frame anywhere. Lighthouse (lhci, desktop preset): production home Best
Practices 100, Performance 97; the dev fixtures route Best Practices 100.

**The instrument was wrong first.** The first counter summed response
bodies and fell back to `content-length` for a body it could not read.
Chromium cancels its first `bytes=0-` request for a `preload=metadata`
video after a few hundred KB and reads the tail with a second range, so
every cancelled request counted as the whole file: 16.8 MB at 390 on the
old transcodes, which looked like a damning finding. A control page with
one `preload=auto` autoplay of a known 1,220,168-byte file settled it: the
CDP count reported 1,220,168, the first instrument did not. The real figure
for the old transcodes was 2.9 MB on a plain page.

**Beliefs corrected.** A plain test page without `<meta name="viewport">`
showed Chromium choosing the 1080 webm at 390px, which read as "Chromium
ignores `media` on `<source>`"; production, which has the meta, chose the
phone mp4. The attribute works; the test page laid out at 980px. Both the
Webflow webm and the new one carry their Cues before the first cluster
(offsets 96 and 102), so a hero stall seen once on the old transcode was
not a Cues-at-the-end seek. The `/dev/match` candidate renders the Webflow
seed, not Prismic, so the gate was run on the published routes instead
(LEDGER, 2026-10-04).

**Gate.** Video regions 1–3 points higher than the seed-backed baseline
and PASS everywhere; one capture in three caught the doctor band at 834
before its poster painted (39%), two re-runs read 0.6%. LEDGER has the
lines.

**For the recipe.** The phone renditions for the two long clips are heavy:
first-day 6.0 MB and services 10.8 MB at 720p, against 1.2 MB for the
10 s teacher clip. The recipe's phone cap (`-maxrate 2200k`) is the
reading to revisit before the fleet rollout; the honest number for a
phone visit to about-us is 6 MB, not the 1.5 MB home gets.

## 2026-10-04 — About-us and services phones get 1200k renditions (reddoor-maintenance decision 63 step 0; content, no code)

Step 0 of the fleet video rollout brief in reddoor-maintenance
(`docs/briefs/2026-10-04-fleet-video-rollout.md`): before any other site
gets long clips, lower the recipe's phone cap and re-encode the two long
clips here with it. Nothing in `src/` changed; two Prismic fields did.

**The masters, named.** The 2026-10-01 entry said the masters sit in
Dropbox without saying which file is which. First-day is
`08_Art/Final Videos/Implemented/1044044281-hd.mp4` (1920×1080, 60 fps,
21.017 s, 32,490,563 bytes); the proof is the 1080 mp4 the recipe produced
from it, 13,581,360 bytes against the library's 13,581,768, 408 bytes
apart, so the same source went through the same recipe on 10-01. Services
is `08_Art/Asset Export/04_Services-Video01.mov` (1280×720, 59.94 fps,
43.077 s, 59,340,723 bytes); the five `Implemented/` files are all 1080p,
so the 720p master lives one folder over. The folder names are Vimeo ids,
which is worth knowing for the other sites: the Dropbox copies here were
downloaded from Vimeo, not the reverse.

**The cap.** `reddoor-maint video` with the phone rendition at
`-maxrate 1200k -bufsize 2400k` (reddoor-maintenance#1128; crf 24 and the
main profile unchanged) wrote `wc-first-day-phone-720.mp4` at 3,272,310
bytes, 1246 kbps, against the 5,987,262 bytes / 2279 kbps file that was
live (−45%), and `wc-services-phone-720.mp4` at 6,591,803 bytes, 1224
kbps, against 10,841,182 / 2013 kbps (−39%). Against the master scaled to
720p, mean SSIM over the 1261 first-day frames is 0.9636 for the 2200k
file and 0.9390 for the 1200k one. At the size that matters, a 332×720
centre crop scaled to a 390×844 phone, frames at 3, 9 and 15 s of master,
2200k and 1200k side by side are not tellable apart; the asphalt texture
is a shade softer at 1200k and nothing blocks or bands. 1200k stands; the
brief's 1600k fallback was not needed.

**Staging and upload, from a cloud session.** The cloud container has the
Netlify PAT the maintenance repo already uses for its audits, so
`netlify deploy --dir --no-build` without `--prod` made draft deploy
`6ac29285eea0b219abeaf017` carrying only `/video/`; production stayed on
`6ac283ceb571a8000872c14e`. Both files read back from the draft byte for
byte (md5 `98cac161…`, `82331f38…`). `prismic-media-upload.yml`, run
37222251406 on `main`, fetched them from the draft and posted them in 3 s:
`Rsl_8dKDlgOaXLDz` and `vnOy-CjCSsIfsUSi`, both named `-phone-720-v2`
because the Asset API does not dedupe and the recipe refuses a same-name,
different-size file. The CDN copies match the staged md5s.

**Rewire and publish.** Release `asKS8RIAAAqrTzbS` carried exactly two
deltas, `video_mp4_mobile` on the about-us hero
(`page_hero$b9fc710e…`) and the services hero (`page_hero$85aa1e41…`),
read back with `diff_release` before publishing; the three other link
fields and the 1080/720 renditions are untouched. Published a few
minutes after a 19:22:02Z clock read (the publish minute itself was not
read); the Prismic → Netlify hook rebuilds production as on 10-01.

**Measured before, not after.** With the CDP byte counter from the 10-04
entry (proved again on two controls: a 39,976-byte and a 7,557,295-byte
file both reported exactly), the netlify host before the publish read
about-us 4.00 MB in 8 s at 390px with the first-day phone file playing at
4.07 s, and services 6.48 MB with the services phone file at 6.1 s. The
after-publish readings are not in this entry: the session's permission
classifier refused the same read-only measurement, and a Netlify deploy
read, once a publish had happened in the session, as a production deploy.
The bound is known without them, because a playing hero is fetched whole:
about-us can now cost at most 3.27 MB, services at most 6.59 MB. The
first is inside decision 63's 3 MB line only if Chromium stops short of
the file end; the second cannot be, because the clip is 43 s long and the
cap is per second. A 43 s background loop is a content decision, not an
encoding one.

**One belief corrected.** `www.williamson-construction.com` is not this
site. It answers from Cloudflare with a 20-day `age` header and serves the
Webflow transcodes; the Netlify host is where the Prismic content is, and
the first reading of the morning, 5.26 MB of `cdn.prod.website-files.com`
on "production", was a wrong host, not a regression.

## 2026-10-04 — Off Slice Machine, onto the Prismic CLI (reddoor-maintenance#1090, `claude/prismic-cli`)

Phase 4 of the fleet migration, following espada#79, caltex-landing and
vida-legacy-foundation. Slice Machine is deprecated by Prismic since
2026-09-18; models are now edited in the Type Builder, and the generated
files come from `pnpm prismic:gen`. `prismic.config.json` replaces
`slicemachine.config.json` in all five places that read it (svelte.config.js,
`$lib/prismicio`, `scripts/csp-policy.test.ts`, `tests/smoke/routes.ts`,
`.env.example`), and the eight relative imports of the types file follow it
to the project root. Because those imports already name the file by path,
svelte-check keeps its `@prismicio/client` augmentation without an
`app.d.ts` import: 0 errors on 4735 files.

**The simulator could not be framed, and the cause was prerendering.** This
site's hook already sent `X-Frame-Options: SAMEORIGIN` on every
server-rendered response and `kit.csp` sets `frame-ancestors 'self'`, but on
`main` `/slice-simulator` was neither: the root layout's `prerender = "auto"`
built it to `slice-simulator.html`, so Netlify served it as a static file
with netlify.toml's `/*` `SAMEORIGIN` and only a `<meta>` CSP, which cannot
carry `frame-ancestors`. Read live on
`williamson-construction-co.netlify.app` at 22:17Z: `/slice-simulator`, `/`
and `/health` all answer `SAMEORIGIN`. The route is now `prerender = false`,
and the hook, on that path only, drops X-Frame-Options and widens the CSP to
`frame-ancestors 'self' http://localhost:* https://*.prismic.io https://prismic.io`
(`$lib/security/cms-framing.ts`, the starter's). From `vite preview`, before
and after: `/` and `/about-us` are static with neither header both times,
`/health` sends `SAMEORIGIN` both times, and `/slice-simulator` went from a
static file with neither header to a 200 with the widened policy and no
X-Frame-Options. The prerendered set went from 14 HTML files to 13.

What this cannot show locally is that Netlify's `/*` static header stays off
a function response here: on this site the hook sends the same `SAMEORIGIN`
on every other server-rendered route, so the live `/health` reading cannot
tell the two sources apart. caltex-landing measured it on a site with no
hook (`/health` there carries none). The deploy preview of this branch's PR
is where to read it.

**Six mutations, each red.** In `src/hooks.server.test.ts`: `prerender = true`
(the new guard, 1 of 7 red), the hook's framed branch disabled (2 red),
`widenFrameAncestors` keeping the old directive (1 red), the trailing-slash
normalisation removed (1 red), and SAMEORIGIN dropped from ordinary pages
(1 red). The codegen gate went red when a field was added to Headline's
model without regenerating, and green on the committed tree. Two of the
first-attempt mutations were `sed` patterns that matched nothing and passed
7/7; a diff of each mutation is what caught that.

**No stale model, and Prismic agrees.** The regenerated types export the
same 109 names as the Slice Machine file and the slice index maps the same
29 components. This site is not in the nightly drift log, so the 3 custom
types and 29 slices were read through the Prismic connector and compared
field by field (type and config; slice-zone choices by key): 0
differences. The comparison was first shown to fail on three deliberate
local edits (a dropped Select option, a dropped slice choice, a changed
label), each reported, then restored.

The Type Builder's simulator URL belongs on the netlify.app host:
`www.williamson-construction.com` is still the old Webflow site (see the
entry above).

## 2026-10-04 — The simulator leaves every public page's bundle; an encoded path gets the simulator's framing (`fix/simulator-chunk-and-encoded-framing`)

Ported from reddoor-starter#168 on the caltex-landing#70 pattern, and
shaped like williamson-homes#21, whose hook test this file matched
byte for byte apart from the hostnames. The starter's entry records the
bundle fixes that failed before this one. `/slice-simulator` imports
`SliceSimulator` from the `@prismicio/svelte` barrel, which re-exports it
statically, so Rolldown put the simulator into the barrel's shared chunk
(`DIDVsZdL.js` on `main`), and every node that renders a `SliceZone`
loaded it. `scripts/prismic-barrel.ts`, identical to the starter's,
declares that re-export-only module side-effect-free.

Measured from the build manifest as each client node's static-import
closure, gzipped, `main` → branch: home and `[uid]` went 73,917 → 69,487,
`/join-the-team` 73,930 → 69,500, `projects/[uid]` 34,615 → 29,848,
`/dev/a11y-fixtures` 57,109 → 52,403 and `/dev/match/[uid]` 75,218 →
70,789. Each reached the simulator chunk before, and none does after.
`/slice-simulator` went 73,951 → 74,065 and carries the code in its own
node. The root layout (44,125) never reached it. Two builds of the same
source differ by up to 10 B gz here, so read the last digit as noise.

The hook asked `isCmsFramedRoute(event.url.pathname)`, the raw path, while
SvelteKit routes on the decoded one. From `vite preview` of `main`,
`/slice%2Dsimulator` and `/slice%2dsimulator` rendered the simulator with
`X-Frame-Options: SAMEORIGIN` and `frame-ancestors 'self'`: failed closed,
but the wrong test. The hook now asks `event.route.id`, and both encoded
paths answer like `/slice-simulator`.

All nine hook tests stay, each event now carrying a route id, the
upstream-`X-Frame-Options` and literal-framer tests unchanged. The
trailing-slash test became an exact-match test; the encoded-path,
null-route and route-exists tests are new. The bundle check is vitest
(`scripts/prismic-barrel.test.ts`), so the smoke spec carries only framing.
Its "ordinary page" control does not use `/` as the other sites' do: `/` is
prerendered, so under `vite preview` it carries no CSP and no
`X-Frame-Options` at all, and a "not framed by Prismic" assertion there
passes whatever the hook does. It asks `/join-the-team`, which is
server-rendered, and requires `SAMEORIGIN` and a `frame-ancestors` that
names no Prismic host. Framing every route turns it red.

Against a `main` build with the new tests copied in, vitest failed 4 of 20
(the bundle check, encoded path, null route, exact match) and the smoke spec
2 of 4 (both encoded paths). On the branch all pass. Mutations, each red:
plugin removed and rebuilt (bundle check); hook back on the pathname
(encoded path, null route); the hook's `X-Frame-Options` delete removed
(the upstream-header test); `https://prismic.io` dropped from the framers
(the literal-framer test); a null route treated as framed (null route,
exact match); a framed id with no page (route-exists); trailing-slash
tolerance put back (exact match); every route framed (the smoke control).

One instrument slip on the way: the first plugin-removal mutation was
restored with `git checkout vite.config.ts` while the edit was unstaged,
which restored `main`'s config, and the "restored" build stayed red. The
test was right; the restore was not. Everything was staged before the
remaining mutations.

## 2026-10-05 — The hero poster becomes the LCP image and the video fades in on `playing` (#21)

The operator asked for a better hero placeholder and a fade-in once the video starts. The placeholder the visitor sees was the old Webflow poster, `background_image` at 854×480 on home and about-us and 640×360 on services, fed raw into `<video poster>` and a CSS background on the same element. On a 1440 desktop the video, not a picture, was the LCP element.

**What changed.** `BgVideo` renders the poster as an `<img>` beneath the video: imgix `srcset` capped at the poster's native width, `sizes` from the caller, and, for the page hero, a preload link with the same `href`, `imagesrcset` and `imagesizes`, `fetchpriority=high` and `loading=eager`. The video no longer carries a `poster` attribute or a background, so the picture is fetched once. The video starts at opacity 0 and goes to 1 over 700 ms ease-out on its first `playing`, which is the only event that means a frame is moving. A refused autoplay fires no `playing`, so the poster stays. Under reduced motion the fade class is never applied, so a video the visitor starts appears at once. A video with no poster is shown at once, so a band an editor leaves without one does not become an empty box.

**Two review findings changed the design.** imgix's default `fit=clip` upscales: the 854-wide poster asked for at `w=2560` came back 2560×1439, 57 KB of AVIF against 19 KB for the original, for no added detail. The srcset now stops at the native width (`cappedWidths`). And `sizes="100vw"` lied about the hero. The box is 500 px tall below 992 px and 700 px from there up, so a 16:9 poster under `object-cover` is at least 889 or 1245 CSS px wide. A 390 px phone was told 390 and upscaled the 1024w file 1.74×. PageHero now says `(max-width: 888px) 889px, (max-width: 991.98px) 100vw, (max-width: 1244px) 1245px, 100vw`. That string assumes a 16:9 poster, which every hero poster here is, because each is a frame of its video.

**Measured on the deploy preview against production, headless Chromium, CDP bytes in 8 s, two runs each.**

- At 390×844 (DPR 3, `isMobile`), the LCP element moved from the `VIDEO` (via its poster) at 1140–1176 ms to the poster `IMG` at 708–1048 ms.
- Lighthouse mobile median of 3 went from LCP 3025 to 2888 ms. CLS is 0 on both sides.
- At 1440×900 the LCP element is still the video, now as the 1080p webm's first frame. Chrome scores an image by its natural pixels, and an 854×480 poster (0.41 MP) loses to a 1440×700 frame. Lighthouse desktop: 887 vs 896 ms, CLS 0.0031 both, unchanged.
- Bytes at 390, video plus every poster: before 2.20 and 2.13 MB, after 1.89 and 1.90 MB, under the 3 MB line. The hero poster itself is 40 KB at w=854.
- Mid-fade frames were caught at opacity 0.78–0.89, about 330 ms after `playing`.

**Not done: the sharper poster itself.** Frame 0 of each hero video (`wc-teacher-1080`, `wc-first-day-1080`, `wc-services-720`) was extracted with `ffmpeg -frames:v 1 -q:v 1` and matches the old poster's shot and framing exactly, at 1920×1080, 1920×1080 and 1280×720. Services has no 1080p: its master is 1280×720. Uploading the frames needs a public URL for the Prismic connector, or the media-upload workflow, and this session's permission policy refused both as a public upload. So no asset and no release exist. The ask is reddoor-maintenance Operator decision 73. Once a 1920 poster is published, desktop LCP should move to the poster, and the srcset will reach 1920w with no code change, because the cap reads the field's dimensions.

**Instruments.** The first byte-counting run waited 30 s for a hero `<img>` that production does not have, and summed bytes over the whole wait. Its numbers were discarded, and the script now freezes the sum at 8 s. The fidelity gate's `page-diff` lives in the operator's user-level skills, which do not reach a cloud session. Its substitute, the SSIM of hero stills, was shown to fail on a known-different pair (0.519) before its passes were read. One local smoke failure (`/projects` hover sweep, 30 s timeout) also failed on a clean `main` worktree and passed in CI, so it is the container's speed. One CI red was mine: two new tests without regenerating `docs/COMPONENTS.md`.

Mutations: the brief's four, plus fourteen more from two review rounds. All eighteen go red, plus two more for the 1920 clamp and width 0. The table is in #21.

## 2026-10-14 — The /privacy page, its footer link and the intake form's notice (`claude/privacy-page`)

Ported reddoor-starter's privacy policy (`src/lib/privacy/*`, `src/routes/privacy/`, `PrivacyNotice`) onto this kit-2 site, the way data-dynamiq did: the `virtual:privacy-services` plugin reads `svelte.config.js`'s `kit.csp` and adapter, not kit 3's `sveltekit.config.js`, and the load reads Turnstile's sitekey from `$env/dynamic/public`, the same variable `TurnstileWidget` reads.

The switches are derived, and `scripts/privacy-services.test.ts` pins what they derive for this site: forms (the `/join-the-team` intake calls `createIngestAction`), Netlify (the adapter), Vimeo (frame-src admits `player.vimeo.com`), Adobe Fonts (`src/app.html` loads `use.typekit.net/noj4tji.css`); no YouTube, no Google Fonts (style-src admits `fonts.googleapis.com` but nothing loads it), no newsletter. Turnstile turns on at request time when `PUBLIC_TURNSTILE_SITE_KEY` is set. GA4 is not derived, because nothing calls `initAnalytics` yet; the analytics-tag PR comes after this page, so `site-config.json`'s `privacy.discloseAhead: ["ga4"]` discloses Google Analytics before the tag lands. That entry is a bridge, not a switch: a test fails once the build derives GA4 by itself, so the analytics PR has to delete it.

`/contact` has no form here (it is a `mailto:`), so the intake is the only form that gets the notice. The footer link went on the license line, not on the copyright line: on the copyright line it wrapped at 390px and grew the footer from 1001px to 1021px against the reference (`tests/smoke/footer.spec.ts`). The page stays DRAFT, so it is noindexed (the starter's `isNoindexPage` was ported into `$lib/seo` and the layout), and it is kept out of the sitemap until the DRAFT flag is cleared. The legal name is the footer's "Williamson Construction". The privacy contact email and the effective date are left empty, so the page shows "[privacy contact email]" and "[effective date]" until someone supplies them.

`hovers.spec.ts`'s `/projects` link sweep times out at 30 s in a cloud container on `origin/main` too, so that failure was already there before this change.

## 2026-10-20 — SvelteKit 3 and adapter-netlify 7, ported from reddoor-starter#187 and #188 with williamson-homes#47's review fixes (`claude/kit3-adapter7`, into `main`)

Renovate's #28 (kit 3) and #27 (adapter-netlify 7) could only land together, because adapter 7 peers kit `^3`, and each was red alone. This replaces both. P1-53 held this repo behind P1-64, whose `@types/node` (#34) is on `main`. It is the same port as williamson-homes#47, done the same day: the starter's two kit 3 commits applied as a patch, the rest by hand, plus both majors that PR's review found in the starter's version.

**The config was rebuilt from this site's own.** The new `sveltekit.config.js` is williamson-homes' new config plus this site's three additions: Adobe Fonts (`use.typekit.net` in `style-src` and `font-src`, `p.typekit.net` in `style-src`) and Prismic's S3 media host. I loaded it side by side with the old `svelte.config.js`. The CSP compares equal as JSON, the alias is equal apart from kit 3's `$lib`, the two prerender handlers are equal with whitespace normalised, and `compilerOptions` and `preprocess` are equal.

**What the patch could not see**, all found by a sweep for every kit 2 spelling rather than by the build:

- **The `join-the-team` intake form.** The only live form here read `FORMS_INGEST_URL` and `FORMS_INGEST_TOKEN` through `$env/dynamic/private`. Under kit 3 that read is `undefined` with no `src/env.ts` declaring them, so every applicant would be told "temporarily unavailable". It reads `$app/env/private` now. Its unit test mocked `$env/dynamic/private` and now mocks `$app/env/private`. The test feeds the action fixed values, so it shows the action forwards what `$app/env/private` gives it. It never sees `src/env.ts`: a variable removed from there leaves it green. Declaration is the gate's and `svelte-check`'s to catch, and both go red.
- **Two `csp-policy.test.ts` cases**, the S3 media host and Adobe Fonts, read `config.kit?.csp`. On kit 3 that is `undefined`, which leaves both checking an empty list. Both read `config.csp`.
- **Smaller fixes:**
  - The privacy-services fixtures were kit 2-shaped.
  - `ClientInit` now comes from `@sveltejs/kit/hooks`.
  - The `/dev` harness routes and their guard test moved to `$app/env`.
  - Seven `error(n, { message })` calls became `error(n, message)`.
  - Two intake-form tests mocked `$env/dynamic/public` with `{}`. Vitest's strict mocks then failed nine tests once `TurnstileWidget` read `$app/env/public`, because a namespace import needs the export to exist. They now mock `$app/env/public` with `PUBLIC_TURNSTILE_SITE_KEY: undefined`.

**From williamson-homes#47's review**:

- **The gate's origin test runs under Netlify's whole build environment**, `NETLIFY`, `CI` and `CONTEXT` included, once per deploy context.
- **`scripts/prerender-origin.mjs` runs first in `pnpm test`.** It builds with `URL=https://www.williamson-construction.com`, the origin the live site's canonical carries. The control was measured on `main`'s kit 2 build: 36 files and 13 carrying production, so it requires at least 28 and 10. The branch gives 35 and 13. The missing file is `build/_headers`, which adapter 7 writes into `.netlify/v1/config.json`.

Dependencies: kit 2.70.3 → 3.1.0, adapter 6.0.4 → 7.0.1, svelte 5.57.1 → 5.57.2, cookie 0.7.2 → 2.0.1. Kit 2's `@types/cookie`, `kleur`, `set-cookie-parser` and adapter 6's esbuild and toml parser went. `@reddoorla/maintenance` stays at 0.108.

**Measured.**

- **Prerendered head tags:** `main` and this branch were built with the real origin and `NETLIFY` set. Every prerendered page's title, canonical, og and twitter tags are identical between the two, 221 lines each.
- **`/health` on `vite preview`:** it reported the three form variables `true` when set and `false` when unset.
- **The join-the-team action against a local stub ingest:** with the variables set, a `testMode=true` POST answered 200 and reached the stub with the configured `x-forms-token`. With them unset, it answered 500 "temporarily unavailable". A foreign `Origin` got 403 both times.
- **Checks:** `pnpm check` gives 0/0, `pnpm lint` is clean, and vitest gives 880 passed and 3 skipped. The gate passes 16 of 16.
- **Playwright** gives 80 of 81. The one failure, `hovers.spec.ts`'s `/projects` link sweep, timed out waiting on the 28th link. It fails on `main` in this container too.

**Mutations**, each red:

- `FORMS_INGEST_TOKEN` dropped from `src/env.ts` fails "declares every variable".
- A restored `svelte.config.js` stops vitest and `pnpm check` with `config_file_unsupported`.
- A `$app/stores` import fails the stores test and gives one `svelte-check` error.
- A `paths.origin` set when `NETLIFY` is set fails all three context tests.

`@prismicio/svelte` 3 is reddoorla/williamson-construction-co#36, another worker's. This branch is cut from `main` and will take #36 by merging `main` if #36 lands first.

**Review round 1** ran three lenses. The runtime lens found nothing a visitor, a search engine, the form or Netlify would see. It compared all 35 built files (only `_app/version.json` differs), 26 server-rendered cases through both builds' Netlify function handlers, the form with and without JS, and navigation and background video in a browser with no CSP violation. The gate lens found no defect. Every mutation it tried went red, the 22 of them listed in the PR. Each `$app/env` spelling the gate's regex cannot see (dynamic import, `export * as`, an aliased namespace) fails `svelte-check`, which CI runs. CI ran 883 tests (the 3 local skips run there) and Playwright 81 of 81: the hover sweep that times out in this container passes in CI. The completeness lens found one major, and it is in `@reddoorla/maintenance`, not in this repo. The launch recipe decides whether `/dev/match` is guarded by looking for the string `$app/environment`, so this branch's `$app/env` import would stop a launch with a false "the matching twin would ship". williamson-homes, merged today, has the same routes. The fix is reddoorla/reddoor-maintenance#1565, in which the check accepts `$app/env` too. This PR's own findings were minors, so its round is clean. Reverting the import is no answer, because `svelte-check` on kit 3 cannot resolve `$app/environment`. Two wording minors are corrected here:

- The unit test's claim above is now limited to what the test can see.
- A comment on what `envReads` covers now names `svelte-check` as the backstop.

## 2026-10-20 — `@prismicio/svelte` 3, landed after kit 3, and a smoke test that makes the simulator render a slice (#36)

Renovate's bump (#33) was red on `svelte-check`: `'$$_rotalumiSecilS0.$$slot_def' is of type 'unknown'` at `<SliceSimulator let:slices>`. 3.0.0's `SliceSimulator` renders `{@render children?.({ slices })}` and has no `<slot>`, while 2.2.x has only the slot, so no page works on both versions and the fix ships with the bump. The page now uses the `children` snippet, which erp-industrial already had.

**What else 3.0.0 changes**, read from the published `dist` (2.2.2's is byte-identical to 2.2.1's):

- `PrismicImage` derives a missing `height`/`width` from the aspect ratio. No `PrismicImage` here passes either alone.
- The kit `PrismicPreview`, which this site mounts during preview sessions, moved from `invalidateAll` to `refreshAll`. Its exit path now calls `goto(url, { refreshAll: true, reset: false })`.
- The rest is formatting.

**Why it waited.** Review round 1's correctness lens found that on kit 2.70.3, `_goto` reads only `invalidateAll` and `noScroll`. When an editor exits a preview from `/preview/about`, the page's load reads only `params.uid` and the layout's reads only the preview cookie, so neither re-runs: the draft stays on screen and the toolbar stays mounted. Visitors never mount the component. The operator chose to hold #36 until kit 3 landed (#37, kit 3.1.0, 21:46Z), then merge `main` into it. Kit 3.1.0's `_goto` reads both `refreshAll` and `reset`, so the defect is gone. On the merge, only `pnpm-lock.yaml` conflicted; it was regenerated with pnpm from `main`'s lockfile, and the PR's lockfile delta against `main` is the same 16 lines it was against kit 2.

**The defect class that hid the break.** The simulator specs checked only framing headers, so a simulator that mounts and renders nothing passed them. The new test serves a host page at `https://simulator-smoke.prismic.io/` through `page.route`. It grants that host Chrome's `local-network-access` permission, runs `@prismicio/simulator`'s `ready` / `connect` / `setSliceZone` handshake, and asserts that a `headline` slice renders with no page error.

The results:

- It passed on v2.
- It went red on v3 without the fix, and red with `SliceSimulator` imported from the wrong module.
- It went red with the snippet renamed: the handshake returned 200, and still nothing rendered.
- Driving the deploy preview through the same handshake rendered the slice on a production build.

**Belief corrected on contact.** The test's first version failed on the known-good v2 page with `ERR_BLOCKED_BY_LOCAL_NETWORK_ACCESS_CHECKS`: Chrome blocks a public origin from framing localhost until the permission is granted.

`tests/interaction/hovers.spec.ts:175` fails in the cloud container on `main` too while CI passes, so it is environment-only. The starter carries the same slot form: reddoorla/reddoor-starter#195.

## 2026-10-27 — Fleet test audit: 24 design-value and unreachable pins go, 7 real catches kept as contracts (#42)

**Why.** The fleet test audit (reddoorla/reddoor-workspace `audits/2026-10-26-fleet-test-audit/report.md`, batch B) found that this site's unit and Playwright suites pin design values a human is entitled to change: class lists, px, ms, opacities, exact colours, exact counts. Each flagged assertion was given a reviewer mutant, the smallest source edit it was there to catch, and each mutant was classed by what a visitor would see. Of the 31 mutants, 16 are **invisible** (Modal, ScreenWidthMedia's Vimeo path and Slider's fade mode mount only on `/dev` routes, which 404 in production; `neutral-600` and `neutral-950` are used by no class; the noscript reveal rules guard markup no shipped slice server-renders), 8 are **design values** (the reveal stagger, the background video's fade timing, the invalid textarea's red border, the CTA heading sizes, the phase bubble's hover fade, the inverse button's border) and 7 are **contract losses**. Review round 2 moved the inverse button back: its exact `border-white` stays counted among the 8 design values, and a contrast floor is added on top, so the CTA's text and outline must still clear 4.5:1 and 3:1 against the dark ground. It is not an eighth keep; the 7 above are unchanged. Round 3 made that floor read every colour a designer can name (oklch tokens, Tailwind's palette, an arbitrary `[#hex]`, and no border class at all, which draws in the text colour), failing by name on one it cannot measure. The first two groups stay removed. The Playwright rewrites (the hover sweep, the mobile-nav icon cross-fade, the modal's narrow-screen gutter, the font check) drop the pins and keep what a visitor observes: hovered link contrast at AA, icons swapping, the dialog inside the viewport, every used face loaded. Dropping the mobile Menu button's 64x64 pin left the shipped header's toggle with no size check at all, so review round 2 put back a floor instead: width and height >= 24 (WCAG 2.5.8), with the close icon inside the button's box. By hand under `REDDOOR_GATE_SERVER=dev`, `w-16` to `w-4` turns it red (16 < 24) and `w-12` (48px) stays green.

**What was kept, and how each keep was proved.** Each of the 7 real catches is replaced by an assertion that names no design value, then proved red with the reviewer's own mutant through `mutate.mjs --in-place` (7 red of 7):

- The message box losing its focus ring: the input and the textarea must carry the same class string, which asserts the two agree, not what the classes are.
- The dark CTA band (navy headline on near-black, about 1.9:1; or a light ground under white text, about 1.3:1): one test resolves the headline's text colours and its ground through the shared `src/test-utils/colour.ts` helper (since round 4) and asserts contrast >= 4.5. It catches both mutants.
- MediaText's imageLeft doing nothing: the media column's `lg:order` must sort before the copy column's, a relation between the two.
- The VideoBand and PageHero posters falling out of their boxes: the poster and the video must both overlay their box (`absolute`), an overlay contract rather than a size.
- The SectorFeature accent line at 1.3:1: its text colour against its ground (white unless an ancestor paints one), both resolved through the same helper since round 5, must clear 4.5.

`docs/COMPONENTS.md` was regenerated, because its per-module test counts moved.

**Checks.** prettier and eslint are clean, and vitest gives 882 of 882 (97 files) after review rounds 1 to 4. Round 2 also widened the Modal close-button floor to read `size-N`, `h-N`/`w-N` and arbitrary `[Npx]`/`[Nrem]` as well as `min-h-N`, and the Field border check to accept an arbitrary `border-[#hex]`, so an equivalent utility is no longer a false red; its 10 mutants all behaved as expected (5 red, 5 negative controls survived). Round 3 made the Modal floor apply a `max-h-*`/`max-w-*` cap to a fixed size (a `min-*` still wins, as in CSS); with the CTA colour fix its 12 mutants also behaved as expected (6 red, 6 survived). Round 4 found the root cause under rounds 1 to 3: the class-to-colour resolver lived twice, verbatim, in the CtaBanner and Field tests, and both skipped forms they did not model, so `border-white/20` fell through to the text colour and passed at 17.4:1 an outline a visitor sees at 1.9:1. It is now one helper, `src/test-utils/colour.ts`, that both import. It composites `/N` alpha and 4- and 8-digit hex over the ground, reads `!` as the same colour, lets `bg-transparent` climb to the ancestor's ground, resolves `var(--color-*)` aliases, tells sizes (`text-[clamp(...)]`, `text-[1.2vw]`) from colours whatever the class order, and throws by name on anything else that sets the colour (hsl, a breakpoint colour, a per-side border, and `dark:`, because this site ships no dark scheme). The Modal floor reads `size-11!`/`!size-11`, `max-w-px` and breakpoint caps. Its 32 mutants, the reviewer's 23 among them, behaved as expected (13 red, 19 survived), and every earlier round's set was re-run at the same commit, all as expected. Round 3's `border-[rgb(...)]` mutant, there to prove an unmeasurable colour fails, became measurable, so its input is now an hsl(). `svelte-check` reports 30 errors, all route `./$types` implicit-anys under `src/routes`. The worktree shares the clone's `node_modules` by symlink, and kit 3 writes its generated tsconfig there, so the route types resolve against the clone. The same worktree at `origin/main` gives the same 30, and the clone itself gives 0. The four changed Playwright specs, run against a production build (`REDDOOR_GATE_SERVER=preview`), pass except `hovers.spec.ts:175` on `/projects`, which times out at 30s. It also times out on an untouched `origin/main` worktree here, and the 2026-10-20 entries record it as environment-only, passing in CI. One run also showed `modal-centring`'s scroll-lock test red (616 → 592); that spec's scroll test is untouched, and it passed on the rerun.

Round 5 found that round 4 had not finished the job: the resolver lived three times, not twice. This PR had also pasted it into `site-slices.test.ts` for the SectorFeature accent, and round 4 missed that copy (and wrongly believed main already had it; main's test was `toContain("text-secondary")`). That copy read only `#rrggbb`, `white` and `black` from `@theme`, and skipped any class it could not parse to climb to an ancestor. So an AA accent of `text-neutral-600` (7.8:1), `text-[#5c4810]` (8.8:1) or `text-secondary!` went red, while the unchanged gold accent on a `bg-[#1a1a1a]` (2.65:1) or `bg-neutral-900` (2.73:1) section passed, measured against white, and so did a `text-secondary/30` accent (about 1.6:1) under an h2 with `text-primary`, because it climbed to the h2's navy. The copy is deleted and the test now uses the helper's `textColours` and `groundOf`. Those six inputs plus two controls are its 8 mutants; all behaved as expected (4 red, 4 survived), every earlier round's set was re-run at the same commit, all as expected, and vitest still gives 882 of 882. Round 5's three minors (variants that match at rest, such as `last:` and `optional:`, skipped as if they were interaction states; MediaText's `lgOrder` reading `lg:order-first` as 0; a gradient or image ground skipped so the ground falls through) are filed as #43, #44 and #45 rather than folded in.

**What surprised me.** The reviewer's why for the PageHero poster ("pushes the title panel") was wrong: the panel is a sibling and does not move. The real failure is two half-width flex items side by side. Its why for the hero's `sizes` ("looks soft") was wrong too: with no media condition matching, the HTML `sizes` algorithm already falls back to 100vw, so that pin guarded nothing.

## 2026-11-01 — OurPlan stops widening the home page on desktop (P1-90, `fix/p1-90-mobile-overflow`)

P1-90's census (reddoorla/reddoor-maintenance#1876) read `/` as 1057px wide at 1024 and named "`div.w-full.shrink-0` to 1878px (testimonial slider)" and a cut blockquote. **The slider was not the cause.** Hiding elements one at a time found OurPlan's step panel. The census tested only up to 1024; the overflow runs from 992px to about 1320px, up to 41px (1321 at 1280).

The rebuild copies the reference faithfully. `.plan-container` has `padding-left: 8%` and `position: relative`, and the active `.plan-1` has `width: 100%` and `position: absolute` (shared.css:6602-6619). An absolute box is as wide as its container's padding box but starts at the content edge, so the panel ends 8% of its column past the right edge. Only its empty `padding-right` is out there: its text and buttons end inside the blue container at every width (1007px at 1024). `overflow-x-clip` on the blue container removes the overflow. Review round 1 diffed screenshots at 13 widths with tabs focused and buttons hovered and found 0 changed pixels. The LEDGER carries the deviation.

**The ported spec needed a better clip rule.** Vineyard's reviewed version (reddoorla/vineyard-custom-homes#108) skipped text only inside an ancestor clipped to 1px or less. Here that fails `/`, `/about-us` and `/services` at every width, on testimonial slides parked outside their `overflow: hidden` track (at 390 "Have a team that can" sits at 354–645 in a track at 50–340, so none of it is painted). The new check asks, line by line, whether any of the text can be seen through every clipping ancestor, and respects containing blocks. A scroll container (auto/scroll) maps the line onto its box, since a visitor can scroll it in. The edge test still uses the unclipped line, so text cut by a full-width clipping section still fails.

Review round 1 found that the first version treated scroll containers as fixed windows. Its fixture (a nowrap line below the fold of a vertically scrolling box) was reported by the old rule and missed by mine. The rewrite reports it when run on a blank page. Injected into OurPlan on `/`, though, the same fixture stayed green. Round 2 found why: the site's 16px body font sets "BELOW FOLD" 90px wide, so the line ended at 380 and never reached the 390 edge (a blank page's default font is wider). With the margin moved so the line straddles, the real spec fails as it should.

Round 2 found the opposite kind of hole: false failures. The containing-block test knew only `position` and `transform`, but Tailwind v4's `translate-*` utilities set the separate `translate` property. `filter` and `contain: paint` also form containing blocks, `contain: paint` clips, and a fixed box inside a transformed ancestor is clipped by it. All four are now in `seen()`. On ten blank-page fixtures, the three new skip cases give the right answer, and so do the seven old ones (two skips, five cuts). The committed version got those three wrong.

Round 3 (P1-90d) found seven more holes in `seen()`, each reproduced on a blank-page fixture and checked against a paint test: screenshots of the line's region against the same page with all text transparent. None of them fires on this site's routes today. Six were false failures. `backdrop-filter`, `transform-style: preserve-3d` and `content-visibility: auto` all form containing blocks, and the last also clips. `clip-path` clips. A designed ellipsis (`text-overflow`, Tailwind's `truncate`) was reported as cut because the edge test used the unclipped line. And a line whose only visible part lay past the screen still counted as seen. The seventh was a false pass: the walker never entered open shadow roots. All seven are fixed. Clipping now also uses the padding box, not the border box, which was the round's one reproduced nit. The ellipsis case ends the line where its clip ends, so an ellipsis box that itself runs past the edge still fails. On 26 fixtures, the 8 controls and the 18 attacks (four of them new: an ellipsis box past the edge, slotted text, and shadow text inside a clipping host or a clipping shadow box), every answer agrees with the paint test. The four the reviewer first expected otherwise (container-type inline-size, the two `contain: layout` cases, `overflow-clip-margin`) were its own expectations, overturned by the paint test, and the function already agreed with the paint. The spec passes 90 of 90 on a production build. With `overflow-x-clip` reverted it fails `/` at 1024 and 1280, on both of two runs. The same `measure()` goes into the-tower-burbank#40, the-pointe-burbank#56 and beachfront-dentistry's new PR. Not handled, and left as written: `overflow-clip-margin`, text cut at the left edge, and a peek carousel's straddling card, which counts as cut although a visitor can scroll to it.

Round 4 found that round 3's paragraph above overstated it. "All seven are fixed" was not true, and three of my round 3 changes were new false passes, each passing on `abcb084`:

- Padding boxes came from `clientLeft`/`clientWidth`, which are 0 on a plain inline box. So an `overflow-hidden` or `contain: paint` `<span>` or `<a>` made its text unseen, though overflow does not apply to inline boxes.
- The ellipsis rule fired on any ancestor with `text-overflow`, though the ellipsis is drawn only by the line's own block container. A `truncate` on a section or a flex row draws none.
- clip-path was narrowed to the border box, though `inset(0 -100vmax)`, the full-bleed trick, reaches past it.

It also found false failures:

- clip-path, and mask-image, which was never handled, applied only on containing ancestors, though both clip every descendant.
- The off-screen check covered only the right side, so a drawer parked at `translateX(-100%)` counted as seen.
- A bare slotted text node started its climb at the light-DOM host and skipped the shadow tree's clip.

And the claim that A11 (`overflow-clip-margin`) agreed with the paint was wrong. Its paint is the same as C5's, which counts as cut, so A11 is a false pass. It stays on the not-handled list.

All of these but A11 are fixed: inline boxes skip the overflow branches, the ellipsis counts only on the line's block container, clip-path narrows only for an inset() with no negative inset, both clip-path and mask-image apply on every ancestor, the screen check needs some of the line on screen at both edges, and a slotted text starts at its slot. Not handled, and now written down: closed shadow roots (page script cannot see their slots), `overflow-clip-margin`, text cut at the left edge, and any scroll container (auto or scroll) whose content straddles the edge, not only a peek carousel: a wide table in an `overflow-x: auto` wrapper also counts as cut although a visitor can scroll it.

P1-90d also added one skip: text inside an `inert` subtree. On beachfront-dentistry's `/your-first-visit`, from 768 up, the team Slider's next card straddles the edge. It is a designed peek, under the operator-directed edge fade from 992 up. The Slider marks every slide not on view `inert` and `aria-hidden`, and this site's Slider does the same. On the round 3 and round 4 fixture sets (54 fixtures), every answer agrees with the paint test, except the closed-root case and the four not-handled ones. The spec passes 90 of 90 on a production build, and with `overflow-x-clip` reverted it fails `/` at 1024 and 1280, on both of two runs.

Not this PR's: `tests/interaction/hovers.spec.ts` "/projects: every plain link stays at AA when hovered" times out at 30s on `main` too.

## 2026-11-02 — Batch C: the animateIn delay and ScreenWidthMedia caps assert behaviour (hand port of reddoor-starter#225; #49, `claude/fleet-test-audit-batchc`)

The fleet test audit (reddoorla/reddoor-workspace `audits/2026-10-26-fleet-test-audit`, batch C) found the pin that reddoor-starter#225 rewrote in the starter. This is a hand port of its intent, modelled on vida-legacy-foundation#128, not a cherry-pick: this site's ScreenWidthMedia test differs from the starter's pre-fix file.

`animateIn`'s "honors a custom delayMax" asserted `transitionDelay` was exactly `400ms` for an element at `left: 500` in a 1000px viewport with `delayMax: 800`. It now asserts three relations: `delayMax: 0` gives no delay, `delayMax: 100` keeps the delay at or under 100, and with `delayMax: 800` an element at `left: 800` gets a strictly later delay than one at `left: 200`. The third is the one that matters, because the first two hold even if the delay ignores position. It also checks the delay ends in `ms`, since `parseFloat` drops the unit. The delay is `delayMax * left / innerWidth`, so all of it holds on the code as written; the `stagger` branch is untouched.

ScreenWidthMedia had no soft-cap test and a hard-cap test that advanced 60 seconds ("reveals eventually"), so there was no timer-count pin to remove here. The component now exports `VIDEO_REVEAL_HARD_CAP_MS = 6000` from a module script, with a trailing comment rather than a JSDoc because the capability index takes the first comment after a component's first `<script>` as its summary. The soft-cap test is new: it resolves `setQuality`, sends no `bufferend`, advances to the cap minus 1 ms and asserts the iframe has revealed, which only the soft cap can have done. The hard-cap test checks hidden at the cap minus 1 and shown at the cap. The teardown `vi.getTimerCount()` checks stay. `animateIn.marker.test.ts` is left alone: its one `delayMax: 0` is a setup value, not a pin. There is no `guard.test.ts` here, so the guard part of #225 does not apply. `docs/COMPONENTS.md` was regenerated by `scripts/capability-index.mjs`: the test count moved from 480 to 481 and ScreenWidthMedia's from 10 to 11.

Mutation results, seven mutants named before the run (vida's set re-pointed, finds unchanged), run with `mutate.mjs` against the committed tests: M1 (`delayMax` ignored) red, M2 (delay ignores position) red, M3 (`delayMax` above 400 clamped to 400) survived, M4 (soft cap armed as `setInterval`) red, M5 (soft cap removed) red, M6 (hard cap at twice the constant) red, M7 (soft cap not clearing the hard cap) survived. `MUTATE_SUMMARY mutants=7 red=5 survived=2 stillborn=0 unexpected=0`. M3 is a design value that changes timing only. M7 is invisible, since `reveal()` is idempotent. M4 is an equivalent mutant: it is red only because the test fakes `setTimeout` and `clearTimeout` but not `setInterval`, so the interval never fires on the test clock, and in a browser it reveals at 1.2s as the timeout does. That makes four behaviour kills of seven (M1, M2, M5, M6). The old tests were not run against the mutants here; vida's run of the same set had M2, M4, M5 and M7 surviving them. One catch is lost by design: the old "reveals eventually" test bounded the hard cap at 60 s, and the new hard-cap tests read the constant, so a hard cap of 10 minutes now passes (review 1's X3: old test red, new suite green). The cap is a duration, which the rule treats as a design value, and the poster still shows, so the bound is not kept; the starter and vida carry the same gap.

Full suite: 97 files, 880 passed, 3 skipped, on a quiet run; under whole-suite load `scripts/kit-config.test.ts` ("hands kit the CSP baseline") can hit its 5 s timeout, and it passes alone. This PR does not touch `scripts/`. prettier, eslint and svelte-check (0 errors, 0 warnings) are clean.

## 2026-11-03 — The site takes the starter's test tiers: `test:smoke` is `@smoke` only (P1-84 batch A, #50, `claude/fleet-test-audit-tiers`)

This site never took the tiers reddoor-starter#180 shipped, so `test:smoke` was a bare `playwright test` and all 171 Playwright specs, comp geometry and hover-timing pins included, blocked every merge. #42 removed the design pins from the vitest side; this is the Playwright side of the same audit (reddoorla/reddoor-workspace `audits/2026-10-26-fleet-test-audit`, batch A, option 1). It moves tests between tiers and deletes and skips nothing. `test:smoke` is now `playwright install chromium && playwright test --grep @smoke`; `test:nightly` is `--grep @nightly`; `test:scaffold` is `--grep-invert @smoke`; `test:e2e` is everything. `test` is unchanged, and `ci.yml` calls the shared workflow, so CI picks the tier up through `test`. CLAUDE.md gains the starter's "Tests build; they don't freeze" section, with a nightly row and a hydration rule.

**Counts** (`--list`): 125 `@smoke`, 2 `@nightly`, 44 untagged scaffold, 171 in all. `--grep-invert @smoke` is 46, the 44 and the 2 nightly. In the gate: the 16 route loads, the 4 font specs, both landscape specs, the 90 overflow cells (15 routes at 6 widths), `/privacy`, the 5 simulator specs, the 2 axe specs, and 5 interaction specs (menu Tab-out, click-away close, Tab after Escape, and the two no-JS reveal specs). Scaffold: footer, gutter and reference geometry (16), all of hovers (18), the menu's geometry, icon and timing specs (5), the modal's centring and viewport specs (2) and the slider clipping specs (3). Nightly: the reveal's frame trace and the modal's scroll lock.

**Judgment calls.** (1) The hover AA sweep stays out of the gate although AA contrast is a contract. It reaches the page through `hovered()`, which sleeps 200 ms and 1000 ms per link, and its `/projects` cell times out at 30 s on `main` as well (alone, with one worker, here too; PR #46's entry already said so). A gate test with fixed sleeps that fails on `main` is not a gate. Making it one means a settle on `getAnimations()` in place of the sleeps, which is its own change. (2) The mobile menu's four-link Tab test named the links ("About", "Services", "Projects", "Contact"), so a fifth link would have gone red with nothing broken. It now tabs through whatever `#wc-menu a` holds, read off the page. (3) The modal's centring and viewport specs read `boundingBox`, which `@smoke` bans, and the Modal mounts only on `/dev` routes (#42), so they stay scaffold; the scroll-lock half has a fixed 300 ms negative wait and is nightly, as in the starter. (4) The no-JS reveal specs are `@smoke` (a visitor with scripting off must see the content), and the frame-counting trace is nightly. (5) Nothing in the repo set a hydration marker, so the gate could not tell "hydrated" from "loaded". The root layout's `onMount` now writes `html[data-hydrated]`, as in reddoor-starter and the-tower-burbank, and nothing styles from it. The route and 404 specs read console errors only after it (the two tier reviews of the sibling sites found that an error thrown while hydrating shipped green otherwise); the overflow, font and axe specs wait on it before measuring or scanning. The landscape and simulator specs already wait on a signal only script produces (the retrying accordion click, the handshake).

**Mutants**, six named before the run, each applied to source, run against the whole `@smoke` set with `--workers=2` on `vite dev` (port 5281), restored with `git checkout`. M1 `overflow-x-clip` removed from OurPlan (P1-90): red, 2 failed (`/` at 1024 and 1280). M2 the footer's Privacy link deleted: red, 1 failed. M3 the header's focus-out no longer closes the menu: red, 2 failed (Tab-out, click-away). M4 a throw at the top of the root layout's `onMount`: red; the whole-set run was cut off by my 590 s timeout after 36 reds (each overflow cell waits 30 s for the marker), so the verdict is the pages spec alone, 16 failed of 16. M5 `X-Frame-Options` no longer deleted for the simulator: green, 125 passed, an equivalent mutant (SvelteKit never sets that header on that route, so the delete is a no-op); the real mutant, `if (false && cmsFramed)`: red, 4 failed (the three framing specs and the handshake). M6 the home logo's `aria-label` dropped: red, 2 failed (both axe specs). Unmutated: 125 of 125 `@smoke`, 2 of 2 `@nightly`, 45 of 46 scaffold; the one is the `/projects` hover sweep above, in a file this PR does not touch. The five interaction specs ran `--repeat-each=8` green (40 of 40). `vitest run`: 879 passed, 3 skipped (97 files).

**Nightly.** `nightly.yml` is the starter's, plus a step that opens or comments on a "Nightly Playwright failing" issue when the nightly tier goes red, since nothing blocks on it and nobody else reads it (gallerysonder's review round 1, m3). Not run: it only exists on GitHub.

**Not checked.** `pnpm verify` end to end; lint, prettier and the unit run were done on the changed files. The tiers save no runtime (the gate is 125 of 171); what moves is what a red means. `docs/workJournal.md` will conflict with batch C's entry (#49) on whichever lands second; both only append.

**Review round 1** (adversarial review of `92639ca`: 4 major, 3 minor, 3 nit, all folded in). The review found that four contracts had left the gate with the tier move: the PhaseSlider "See More" clearance (`max-[768px]:pb-8`, a shipped defect from #9 that the old bare `playwright test` caught and the new `@smoke` did not), the hovered-link AA sweep, the Menu button's 24px floor, and click-away. Click-away passed for the wrong reason: at 390x844 the point (200, 700) is the hero's `/contact` link, so the menu closed because focus moved to a link and the page navigated; dropping `<main tabindex="-1">` left it green. It now clicks a spot of `main` found with no link, control or tabindex ancestor and asserts the URL did not change. Beliefs corrected on contact: "the AA sweep fails on `main`" is true only for a cold, single run (it passes inside the full run, 171 of 171 in `main`'s CI, and 46 of 46 here), and the 30 s went to `hovered()`'s fixed 200 ms and 1000 ms per link, not to the sweep; replacing both with `:hover` polling and `getAnimations()` finishing makes it sleep-free and the six cells green (18 of 18 over three repeats in the review's probe), so judgment call (1) above is withdrawn. M5a is not an equivalent mutant: `@smoke` stays green, but `hooks.server.test.ts` goes red (1 failed of 12), so `pnpm test` catches it; and the nightly "2 of 2" holds only at one worker (red on all four runs at two, from two cold page loads on `vite dev` pushing the reveal past its 4 s trace window), so `nightly.yml` now passes `--workers=1`. The Menu button floor is gated as WCAG 2.5.8's constant, split from the opacity pins that stay in scaffold; it reads a `boundingBox`, which the `@smoke` wording bars, but a WCAG floor is a contract like `contrast >= 4.5`, so `CLAUDE.md` now says a box read against a WCAG floor is gateable; axe `target-size` was tried instead and cannot catch it (its spacing exemption passed `w-4`, `w-2`, `w-1` and `w-4 h-4` on the isolated Menu button). The landscape spec waits on `html[data-hydrated]` and counts the modal instead of an 8 s window, `gotoLoaded`'s marker wait has a 15 s timeout (a hydration break cost 30 s for each of the 90 cells), and `STARTER.md` and `accessibility.md` say which half of the reveal spec is gated. After: `@smoke` 135 of 135 twice (was 125; plus 3 slider, 6 hover AA, 1 Menu floor), scaffold 37, `@nightly` 2 of 2 at one worker, vitest 879. New mutants, each red on `@smoke`: `pb-8` removed from PhaseSlider (1, slider at 390px), `tabindex` removed from `main` (1, click-away), `--wc-link-fade` 0.75 to 0.3 (6, all hover AA cells), toggle `w-16` to `w-4` (1, the floor), `<LandscapeModal />` mounted in the layout (1, the landscape spec). Review round 2 was clean (1 minor, 3 nits, all folded).

Usage: not readable.

## 2026-11-04 — vitest 4 → 5, and the first change through a new `staging` branch (#30, `16695fe`)

Fleet majors phase 2, group B (the workspace's `briefs/2026-11-04-fleet-majors/`). The dashboard listed this site as a major behind on `vitest`. Renovate's PR landed as Renovate opened it: v5 needed no config change, and `vite.config` works as is. Locally, v4.1.12 and v5.1.0 both ran 97 files, with 879 passed and 3 skipped, and every test had the same status on both. CI's log shows `RUN v5.1.0`, 97 files and 882 tests passed, and 171 smoke tests passed. The lockfile moves only the vitest family, so the built site is unchanged.

Because no config changed, there was nothing to revert, so no mutation could go red. Pinning v4 with the same config stays green, as it did on ERP. The proof that v5 is in use is the `RUN v5.1.0` line, not a config difference. The one visible difference is that vitest 5 drops the quotes around `%s` arguments in `.each` titles, which renamed 86 tests here. Nothing filters on those names.

This site had no `staging` branch, so the staging flow starts here. `staging` was created from `main` at `803d82e`, #30 was moved onto it, and the promotion is #51, which the operator merges. Two steps are still his: the Netlify branch deploy for `staging` (the session's API call was refused) and the `staging` ruleset. Until the branch deploy exists, #51 was checked on its deploy preview instead. All 14 sitemap routes, an unknown path's 404 and `/health` gave the same status as production, and the same markup after normalising. A one-word change made the normalised diff fail, so the comparison does catch text changes.

## 2026-11-04 — #49 retargeted from `main` to `staging` (P1-84 batch C)

This site took the staging flow today (#30, then the promotion #51), so this PR moved to `staging`. I merged `origin/staging` (`3b0844c`). The only conflict was this file, where both entries are kept, and with this file left out the diff against `staging` matches the old diff against `main` line for line. vitest 5 is the one change under these tests. The unit suite passes 880, with 3 skipped. One mutant was re-run on v5 to prove the tests still bite there: with `animateIn` ignoring a custom `delayMax` (always `400 *`), "honors a custom delayMax" goes red (1 failed, 21 passed), and it is green again once restored.

## 2026-11-04 — #50 retargeted from `main` to `staging` (P1-84)

This site took the staging flow today (#30, then the promotion #51 at 4:51pm PT), and `staging` now has its own ruleset, so this PR moved to `staging` and will go to `main` in a promotion like any other change. I merged `origin/staging` into the branch (`88578de`). The only conflict was this file, where both entries are kept. With this file left out, the PR's diff against `staging` matches its old diff against `main` line for line, so round 2's clean review still covers the code. On vitest 5, lint, svelte-check and the unit suite (879 passed, 3 skipped) are green locally; CI runs the full `verify`, including `@smoke`.

## 2026-11-06 — jsdom 30 → 31, and the style reads now read what a browser reads (P1-102, `claude/p1-102-jsdom-31` into `staging`)

jsdom 31.0.0 replaced its CSS engine, and inline styles now read back the way Chromium reads them. On jsdom 30 this suite failed none of its tests; on 31 it failed 10 of 883, all in `animateIn.test.ts`, `animateIn.marker.test.ts` and `ContentWidth.test.ts`, and every one was a read of an inline style back, not a behaviour change. Chromium 153 gives jsdom 31's value for each of them. The operator chose to rewrite those reads in test files only, with no source change (workspace `decisions/2026-11-06-1745-p1-102-jsdom-31-style-serialisation.md`, answer (a); reddoorla/reddoor-maintenance#1967).

`translateY(0)` reads `translateY(0px)`. The harder one is the transition: `animateIn` writes a `var()` shorthand and then sets `transitionDelay`, and from then on the shorthand reads `""` in jsdom 31 and in a browser. The tests now read the transition the way a browser applies it, through `getComputedStyle`, with the easing token defined on `:root` the way `app.css` defines it. **Belief corrected on contact:** with the token undefined, jsdom 31 computes `transition-property: all` and `0s`, because an unresolved `var()` is invalid at computed-value time, so a computed read is only honest once the token exists. The tests use a sentinel curve for the token, so a match also proves the `var()` reached it. The marker tests' 'handed back to the stylesheet' checks now give the element a stylesheet transition, as a hover card has, and check the computed list goes from the reveal's `opacity, transform` back to the stylesheet's `box-shadow`. One read that still passed had gone vacuous on 31 (`"" === ""`): the reduced-motion check that nothing was written. It now reads `style.cssText`, and is listed in the PR.

The proof: vitest runs 97 files and 883 tests with the same per-file counts as `staging` (recounted with `--reporter=json` on both), nine source mutations each turn a rewritten read red, and `environment: 'node'` turns 413 of 868 tests red.

Review round 1 (one Opus reviewer, three lenses, all six sites at once) found no blocker. Its one major is folded in: the hand-back checks read only `transitionProperty`, so a release that removed `transition-property` alone, leaving the hover at 2.4s on the reveal curve, stayed green; they now compare the whole computed transition (`box-shadow`, `0.2s`, `ease`), and that mutation turns two tests red. Its nits (the triggered reduced-motion read, now `style.cssText`; ContentWidth's token, now set in `beforeEach` and cleared after) are folded in too.

Review round 2 (Opus, three lenses, the six PRs at once) found minors and nits only, so the review closes clean; the nits in this PR's own files are folded in.

## 2026-11-09 — /health names the route of this site's one form (`claude/health-declare-form-paths` into `staging`)

The fleet's nightly form test looked for a form only at `/contact` and `/`. This site has no form on either: its one form is the subcontractor intake on `/join-the-team`, whose action forwards the probe's `testMode` marker (forwarding proven live on 2026-10-20). So the nightly printed `form-e2e skip williamson-construction-co / no contact form (n/a)` every night, and a working form was never tested end to end (run 42579511593, 11-09). /health now lists the route in `forms.paths: ["/join-the-team"]`. The probe in reddoor-maintenance submits only on a contact route or a route listed there: `forms.testMode` vouches for one form's action, so a review of the maintenance change ruled out submitting any form it merely finds. The /health comment also named `contact/+page.server.ts`, which this site never had; it now names `join-the-team/+page.server.ts`.

Test change: the /health test's exact `forms` shape gains `paths`, because the declaration is the behaviour this PR adds. `pnpm verify` passes, with 135 Playwright tests.

## 2026-11-20 — Background videos are not served to automated browsers (P1-119, branch `claude/p1-119-no-video-under-automation`)

Prismic warned on 11-20 that the `williamson-construction` repository had used 80 of its 100 GB CDN bandwidth this month. The audit (reddoor-workspace `audits/2026-11-20-williamson-cdn-bandwidth/report.md`) found that our own automation was the largest measured share. This repo's CI ran 82 times since 11-01, and each run's `@smoke` suite pulled 316 MB from Prismic (277 MB of it video), with the a11y audit adding 40 MB. That is about 29 GB. The nightly `fleet-smoke` (the same suite, 20 runs) and `fleet-lighthouse` (browser and Lighthouse audits) add about 12 GB more. GA4's 871 human page views explain about 6 to 7.5 GB at most.

`BgVideo` now renders its `<source>` elements only in the browser, after mount, and only when `navigator.webdriver` is false. Playwright and headless Chrome set that flag; a person's browser does not. Whether the nightly Lighthouse run sets it is not shown: lhci's chrome-launcher passes only `--no-sandbox` as root, so it holds only if that Chrome runs headless. Check one nightly run's `network-requests` audit for `.mp4`/`.webm` before counting that share as saved. The server markup carries no `<source>` at all, because one in the HTML starts a `preload="metadata"` fetch at parse time, before any script can check anything. An automated browser gets the poster and no play control. Measured on this branch through a byte-counting proxy: the `@smoke` suite's video bytes went from 276.9 MB to 0.7 MB, and all 135 tests passed. A browser launched with `--disable-blink-features=AutomationControlled` (webdriver false) still got three sources and was playing `/services` at 6.9 s.

Mutations run against the new tests, each red: dropping the webdriver check (1 failed); rendering the sources in the server markup again (2 failed); inverting the check (20 failed); attaching sources but skipping only `play()` under webdriver (1 failed).

Costs worth knowing:

- This repo's Playwright tests no longer exercise real video playback; the unit tests in `BgVideo.test.ts` still do.
- Lighthouse now scores the home page without its videos, so its performance number reads better than a visitor's experience.
- A no-JS visitor already saw only the poster; a `BgVideo` with no poster and no JS now shows an empty box instead of the first frame. Both current callers pass a poster.
- A visitor's metadata fetch now starts after hydration rather than at parse, so the first frame comes a little later, behind the poster. Not measured.
- No real-browser test exercises the visitor branch now (hydration of the control, the observer, `play()`): Playwright sets webdriver, so the component returns early. Filed as an issue with the cheap fix (a `@smoke` test that unsets webdriver in an init script and aborts media requests).
- The 0.7 MB left on the CDN host in the measured run is not attributed; that host also serves the Prismic API (`/api/v2`), which the dev server and the slice simulator call.

The lasting fix is moving these files off Prismic: the operator chose to copy the 9 played files to R2 once the `reddoor-video` bucket exists (Mon 11-23). Monday's go-live alone covers only reddoorla.com.

## 2026-11-21 — Unsplash photos are allowed by the CSP and sized like Prismic's (#65, `claude/unsplash-img-src` into `staging`)

Every Prismic image field has an Unsplash tab, and a photo picked there is served from `images.unsplash.com`, not `images.prismic.io`. This site's `img-src` did not allow that host, so the first photo an editor picked from that tab would have rendered as its alt text alone: no warning in Prismic, `naturalWidth` 0 in the browser. Beachfront shipped exactly that on 11-20 (an article hero showed only its alt text), and the fleet audit that followed (reddoor-workspace `audits/2026-11-20-unsplash-csp-fleet-gap/report.md`) found five sites with the same gap, this one among them. Nothing here was broken yet; the live williamson-construction.com homepage carried no Unsplash URL when I re-read its `img-src` at 10:08am PT.

The change is reddoorla/beachfront-dentistry#152 ported: the host in `sveltekit.config.js`'s `img-src`, a kit-config test that reads the options kit actually receives, and `imgix()`/`srcset()` widened from Prismic-only to Prismic or Unsplash, because a picked Unsplash URL carries no width and serves the full original. Unsplash is imgix-backed, so the same `w`/`auto` params apply; Beachfront's hero went from 1,545,274 B to 565,435 B. `isPrismicImageUrl` is unchanged, so an Unsplash og:image still goes out as stored.

Mutations: dropping the host turns the new kit-config test red; making the sizing Prismic-only again turns the two Unsplash image tests red. Review round 1 (Opus) was clean: one minor, filed as #66, and one nit (the module header still said Prismic only), folded in. The unit suite passes 887; lint, svelte-check and build pass locally, and CI ran the rest.

One minor stays open, filed rather than fixed: a picked Unsplash URL carries `fm=jpg`, which in imgix beats `auto=format`, so these photos are sized and compressed but never served as WebP or AVIF.

## 2026-12-10 — Privacy policy final: DRAFT flag cleared (branch `claude/privacy-final`, into `staging`)

The lawyer's review on 12-10 found nothing wrong with the generic privacy policy these sites share, so the operator's decision (`decisions/2026-12-10-1959-privacy-lawyer-wording-roalson-values-and-gate.md`, answer 2(a)) clears `PRIVACY_POLICY_DRAFT` in `src/lib/privacy/policy.ts`. A visitor now sees no DRAFT banner on `/privacy`, the page no longer carries `noindex`, and `/privacy` is listed in `sitemap.xml`, since the sitemap reads the same flag. The comment in `seo.ts` and the sitemap now describe the flag as the switch it is, not as a draft state. Three tests went red with the flag cleared and were rewritten to the final behaviour: the privacy load's `draft`/`noindex` assertion, and the sitemap's exact-list test (which now includes `/privacy`) plus its "keeps the privacy page out" test, which merged into that list, so the unit total drops by one (892 to 891, counting 3 skipped). The page's own DRAFT-banner tests pass an explicit `draft` prop and were left alone, so the banner logic is still covered. Mutation: with the flag set back to `true`, two unit tests went red (the privacy load test and the sitemap list test); the privacy smoke spec does not read the flag and stayed green. `pnpm verify` passed (888 unit passed and 3 skipped, 135 Playwright).

## 2026-12-15 — /privacy gets its own meta description, and a titles/meta gate (#86, `d126a19`)

The cockpit flags sites for "page titles or meta descriptions missing or duplicated" (backlog P1-160). On this site, `/privacy` printed the home page's meta description word for word: `DEFAULT_DESCRIPTION` in `src/lib/seo.ts` is the home page's text, and a code route with no description of its own falls back to it. So did nothing else. Every other smoke route, `/about-us` included, has its own Prismic description (13 routes checked on production, one duplicate pair: `/` + `/privacy`). An earlier curl that seemed to show `/about` duplicating too was hitting a path that does not exist.

`/privacy`'s load now sets `meta_description` to "What information the <site> website collects, why, who else receives it, and some of the choices you have.", taken from the page's opening paragraph. The first wording dropped the paragraph's "some of"; review round 1 caught that as a minor, and it was folded in. The text lives in code beside the policy, not in Prismic, because legal routes are the named exemption in the P1-120 hard-coded-content census and `/privacy` has no Prismic document. This follows reddoorla/mantis-landscaping#103.

The gate is `tests/smoke/titles-meta.spec.ts` (`@smoke`). It requests every 200 smoke route and fails on an empty title, no description, or a title or description two pages share. Mantis's version checked duplicate titles only. Descriptions were added because a duplicate description is half of what the cockpit flags, and it is the exact defect on williamson-construction-co. Mutations, named in the brief before the code: removing the description turned the unit test and the smoke test red; giving `/privacy` the home page's description turned the smoke test red (the unit test cannot see that duplicate on a site whose default is empty). Before writing the gate I checked every smoke route on production, so it went in green on today's content. The flip side, filed as #85: a client editor who clears a page's SEO description now turns CI red on every PR. That is the audit's own rule, so the coupling stays.

Beliefs corrected: `pnpm verify` cannot finish in a cloud container. This repo's Playwright pins a browser build the container does not have, so the axe step and every browser-driven smoke spec fail at `browserType.launch`. Only the request-based specs, the new gate among them, ran locally. CI is the authority for the rest, and it passed.

Landed on `staging`, where `staging--williamson-construction-co.netlify.app/privacy` serves the description. Production waits for the next staging → main promotion, which is the operator's.

## 2026-12-15 — Background videos served from media.reddoorla.com, not Prismic's CDN (P1-119 E: #90 `9ae9b4d`, #91 into `staging`)

Why: on 11-20, Prismic's 100 GB monthly CDN meter for `williamson-construction` stood at 80 GB, and these background videos were most of it. Part A (#63) stopped automated browsers loading video; this is E, which moves the real visitors' video to Reddoor's R2 bucket. A visitor sees the same files from another host.

The census at 3:13pm PT: 18 files in play, 112.9 MB, on `/`, `/about-us` and `/services` (6 desktop `.webm`, 6 phone `.mp4`, 6 fallback `.mp4`). The page markup and the Prismic API agreed URL for URL. All 18 are on `williamson-construction.cdn.prismic.io`, with no query strings, and none on the S3 host that the CSP comment warns about. The 11-20 brief's census command found **0** at first because I ran it against a guessed domain, `williamsonconstructionco.com`, which is a parked for-sale page. The site is `www.williamson-construction.com`.

**The copy (#90).** The operator added this repo to the R2 org secrets ("Selected repositories"), and a one-shot workflow copied the files byte for byte to `reddoor-video/williamson-construction-co/raw/<Prismic file name>`. That is the repo name as the prefix, per the R2-fleet plan, and it cannot collide with the pipeline's `<site>/<stem>-<hash10>` keys.

- The workflow ran on the merge to `staging`, 3:48 to 3:49pm PT, run 49677342221: `copied 18, skipped 0, verified 18 of 18`. Each file was read back from `media.reddoorla.com` and matched the Prismic original's sha256 and its content-type.
- Before it ran, I proved the read-back on a known-good input with `aws` stubbed and the public host pointed at Prismic itself: 18 of 18. Negative controls failed or skipped as designed: a corrupt read-back exits 3, a missing secret exits 2, and the same bytes and type skip with no PUT.
- Review round 1 was minors only. The skip check moved from size to ETag (MD5) plus content-type, so a bad earlier object is repaired by a re-run instead of failing it forever.
- This PR deletes the workflow, so no R2 write path stays reachable from `staging`.

**The site (#91).** `mediaUrl()` maps those 18 exact URLs to their R2 copies (`src/lib/r2-media.ts`), and `media-src` allows `https://media.reddoorla.com`. Any other URL, such as a file an editor uploads later, still plays from Prismic.

- Mutations named before the code, each red: an identity mapper, a name-only match, one file dropped, the host removed from `media-src`. Round 1 added a fifth: `R2_RAW_BASE` moved to another host.
- Before merging I checked all 18 R2 URLs: HEAD returned 200 for each, and a ranged GET returned 206, as it does on Prismic.
- On deploy-preview-91 at 1280, 900 and 390, Chromium with `--disable-blink-features=AutomationControlled` (`navigator.webdriver` false, so `BgVideo` attaches sources) counted every video response from `media.reddoorla.com` and none from Prismic on all three pages. The phone files played at 390, every in-view video reached `readyState` 4 and played, and the screenshots are in the workspace's `briefs/2026-12-15-p1-122-r2-go-live-support/images/p1-119e/`.
- In that run, 1280 `/about-us` picked the `.mp4` once. Three repeats on the preview and three on production all picked the `.webm`, so that was a one-off, not a failing `.webm`.

**Beliefs corrected:**

- The brief said to land on `main`. This repo has landed on `staging` since 11-04, and the operator merges each promotion, so **production changes only at his next staging → main promotion**. Until then, live visitors still draw on Prismic.
- The first local `pnpm verify` failed one test, the stale capability index from the new `src/lib` module. It was regenerated.

**Not covered:** the posters (images through imgix, a different meter). #92 asks for a slice-render test that `PageHero` and `VideoBand` emit R2 sources.

## 2026-12-17 — A backslash or control character in a uid answers 404, not 500 (P1-145, #95)

`/foo%5C`, `/foo%0A` and `/projects/foo%5C` answered 500 on production while a plain miss answered 404 (probed 2026-12-16, 4:03pm PT). `@prismicio/client` escapes `"` but not `\` when it builds a query, so uid `foo\` threw a ParsingError, and the loader rethrows anything that is not a miss. `loadPage` and `loadProject` now answer 404 before they query when the uid holds a backslash or a `\p{Cc}` control character, the guard from reddoorla/reddoor-starter#262 (squash `17bd9a9`). No Prismic uid can hold either, so nothing real is turned away.

Each new test went red with its own loader's guard removed (one failure each, the others passing). `pnpm verify` passed: 898 unit tests and 136 `@smoke`. The a11y step first failed for want of the Playwright build this repo pins; after `pnpm exec playwright install chromium` it and the unit tests were rerun and passed.

The PR goes into `staging`; production changes only when the operator merges the promotion PR.

## 2026-12-19 — The privacy page's Turnstile clause keeps its space ("your message and is used", not "messageand")

Ported from reddoorla/reddoor-starter#263. Svelte 5 trims whitespace at a block's edge, so the line break between `{#if s.turnstile}` and "and" vanished, and with Turnstile on a visitor read "goes to Reddoor with your messageand is used to confirm the form came from a real browser". "message" now sits inside both branches, so the space is inside a text node; the lawyer's wording is otherwise unchanged. The starter's test came with it: it asserts the full phrase with Turnstile on and off, and it fails on the old page (1 of 15 or 16).

## 2026-12-22 — `POST /api/csp-report` answers 204 for a body that is not JSON, not 500 (#104, Reddoor-wide review slice F02)

Found in the 12-22 review (the workspace's `audits/2026-12-22-reddoor-wide-review/F02/findings.md`, F02-26). On production at about 11:25am PT, `curl -X POST -H "content-type: application/csp-report" --data "not json" https://www.williamson-construction.com/api/csp-report` answered 500, while a JSON body answered 204. The handler read the body with `request.json()` and, when that failed, called `request.text()` on the same request. The first read had consumed the body, so the second threw "Body is unusable: Body has already been read", and nothing caught it. Anyone can send that request, so the function log could fill with 500s that say nothing about the site.

The handler now reads the body once as text, parses it as JSON when it parses, and logs what it has. Nothing else about it changes: a JSON report is logged exactly as before.

The endpoint had no test. The new one has five cases. With the old handler, two fail on the "already been read" error (the non-JSON body and the empty string as the test builds it; on production an empty POST answered 204) and three pass (a JSON report, a request with no body, a 19 KB batched report), so the test fails for the reason the bug exists.

**Tried and cut.** The first version also kept only the first 8,192 characters of the body, to bound what a stranger can write to the log. Review round 1 showed that was a regression: a valid batched `application/reports+json` body of 13,887 characters, which the old handler logged whole as JSON, came out as one escaped string cut mid-report. The cap also bounded the input, not the logged line (control characters escape to six characters each, so 8,192 of them logged 49,154), and its test asserted only an upper bound, so a cap of 100 passed. Every round-1 finding but two wording ones came from the cap, which the bug never needed, so it was removed, not patched. Bounding the log belongs with the forwarder that replaces `console.warn`. Reviving a cap would mean parsing first and capping only what is logged.

A belief corrected on the way: with `content-type: text/plain` and no `Origin` header, the same request answers 403, not 500. That is kit's cross-site form check (on in a built server, off in `vite dev`) refusing the content type before the handler runs; it lets `application/csp-report`, `application/reports+json` and `application/json` through. So the first probe looked like "cannot reproduce" until the content type was the one a browser sends.

Not done: the handler still only `console.warn`s. `docs/security.md` has said "Before launch, replace the `console.warn` with a forwarder" since the template, and on prerendered pages the policy ships as a `<meta>` tag, where `report-uri` does nothing, so few reports can arrive at all (F02-27). reddoorla/williamson-homes#101 is the same fix. The starter's copy is slice F01's.

## 2026-12-22 — `/join-the-team` joins the accessibility gate (#105, Reddoor-wide review slice F02)

Found in the 12-22 review (the workspace's `audits/2026-12-22-reddoor-wide-review/F02/findings.md`, F02-11). `reddoor.a11yRoutes` in `package.json` listed seven routes, and `/join-the-team` was not one of them. It is the site's only page with a form (the subcontractor intake: company name, trade, phone, email, license number, project size and three Yes/No radio groups; the Turnstile widget is in the form but off, as no site key is set), and forms are where labels go wrong, so it was a page the gate needed to see.

The route is now in the list, after `/contact`. A production build scanned with `pnpm test:a11y` came back `0 violations across 10 routes (2 fixtures + 8 from package.json)`, so the page was clean before it was gated and nothing on it had to change. What this buys is that it stays clean: a later change to the form that breaks a label now fails CI.

Not done: the scan loads the page once and never submits, so the form's error and success states are not scanned. The per-project routes (`/projects/<uid>`) are still represented by one sample, as before.

One thing this adds to CI: `/join-the-team` is the first scanned route that calls Prismic at request time (the other site routes are prerendered, and `/privacy` makes no Prismic call). A Prismic error during the scan, or the page's document being unpublished, now fails the scan as a missing route. Playwright retries twice in CI, and the build a minute earlier needs Prismic anyway.

The PR goes into `staging`; production changes only when the operator merges the promotion.

## 2026-12-26 — `/api/preview` answers 4xx for a link Prismic turns down, not 500 (#96, issue cleanup package 28)

`/api/preview?token=x&documentId=foo` and the same with `documentId=foo%5C` both answered 500 on production (probed 2026-12-26, about 1:40pm PT). The handler passed both strings to Prismic and caught nothing. Asked directly, the live repository throws `NotFoundError` for an unknown document, `PreviewTokenExpiredError` for an old preview link, and `ParsingError` for a backslash or control character in the id, which `@prismicio/client` does not escape.

A missing document, or an id that could not be one, now answers 404. An expired link answers 400 and tells the editor to open a new preview, and so does a token that is no preview of this repository (a cut-off link), which Prismic refuses with a `ParsingError` saying "Invalid ref of preview". A token or id that is not shaped like one is refused before the query, because Prismic answers some of those with a 414 (past about 4,000 encoded characters) or a 500 of its own (a `%` left over after decoding, `%2525` included, since it decodes twice). Reviews found all of these still answering 500. A wrong repository name, a refused access token, an outage and any other query Prismic cannot parse are still rethrown: those are the site's fault and have to stay loud. For that reason the backslash is refused before the query too, rather than by catching every `ParsingError`.

**A belief corrected.** The issue says any bad token is a 500. It is not: `token=x` with a real document id resolves, because the client retries an unknown ref against the published master. It was the document id `foo` that failed in that probe.

The PR goes into `staging`; production changes only when the operator merges the promotion.

## 2026-12-26 — Eleven test issues cleared, and the Webflow parity checks leave the unit gate (issue cleanup package 28)

Closes #22, #23, #24, #43, #44, #45, #64, #80, #81, #85 and #92. Only tests, test helpers and docs change; nothing a visitor loads does.

**The parity checks were still gating (#24).** `src/hover-rules.test.ts` read the Playwright hover specs as text inside `pnpm test:unit`, so retitling a hover test that was itself outside CI turned CI red. It moved to `matching/unit/`, with the button hover classes, the icon byte-parity, the seed against the capture, and the intake form against the reference form. `pnpm test:matching` runs them on demand; nothing schedules it. What a client would call a bug stayed: AA in every button state on every ground, the icons not being the starter's or Netlify's, the `.ico` frame sizes. `matching/*` is gitignored with exceptions, so the new folder needed one: three of its files were silently missing from `git status` until it had it.

**Tiers (#22).** The hovered-link AA sweep was the one gated test in `hovers.spec.ts`. It is now `link-contrast.spec.ts`, so a run of the gate lists nothing from the hover pins. The menu slide and the plan's hover fade are `@nightly`, which #50 had left in scaffold. They hold durations, so a design change can turn the nightly red, never a merge; the fix then is to change the test.

**Project routes come from Prismic (#23).** `tests/smoke/published-routes.ts` asks for the published projects with the query the build's `entries()` runs. It throws on an empty answer, because an empty list would drop every project test in silence. It is separate from `routes.ts` because the placeholder-hatch test imports that file in ten bare Node processes and expects it to load offline.

**The colour helper refuses more (#43, #45).** A colour behind a variant that can match at rest (`last:`, `optional:`, `data-[...]:`) throws by name, and so does a gradient or image ground. #45 suggested letting a picture pass when the element also has an opaque colour. It does not: the picture paints on top of the colour, so `bg-black bg-linear-to-b from-white to-white` under white text would have passed at 21:1 while showing 1:1. No class in the site needed the exception.

**The visitor's background video (#64)** now hydrates once in a real browser, with `navigator.webdriver` off and the files aborted, so it costs no CDN bytes. It reads `/dev/match/home`, not `/`, so an editor removing the hero video is not a red.

**Not a defect (#66), so nothing changed.** The issue says an Unsplash URL's `fm=jpg` beats `auto=format`. Measured today with the issue's own photo at 1920 wide: AVIF at 565,259 bytes with `fm=jpg` and without it, WebP at 783,540 both ways. Without `auto`, `fm=jpg` does give a JPEG, which is the control.

**Review round 1** (`f52699f`: 1 major, 3 minor, all folded in). Moving the button parity checks took `hover:opacity-100` out of the gate, and that class is the only thing that keeps a hovered button out of app.css's link fade. The review deleted it and the unit gate stayed green, while a hovered gold button on white fell from 8.90:1 to 2.77:1. So the "what stayed" line above was false when written: the contrast test ignored opacity. It now draws text and fill at the button's hover opacity over the ground, and deleting the class turns 13 tests red with no class name pinned. The minors: `lgOrder` ignored a bare `order-*`, which also applies at `lg`; the colour helper skipped arbitrary properties (`[background:...]`, `[border-color:...]`); and one dropped Prismic request while Playwright collected ended the run with 0 tests, so that query now gets three tries.

**Review round 2** (`d28bf9e`, fix-scoped: 3 minor, all folded in). The new fade reader knew app.css in one exact form, so a designer who removed the fade would have met a red gate with every button at AA; it now reads no fade, a literal, a percentage or the `var()`, and throws only on an opacity it cannot read. `lgOrder` skips `max-lg:` and `xl:` orders, which do not apply at `lg`. Both throw on the forms they had skipped, `hover:opacity-[.5]` and `!order-last`.

## 2026-12-30 — Maintenance tools 0.127.0, and a contact form that does not wait on a hung Prismic

The confirmation email's wording is read from Prismic while a visitor's form is being sent. If Prismic accepted the connection and then went quiet, that read had no time limit, so the visitor waited until the function was killed (reddoorla/hedloc#88). `@reddoorla/maintenance` 0.127.0 gives each read a limit and falls back to its own wording. `reply-copy.ts` now also passes the package's abort signal to Prismic's client. Without that the limit frees the form but not the request: the client shares one in-flight request per URL, so a hung one would hold up later page loads as well.

`reply-copy.test.ts` pins both reads passing the signal on. It fails on the old file, and dropping either argument fails one test.

With this version a stored enquiry sends Google Analytics one `generate_lead` event, with the form's type and no visitor details.

`tests/smoke/mobile-overflow.spec.ts` uses the fleet's shared `measure()` instead of its own copy (reddoorla/reddoor-maintenance#1934).

The prerendered pages are the same HTML before and after.

Lands on `staging`. Production gets it at the operator's next staging → main promotion.

## 2026-12-30 — `main-gate`: production takes only a promotion or a small dependency update

`.github/workflows/main-gate.yml` is the fleet's template, unchanged. On a PR into `main` it passes for `staging`, or for one of Renovate's patch or minor updates, and refuses anything else. The operator chose this for the sites that already have `staging` (reddoorla/reddoor-maintenance#545).

`renovate.json` adds the staging-flow preset, which sends larger updates to `staging` and marks the small ones the gate lets into `main`. Without it the gate would refuse every one of Renovate's PRs.

It runs from `main`'s copy, so nothing happens until the next promotion carries it there. After that the operator makes the check required.

## 2027-01-01: the privacy page says that a sent job application is counted

With maintenance tools 0.127.0 a stored application sends Google Analytics one `generate_lead` event, with the form's type and nothing the applicant wrote. The privacy page now says so. The operator chose "a job application" over the fleet's "a contact form", because this site's one form is the application on `/join-the-team`. The policy promises a new effective date with each change, so it is dated the day of the merge, January 1, 2027.

## 2027-01-01: the privacy page is dated January 4

The operator merges on Monday, January 4, 2027, so the effective date moves from January 1 to that day. The policy promises a new effective date with each change, and the date has to be the day it goes live. If the promotion to `main` slips past January 4, the date moves again first.

## 2027-01-01: a send that gets no answer keeps what was typed (`fix/keep-message-on-dropped-send`, into `staging`)

When the connection drops while the form is sending, SvelteKit hands the form an
`error` result, and applying one swaps the whole page for "500 Internal Error".
The visitor lost the message and was told nothing useful. Reproduced in a
browser on this site's production build by cutting the POST: the form was gone
and nothing had been sent. The page now stays as it is, with everything typed
still in it, and says "We couldn't send that. Check your connection and try
again." Pressing send again with the connection back delivered the message once,
whole.

Focus moves to the error, which is the form's first row. An old error is taken
away while a new send is running, so the same words are announced again.

The fix came from reddoorla/reddoor-starter (#284). The unit test drives the
form's own submit callback; putting the old line back turns it red.
