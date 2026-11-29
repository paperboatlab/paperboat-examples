// What every journey shares: the installed Paperboat's environment, the Launcher driven by Playwright, an app's
// window opened the way a user opens it, a screenshot per journey, and expected failures tied to their issue.
import {_electron as electron, test as base, expect, type ElectronApplication, type Page, type TestInfo} from '@playwright/test';
import {execFileSync} from 'node:child_process';
import {existsSync, readdirSync, readFileSync} from 'node:fs';
import {homedir} from 'node:os';
import {join, resolve} from 'node:path';

export const APPS = ['simplicial', 'julix', 'malachite', 'articula'] as const;
export type App = (typeof APPS)[number];
export const here = new URL('.', import.meta.url).pathname;
export const examples = resolve(here, '..');
/** The release's files: paperboat's rpms and the apps' tarballs (fetch.sh, or the release job's artifacts). */
export const dist = resolve(process.env.JOURNEYS_DIST || join(here, '.run/dist'));
/** Everything a run writes; wiped when it starts. Outside this checkout (a folder in the examples is read-only to
 *  the apps, so Copy would refuse it) and off /tmp (a shared tmpfs on some desktops). */
export const root = resolve(process.env.JOURNEYS_ROOT || join(process.env.XDG_CACHE_HOME || join(homedir(), '.cache'), 'paperboat-journeys'));
/** podman's image store for the runs: the runtimes' pinned images, pulled once, kept between runs. */
export const images = resolve(process.env.JOURNEYS_IMAGES || `${root}-images`);
/** The runtimes' package folders (<home>/state/deps: Julia's depot per folder, precompiled), kept between runs: a
 *  folder's first Julia session otherwise installs JulixPlot from its Manifest, minutes of network and compiling. */
export const deps = resolve(process.env.JOURNEYS_DEPS || `${root}-deps`);
/** Whether this run started with those folders (setup.ts): a cold run gets the first-install budgets. */
export const warm = () => existsSync(join(root, 'warm'));
/** Where the rpms' files go: / in CI (as rpm puts them, /opt/paperboat-launcher too), else a folder of the run's.
 *  Their scriptlets don't run, so there is no /usr/bin/paperboat-launcher link: the state the Launcher's own
 *  update leaves a desktop in (paperboat#98), where the CLI must still find the Launcher. */
export const prefix = resolve(process.env.JOURNEYS_PREFIX || join(root, 'pkg'));
export const bin = join(prefix, 'usr/bin/paperboat');
export const launcherBin = join(prefix, 'opt/paperboat-launcher/paperboat-launcher');

export const env: Record<string, string> = {
  ...(process.env as Record<string, string>),
  PATH: `${join(root, 'bin')}:${join(prefix, 'usr/bin')}:${process.env.PATH}`,
  HOME: join(root, 'work'),  // a user's home: the Launcher's dialogs, Julia's and npm's caches
  PAPERBOAT_HOME: join(root, 'home'),
  PAPERBOAT_RUNTIME_DIR: join(root, 'run'),
  PAPERBOAT_GITHUB_API: `file://${join(root, 'github')}`,
  PAPERBOAT_EXAMPLES_DIR: examples,  // this checkout: the examples a user would fetch, without the network
  PAPERBOAT_BACKENDS: process.env.PAPERBOAT_BACKENDS || 'podman',
  PAPERBOAT_UPDATE_SYSTEM: 'rpm x86_64 cli devel launcher',  // installed from the rpms, as a Fedora user has it
  PAPERBOAT_UPDATE_RUNNER: join(root, 'bin/installer'),  // the installer, stubbed: Update now never installs anything
  XDG_DATA_HOME: join(root, 'xdg/data'),
  XDG_CONFIG_HOME: join(root, 'xdg/config'),
};
for (const k of ['XDG_RUNTIME_DIR', 'WAYLAND_DISPLAY', 'XDG_SESSION_TYPE', 'ELECTRON_OZONE_PLATFORM_HINT', 'GITHUB_TOKEN', 'GH_TOKEN']) delete env[k];

/** The installed CLI, as a user types it. */
export function sh(argv: string[], timeout = 120_000): string {
  return execFileSync(bin, argv, {env, timeout, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']});
}
export const json = <T = any>(argv: string[], timeout?: number): T => JSON.parse(sh([...argv, '--json'], timeout));
export const browserLog = () => (existsSync(join(root, 'browser.log')) ? readFileSync(join(root, 'browser.log'), 'utf8') : '');
export const installed = (): Record<string, string> => JSON.parse(readFileSync(join(root, 'apps.json'), 'utf8'));

/** A known bug: the journey runs and must fail until `issue` lands; when it passes, Playwright says so. */
export function knownBug(issue: string, why: string) {
  test.fail(true, `${issue}: ${why}`);
}

export async function shot(page: Page, info: TestInfo, name = 'end') {
  const slug = `${info.project.name}-${info.titlePath.at(-1)!.replace(/[^\w]+/g, '-').slice(0, 60)}-${name}`.toLowerCase();
  const path = join(here, 'shots', `${slug}.png`);
  if (await page.screenshot({path}).then(() => true, () => false)) await info.attach(name, {path, contentType: 'image/png'});
}

export const label = (app: App) => app[0].toUpperCase() + app.slice(1);

/** The Launcher's own window. */
export const home = (launcher: ElectronApplication) => launcher.windows().find(w => !/^https?:/.test(w.url()))!;

/** The window at `match` (an app's page) in the Launcher; a page the CLI sent to the browser instead (after `since`, a
 *  length of browser.log) is opened in the Launcher the way a second start does (`--open`), so the journey can go on:
 *  `viaBrowser` says it happened. */
export async function windowAt(launcher: ElectronApplication, match: RegExp, o: {since: number; title: string; timeout?: number; old?: Set<Page>}): Promise<{page: Page; viaBrowser: boolean}> {
  const {since, title, timeout = 30_000, old = new Set<Page>()} = o;
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    const w = launcher.windows().find(p => !old.has(p) && match.test(p.url()));
    if (w) return {page: await ready(w), viaBrowser: false};
    const sent = browserLog().slice(since).split('\n').findLast(l => match.test(l));
    if (sent) {
      const next = launcher.waitForEvent('window', {predicate: p => match.test(p.url()), timeout: 30_000});
      execFileSync(launcherBin, ['--no-sandbox', '--disable-gpu', '--ozone-platform=x11', '--open', sent.trim(), '--title', title], {env, timeout: 30_000});
      return {page: await ready(await next), viaBrowser: true};
    }
    await new Promise(r => setTimeout(r, 250));
  }
  throw new Error(`no window at ${match} in the Launcher, nor in the browser`);
}
async function ready(page: Page) {
  await page.setViewportSize({width: 1280, height: 800});
  await page.getByRole('banner').first().waitFor({timeout: 60_000})  // the page is up: its bar is drawn
    .catch(e => { throw new Error(`the window at ${page.url()} never drew its bar: ${e.message}`); });
  await page.bringToFront();
  return page;
}

/** Simplicial's stations and pages, and Julix's sharing, meet in /tmp/paperboat-runtime and on ports 51301–51312,
 *  for every Paperboat on the machine: the apps of this run's others there (a desktop's own), or '' when none. */
export function foreignApps() {
  const dir = '/tmp/paperboat-runtime';
  if (!existsSync(dir)) return '';
  return readdirSync(dir).filter(f => f.endsWith('.json')).filter(f => {
    try {
      const pid = JSON.parse(readFileSync(join(dir, f), 'utf8')).pid as number;
      return existsSync(`/proc/${pid}`) && !readFileSync(`/proc/${pid}/cmdline`, 'utf8').includes(root);
    } catch { return false; }
  }).join(', ');
}

/** The system's folder and file dialogs answer `path` (Playwright can't drive a native dialog). */
export async function pick(launcher: ElectronApplication, path: string) {
  await launcher.evaluate(({dialog}, p) => {
    dialog.showOpenDialog = (async () => ({canceled: false, filePaths: [p]})) as never;
    dialog.showOpenDialogSync = (() => [p]) as never;
  }, path);
}

/** Start page › Open folder…: the folder, in this window or the one the app opens for it. */
export async function openFolder(launcher: ElectronApplication, page: Page, dir: string) {
  await pick(launcher, dir);
  const before = new Set(launcher.windows());
  await page.getByRole('button', {name: /^Open folder…/}).click();
  const end = Date.now() + 30_000;
  while (Date.now() < end) {
    const w = launcher.windows().find(p => !before.has(p));
    if (w) return ready(w);
    if (await page.getByRole('tree').count()) return page;
    // Malachite works in hubs: a plain folder is made one, as its dialog offers first
    const hub = page.getByRole('button', {name: 'Make it a hub'});
    if (await hub.count()) await hub.click();
    await page.waitForTimeout(250);
  }
  throw new Error(`${dir} did not open`);
}

/** Every app server stopped and gone: an Open right after a window closes gets the dying one (paperboat#99). */
export async function stopAll() {
  for (const a of Object.keys(installed())) try { sh(['app', 'stop', a]); } catch {}
  await expect.poll(() => json<unknown[]>(['session', 'list']).length, {timeout: 30_000}).toBe(0);
}

type Fixtures = {launcher: ElectronApplication};
export const test = base.extend<{open: (app: App) => Promise<Page>}, Fixtures>({
  // the Launcher, started as its desktop entry starts it: one per worker, the apps stopped with it
  launcher: [async ({}, use) => {
    const app = await electron.launch({executablePath: launcherBin, args: ['--no-sandbox', '--disable-gpu', '--ozone-platform=x11'], env, timeout: 60_000});
    await app.firstWindow();
    await use(app);
    await stopAll();
    app.process().kill();
  }, {scope: 'worker', timeout: 90_000}],
  // an app on its Start page, as a user opens it: Launcher › Apps › Open. Its windows close after the journey.
  open: async ({launcher}, use, info) => {
    await use(async app => {
      const l = home(launcher);
      await l.bringToFront();
      await l.keyboard.press('Alt+1');
      const card = l.getByRole('article').filter({hasText: label(app)});
      // its last session gone from the Launcher's own list too: Open uses that list (paperboat#99)
      await expect(card.getByRole('status')).not.toHaveText(/running/, {timeout: 30_000});
      const next = launcher.waitForEvent('window', {timeout: 60_000});
      await card.getByRole('button', {name: 'Open', exact: true}).click();
      const page = await ready(await next);
      return page;
    });
    if (info.status !== info.expectedStatus)  // every window as it was, for the report
      for (const [i, w] of launcher.windows().entries()) await shot(w, info, `failed-${i}`);
    // the Launcher stops a window's session as it closes (detached): wait for that, or its late stop ends the next
    // server on the same port (paperboat#99)
    const ports = launcher.windows().filter(w => w !== home(launcher)).map(w => new URL(w.url()).port).filter(Boolean);
    for (const w of launcher.windows()) if (w !== home(launcher)) await w.close().catch(() => {});
    await expect.poll(() => json<{port: number}[]>(['session', 'list']).filter(s => ports.includes(String(s.port))).length, {timeout: 15_000}).toBe(0).catch(() => {});
    await stopAll();
  },
});
export {expect};
