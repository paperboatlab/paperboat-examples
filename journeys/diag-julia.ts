// TEMPORARY (malachite#93): Malachite's Julia leases by hand on this runner, their states and logs.
import {connect} from 'node:net';
import {cpSync, mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {examples, root, sh} from './lib.ts';
sh(['runtime', 'list']);
const hub = join(root, 'work', 'diag');
mkdirSync(hub, {recursive: true});
for (const f of ['Project.toml', 'Manifest.toml']) cpSync(join(examples, 'julix/03-julixplot', f), join(hub, f));
const s = connect(join(root, 'run/control.sock')); let buf = '', id = 0; const wait = new Map<number, (m: any) => void>();
s.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const m = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1); wait.get(m.id)?.(m); } });
const call = (op: string, args = {}) => new Promise<any>(r => { const n = ++id; wait.set(n, r); s.write(JSON.stringify({id: n, op, args}) + '\n'); });
const t0 = Date.now(), at = () => `${((Date.now() - t0) / 1000).toFixed(1)}s`;
async function watch(lease: any, secs: number) {
  const lid = lease.result?.id; console.log(at(), 'acquire', JSON.stringify(lease).slice(0, 600));
  for (let i = 0; i < secs * 2; i++) {
    const l = (await call('ps')).result?.find((x: any) => x.id === lid);
    console.log(at(), lid, l?.state ?? 'MISSING', l?.exit_code ?? '');
    if (!l || l.state === 'exited' || l.state === 'failed') break;
    await new Promise(r => setTimeout(r, 500));
  }
  console.log(at(), 'logs', JSON.stringify(await call('logs', {lease: lid, tail: 200})).slice(0, 3000));
  await call('release', {lease: lid, stop: true});
}
await watch(await call('acquire', {runtime: 'julia', mode: 'exec', project: hub, owner: 'diag:packages', policy: {network: true},
  command: ['julia', '--startup-file=no', '-e', 'println("hello"); import Pkg; Pkg.activate(ENV["PAPERBOAT_PROJECT"]); Pkg.instantiate(); println("DONE")']}), 900);
await watch(await call('acquire', {runtime: 'julia', mode: 'session', project: hub, owner: 'diag'}), 120);
s.end();
