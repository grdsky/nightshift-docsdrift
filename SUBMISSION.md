# Night Shift submission package — Docs Drift Night Crew

Official: https://www.wemakedevs.org/hackathons/nightshift
Deadline: Wed 23 Dec 2026 23:59 IST = **Thu 24 Dec 2026 01:29 WIB**.
Prizes: Best use of both tools $1,500 cash; Best use of Tirion $1,000;
Best use of Omega $1,000; Best Morning Report (AirPods 5/member);
Best social post (Keychron keyboard); HomeView draw for starring Omega.
Eligibility checked 18 Dec 2026: free, online, anyone worldwide, solo OK,
repo must start during the hackathon (17 Dec 2026 onward — this one does).
To win, BOTH tools are mandatory: build with Tirion, run agents on Omega.

## Qualification checklist (all required)
- [ ] Register on WeMakeDevs (grdsky) + star Omega on GitHub (HomeView draw)
- [ ] Public GitHub repo `grdsky/nightshift-docsdrift`, push this folder
      (exclude `node_modules/`, `runs-demo/`; include `package-lock.json`)
- [ ] SonarQube Cloud: sign up with GitHub (free for public), import repo,
      quality gate passing on main; save project link
- [ ] Tirion: install (official one-liner on the hackathon page), sign in
      with a model (ChatGPT / GitHub Copilot / API key / Ollama local),
      run the fix prompt below in the repo, commit its change separately,
      screen-record this for the demo. Do NOT claim Tirion built the
      scaffold — README already discloses Muse scaffolded v1 and Tirion
      does the fix step; make Tirion's contribution real and visible.
- [ ] 6-hour unattended run log in `runs/night-shift.log` (started 18 Dec,
      see handoff; do not touch/answer the agents during the run)
- [ ] Demo video ≤3 min: Tirion building/fixing → agents at work →
      pull-the-plug (kill + restart, resumes, no duplicate findings) →
      morning report
- [ ] Feedback form on Tirion + Omega (draft below)
- [ ] Optional social bonus: X + LinkedIn posts before deadline, tag
      @SonarSource @FutureAGI_ @WeMakeDevs on X (draft below); add links
      in submission. Note: user has no LinkedIn on record — skip bonus
      unless an account exists; do not create one silently.

## Tirion fix prompt (paste in repo folder)
Fix the docs drift listed in runs/morning-report.md for the fixture repo:
document applyDiscount and formatMoney in fixture/README.md, remove the
stale legacyCoupon() mention, and fix or remove the broken docs/usage.md
link. Keep npm test passing and SonarQube checks green. Plan first, then edit.

## Feedback form draft
Omega: durable queue + echo model made an offline, $0 night shift possible;
checkpoint/resume worked first try. Missing: a one-page "long unattended
run" recipe with log rotation. Tirion: [fill after real use — what worked,
what broke, what's missing]. Do not submit invented Tirion feedback.

## Social post draft (X, short)
My agents worked the night shift so I didn't have to: Docs Drift Night Crew
scans for stale docs every 30 min on Omega, survives a kill mid-shift, and
leaves a morning report. Built for the Night Shift hackathon.
@SonarSource @FutureAGI_ @WeMakeDevs

## Demo script (≤3:00)
0:00 problem (docs drift) · 0:20 Tirion fix session · 0:50 start shift,
cycle log · 1:30 pull-the-plug kill + restart resume · 2:10 morning report ·
2:40 SonarQube gate green + repo link.

## Run log note (18 Dec 2026)
First 6h run started 08:45 WIB died after cycle 1 (process gone, log stops
at "sleeping 30 min"); archived untouched in `runs-killed-20261218-0845/`.
Clean restart 16:05 WIB same day, 13 cycles x 30 min, expected complete
~22:05 WIB; one-off check scheduled 22:20 WIB to verify or resume.
