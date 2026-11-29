// Malachite: a note's Python and Julia cells run, and a JulixPlot figure renders.
import {cpSync, mkdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {examples, expect, knownBug, openFolder, root, shot, test} from './lib.ts';

const NOTE = `# Cells

\`\`\`python
x = 40 + 2
print(f"python says {x}")
\`\`\`

\`\`\`julia
"julia says $(2.5 * 4)"
\`\`\`

\`\`\`julia
using JulixPlot
fig = Figure()
lines!(Axis(fig[1, 1]; title = "squares"), 1:10, (1:10) .^ 2)
fig
\`\`\`
`;

test('a note: a Python cell and a Julia cell run, and a JulixPlot figure renders', async ({open, launcher}, info) => {
  test.setTimeout(900_000);
  // a hub of the user's: the note, and JulixPlot in the hub's Julia environment (the JulixPlot example's pins)
  const hub = join(root, 'work', 'cells');
  mkdirSync(hub, {recursive: true});
  for (const f of ['Project.toml', 'Manifest.toml']) cpSync(join(examples, 'julix/03-julixplot', f), join(hub, f));
  writeFileSync(join(hub, 'cells.md'), NOTE);
  const page = await openFolder(launcher, await open('malachite'), hub);
  await page.getByRole('treeitem', {name: /cells\.md/}).click();
  const note = page.getByRole('textbox', {name: /Markdown/});
  const run = (i: number) => note.getByRole('button', {name: 'Run', exact: true}).nth(i);

  await run(0).click();
  await expect(note.getByText('python says 42', {exact: true})).toBeVisible({timeout: 120_000});
  // passes on a desktop; on a CI runner the hub's Julia packages don't install, or the session ends at once
  if (process.env.CI) knownBug('malachite#93', "a fresh runner's Julia cells: packages 'stopped' with no log, or the session exits 0");
  await run(1).click();  // the first Julia cell: the hub's Manifest installs first when the package folder lacks it
  await expect(note.getByText('julia says 10.0')).toBeVisible({timeout: 600_000});
  await expect(note.getByRole('button', {name: 'Stop'})).toHaveCount(0);
  await run(2).click();  // a running cell's Run is Stop: count them once all are done
  await expect(note.getByRole('button', {name: 'Stop'})).toHaveCount(0, {timeout: 180_000});
  const figures = () => note.evaluate(n => [...n.querySelectorAll('svg, canvas, img')].filter(e => e.getBoundingClientRect().width > 200).length);
  await expect.poll(figures, {message: 'a figure in the note'}).toBeGreaterThan(0);
  await note.getByText('python says 42').scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 400);
  await shot(page, info);
});
