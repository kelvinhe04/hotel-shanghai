// Ajustes por modelo. t = triángulos, tx = textura de color (px), w/h/d = medida real en metros a la que se escala
// (sin medida, el archivo ya viene en metros), ry/rx = giro en grados para que el frente mire a +z.
export const CATEGORIAS = {
  cama: { t: 11000, tx: 1024 }, sofa: { t: 9000, tx: 1024 }, sillon: { t: 7000, tx: 1024 }, divan: { t: 7000, tx: 1024 },
  silla: { t: 6500, tx: 768 }, consola: { t: 6000, tx: 1024 }, comoda: { t: 6000, tx: 1024 }, ropero: { t: 5000, tx: 1024 },
  ropero2: { t: 5000, tx: 1024 }, noche: { t: 4500, tx: 768 }, lampara: { t: 4500, tx: 512 }, pie: { t: 4500, tx: 512 },
  colgante: { t: 5500, tx: 512 }, aplique: { t: 3500, tx: 512 }, escritorio: { t: 6000, tx: 1024 }, centro: { t: 4500, tx: 1024 },
  auxiliar: { t: 4000, tx: 768 }, comedor: { t: 4000, tx: 1024 }, taburete: { t: 5000, tx: 512 }, espejo: { t: 4000, tx: 512 },
  jarron: { t: 3000, tx: 512 }, maceta: { t: 3000, tx: 512 }, reloj: { t: 3000, tx: 512 }, banco: { t: 5000, tx: 768 },
  puf: { t: 3500, tx: 768 }, barra: { t: 5000, tx: 768 }, cojin: { t: 2200, tx: 512 }, alfombra: { t: 1600, tx: 1536 }, cuadro: { t: 900, tx: 1024 },
};
export const MODELOS = {
  'banera-1': { w: 1.75, t: 4000 }, 'banera-2': { w: 1.8, t: 9000 }, 'banera-3': { w: 1.75, t: 8000 }, 'banera-4': { w: 1.75, t: 5000 },
  'inodoro-1': { h: .8, t: 8000 }, 'inodoro-2': { h: .8, t: 8000, ry: -90 }, 'inodoro-3': { h: .75, t: 6000 },
  'grifo-1': { h: .2, t: 4000 }, 'grifo-2': { h: .3, t: 4000 }, 'grifo-3': { h: .32, t: 4000 }, 'grifo-4': { h: .16, t: 3000 },
  bata: { h: 1.25, t: 9000 }, 'arana-1': { h: 1.3, t: 26000, duro: .2 }, 'arana-2': { h: 1.6, t: 30000, duro: .2 }, 'arana-3': { h: 1.5, t: 30000 },
  'maleta-1': { h: 1.05, t: 14000 }, 'maleta-2': { h: .95, t: 9000 }, 'maleta-3': { h: .9, t: 9000 }, 'maleta-4': { h: .55, t: 6000, ry: 90 },
  'bolso-1': { h: .42, t: 6000 }, 'bolso-2': { h: .45, t: 7000 }, percha: { w: .44, t: 1200 }, 'ropa-1': { h: .85, t: 9000 }, 'ropa-2': { h: .85, t: 8000 },
  'ropa-3': { h: .85, t: 1800 }, 'ropa-4': { h: .85, t: 3500 }, toalla: { w: .3, t: 3500, blanca: true }, pantuflas: { w: .27, t: 3000 },
  cafetera: { h: .27, t: 1000 }, 'cafetera-2': { h: .33, t: 5000 }, minibar: { h: .55, t: 2500 }, orquidea: { h: .62, t: 14000, tx: 1024 },
  'flores-1': { h: .55, t: 16000, tx: 1024 }, 'flores-2': { h: .5, t: 16000 }, peonias: { h: .5, t: 22000, tx: 1024 }, bonsai: { h: .6, t: 24000, tx: 1024 },
  'bonsai-2': { h: .55, t: 9000 }, fruta: { w: .32, t: 9000, tx: 1024 }, cubitera: { h: .22, t: 3000 }, copas: { w: .6, t: 14000 }, vinos: { w: .5, t: 9000 },
  'jarron-chino-1': { h: .75, t: 7000, tx: 1024 }, 'jarron-chino-2': { h: .42, t: 5000, tx: 1024 }, 'jarron-chino-3': { h: .5, t: 1500, tx: 1024 },
  incensario: { h: .32, t: 9000, tx: 1024 }, 'biombo-1': { w: 2.9, t: 1500, tx: 1536 }, 'biombo-2': { w: 2.7, t: 1500, tx: 1536 }, 'cuadro-montes': { w: 2.4, t: 16000, tx: 1536 },
  ducha: { h: 2.1, t: 12000 }, 'lavabo-1': { w: .62, t: 4000 }, 'lavabo-2': { w: 1.5, t: 7000 }, secador: { w: .24, t: 5000 }, neceser: { h: .19, t: 6000, quita: /ToiletPaper/ },
  telefono: { h: .26, t: 6000 }, 'libros-1': { w: .28, t: 4000 }, 'libros-2': { w: .24, t: 4000 }, auriculares: { h: .2, t: 9000 }, camara: { w: .14, t: 7000 },
  'reloj-mano': { w: .09, t: 6000 }, traje: { h: 1.75, t: 16000, tx: 1024 },
  'torre-shanghai': { h: 632, t: 60000 }, 'torre-swfc': { h: 492, t: 9000 }, 'torre-perla': { h: 468, t: 12000, base: .12 }, 'torre-perla2': { h: 468, t: 12000 }, lujiazui: { t: 120000 },
  'laptop-g15': { w: .355, t: 90000, tx: 2048 },
};
// Poly Haven (CC0)
export const PH = {
  chinese_armchair: {}, chinese_cabinet: { t: 9000 }, chinese_chandelier: {}, chinese_console_table: { t: 8000 }, chinese_sofa: {}, chinese_stool: {}, chinese_tea_table: {},
  tea_set_01: { t: 10000 }, brass_vase_01: { t: 4000 }, brass_vase_02: { t: 3000 }, brass_vase_03: {}, horse_statue_01: { t: 7000 }, marble_bust_01: { t: 7000 }, lion_head: { t: 8000 },
  antique_ceramic_vase_01: { t: 4000 }, ceramic_vase_01: {}, ceramic_vase_03: {}, book_encyclopedia_set_01: { t: 9000 }, Chandelier_02: { t: 14000 }, lantern_chandelier_01: {},
  modern_ceiling_lamp_01: {}, potted_plant_01: { t: 22000 }, potted_plant_02: { t: 20000 }, potted_plant_04: {}, pachira_aquatica_01: { t: 24000 }, brass_candleholders: { t: 7000 },
  calathea_orbifolia_01: { t: 12000 }, fancy_picture_frame_02: { t: 5000 },
};

// No quedaron bien o no hacen falta
export const FUERA = ['arana-3', 'cojin-6', 'cuadro-montes', 'lujiazui', 'torre-perla2', 'cafetera', 'inodoro-1', 'inodoro-3', 'libros-2', 'ropa-4', 'calathea-orbifolia-01', 'pachira-aquatica-01', 'lavabo-1', 'ducha'];
export const CON_PUERTAS = ['ropero-2', 'ropero-3', 'ropero-5', 'ropero-6', 'ropero2-1'];
export const APOYO = /^(noche|auxiliar|centro|escritorio|consola|comoda|comedor|cama|banco|lavabo|chinese-(console|tea)-table|taburete|puf|sofa|sillon|silla|divan|chinese-(sofa|stool|armchair)|barra)/;
