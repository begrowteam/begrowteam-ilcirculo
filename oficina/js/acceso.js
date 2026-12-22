/* Oficina BeGrow · entrada por oficio: Crear cuenta / Iniciar sesión con nombre + código.
   Muestra: las cuentas viven en este navegador (localStorage). Para varios equipos hace falta una base de datos. */
(function () {
  'use strict';
  const OF = window.OFICINA, BG = window.BG;
  const P = new URLSearchParams(location.search);
  let areaId = P.get('area'); if (!OF.areas[areaId]) areaId = 'trafico';
  const A = OF.areas[areaId];
  const PRUEBA = null; /* modo prueba: el código 123 abre cualquier cuenta. Quitar al publicar. */
  const KC = 'bg_cuentas_v1', KS = 'bg_sesion_' + areaId;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const cuentas = () => { try { return JSON.parse(localStorage.getItem(KC) || '{}'); } catch (e) { return {}; } };
  const norm = s => s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  async function huella(nombre, codigo) {
    const t = new TextEncoder().encode('begrow|' + areaId + '|' + norm(nombre) + '|' + codigo);
    if (crypto.subtle) { const h = await crypto.subtle.digest('SHA-256', t); return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join(''); }
    let x = 0; for (const b of t) x = (x * 31 + b) >>> 0; return 'h' + x;
  }

  if (P.get('demo')) { localStorage.setItem(KS, JSON.stringify({ nombre: P.get('demo'), desde: new Date().toISOString() })); } /* modo prueba: ?demo=Nombre entra directo. Quitar al publicar. */
  try { const s = JSON.parse(localStorage.getItem(KS) || 'null'); if (s && s.nombre) { window.OF_SESION = s; return; } } catch (e) {}

  const oficios = OF.orden.map(k => { const o = OF.areas[k]; return '<a href="?area=' + k + '" class="ac-of ' + (k === areaId ? 'on' : '') + '"><img src="../img/sellos/' + o.sello + '-s.png" alt=""><span>' + esc(o.corto || o.nombre) + '</span></a>'; }).join('');
  document.body.classList.add('ac-body');
  document.body.innerHTML =
    '<div class="ac">' +
      '<aside class="ac-izq"><img class="ac-be" src="../img/be-tinta.svg" alt="BeGrow Team"><div class="ac-cap">Oficios</div>' + oficios + '</aside>' +
      '<main class="ac-der"><div class="ac-caja">' +
        '<img class="ac-sello" src="../img/sellos/' + A.sello + '-s.png" alt="">' +
        '<div class="ac-eti">Oficina · ' + esc(A.rol) + '</div>' +
        '<h1>' + esc(A.corto || A.nombre) + '</h1>' +
        '<div class="ac-tabs"><button type="button" data-m="entrar" class="on">Iniciar sesión</button><button type="button" data-m="crear">Crear cuenta</button></div>' +
        '<form id="ac-f" autocomplete="off">' +
          '<label>Nombre<input name="nombre" required maxlength="40" placeholder="Martín"></label>' +
          '<label>Código<input name="codigo" required inputmode="numeric" pattern="[0-9]{3,6}" maxlength="6" placeholder="4 a 6 números" type="password"></label>' +
          '<label class="ac-rep" hidden>Repite el código<input name="codigo2" inputmode="numeric" maxlength="6" placeholder="Otra vez" type="password"></label>' +
          '<button class="ac-btn" type="submit">Entrar</button>' +
          '<p class="ac-msg" id="ac-msg"></p>' +
        '</form>' +
        '<p class="ac-nota">Su cuenta queda guardada en este navegador.</p>' +
      '</div></main>' +
    '</div>';

  let modo = 'entrar';
  const f = document.getElementById('ac-f'), msg = document.getElementById('ac-msg');
  document.querySelectorAll('.ac-tabs button').forEach(b => b.onclick = () => {
    modo = b.dataset.m;
    document.querySelectorAll('.ac-tabs button').forEach(x => x.classList.toggle('on', x === b));
    f.querySelector('.ac-rep').hidden = modo !== 'crear';
    f.querySelector('.ac-btn').textContent = modo === 'crear' ? 'Crear cuenta' : 'Entrar';
    msg.textContent = '';
  });
  f.onsubmit = async e => {
    e.preventDefault();
    const nombre = f.nombre.value.trim(), codigo = f.codigo.value.trim();
    if (!nombre) { msg.textContent = 'Escriba su nombre.'; return; }
    const C = cuentas(); C[areaId] = C[areaId] || {};
    const k = norm(nombre), h = await huella(nombre, codigo);
    if (codigo === PRUEBA) {
      if (!C[areaId][k]) { C[areaId][k] = { nombre, h, creada: new Date().toISOString() }; localStorage.setItem(KC, JSON.stringify(C)); }
    } else if (!/^\d{3,6}$/.test(codigo)) { msg.textContent = 'El código debe tener de 3 a 6 números.'; return; }
    else if (modo === 'crear') {
      if (codigo !== f.codigo2.value.trim()) { msg.textContent = 'Los códigos no coinciden.'; return; }
      if (C[areaId][k]) { msg.textContent = 'Ya existe una cuenta con ese nombre. Inicie sesión.'; return; }
      C[areaId][k] = { nombre, h, creada: new Date().toISOString() };
      localStorage.setItem(KC, JSON.stringify(C));
    } else {
      const c = C[areaId][k];
      if (!c) { msg.textContent = 'No hay cuenta con ese nombre en ' + (A.corto || A.nombre) + '. Cree una.'; return; }
      if (c.h !== h) { msg.textContent = 'Código incorrecto.'; return; }
    }
    localStorage.setItem(KS, JSON.stringify({ nombre: C[areaId][k].nombre, desde: new Date().toISOString() }));
    location.reload();
  };
  window.OF_SESION = null;
})();
