// ===== Configuración =====
const CONFIG = {
  instagram: 'aangelweb',
  whatsapp: '5491127030492', // Número con código de país: 54 9 + característica + número, sin 0 ni 15. Vacío = se ocultan los botones de WhatsApp.
  transferencia: { alias: 'angeles.rom67', titular: 'Romero Ángeles' }
};

const productos = [
  { nombre: "Brownie Clásico", precio: 23000, descripcion: "Dulce 100%, disponible en varios sabores.", imagen: "https://dcdn-us.mitiendanube.com/stores/604/496/products/pic_20191112_182203-5ecee0e7d83a3ce63015735941618977-480-0.webp" },
  { nombre: "Tarta de Frutilla", precio: 18900, descripcion: "Sabor exquisito para compartir", imagen: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQzJr5rrpQP4Do3jN_6SIvM7rGMMmErQW5KaTaj3GA00KKh_QrEk1jgkred&s=10" },
  { nombre: "Tarta de Manzana", precio: 7400, descripcion: "Promo de proporción 2x1", imagen: "https://dcdn-us.mitiendanube.com/stores/536/593/products/marcada161-50c304a05989228ea715603866509515-1024-1024.webp" },
  { nombre: "CheeseCake Frutos Rojos", precio: 16000, descripcion: "Sabor único y destacado", imagen: "https://dcdn-us.mitiendanube.com/stores/536/593/products/image000581-76befcd960bebb377115604488566855-1024-1024.webp" },
  { nombre: "Budín Entero", precio: 5100, descripcion: "El perfecto tamaño para algo tan delicado", imagen: "https://dcdn-us.mitiendanube.com/stores/536/593/products/marcada121-95d3cf3397dc94f38e15619384772932-1024-1024.webp" },
  { nombre: "Alfajor sablée", precio: 8500, descripcion: "Pequeño pero rico, bañado en chocolate", imagen: "https://dcdn-us.mitiendanube.com/stores/536/593/products/marcada791-1cd3c374111b87a5ca16189726380026-1024-1024.webp" },
  { nombre: "Chocotorta Grande", precio: 23000, descripcion: "Hasta 14 porciones para toda la familia", imagen: "https://dcdn-us.mitiendanube.com/stores/536/593/products/whatsapp-image-2024-02-19-at-15-18-15-1-364eec01f5df86f54d17084419593570-1024-1024.webp" },
  { nombre: "Torta Matilda", precio: 30200, descripcion: "La famosa de la casa, la destacada", imagen: "https://dcdn-us.mitiendanube.com/stores/536/593/products/whatsapp-image-2024-04-19-at-12-02-54-1c5fa4a4b97faab04e17135391032513-1024-1024.webp" }
];

const $ = id => document.getElementById(id);
const dinero = n => '$' + n.toLocaleString('es-AR');
const CLAVE = 'papatolio-pedido';
const pedido = new Map(); // nombre -> cantidad

// ===== Productos =====
function dibujarProductos() {
  const grid = $('productos-grid');
  productos.forEach((p, i) => {
    const art = document.createElement('article');
    art.className = 'producto';
    art.innerHTML =
      '<img loading="lazy" alt=""><div class="producto-cuerpo"><h3></h3><p></p>' +
      '<div class="producto-pie"><span class="precio"></span>' +
      '<button class="boton" type="button">Agregar</button></div></div>';
    const img = art.querySelector('img');
    img.src = p.imagen; img.alt = p.nombre;
    art.querySelector('h3').textContent = p.nombre;
    art.querySelector('p').textContent = p.descripcion;
    art.querySelector('.precio').textContent = dinero(p.precio);
    const btn = art.querySelector('button');
    btn.setAttribute('aria-label', 'Agregar ' + p.nombre + ' al pedido');
    btn.addEventListener('click', () => agregar(p.nombre));
    grid.append(art);
  });
}
const precioDe = nombre => (productos.find(p => p.nombre === nombre) || {}).precio || 0;

// ===== Pedido =====
function guardar() {
  try {
    localStorage.setItem(CLAVE, JSON.stringify({ items: [...pedido], nombre: $('pedido-nombre').value, nota: $('pedido-nota').value }));
  } catch (e) { /* sin almacenamiento: el pedido funciona igual, pero no se conserva */ }
}
function cargar() {
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE) || 'null');
    if (!g) return;
    (g.items || []).forEach(([n, c]) => { if (precioDe(n) && c > 0) pedido.set(n, Math.floor(c)); });
    $('pedido-nombre').value = g.nombre || '';
    $('pedido-nota').value = g.nota || '';
  } catch (e) { /* datos dañados: se ignoran */ }
}
function agregar(nombre) {
  pedido.set(nombre, (pedido.get(nombre) || 0) + 1);
  dibujarPedido();
  abrir();
}

function detallePedido() {
  let total = 0;
  const lineas = [...pedido].map(([n, c]) => { const s = precioDe(n) * c; total += s; return `${c} x ${n} - ${dinero(s)}`; });
  let t = lineas.join('\n') + `\n\nTotal: ${dinero(total)}\nMedio de pago: Transferencia`;
  if ($('pedido-nombre').value.trim()) t += '\nNombre: ' + $('pedido-nombre').value.trim();
  if ($('pedido-nota').value.trim()) t += '\nAclaraciones: ' + $('pedido-nota').value.trim();
  return t;
}
const textoResumen = () => 'PEDIDO - PASTELERÍA PAPATOLIO\n\n' + detallePedido();
const textoWsp = () => 'Hola! Quiero hacer este pedido:\n\n' + detallePedido();

function dibujarPedido() {
  const lista = $('lista-pedido');
  lista.replaceChildren();
  let total = 0, unidades = 0;
  pedido.forEach((c, n) => {
    const sub = precioDe(n) * c; total += sub; unidades += c;
    const li = document.createElement('li');
    li.dataset.n = n;
    li.innerHTML = '<span class="it-nombre"></span><span class="it-sub"></span>' +
      '<div class="cant"><button type="button" data-menos aria-label="Quitar una unidad">&minus;</button><span></span>' +
      '<button type="button" data-mas aria-label="Agregar una unidad">+</button></div>' +
      '<button type="button" class="it-quitar" data-quitar>Quitar</button>';
    li.querySelector('.it-nombre').textContent = n;
    li.querySelector('.it-sub').textContent = dinero(sub);
    li.querySelector('.cant span').textContent = c;
    lista.append(li);
  });
  $('pedido-vacio').hidden = pedido.size > 0;
  $('pedido-total').textContent = dinero(total);
  $('contador').textContent = unidades;
  $('copiar-resumen').disabled = pedido.size === 0;
  const wsp = $('enviar-wsp');
  wsp.href = pedido.size ? `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(textoWsp())}` : '#';
  wsp.setAttribute('aria-disabled', pedido.size ? 'false' : 'true');
  guardar();
}

function mensaje(texto, tipo) { const m = $('msg'); m.textContent = texto; m.className = 'msg ' + (tipo || ''); }
function copiar(texto, ok) {
  if (!navigator.clipboard) return mensaje('Tu navegador no permite copiar automáticamente.', 'error');
  navigator.clipboard.writeText(texto).then(() => mensaje(ok, 'ok')).catch(() => mensaje('No se pudo copiar. Seleccioná el texto manualmente.', 'error'));
}

// ===== Panel del pedido =====
function abrir() {
  $('pedido').classList.add('abierto'); $('pedido').setAttribute('aria-hidden', 'false');
  $('velo').hidden = false; document.body.classList.add('sin-scroll');
  $('cerrar-pedido').focus();
}
function cerrar() {
  $('pedido').classList.remove('abierto'); $('pedido').setAttribute('aria-hidden', 'true');
  $('velo').hidden = true; document.body.classList.remove('sin-scroll');
  $('abrir-pedido').focus();
}

// ===== Inicio =====
document.addEventListener('DOMContentLoaded', () => {
  dibujarProductos();
  $('alias').textContent = CONFIG.transferencia.alias;
  $('titular').textContent = CONFIG.transferencia.titular;
  document.querySelectorAll('[data-ig]').forEach(a => { a.href = 'https://instagram.com/' + CONFIG.instagram; a.textContent = a.dataset.ig + '@' + CONFIG.instagram; });
  $('link-wsp').href = 'https://wa.me/' + CONFIG.whatsapp;
  if (!CONFIG.whatsapp) ['enviar-wsp', 'link-wsp', 'wsp-texto'].forEach(id => { $(id).hidden = true; });
  cargar();
  dibujarPedido();

  $('abrir-pedido').addEventListener('click', abrir);
  $('cerrar-pedido').addEventListener('click', cerrar);
  $('seguir').addEventListener('click', cerrar);
  $('velo').addEventListener('click', cerrar);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('pedido').classList.contains('abierto')) cerrar(); });

  $('lista-pedido').addEventListener('click', e => {
    const li = e.target.closest('li'); if (!li) return;
    const n = li.dataset.n, c = pedido.get(n);
    if (e.target.closest('[data-mas]')) pedido.set(n, c + 1);
    else if (e.target.closest('[data-menos]')) { c > 1 ? pedido.set(n, c - 1) : pedido.delete(n); }
    else if (e.target.closest('[data-quitar]')) pedido.delete(n);
    else return;
    dibujarPedido();
  });
  $('vaciar').addEventListener('click', () => { pedido.clear(); dibujarPedido(); mensaje(''); });
  $('pedido-nombre').addEventListener('input', dibujarPedido);
  $('pedido-nota').addEventListener('input', dibujarPedido);

  $('copiar-alias').addEventListener('click', () => copiar(CONFIG.transferencia.alias, 'Alias copiado.'));
  $('copiar-resumen').addEventListener('click', () => copiar(textoResumen(), 'Resumen copiado. Enviáselo al comercio por Instagram o WhatsApp.'));

  // Menú móvil
  const mb = $('menu-btn'), menu = $('menu');
  mb.addEventListener('click', () => mb.setAttribute('aria-expanded', menu.classList.toggle('abierto')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) { menu.classList.remove('abierto'); mb.setAttribute('aria-expanded', 'false'); } });

  // Tema claro / oscuro
  const tema = $('btn-tema'), raiz = document.documentElement;
  const rotulo = () => { tema.textContent = raiz.classList.contains('oscuro') ? 'Modo claro' : 'Modo oscuro'; };
  rotulo();
  tema.addEventListener('click', () => {
    raiz.classList.toggle('oscuro'); rotulo();
    try { localStorage.setItem('papatolio-tema', raiz.classList.contains('oscuro') ? 'oscuro' : 'claro'); } catch (e) {}
  });
});
