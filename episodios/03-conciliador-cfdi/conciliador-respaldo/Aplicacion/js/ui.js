/* Interfaz del Conciliador — render seguro (solo textContent / createElement; sin innerHTML con datos). */
(function () {
  'use strict';
  var E = window.E03Engine, ST = E.ST, fmt = E.fmt;
  var $ = function (id) { return document.getElementById(id); };
  var staged = { xml: [], pdf: null };       // archivos seleccionados (File + metadatos)
  var state = { result: null, tab: 'resumen', trace: null, lastAttempt: null };

  /* ---------- helpers DOM ---------- */
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'class') el.className = attrs[k]; else if (k === 'text') el.textContent = attrs[k];
      else if (k.indexOf('on') === 0) el.addEventListener(k.slice(2), attrs[k]); else el.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c === null || c === undefined) return; el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return el;
  }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }
  function pill(txt) {
    var cls = 'p-neutral';
    if (txt === ST.COINC || txt === ST.LIQUIDADA || txt === ST.CADENA || txt === 'Aceptado') cls = 'p-ok';
    else if (txt === ST.DIF || txt === ST.INTEGRIDAD || txt === ST.RETIRO_SIN_DOC || txt === 'Rechazado' || txt === ST.REP_NO_ID) cls = 'p-bad';
    else if (txt === ST.AMBIG || txt === ST.PARCIAL || txt === ST.REP_SIN_RETIRO || txt === ST.SIN_PAGO || txt === ST.SUGERIDA || txt === 'Excluido') cls = 'p-warn';
    else if (txt === ST.AGRUPADO || txt === 'Duplicado') cls = 'p-info';
    return h('span', { class: 'pill ' + cls, text: txt });
  }
  function uuidShort(u) { return u ? u.slice(0, 8) + '…' : ''; }
  function setStatus(msg, kind) { var s = $('status'); s.textContent = msg; s.className = 'status ' + (kind || ''); }

  /* ---------- selección de archivos ---------- */
  function addXml(fileList) {
    Array.prototype.forEach.call(fileList, function (f) {
      var key = f.name + '|' + f.size + '|' + f.lastModified;
      if (!staged.xml.some(function (x) { return x.key === key; })) staged.xml.push({ key: key, file: f });
    });
    renderStage();
  }
  function renderStage() {
    $('stage-xml').textContent = staged.xml.length ? staged.xml.length + ' archivo(s): ' + staged.xml.slice(0, 6).map(function (x) { return x.file.name; }).join(', ') + (staged.xml.length > 6 ? '…' : '') : 'Sin archivos seleccionados';
    $('stage-pdf').textContent = staged.pdf ? staged.pdf.name + ' (' + Math.round(staged.pdf.size / 1024) + ' KB)' : 'Sin PDF seleccionado';
    $('run').disabled = !(staged.xml.length && staged.pdf);
  }
  function wireDrop(id, input, handler) {
    var d = $(id);
    d.addEventListener('click', function () { input.click(); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
    ['dragenter', 'dragover'].forEach(function (ev) { d.addEventListener(ev, function (e) { e.preventDefault(); d.classList.add('over'); }); });
    ['dragleave', 'drop'].forEach(function (ev) { d.addEventListener(ev, function (e) { e.preventDefault(); d.classList.remove('over'); }); });
    d.addEventListener('drop', function (e) { handler(e.dataTransfer.files); });
    input.addEventListener('change', function () { handler(input.files); input.value = ''; });
  }
  wireDrop('drop-xml', $('file-xml'), addXml);
  wireDrop('drop-pdf', $('file-pdf'), function (fl) { if (fl && fl[0]) { staged.pdf = fl[0]; renderStage(); } });
  $('clear-xml').addEventListener('click', function () { staged.xml = []; renderStage(); });
  $('clear-pdf').addEventListener('click', function () { staged.pdf = null; renderStage(); });

  /* ---------- lectura del PDF con PDF.js (local) ---------- */
  function readPdf(file) {
    if (file.size > E.LIMITS.pdfBytes) return Promise.reject(new Error('El PDF excede el tamaño máximo de 20 MB'));
    return file.arrayBuffer().then(function (buf) {
      var bytes = new Uint8Array(buf);
      var head = String.fromCharCode.apply(null, bytes.slice(0, 5));
      if (head !== '%PDF-') throw new Error('El archivo no es un PDF válido (no inicia con %PDF-)');
      var sha = E.sha256(bytes);
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdfjs/pdf.worker.min.js';
      return pdfjsLib.getDocument({ data: bytes, isEvalSupported: false, disableFontFace: true, useSystemFonts: false, enableXfa: false, stopAtErrors: false }).promise.then(function (doc) {
        var pages = [], chain = Promise.resolve();
        for (var i = 1; i <= doc.numPages; i++) (function (n) {
          chain = chain.then(function () { return doc.getPage(n).then(function (p) { return p.getTextContent(); }).then(function (tc) {
            pages.push(tc.items.map(function (it) { return { str: it.str, x: it.transform[4], y: it.transform[5] }; }));
          }); });
        })(i);
        return chain.then(function () { var st = E.parseStatement(pages); st.sha = sha; st.nombre = file.name; st.size = file.size; E.bankIntegrity(st); return st; });
      });
    });
  }

  /* ---------- procesar (reemplazo atómico) ---------- */
  function run() {
    setStatus('Procesando…', '');
    $('run').disabled = true;
    var xmlRead = Promise.all(staged.xml.map(function (x) {
      return x.file.arrayBuffer().then(function (b) {
        var bytes = new Uint8Array(b);
        var text = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
        return { name: x.file.name, size: x.file.size, text: text, sha: E.sha256(bytes) };
      });
    }));
    Promise.all([readPdf(staged.pdf), xmlRead]).then(function (r) {
      var st = r[0], xml = r[1];
      if (!st.compatible) throw attemptError('PDF incompatible', ['No se reconocieron movimientos con el formato de estado de cuenta PalNorte (fecha · descripción SPEI · importe · saldo).'], st);
      if (!st.ok) throw attemptError('El control de integridad bancaria falló', st.integridad.filter(function (c) { return !c.ok; }).map(function (c) { return c.nombre + ' — ' + c.detalle; }), st);
      var res = E.process({ xml: xml, statement: st });
      if (!res.docs.length) throw attemptError('Ningún XML válido', ['Ninguno de los ' + xml.length + ' archivos pudo procesarse como CFDI 4.0 de ingreso o pago.'].concat(res.archivos.slice(0, 8).map(function (a) { return a.name + ': ' + a.detalle; })), st);
      res.generadoEn = new Date();
      state.result = res; state.lastAttempt = null; state.trace = null;   // reemplazo atómico
      render();
      setStatus('Listo: ' + res.docs.length + ' documentos, ' + res.c.movs.length + ' retiros procesados.', 'ok');
    }).catch(function (e) {
      var msg = e && e.attempt ? e : attemptError('No se pudo procesar la carga', [e && e.message ? e.message : String(e)], null);
      state.lastAttempt = msg;
      setStatus('Carga rechazada. ' + (state.result ? 'Se conservaron los resultados anteriores.' : 'No hay resultados previos.'), 'err');
      render();
    }).then(function () { renderStage(); });
  }
  function attemptError(title, lines, st) { var e = new Error(title); e.attempt = true; e.title = title; e.lines = lines; e.st = st; return e; }
  $('run').addEventListener('click', run);

  /* ---------- reinicio ---------- */
  $('reset').addEventListener('click', function () { $('reset-confirm').hidden = false; });
  $('reset-no').addEventListener('click', function () { $('reset-confirm').hidden = true; });
  $('reset-yes').addEventListener('click', function () {
    staged = { xml: [], pdf: null }; state = { result: null, tab: 'resumen', trace: null, lastAttempt: null };
    $('reset-confirm').hidden = true; setStatus('Práctica reiniciada.', 'ok'); renderStage(); render();
  });

  /* ---------- pestañas y filtros ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('.tabs button'), function (b) {
    b.addEventListener('click', function () { selectTab(b.getAttribute('data-tab')); });
  });
  function selectTab(t) {
    state.tab = t;
    Array.prototype.forEach.call(document.querySelectorAll('.tabs button'), function (b) { b.setAttribute('aria-selected', b.getAttribute('data-tab') === t ? 'true' : 'false'); });
    $('f-text').value = ''; $('f-estado').value = '';
    render();
  }
  $('f-text').addEventListener('input', renderView);
  $('f-estado').addEventListener('change', renderView);

  /* ---------- tablas ---------- */
  function table(cols, rows) {
    var thead = h('thead', null, [h('tr', null, cols.map(function (c) { return h('th', { class: c.n ? 'n' : '', text: c.t }); }))]);
    var tbody = h('tbody', null, rows.map(function (r) {
      return h('tr', null, cols.map(function (c) {
        var v = c.v(r);
        var td = h('td', { class: (c.n ? 'n ' : '') + (c.mono ? 'mono' : '') });
        if (v instanceof Node) td.appendChild(v); else td.textContent = v === null || v === undefined ? '' : String(v);
        return td;
      }));
    }));
    return h('div', { class: 'twrap' }, [h('table', null, [thead, tbody])]);
  }
  function applyFilters(rows, textOf, estadoOf) {
    var q = $('f-text').value.trim().toLowerCase(), es = $('f-estado').value;
    var out = rows.filter(function (r) { return (!q || textOf(r).toLowerCase().indexOf(q) >= 0) && (!es || estadoOf(r) === es); });
    $('f-count').textContent = out.length + ' de ' + rows.length;
    return out;
  }
  function fillEstados(values) {
    var sel = $('f-estado'), cur = sel.value; clear(sel); sel.appendChild(h('option', { value: '', text: '(todos)' }));
    values.forEach(function (v) { sel.appendChild(h('option', { value: v, text: v })); }); sel.value = cur;
  }
  function uniq(arr) { var s = {}; arr.forEach(function (x) { if (x) s[x] = 1; }); return Object.keys(s).sort(); }

  /* ---------- vistas ---------- */
  function render() {
    var a = $('attempt');
    if (state.lastAttempt) {
      clear(a); a.hidden = false;
      a.appendChild(h('h3', { text: 'Última carga rechazada: ' + state.lastAttempt.title }));
      a.appendChild(h('div', { text: state.result ? 'Los resultados anteriores NO se modificaron.' : 'Aún no hay resultados.' }));
      a.appendChild(h('ul', null, state.lastAttempt.lines.slice(0, 12).map(function (l) { return h('li', { text: l }); })));
    } else a.hidden = true;
    $('export').disabled = !state.result;
    $('filters').hidden = !(state.result && ['pue', 'ppd', 'rep', 'banco', 'conc', 'exc', 'archivos'].indexOf(state.tab) >= 0);
    renderView();
  }
  function renderView() {
    var v = $('view'); clear(v);
    var r = state.result;
    if (!r) {
      if (state.tab === 'resumen' || true) v.appendChild(h('div', { class: 'empty' }, [h('strong', { text: 'Aún no hay resultados.' }), h('br'), 'Cargue los XML y el PDF original y presione «Procesar y conciliar».']));
      return;
    }
    ({ resumen: vResumen, pue: vPue, ppd: vPpd, rep: vRep, banco: vBanco, conc: vConc, exc: vExc, traza: vTraza, archivos: vArchivos })[state.tab](v, r);
  }

  function kpi(label, value, cls) { return h('div', { class: 'kpi ' + (cls || '') }, [h('div', { class: 'v', text: String(value) }), h('div', { class: 'l', text: label })]); }
  function vResumen(v, r) {
    var m = r.metricas, c = r.c, st = r.st;
    v.appendChild(h('div', { class: 'kpis' }, [
      kpi('XML cargados', m.xmlCargados), kpi('CFDI de ingreso', m.cfdiIngreso), kpi('CFDI PUE', m.pue), kpi('CFDI PPD', m.ppd), kpi('CFDI de pago (REP)', m.cfdiPago),
      kpi('Nodos Pago', m.nodosPago), kpi('Documentos relacionados', m.docsRel), kpi('Movimientos bancarios', m.movimientos),
      kpi('Retiros totales', '$' + fmt(m.retiros)), kpi('Importe conciliado', '$' + fmt(m.conciliado), 'ok'), kpi('Importe no conciliado', '$' + fmt(m.noConciliado), m.noConciliado ? 'warn' : 'ok'),
      kpi('Facturas pendientes', m.facturasPendientes, m.facturasPendientes ? 'warn' : 'ok'), kpi('Pagos parciales', m.pagosParciales, m.pagosParciales ? 'warn' : 'ok'),
      kpi('REP sin banco', m.repSinBanco, m.repSinBanco ? 'warn' : 'ok'), kpi('Movimientos sin documentación', m.movSinDoc, m.movSinDoc ? 'bad' : 'ok'), kpi('Alertas de integridad', m.alertas, m.alertas ? 'bad' : 'ok')
    ]));
    var pct = m.retiros ? Math.round(m.conciliado * 1000 / m.retiros) / 10 : 0;
    var seg1 = h('div', { text: pct + ' % conciliado' }), seg2 = h('div', { text: (100 - pct).toFixed(1) + ' % por revisar' });
    seg1.style.width = pct + '%'; seg1.style.background = 'var(--verde3)'; seg2.style.width = (100 - pct) + '%'; seg2.style.background = 'var(--ambar)';
    var bar = h('div', { class: 'bar', role: 'img', 'aria-label': 'Conciliado ' + pct + ' por ciento' }, [seg1, seg2]);
    var integ = h('ul', { class: 'checks' }, st.integridad.map(function (k) { return h('li', { class: k.ok ? 'c-ok' : 'c-bad' }, [h('strong', { text: k.nombre }), ' — ' + k.detalle]); }));
    var dist = {}; c.movs.forEach(function (x) { dist[x.estado] = dist[x.estado] || { n: 0, imp: 0 }; dist[x.estado].n++; dist[x.estado].imp += x.imp; });
    var drows = Object.keys(dist).sort().map(function (k) { return { e: k, n: dist[k].n, imp: dist[k].imp }; });
    v.appendChild(h('div', { class: 'grid2' }, [
      h('div', { class: 'card' }, [h('h2', { text: 'Control de integridad bancaria' }),
        h('div', { class: 'muted', text: st.nombre + ' · SHA-256 ' + st.sha + ' · ' + st.pages + ' páginas · ' + (st.titular || '') + ' · RFC ' + (st.rfc || 'n/d') }), integ]),
      h('div', { class: 'card' }, [h('h2', { text: 'Resultado por estado bancario' }), bar,
        table([{ t: 'Estado', v: function (x) { return pill(x.e); } }, { t: 'Retiros', n: 1, v: function (x) { return x.n; } }, { t: 'Importe', n: 1, v: function (x) { return fmt(x.imp); } }], drows),
        h('p', { class: 'muted', text: 'Coincidencia operativa no es cumplimiento fiscal. Un REP ausente en la carga no implica incumplimiento: considere periodo, plazos y documentos no cargados.' })])
    ]));
    v.appendChild(h('p', { class: 'muted', text: 'Procesado localmente el ' + r.generadoEn.toLocaleString('es-MX') + '. Ningún dato salió de este equipo.' }));
  }

  function docRowsPue(r) { return r.c.invList.filter(function (f) { return f.metodo === 'PUE'; }); }
  function vPue(v, r) {
    var rows = docRowsPue(r).map(function (f) { var u = r.c.unidades.filter(function (x) { return x.kind === 'PUE' && x.f === f; })[0]; return { f: f, u: u }; });
    fillEstados(uniq(rows.map(function (x) { return x.u ? x.u.estado : ST.INTEGRIDAD; })));
    rows = applyFilters(rows, function (x) { return [x.f.file, x.f.folio, x.f.emisor, x.f.uuid, x.f.fechaTxt].join(' '); }, function (x) { return x.u ? x.u.estado : ST.INTEGRIDAD; });
    v.appendChild(table([
      { t: 'Archivo', v: function (x) { return x.f.file; } }, { t: 'Folio', v: function (x) { return x.f.folio; } }, { t: 'Fecha', v: function (x) { return x.f.fechaTxt; } }, { t: 'Proveedor', v: function (x) { return x.f.emisor; } },
      { t: 'FormaPago', v: function (x) { return x.f.forma; } }, { t: 'Total', n: 1, v: function (x) { return fmt(x.f.total); } }, { t: 'UUID', mono: 1, v: function (x) { return x.f.uuid; } },
      { t: 'Estado bancario', v: function (x) { return pill(x.u ? x.u.estado : ST.INTEGRIDAD); } },
      { t: 'Trazabilidad', v: function (x) { return x.u ? h('button', { class: 'linkbtn', text: 'Ver', onclick: function () { openTrace(x.u.key); } }) : ''; } }], rows));
  }
  function pagosDe(r, f) {
    return (r.c.chains[f.uuid] || []).map(function (e) {
      var u = r.c.unidades.filter(function (x) { return x.kind === 'REP' && x.n === e.n; })[0];
      return { n: e.n, x: e.x, u: u };
    });
  }
  function pagosTxt(r, f) {
    return pagosDe(r, f).map(function (p) {
      var ref = p.u && p.u.mov && p.u.estado === ST.COINC ? 'REF ' + p.u.mov.ref : (p.n.ok ? 'sin retiro conciliado' : 'bloqueado');
      return p.n.rep.file.replace(/\.xml$/i, '') + ' (parc. ' + p.x.parc + ' · ' + fmt(p.x.pag) + ' · ' + ref + ')';
    }).join(' · ');
  }
  function vPpd(v, r) {
    var rows = r.c.invList.filter(function (f) { return f.metodo === 'PPD'; });
    var est = function (f) { return f.estadoDoc; };
    fillEstados(uniq(rows.map(est)));
    rows = applyFilters(rows, function (f) { return [f.file, f.folio, f.emisor, f.uuid, pagosTxt(r, f)].join(' '); }, est);
    v.appendChild(table([
      { t: 'Archivo', v: function (f) { return f.file; } }, { t: 'Folio', v: function (f) { return f.folio; } }, { t: 'Proveedor', v: function (f) { return f.emisor; } }, { t: 'Total', n: 1, v: function (f) { return fmt(f.total); } },
      { t: 'Pagado (REP)', n: 1, v: function (f) { return fmt(f.pagadoDoc); } }, { t: 'Saldo documental', n: 1, v: function (f) { return fmt(f.saldoDoc); } },
      { t: 'Conciliado banco', n: 1, v: function (f) { return fmt(f.bancario); } }, { t: 'Saldo bancario', n: 1, v: function (f) { return fmt(f.saldoBancario); } },
      { t: 'Pagos', n: 1, v: function (f) { return f.nPagos; } }, { t: 'REP aplicados (parcialidad · importe · REF)', v: function (f) { return pagosTxt(r, f) || '—'; } }, { t: 'Estado documental', v: function (f) { return pill(f.estadoDoc); } }, { t: 'UUID', mono: 1, v: function (f) { return f.uuid; } },
      { t: 'Trazabilidad', v: function (f) { return h('button', { class: 'linkbtn', text: 'Ver', onclick: function () { openTrace('FAC:' + f.uuid); } }); } }], rows));
  }
  function vRep(v, r) {
    var rows = r.c.nodes.map(function (n) { var u = r.c.unidades.filter(function (x) { return x.kind === 'REP' && x.n === n; })[0]; return { n: n, u: u }; });
    var est = function (x) { return x.u ? x.u.estado : ST.INTEGRIDAD; };
    fillEstados(uniq(rows.map(est)));
    rows = applyFilters(rows, function (x) { return [x.n.rep.file, x.n.rep.folio, x.n.rep.emisor, x.n.rep.uuid, x.n.numop, x.n.docs.map(function (d) { return d.uuid + ' ' + (r.c.inv[d.uuid] ? r.c.inv[d.uuid].file : ''); }).join(' ')].join(' '); }, est);
    v.appendChild(table([
      { t: 'Archivo REP', v: function (x) { return x.n.rep.file; } }, { t: 'Nodo', n: 1, v: function (x) { return x.n.idx; } }, { t: 'Proveedor', v: function (x) { return x.n.rep.emisor; } },
      { t: 'FechaPago', v: function (x) { return x.n.fechaTxt; } }, { t: 'NumOperación', v: function (x) { return x.n.numop; } }, { t: 'Monto', n: 1, v: function (x) { return fmt(x.n.monto); } },
      { t: 'Docs rel.', n: 1, v: function (x) { return x.n.docs.length; } },
      { t: 'Documentos (parcialidad)', v: function (x) { return x.n.docs.map(function (d) { var f = r.c.inv[d.uuid]; return (f ? f.folio : uuidShort(d.uuid)) + ' #' + d.parc + ' ' + fmt(d.pag); }).join(' · '); } },
      { t: 'Estado bancario', v: function (x) { return pill(est(x)); } },
      { t: 'Trazabilidad', v: function (x) { return x.u ? h('button', { class: 'linkbtn', text: 'Ver', onclick: function () { openTrace(x.u.key); } }) : ''; } }], rows));
  }
  function vBanco(v, r) {
    var rows = r.c.movs;
    fillEstados(uniq(rows.map(function (m) { return m.estado; })));
    rows = applyFilters(rows, function (m) { return [m.ref, m.prov, m.fechaTxt, fmt(m.imp)].join(' '); }, function (m) { return m.estado; });
    v.appendChild(table([
      { t: 'Pág.', n: 1, v: function (m) { return m.page; } }, { t: 'Fecha', v: function (m) { return m.fechaTxt; } }, { t: 'Proveedor', v: function (m) { return m.prov; } }, { t: 'REF', v: function (m) { return m.ref; } },
      { t: 'Retiro', n: 1, v: function (m) { return fmt(m.imp); } }, { t: 'Saldo', n: 1, v: function (m) { return fmt(m.saldo); } }, { t: 'Aplicado', n: 1, v: function (m) { return fmt(m.aplicado); } },
      { t: 'Estado', v: function (m) { return pill(m.estado); } }, { t: 'Trazabilidad', v: function (m) { return h('button', { class: 'linkbtn', text: 'Ver', onclick: function () { openTrace('M:' + m.id); } }); } }], rows));
  }
  function unitRow(u, r) {
    var docs = u.kind === 'PUE' ? [u.f] : u.n.docs.map(function (d) { return r.c.inv[d.uuid]; }).filter(Boolean);
    return { u: u, docs: docs };
  }
  function vConc(v, r) {
    var rows = r.c.unidades.map(function (u) { return unitRow(u, r); });
    fillEstados(uniq(rows.map(function (x) { return x.u.estado; })));
    rows = applyFilters(rows, function (x) { return [x.u.ref, x.u.prov, x.u.kind === 'PUE' ? x.u.f.file : x.u.n.rep.file, x.docs.map(function (d) { return d.folio + ' ' + d.uuid + ' ' + d.file; }).join(' ')].join(' '); }, function (x) { return x.u.estado; });
    v.appendChild(table([
      { t: 'Tipo', v: function (x) { return x.u.kind === 'PUE' ? 'PUE' : (x.u.n.docs.length > 1 ? 'REP · pago agrupado' : 'REP · PPD'); } },
      { t: 'Proveedor', v: function (x) { return x.u.prov; } }, { t: 'Facturas', v: function (x) { return x.docs.map(function (d) { return d.folio; }).join(', '); } },
      { t: 'Doc. origen', v: function (x) { return x.u.kind === 'PUE' ? x.u.f.file : x.u.n.rep.file + ' · nodo ' + x.u.n.idx; } },
      { t: 'Importe', n: 1, v: function (x) { return fmt(x.u.monto); } }, { t: 'REF banco', v: function (x) { return x.u.mov ? x.u.mov.ref : ''; } },
      { t: 'Aplicado', n: 1, v: function (x) { return fmt(x.u.estado === ST.COINC ? x.u.monto : 0); } },
      { t: 'Estado', v: function (x) { return pill(x.u.estado); } }, { t: 'Regla', v: function (x) { return x.u.regla; } },
      { t: 'Trazabilidad', v: function (x) { return h('button', { class: 'linkbtn', text: 'Ver', onclick: function () { openTrace(x.u.key); } }); } }], rows));
  }
  function vExc(v, r) {
    var rows = r.excepciones.slice().sort(function (a, b) { var o = { Alta: 0, Media: 1, Baja: 2 }; return o[a.severidad] - o[b.severidad]; });
    fillEstados(uniq(rows.map(function (e) { return e.tipo; })));
    rows = applyFilters(rows, function (e) { return [e.tipo, e.ref, e.archivo, e.detalle].join(' '); }, function (e) { return e.tipo; });
    v.appendChild(table([{ t: 'Severidad', v: function (e) { return e.severidad; } }, { t: 'Tipo', v: function (e) { return pill(e.tipo); } }, { t: 'Ref.', v: function (e) { return e.ref; } }, { t: 'Archivo / origen', v: function (e) { return e.archivo; } }, { t: 'Detalle', v: function (e) { return e.detalle; } }], rows));
  }
  function vArchivos(v, r) {
    var rows = r.archivos;
    fillEstados(uniq(rows.map(function (a) { return a.estado; })));
    rows = applyFilters(rows, function (a) { return [a.name, a.uuid, a.detalle].join(' '); }, function (a) { return a.estado; });
    v.appendChild(table([{ t: 'Archivo', v: function (a) { return a.name; } }, { t: 'Tamaño', n: 1, v: function (a) { return a.size; } }, { t: 'Tipo', v: function (a) { return a.tipo || ''; } }, { t: 'Resultado', v: function (a) { return pill(a.estado); } }, { t: 'Detalle', v: function (a) { return a.detalle; } }, { t: 'SHA-256', mono: 1, v: function (a) { return a.sha; } }], rows));
  }

  /* ---------- trazabilidad ---------- */
  function openTrace(key) { state.trace = key; selectTab('traza'); }
  function vTraza(v, r) {
    var opts = [];
    r.c.movs.forEach(function (m) { opts.push({ k: 'M:' + m.id, t: 'Retiro REF ' + m.ref + ' · ' + m.prov + ' · ' + fmt(m.imp) + ' · ' + m.estado }); });
    r.c.invList.filter(function (f) { return f.metodo === 'PPD'; }).forEach(function (f) { opts.push({ k: 'FAC:' + f.uuid, t: 'FACTURA PPD ' + f.file + ' · ' + fmt(f.total) + ' · ' + f.nPagos + ' pago(s)' }); });
    r.c.unidades.forEach(function (u) { opts.push({ k: u.key, t: (u.kind === 'PUE' ? 'PUE ' + u.f.file : 'REP ' + u.n.rep.file + ' nodo ' + u.n.idx) + ' · ' + fmt(u.monto) + ' · ' + u.estado }); });
    var sel = h('select', { id: 'traza-sel', 'aria-label': 'Operación' }, [h('option', { value: '', text: '(seleccione una operación)' })].concat(opts.map(function (o) { return h('option', { value: o.k, text: o.t }); })));
    sel.value = state.trace || '';
    sel.addEventListener('change', function () { state.trace = sel.value || null; renderView(); });
    v.appendChild(h('label', null, ['Operación: ', sel]));
    if (!state.trace) { v.appendChild(h('div', { class: 'empty', text: 'Seleccione un retiro o un documento para ver su trazabilidad completa.' })); return; }
    if (state.trace.indexOf('FAC:') === 0) {
      var f0 = r.c.inv[state.trace.slice(4)];
      if (f0) {
        var pg = pagosDe(r, f0);
        var dl0 = h('dl', { class: 'detail' }, []);
        [['Archivo XML de la factura', f0.file], ['UUID', f0.uuid], ['Proveedor · folio · fecha', f0.emisor + ' · ' + f0.folio + ' · ' + f0.fechaTxt], ['Total', '$' + fmt(f0.total)],
          ['Pagado según REP (saldo documental)', '$' + fmt(f0.pagadoDoc) + ' (saldo $' + fmt(f0.saldoDoc) + ')'], ['Conciliado en banco (saldo bancario)', '$' + fmt(f0.bancario) + ' (saldo $' + fmt(f0.saldoBancario) + ')'], ['Estado documental', f0.estadoDoc]].forEach(function (kv) {
          dl0.appendChild(h('dt', { text: kv[0] })); dl0.appendChild(h('dd', { text: kv[1] }));
        });
        var tb = table([{ t: 'Parc.', n: 1, v: function (p) { return p.x.parc; } }, { t: 'REP (archivo)', v: function (p) { return p.n.rep.file; } }, { t: 'UUID del REP', mono: 1, v: function (p) { return p.n.rep.uuid; } },
          { t: 'Nodo', n: 1, v: function (p) { return p.n.idx; } }, { t: 'Fecha de pago', v: function (p) { return p.n.fechaTxt; } }, { t: 'Saldo anterior', n: 1, v: function (p) { return fmt(p.x.ant); } },
          { t: 'Pagado', n: 1, v: function (p) { return fmt(p.x.pag); } }, { t: 'Saldo insoluto', n: 1, v: function (p) { return fmt(p.x.ins); } },
          { t: 'REF banco · pág. PDF', v: function (p) { return p.u && p.u.mov ? 'REF ' + p.u.mov.ref + ' · pág. ' + p.u.mov.page : '—'; } },
          { t: 'Estado', v: function (p) { return pill(p.u ? p.u.estado : ST.INTEGRIDAD); } },
          { t: 'Detalle', v: function (p) { return p.u ? h('button', { class: 'linkbtn', text: 'Ver', onclick: function () { openTrace(p.u.key); } }) : ''; } }], pg);
        v.appendChild(h('div', { class: 'card' }, [h('h2', { text: 'Trazabilidad de la factura PPD: sus parcialidades' }), dl0, tb]));
        return;
      }
    }
    var c = r.c, mov = null, u = null;
    if (state.trace.indexOf('M:') === 0) { mov = c.movs.filter(function (m) { return 'M:' + m.id === state.trace; })[0]; u = mov && mov.unidad ? mov.unidad : (c.unidades.filter(function (x) { return x.mov === mov; })[0] || null); }
    else { u = c.unidades.filter(function (x) { return x.key === state.trace; })[0]; mov = u ? u.mov : null; }
    var dl = h('dl', { class: 'detail' }, []);
    function row(k, val) { dl.appendChild(h('dt', { text: k })); dl.appendChild(h('dd', { class: '', text: val === null || val === undefined || val === '' ? '—' : String(val) })); }
    var card = h('div', { class: 'card' }, [h('h2', { text: 'Trazabilidad de la operación' }), dl]);
    if (mov) {
      row('Retiro bancario', 'Pág. ' + mov.page + ' del PDF · ' + mov.fechaTxt + ' · REF ' + mov.ref + ' · ' + mov.prov + ' · $' + fmt(mov.imp) + ' · saldo $' + fmt(mov.saldo));
      row('Archivo PDF original', r.st.nombre + ' (SHA-256 ' + r.st.sha + ')');
    }
    if (u) {
      row('Estado bancario', u.estado); row('Regla aplicada', u.regla); row('Motivo de aceptación o revisión', u.motivo);
      if (u.kind === 'PUE') {
        row('Archivo XML original', u.f.file); row('UUID de factura', u.f.uuid); row('Folio / Fecha / Total', u.f.serie + ' ' + u.f.folio + ' · ' + u.f.fechaTxt + ' · $' + fmt(u.f.total));
        row('UUID del REP', 'No aplica (PUE)');
      } else {
        row('Archivo XML original (REP)', u.n.rep.file); row('UUID del REP', u.n.rep.uuid); row('Índice del nodo Pago', u.n.idx + ' de ' + u.n.rep.nodes.length);
        row('Fecha de pago · NumOperación · Monto del nodo', u.n.fechaTxt + ' · ' + (u.n.numop || 's/n') + ' · $' + fmt(u.n.monto));
        row('Facturas relacionadas (UUID)', u.n.docs.map(function (d) { return d.uuid + (c.inv[d.uuid] ? ' (' + c.inv[d.uuid].file + ')' : ' (no existe en la carga)'); }).join(' | '));
        row('Parcialidades · saldos · importes', u.n.docs.map(function (d) { return '#' + d.parc + ': anterior $' + fmt(d.ant) + ' − pagado $' + fmt(d.pag) + ' = insoluto $' + fmt(d.ins); }).join(' | '));
        row('Saldo documental vs bancario de las facturas', u.n.docs.map(function (d) { var f = c.inv[d.uuid]; return f ? f.folio + ': saldo documental $' + fmt(f.saldoDoc) + ' · saldo bancario $' + fmt(f.saldoBancario) + ' (conciliado en banco $' + fmt(f.bancario) + ')' : ''; }).join(' | '));
        if (u.n.docs.length > 1) row('Distribución documental', 'Pago agrupado: el importe bancario ' + fmt(u.n.monto) + ' se distribuye entre ' + u.n.docs.length + ' facturas sin duplicarse.');
      }
      if (u.dif !== undefined) row('Diferencia', '$' + fmt(u.dif));
      row('Importe aplicado', '$' + fmt(u.estado === ST.COINC ? u.monto : 0));
    } else if (mov) { row('Estado bancario', mov.estado); if (mov.facturaSinRep) row('Factura PPD probable', mov.facturaSinRep.file + ' · UUID ' + mov.facturaSinRep.uuid); row('Regla aplicada', mov.estado === ST.REP_NO_ID ? 'PPD con saldo documental > 0 + proveedor + folio = REF + importe = saldo o total, sin REP' : (mov.estado === ST.RETIRO_SIN_DOC ? 'Sin unidad documental candidata' : 'Pendiente')); row('Motivo', mov.estado === ST.RETIRO_SIN_DOC ? 'No existe CFDI ni REP con proveedor, referencia e importe compatibles.' : (mov.estado === ST.REP_NO_ID ? 'La factura PPD tiene proveedor, folio e importe coincidentes con este retiro, pero no hay REP en la carga. Posible pago sin REP; no se aplica. Considere el plazo de emisión y documentos no cargados: no implica incumplimiento por sí mismo.' : 'Pendiente de revisión.')); }
    v.appendChild(card);
  }

  /* ---------- exportar ---------- */
  $('export').addEventListener('click', function () {
    if (!state.result) return;
    window.E03Export.toExcel(state.result).then(function (blob) {
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'Conciliacion_E03_papel_de_trabajo.xlsx';
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
      setStatus('Excel generado localmente.', 'ok');
    }).catch(function (e) { setStatus('No se pudo exportar: ' + e.message, 'err'); });
  });

  window.__E03 = { state: function () { return state; }, staged: function () { return staged; } };   // solo lectura, para pruebas
  renderStage(); render();
})();
