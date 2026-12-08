import './estilo.css';
import { svgMarcador } from './marcadores.js';

const nativo = !!window.Capacitor?.isNativePlatform?.();
document.getElementById('app').innerHTML = `<div class="tarjeta barra"><h2>Tarjetas de alumnos</h2><label>¿Cuántas tarjetas? (1 a 50)</label><input id="n" type="number" min="1" max="50" value="40"><button class="full" id="gen">Generar</button>${nativo ? '' : '<button class="sec full" id="imp">Imprimir / guardar PDF</button>'}<p>Imprime en cartulina o lamina las tarjetas. Cada número es el número de lista.</p></div><div class="hoja" id="hoja"></div>`;

function generar() {
  const n = Math.min(50, Math.max(1, +document.getElementById('n').value || 1));
  document.getElementById('hoja').innerHTML = Array.from({ length: n }, (_, i) =>
    `<div class="cart"><span class="num">${i + 1}</span><b class="l a">A</b><b class="l b">B</b><b class="l c">C</b><b class="l d">D</b><div class="mk">${svgMarcador(i + 1)}</div></div>`).join('');
}
document.getElementById('gen').onclick = generar;
document.getElementById('imp')?.addEventListener('click', () => window.print());
generar();
