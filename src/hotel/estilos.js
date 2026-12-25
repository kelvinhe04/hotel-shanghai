// Cada estilo elige muebles del catálogo y materiales. La semilla del cuarto decide la combinación final.
const n = (p, ...k) => k.map(i => `${p}-${i}`);
const ABRIBLES = ['ropero-2', 'ropero-3', 'ropero-5', 'ropero-6', 'ropero2-1'];
export const ESTILOS = {
  nuevaChina: {
    nombre: 'Nueva China', cama: n('cama', 2, 8, 4), noche: n('noche', 4, 2, 1), sofa: ['chinese-sofa', 'sofa-4', 'sofa-1'], sillon: ['chinese-armchair', 'sillon-5', 'sillon-10'], centro: ['chinese-tea-table', 'centro-5', 'centro-3'],
    consola: ['chinese-console-table', 'consola-3', 'consola-6'], escritorio: n('escritorio', 2, 5), silla: ['chinese-armchair', 'silla-4'], ropero: ['ropero-2', 'ropero2-1'], lampara: n('lampara', 7, 5, 2), pie: n('pie', 3, 5), alfombra: n('alfombra', 4, 11, 9),
    jarron: ['jarron-chino-1', 'jarron-chino-2', 'jarron-chino-3', 'antique-ceramic-vase-01', 'incensario'], cuadro: n('cuadro', 6, 9, 1), cojin: n('cojin', 1, 5), colgante: ['chinese-chandelier'], banco: n('banco', 1, 3), auxiliar: ['chinese-stool', 'taburete-1', 'auxiliar-3'], extra: ['chinese-cabinet', 'biombo-1', 'biombo-2'],
    piso: ['espiga', '#a07a58', 1.6], alfombraPiso: '#5d6b5a', pared: ['papel', '#d9cbb0'], pared2: ['palisandro', '#a86f55'], mural: 'montes', madera: ['palisandro', '#9a5f48'], metal: '#b98d45', cortina: '#355c4d', visillo: '#f3ecdc', marmol: ['marmol-verde', 'marmol-crema'], luz: '#ffd6a0',
  },
  jade: {
    nombre: 'Jade', cama: n('cama', 2, 6, 5), noche: n('noche', 5, 7, 3), sofa: n('sofa', 4, 6, 8), sillon: n('sillon', 5, 9, 2), centro: n('centro', 1, 2), consola: n('consola', 1, 5), escritorio: n('escritorio', 1, 4), silla: n('silla', 1, 2), ropero: ['ropero-5', 'ropero-6', 'ropero-3'],
    lampara: n('lampara', 1, 3, 6), pie: n('pie', 1, 2), alfombra: n('alfombra', 2, 6, 10), jarron: ['jarron-9', 'jarron-3', 'jarron-chino-2', 'ceramic-vase-01'], cuadro: n('cuadro', 12, 9, 10), cojin: n('cojin', 7, 1), colgante: ['colgante-1', 'modern-ceiling-lamp-01'], banco: n('banco', 1, 2), auxiliar: n('auxiliar', 1, 2), extra: ['biombo-1', 'consola-1'],
    piso: ['roble', '#c9a57c', 1.8], alfombraPiso: '#8d9c8b', pared: ['papel', '#dfe3d6'], pared2: ['onix-claro', '#cfd8cc'], mural: 'flores', madera: ['roble', '#c69c6d'], metal: '#c9a35a', cortina: '#6f8c7b', visillo: '#f6f4ea', marmol: ['marmol-blanco', 'marmol-verde'], luz: '#ffe0b8',
  },
  contemporaneo: {
    nombre: 'Contemporáneo', cama: n('cama', 1, 3, 7, 4), noche: n('noche', 2, 6, 8), sofa: n('sofa', 5, 7, 8, 2), sillon: n('sillon', 12, 3, 6, 11), centro: n('centro', 3, 1, 4), consola: n('consola', 2, 4, 5), escritorio: n('escritorio', 3, 4, 1), silla: n('silla', 3, 2), ropero: ['ropero2-1', 'ropero-2', 'ropero-3'],
    lampara: n('lampara', 4, 3, 1), pie: n('pie', 1, 4), alfombra: n('alfombra', 1, 5, 12, 3), jarron: ['jarron-4', 'jarron-5', 'jarron-8', 'ceramic-vase-03'], cuadro: n('cuadro', 5, 7, 8, 15, 4), cojin: n('cojin', 2, 3, 4), colgante: ['colgante-1', 'colgante-3', 'modern-ceiling-lamp-01'], banco: n('banco', 1, 4), auxiliar: n('auxiliar', 4, 1), extra: ['comoda-1', 'consola-2'],
    piso: ['roble-gris', '#a89d90', 1.8], alfombraPiso: '#5a636e', pared: ['estuco', '#cfcac2'], pared2: ['roble-negro', '#5b534c'], mural: null, madera: ['roble-gris', '#8d8173'], metal: '#a88b5c', cortina: '#4c5866', visillo: '#eef0f0', marmol: ['marmol-negro', 'marmol-blanco'], luz: '#ffdcb4',
  },
  shanghai30: {
    nombre: 'Shanghái años 30', cama: n('cama', 3, 1, 5), noche: n('noche', 3, 7, 5), sofa: n('sofa', 5, 3, 2), sillon: n('sillon', 12, 8, 7), centro: n('centro', 2, 3), consola: n('consola', 1, 4), escritorio: n('escritorio', 3, 2), silla: n('silla', 4), ropero: ['ropero-3', 'ropero-2'],
    lampara: n('lampara', 2, 4, 5), pie: n('pie', 2, 3), alfombra: n('alfombra', 4, 9, 12), jarron: ['brass-vase-01', 'brass-vase-02', 'jarron-7', 'jarron-chino-3'], cuadro: n('cuadro', 13, 6, 11), cojin: n('cojin', 3, 5, 1), colgante: ['chandelier-02', 'colgante-1'], banco: n('banco', 1), auxiliar: n('auxiliar', 2, 3), extra: ['comoda-3', 'marble-bust-01'],
    piso: ['espiga', '#7c5a42', 1.6], alfombraPiso: '#27404a', pared: ['papel', '#d5cab4'], pared2: ['nogal-oscuro', '#6b4a38'], mural: 'deco', madera: ['nogal-oscuro', '#5f4234'], metal: '#c8a04e', cortina: '#1f3f4f', visillo: '#f2ead8', marmol: ['damero', 'marmol-negro'], luz: '#ffd49a',
  },
  granate: {
    nombre: 'Granate', cama: n('cama', 4, 8, 5), noche: n('noche', 1, 4, 3), sofa: n('sofa', 1, 3, 2), sillon: n('sillon', 7, 10, 4), centro: n('centro', 5, 2), consola: n('consola', 3, 6), escritorio: n('escritorio', 5, 2), silla: n('silla', 4), ropero: ['ropero-2', 'ropero-3'],
    lampara: n('lampara', 2, 7), pie: n('pie', 5, 3), alfombra: n('alfombra', 11, 4), jarron: ['jarron-2', 'brass-vase-01', 'brass-vase-03', 'jarron-chino-1'], cuadro: n('cuadro', 13, 9, 6), cojin: n('cojin', 1, 5), colgante: ['lantern-chandelier-01', 'chandelier-02'], banco: n('banco', 3, 1), auxiliar: n('auxiliar', 3, 2), extra: ['chinese-cabinet', 'lion-head'],
    piso: ['cerezo', '#8c4a34', 1.4], alfombraPiso: '#6b2a2c', pared: ['papel', '#dcc7a4'], pared2: ['cerezo', '#7d3d2c'], mural: 'flores', madera: ['cerezo', '#8a4632'], metal: '#c39a4a', cortina: '#6e2428', visillo: '#f5e9d3', marmol: ['marmol-cafe', 'marmol-crema'], luz: '#ffcf94',
  },
  lino: {
    nombre: 'Lino y travertino', cama: n('cama', 7, 6, 1), noche: n('noche', 6, 8, 5), sofa: n('sofa', 6, 8), sillon: n('sillon', 11, 9, 1), centro: n('centro', 6, 1), consola: n('consola', 5, 6), escritorio: n('escritorio', 4, 1), silla: n('silla', 2, 3), ropero: ['ropero-6', 'ropero-5', 'ropero-3'],
    lampara: n('lampara', 6, 1, 3), pie: n('pie', 4, 2), alfombra: n('alfombra', 7, 8, 3), jarron: ['jarron-8', 'jarron-9', 'ceramic-vase-01', 'jarron-3'], cuadro: n('cuadro', 14, 1, 16, 9), cojin: n('cojin', 8, 1), colgante: ['modern-ceiling-lamp-01', 'colgante-1'], banco: n('banco', 3, 2), auxiliar: n('auxiliar', 4, 1), extra: ['consola-6', 'biombo-2'],
    piso: ['roble', '#d8bd98', 1.8], alfombraPiso: '#b5aa97', pared: ['estuco', '#e6dfd2'], pared2: ['travertino', '#e2d3ba'], mural: null, madera: ['roble', '#d0ae83'], metal: '#b09a72', cortina: '#a59a86', visillo: '#f8f4ec', marmol: ['travertino', 'marmol-crema'], luz: '#ffe2bd',
  },
};
export { ABRIBLES };
