# Journeys

Small, user-shaped walks through the **release builds**, as a user installs them: no beta is published until they
pass. Each app's release workflow and paperboat's package workflow call
[`journeys.yml`](../.github/workflows/journeys.yml) with the release's own files before they upload it; it also runs
nightly against the newest betas, and on demand with versions.

| Project | Journeys |
| --- | --- |
| every app | no file: the Start page (Simplicial: the station picker, with Open .pst); Ctrl K › Open example: in a Paperboat window, read-only, an edit refused, Copy gives a folder of your own; Settings: every dropdown has a chevron and opens a menu |
| `julix`, `malachite`, `articula` | Settings › Editor › Keys › Vim: the mode line one row under the code, `i` inserts, `:w` saves; Edit › Editor keys |
| `julix` | a folder's Julia session ready shortly after it opens, the first figure |
| `malachite` | a Python and a Julia cell run, a JulixPlot figure renders |
| `articula` | Check a model, Export station makes a .pst |
| `together` | k = 2.5 in Julix reaches Simplicial with no station; a click binds it; a run uses it |
| `launcher` | the Toolkits page; Check for updates, and Update now runs the installer (a stub) |

A journey that fails today because of an open bug is marked with `knownBug(issue)`: it runs, must fail, and turns
the run red once it passes, so the mark goes when the fix lands.

## Run

Needs Node 22, `rpm2cpio`, podman and an X display (`xvfb-run`). From this folder:

```sh
npm ci
./fetch.sh .run/dist                       # the newest releases; or julix=0.1.0-beta.13 paperboat=0.2.0-beta.12 …
xvfb-run -a npx playwright test --project julix
```

`setup.ts` installs everything into a run folder of its own (`~/.cache/paperboat-journeys`, `JOURNEYS_ROOT`): the
rpms' files (no scriptlets), each app with `paperboat app install` from its tarball through a GitHub of files, an
empty `PAPERBOAT_HOME`, a fresh paperboatd on its own socket, podman with its own image store. A desktop's own
Paperboat, daemon and containers are never touched; `simplicial` and `together` skip where other Paperboat apps run,
since Simplicial's stations and Julix's sharing meet in `/tmp/paperboat-runtime` for the whole machine.

Each journey leaves a screenshot in `shots/` and in the HTML report (`report/`). The only network is the release
downloads, the runtimes' images (pinned by digest in each `runtime.toml`) and, on a first run, the Julia packages
the JulixPlot example's Manifest pins; the package folders are kept between runs (`JOURNEYS_DEPS`, CI's cache).
