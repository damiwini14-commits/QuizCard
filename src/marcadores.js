import * as mod from 'js-aruco2';
// Si cambias de diccionario, reimprime las tarjetas.
const DICCIONARIO = 'ARUCO_4X4_1000';
const AR = mod.AR || (mod.default && (mod.default.AR || mod.default)) || mod;
let dic;
export const crearDetector = () => new AR.Detector({ dictionaryName: DICCIONARIO, maxHammingDistance: 2 });
export const svgMarcador = (id) => (dic ||= new AR.Dictionary(DICCIONARIO)).generateSVG(id);
const LETRAS = ['A', 'B', 'C', 'D'];
// Arriba=A, derecha=B, abajo=C, izquierda=D (según el lado que el alumno pone hacia arriba)
export function letraDe(c) {
  const g = (Math.atan2(-(c[1].y - c[0].y), c[1].x - c[0].x) * 180) / Math.PI;
  return LETRAS[((Math.round(g / 90) % 4) + 4) % 4];
}
