// Los cuatro hoteles. Torre, pisos y número de habitaciones son los reales; los planos y la decoración son una interpretación.
const rango = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

export const HOTELES = {
  j: {
    nombre: 'J Hotel', torre: 'Torre de Shanghái', zh: '上海中心', alto: 632, pos: [2, 7], rot: 0, porPiso: 4.6, techo: 3.15,
    forma: { tipo: 'regular', apotema: 25.4, fondo: 10.9, pasillo: 2.2 },
    pisos: rango(86, 98), especiales: { 84: 'bar', 85: 'piscina', 101: 'lobby', 120: 'restaurante' },
    porPlanta: p => p <= 94 ? 14 : p <= 96 ? 12 : p === 97 ? 9 : 6,
    lema: 'El hotel más alto del mundo', estilos: ['nuevaChina', 'jade', 'contemporaneo'],
    dato: '165 habitaciones entre los pisos 86 y 98, con recepción en el 101.',
  },
  grand: {
    nombre: 'Grand Hyatt', torre: 'Torre Jin Mao', zh: '金茂大厦', alto: 420.5, pos: [15, -185], rot: 0, porPiso: 3.86, techo: 2.85,
    forma: { tipo: 'octogono', lado: 27.2, corte: 15.2, fondo: 9.6, pasillo: 2.3, atrio: true },
    pisos: rango(58, 85), especiales: { 54: 'lobby', 57: 'piscina', 87: 'bar' },
    porPlanta: p => p <= 82 ? 20 : 16,
    lema: 'Un patio interior de 33 pisos', estilos: ['shanghai30', 'granate', 'contemporaneo'],
    dato: '548 habitaciones alrededor de un atrio que atraviesa la torre.',
  },
  park: {
    nombre: 'Park Hyatt', torre: 'World Financial Center', zh: '环球金融中心', alto: 492, pos: [170, -110], rot: -.62, porPiso: 4.25, techo: 3.05,
    forma: { tipo: 'cortado', lado: 26, fondo: 10, pasillo: 2.1 },
    pisos: [79, 80, 81, 82, 83, 84, 86, 88, 89, 90], especiales: { 85: 'piscina', 87: 'lobby', 91: 'restaurante' },
    porPlanta: p => p <= 82 ? 18 : 17,
    lema: 'Una casa china moderna sobre las nubes', estilos: ['lino', 'contemporaneo', 'jade'],
    dato: '174 habitaciones entre los pisos 79 y 90.',
  },
  ritz: {
    nombre: 'The Ritz-Carlton', torre: 'Shanghai IFC', zh: '国金中心', alto: 250, pos: [-421, -333], rot: .42, porPiso: 4.2, techo: 2.95,
    forma: { tipo: 'rectangulo', lado: 27, lado2: 23, fondo: 9.6, pasillo: 2.1 },
    pisos: [...rango(41, 51), ...rango(54, 57)], especiales: { 52: 'piscina', 53: 'lobby', 58: 'bar' },
    porPlanta: () => 19,
    lema: 'El Shanghái de los años 30', estilos: ['shanghai30', 'nuevaChina', 'granate'],
    dato: '285 habitaciones con la Perla Oriental en la ventana.',
  },
};

export const MIA = { hotel: 'j', piso: 88, num: 8808 };
export const NOMBRE_ESPECIAL = { lobby: 'Recepción', bar: 'Bar', piscina: 'Piscina', restaurante: 'Restaurante' };
export const todosLosPisos = h => [...h.pisos, ...Object.keys(h.especiales).map(Number)].sort((a, b) => a - b);
export const tipoDePiso = (h, p) => h.especiales[p] || (h.pisos.includes(p) ? 'cuartos' : null);
