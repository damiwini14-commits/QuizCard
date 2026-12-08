import './estilo.css';
import Peer from 'peerjs';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const raiz = document.getElementById('app');
const codigo = String(Math.floor(10000 + Math.random() * 90000));
raiz.innerHTML = `<div class="tarjeta" style="text-align:center"><p>Escribe este código en la app del celular</p><h1 style="font-size:72px;letter-spacing:8px;margin:0">${codigo}</h1></div>`;

const peer = new Peer('evaluemos-' + codigo);
peer.on('connection', (c) => c.on('data', dibujar));
peer.on('error', (e) => raiz.insertAdjacentHTML('beforeend', `<p>Error de conexión (${e.type}). Recarga la página.</p>`));

function dibujar(d) {
  document.querySelector('header').style.display = 'none';
  document.querySelector('main').style.cssText = 'max-width:none;padding:0';
  const p = d.alumnos.filter((a) => a.presente);
  const res = d.resultados ? `<h2>${Object.entries(d.resultados).map(([l, n]) => `${l}: ${n}`).join(' &nbsp; ')}</h2>` : '';
  raiz.innerHTML = `<div class="proy"><section><h1>${esc(d.pregunta || 'Esperando pregunta…')}</h1>${res}<p>${p.filter((a) => a.listo).length} de ${p.length} han respondido</p></section><section class="lista">${p.map((a) => `<div class="al ${a.listo ? 'ok' : 'no'}"><span>${a.n}</span>${esc(a.nombre)}</div>`).join('')}</section></div>`;
}
