// Une los catálogos parciales en public/m/catalogo.json y borra los modelos descartados
import fs from 'node:fs'; import { FUERA } from './ajustes.mjs';
const c = {}; const F = fs.readdirSync('modelos').filter(f => /^catalogo-f?\d+\.json$/.test(f)).sort((a, b) => a.includes('-f') - b.includes('-f'));
for (const f of F) Object.assign(c, JSON.parse(fs.readFileSync('modelos/' + f)));
for (const f of FUERA) { delete c[f]; fs.rmSync(`public/m/${f}.glb`, { force: true }); }
fs.writeFileSync('public/m/catalogo.json', JSON.stringify(c)); console.log(Object.keys(c).length, 'modelos', Math.round(Object.values(c).reduce((s, x) => s + x.kb, 0) / 1024) + ' MB');
