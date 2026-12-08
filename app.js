import './estilo.css';
import Peer from 'peerjs';
import { crearDetector, letraDe } from './marcadores.js';

const $ = (q) => document.querySelector(q);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const raiz = $('#app');
const nativo = !!window.Capacitor?.isNativePlatform?.();
const TODAS = ['A', 'B', 'C', 'D'];
let clases = (() => { try { return JSON.parse(localStorage.getItem('clases')) || []; } catch { return []; } })();
const guardar = () => localStorage.setItem('clases', JSON.stringify(clases));
let s = null, conn = null, flujo = null, bucle = null;

function parar() { clearInterval(bucle); flujo?.getTracks().forEach((t) => t.stop()); flujo = null; }

function inicio() {
  parar();
  raiz.innerHTML = `<div class="tarjeta"><h2>Mis clases</h2>${
    clases.map((c, i) => `<button class="sec full" data-i="${i}">${esc(c.grado)} ${esc(c.grupo)} · ${c.alumnos.length} alumnos</button>`).join('') || '<p>Aún no hay clases guardadas.</p>'
  }<button class="full" id="nueva">Nueva clase</button></div><div class="tarjeta"><h2>Tarjetas</h2>${
    nativo ? '<p>Genera e imprime las tarjetas desde la versión web, en una computadora (ver README).</p>' : '<a href="tarjetas.html"><button class="full">Generar e imprimir tarjetas</button></a>'
  }</div>`;
  raiz.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => carga(clases[b.dataset.i])));
  $('#nueva').onclick = nueva;
}

function nueva() {
  raiz.innerHTML = `<div class="tarjeta"><h2>Nueva clase</h2><label>Grado</label><input id="g" placeholder="1ro"><label>Grupo</label><input id="p" placeholder="F"><label>Alumnos (uno por línea, en orden de lista; máximo 50)</label><textarea id="a" rows="10"></textarea><button class="full" id="ok">Guardar y continuar</button><button class="sec full" id="no">Cancelar</button></div>`;
  $('#no').onclick = inicio;
  $('#ok').onclick = () => {
    const alumnos = $('#a').value.split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 50);
    if (!$('#g').value.trim() || !alumnos.length) return alert('Escribe el grado y al menos un alumno.');
    const c = { grado: $('#g').value.trim(), grupo: $('#p').value.trim(), alumnos };
    clases.push(c); guardar(); carga(c);
  };
}

function carga(c) {
  raiz.innerHTML = `<div class="carga">Evaluemos a ${esc(c.grado)} ${esc(c.grupo)}</div>`;
  setTimeout(() => config(c), 2000);
}

function config(c) {
  raiz.innerHTML = `<div class="tarjeta"><h2>Letras disponibles</h2><div class="grid">${TODAS.map((l) => `<label class="chk"><input type="checkbox" class="l" value="${l}" checked>${l}</label>`).join('')}</div></div><div class="tarjeta"><h2>Alumnos presentes</h2><div class="grid">${c.alumnos.map((n, i) => `<label class="chk"><input type="checkbox" class="p" value="${i + 1}" checked>${i + 1}. ${esc(n)}</label>`).join('')}</div></div><button class="full" id="ok">Continuar</button>`;
  $('#ok').onclick = () => {
    const letras = [...raiz.querySelectorAll('.l:checked')].map((x) => x.value);
    if (letras.length < 2) return alert('Elige al menos dos letras.');
    s = { c, letras, presentes: new Set([...raiz.querySelectorAll('.p:checked')].map((x) => +x.value)), pregunta: '', respuestas: {} };
    pregunta();
  };
}

function pregunta() {
  s.respuestas = {};
  raiz.innerHTML = `<div class="tarjeta"><h2>Pregunta</h2><textarea id="q" rows="5" placeholder="Escribe la pregunta y sus opciones">${esc(s.pregunta)}</textarea><button class="full" id="go">Iniciar escaneo</button></div><div class="tarjeta"><h2>Proyección</h2><p id="vin">${conn?.open ? 'Conectada.' : 'Abre proyeccion.html en la laptop o tablet y escribe el código.'}</p><input id="cod" inputmode="numeric" placeholder="Código de 5 dígitos"><button class="sec full" id="vc">Vincular</button></div><button class="sec full" id="fin">Terminar</button>`;
  $('#go').onclick = () => { s.pregunta = $('#q').value.trim(); escanear(); };
  $('#vc').onclick = () => vincular($('#cod').value.trim(), $('#vin'));
  $('#fin').onclick = inicio;
}

function vincular(cod, el) {
  el.textContent = 'Conectando…';
  const p = new Peer();
  p.on('open', () => {
    const k = p.connect('evaluemos-' + cod, { reliable: true });
    k.on('open', () => { conn = k; el.textContent = 'Conectada.'; enviar(); });
    k.on('close', () => { el.textContent = 'Desconectada.'; });
  });
  p.on('error', (e) => { el.textContent = 'No se pudo conectar (' + e.type + ').'; });
}

const conteo = () => Object.fromEntries(s.letras.map((l) => [l, Object.values(s.respuestas).filter((r) => r === l).length]));
function enviar(revelar) {
  if (!conn?.open || !s) return;
  conn.send({
    pregunta: s.pregunta,
    resultados: revelar ? conteo() : null,
    alumnos: s.c.alumnos.map((nombre, i) => ({ n: i + 1, nombre, presente: s.presentes.has(i + 1), listo: !!s.respuestas[i + 1] }))
  });
}
function estado() {
  const e = $('#est');
  if (e) e.textContent = `Respondieron ${Object.keys(s.respuestas).length} de ${s.presentes.size}`;
}

async function escanear() {
  raiz.innerHTML = `<div class="tarjeta"><b style="white-space:pre-wrap">${esc(s.pregunta)}</b><p id="est"></p><video id="v" playsinline muted></video><canvas id="c" class="oculto"></canvas><p id="rs"></p><button class="full" id="res">Mostrar resultados</button><button class="sec full" id="sig">Siguiente pregunta</button></div>`;
  $('#sig').onclick = () => { parar(); pregunta(); };
  $('#res').onclick = () => { const r = conteo(); $('#rs').textContent = s.letras.map((l) => `${l}: ${r[l]}`).join('   '); enviar(true); };
  try {
    flujo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } } });
  } catch { alert('No se pudo abrir la cámara.'); return pregunta(); }
  const v = $('#v'), c = $('#c'), g = c.getContext('2d', { willReadFrequently: true });
  v.srcObject = flujo; await v.play();
  const det = crearDetector(), vistos = {};
  estado(); enviar();
  bucle = setInterval(() => {
    if (!v.videoWidth) return;
    c.width = v.videoWidth; c.height = v.videoHeight;
    g.drawImage(v, 0, 0);
    let cambio = false;
    for (const m of det.detect(g.getImageData(0, 0, c.width, c.height))) {
      if (!s.presentes.has(m.id)) continue;
      const l = letraDe(m.corners);
      if (!s.letras.includes(l)) continue;
      const k = vistos[m.id]?.l === l ? vistos[m.id].k + 1 : 1;
      vistos[m.id] = { l, k };
      if (k >= 3 && s.respuestas[m.id] !== l) { s.respuestas[m.id] = l; cambio = true; }
    }
    if (cambio) { estado(); enviar(); }
  }, 150);
}

inicio();
