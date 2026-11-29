// Simplicial and Julix together: k = 2.5 typed in Julix reaches Simplicial with no station running; a flow opened
// later lists k in its variable dropdown, a mouse click binds it, and a run uses it.
// Both apps find each other through /tmp/paperboat-runtime, shared by every Paperboat on the machine: this runs only
// where no other does (CI), never into a desktop's own apps.
import {mkdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {browserLog, expect, foreignApps, knownBug, openFolder, root, sh, shot, test, windowAt} from './lib.ts';

const FLOW = {
  paperboat: 1, station: {name: 'scratchpad'},
  flow: {nodes: [{id: 'c1', type: 'constant', params: {}, pos: [0, 0]}, {id: 'd1', type: 'display', params: {}, pos: [200, 0]}],
    edges: [{from: ['c1', 'y'], to: ['d1', 'in']}]},
  run: {duration: 0.2},
};

test('k = 2.5 in Julix: Simplicial lists it with no station, a click binds it, a run uses it', async ({open, launcher}, info) => {
  test.skip(!!foreignApps(), `other Paperboat apps share /tmp/paperboat-runtime here: ${foreignApps()}`);
  test.setTimeout(600_000);
  const lab = join(root, 'work', 'together');
  mkdirSync(lab, {recursive: true});
  writeFileSync(join(lab, 'live.psf'), `${JSON.stringify(FLOW, null, 2)}\n`);

  // Julix: k = 2.5 in its console
  const julix = await openFolder(launcher, await open('julix'), lab);
  const input = julix.getByRole('textbox', {name: 'Julia expression'});
  await input.fill('k = 2.5');
  await input.press('Enter');
  await expect(julix.getByRole('region', {name: 'Workspace'})).toContainText('2.5', {timeout: 300_000});
  await shot(julix, info, 'julix');

  // Simplicial, on its Start page: its page's server takes Julix's variables; no station runs
  await open('simplicial');
  expect(sh(['session', 'list']), 'a station runs').not.toMatch(/scratchpad/);

  knownBug('simplicial#92', '`paperboat open <flow>.psf` finds no scratchpad station in the release install');
  // the flow, opened as `paperboat open live.psf` does: on a station started for it, k among its variables
  const since = browserLog().length;
  sh(['open', join(lab, 'live.psf')], 120_000);
  const {page} = await windowAt(launcher, /[?&](open|station)=/, {since, title: 'Simplicial', timeout: 120_000});
  const plate = page.locator('.react-flow__node[data-id="c1"] .plate');
  await plate.dblclick();
  const field = page.locator('.react-flow__node[data-id="c1"] [aria-label="value"]');
  await field.click();
  await page.keyboard.press('ArrowDown');
  const k = page.locator('.param-hint').filter({has: page.locator('b', {hasText: /^k$/})});
  await expect(k).toBeVisible({timeout: 60_000});
  await shot(page, info, 'dropdown');
  await k.click();  // by mouse
  await expect(field).toHaveValue('k');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Escape');
  await page.keyboard.press('r');
  await expect(page.locator('.run-status.status-done')).toBeVisible({timeout: 120_000});
  await expect(page.locator('.display output')).toHaveText('2.5');
  await shot(page, info);
});
