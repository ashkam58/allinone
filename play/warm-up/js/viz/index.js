// Visualisation registry: lazy-loads the module that owns each viz type.
const MOD = {
  numberline: 'numberline', thermo: 'numberline', zeropairs: 'numberline',
  objects: 'arith', sequence: 'arith', pairs: 'arith', placevalue: 'arith', compare: 'arith', column: 'arith', array: 'arith', areamodel: 'arith', share: 'arith', steps: 'arith',
  fraction: 'fractions', grid100: 'fractions', percentbar: 'fractions', ratio: 'fractions',
  balance: 'algebra', mystery: 'algebra', machine: 'algebra', algtiles: 'algebra', coord: 'algebra', power: 'algebra',
  shapes: 'geometry', angle: 'geometry', triangle: 'geometry', lines: 'geometry', areagrid: 'geometry', symmetry: 'geometry', righttri: 'geometry', circle: 'geometry',
  volume: 'volume3d',
  clock: 'measure', money: 'measure', ruler: 'measure', scale: 'measure', jug: 'measure', convert: 'measure', bars: 'measure', table: 'measure', stats: 'measure', spinner: 'measure',
};
const loaders = { numberline: () => import('./numberline.js'), arith: () => import('./arith.js'), fractions: () => import('./fractions.js'), algebra: () => import('./algebra.js'), geometry: () => import('./geometry.js'), volume3d: () => import('./volume3d.js'), measure: () => import('./measure.js') };
export const VIZ_TYPES = Object.keys(MOD);
/** mountViz(spec, { mode: 'question' | 'answer' | 'explore', onChange, char }) → controller { el, demo?, getValue?, setValue?, hint?, destroy? } */
export async function mountViz(spec, opts = {}) {
  const m = MOD[spec?.type]; if (!m) return null;
  const mod = await loaders[m]();
  return mod[spec.type](structuredClone ? structuredClone(spec) : JSON.parse(JSON.stringify(spec)), opts);
}
