/* Conciliador Fiscal y Bancario — Manos a la IA E03
 * Motor de lectura y conciliación (sin dependencias, sin eval, sin red).
 * Implementa docs/Reglas_de_Conciliacion.md. Importes en centavos enteros.
 * VERSIÓN PREPARADA ANTES DE LA SESIÓN (respaldo). */
(function (root) {
  'use strict';
  var NS_CFDI = 'http://www.sat.gob.mx/cfd/4';
  var NS_PAGO = 'http://www.sat.gob.mx/Pagos20';
  var NS_TFD = 'http://www.sat.gob.mx/TimbreFiscalDigital';
  var LIMITS = { xmlBytes: 2 * 1024 * 1024, xmlFiles: 500, pdfBytes: 20 * 1024 * 1024 };
  var VENTANA_DIAS = 3;
  var ST = {
    COINC: 'Coincidencia bancaria identificada',
    DIF: 'Diferencia monetaria',
    AMBIG: 'Ambigüedad',
    REP_NO_ID: 'REP no identificado',
    REP_SIN_RETIRO: 'REP sin retiro identificado',
    SUGERIDA: 'Sugerida (requiere revisión)',
    RETIRO_SIN_DOC: 'Retiro sin documentación identificada',
    CADENA: 'Cadena documental identificada',
    PARCIAL: 'Pago parcial',
    LIQUIDADA: 'Factura liquidada documentalmente',
    AGRUPADO: 'Pago agrupado',
    SIN_PAGO: 'Factura sin pago identificado',
    EXCLUIDO: 'Documento excluido',
    INTEGRIDAD: 'Error de integridad'
  };

  function Rej(kind, msg) { this.kind = kind; this.msg = msg; }

  /* ---------- dinero ---------- */
  function cents(s, campo) {
    if (s === null || s === undefined || s === '') throw new Rej('Rechazado', 'Importe inválido: falta ' + campo);
    var t = String(s).trim();
    var m = /^(\d+)(?:\.(\d{1,2}))?$/.exec(t);
    if (!m) throw new Rej('Rechazado', 'Importe inválido: ' + campo + '="' + t + '"');
    return parseInt(m[1], 10) * 100 + (m[2] ? parseInt((m[2] + '0').slice(0, 2), 10) : 0);
  }
  function dec6(s, campo) { // hasta 6 decimales, devuelve micro-unidades (1e-6) como entero
    var t = String(s === null || s === undefined ? '' : s).trim();
    var m = /^(-?\d+)(?:\.(\d{1,6}))?$/.exec(t);
    if (!m) throw new Rej('Rechazado', 'Importe inválido: ' + campo + '="' + t + '"');
    var neg = m[1].charAt(0) === '-';
    var ip = parseInt(m[1].replace('-', ''), 10);
    var v = ip * 1000000 + (m[2] ? parseInt((m[2] + '000000').slice(0, 6), 10) : 0);
    return neg ? -v : v;
  }
  function fmt(c) {
    var neg = c < 0; c = Math.abs(c);
    var e = Math.floor(c / 100), d = c % 100;
    var s = String(e).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (neg ? '-' : '') + s + '.' + (d < 10 ? '0' : '') + d;
  }
  function mulRound(baseCents, tasaStr) { // round-half-up(base * tasa), tasa con 6 decimales
    var t = dec6(tasaStr, 'TasaOCuota');           // tasa * 1e6
    var p = baseCents * t;                         // centavos * 1e6
    return Math.floor((p + 500000) / 1000000);
  }

  /* ---------- SHA-256 (JS puro, sin dependencias) ---------- */
  var K = new Uint32Array([0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2]);
  function sha256(bytes) {
    var l = bytes.length, bl = l * 8;
    var n = ((l + 9 + 63) >> 6) << 6;
    var buf = new Uint8Array(n); buf.set(bytes); buf[l] = 0x80;
    var dv = new DataView(buf.buffer);
    dv.setUint32(n - 8, Math.floor(bl / 4294967296)); dv.setUint32(n - 4, bl >>> 0);
    var H = new Uint32Array([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]);
    var w = new Uint32Array(64);
    function rr(x, c) { return (x >>> c) | (x << (32 - c)); }
    for (var off = 0; off < n; off += 64) {
      for (var i = 0; i < 16; i++) w[i] = dv.getUint32(off + i * 4);
      for (i = 16; i < 64; i++) {
        var s0 = rr(w[i-15],7) ^ rr(w[i-15],18) ^ (w[i-15] >>> 3), s1 = rr(w[i-2],17) ^ rr(w[i-2],19) ^ (w[i-2] >>> 10);
        w[i] = (w[i-16] + s0 + w[i-7] + s1) | 0;
      }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (i = 0; i < 64; i++) {
        var S1 = rr(e,6) ^ rr(e,11) ^ rr(e,25), ch = (e & f) ^ (~e & g), t1 = (h + S1 + ch + K[i] + w[i]) | 0;
        var S0 = rr(a,2) ^ rr(a,13) ^ rr(a,22), mj = (a & b) ^ (a & c) ^ (b & c), t2 = (S0 + mj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0]+a)|0; H[1] = (H[1]+b)|0; H[2] = (H[2]+c)|0; H[3] = (H[3]+d)|0; H[4] = (H[4]+e)|0; H[5] = (H[5]+f)|0; H[6] = (H[6]+g)|0; H[7] = (H[7]+h)|0;
    }
    var out = '';
    for (i = 0; i < 8; i++) out += ('00000000' + (H[i] >>> 0).toString(16)).slice(-8);
    return out;
  }

  /* ---------- texto ---------- */
  function norm(s) {
    return String(s || '').toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function provOk(a, b) {
    a = norm(a); b = norm(b);
    if (Math.min(a.length, b.length) < 10) return false;
    return a.indexOf(b) === 0 || b.indexOf(a) === 0;
  }
  function parseDate(s) { // 'YYYY-MM-DD...' -> días epoch
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || '');
    if (!m) throw new Rej('Rechazado', 'Fecha inválida: "' + s + '"');
    return Math.round(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000);
  }
  function isoDay(n) { return new Date(n * 86400000).toISOString().slice(0, 10); }
  var UUID_RE = /^[0-9A-Fa-f]{8}-(?:[0-9A-Fa-f]{4}-){3}[0-9A-Fa-f]{12}$/;

  /* ---------- XML ---------- */
  function kids(el, ns, name) {
    var out = [];
    for (var c = el.firstElementChild; c; c = c.nextElementSibling) if (c.localName === name && c.namespaceURI === ns) out.push(c);
    return out;
  }
  function kid(el, ns, name) { var k = el ? kids(el, ns, name) : []; return k.length ? k[0] : null; }

  function parseXml(text, fileName, sha, parserFactory) {
    if (/<!DOCTYPE|<!ENTITY/i.test(text)) throw new Rej('Rechazado', 'DOCTYPE/ENTITY no permitido (seguridad XXE)');
    var dom = (parserFactory ? parserFactory() : new root.DOMParser()).parseFromString(text, 'application/xml');
    if (!dom || !dom.documentElement || dom.getElementsByTagName('parsererror').length) throw new Rej('Rechazado', 'XML mal formado');
    var r = dom.documentElement;
    if (r.localName !== 'Comprobante' || r.namespaceURI !== NS_CFDI || r.getAttribute('Version') !== '4.0') throw new Rej('Rechazado', 'No es un CFDI 4.0');
    var comp = kid(r, NS_CFDI, 'Complemento');
    var tfd = comp ? kid(comp, NS_TFD, 'TimbreFiscalDigital') : null;
    var uuid = tfd ? (tfd.getAttribute('UUID') || '').toUpperCase() : '';
    if (!UUID_RE.test(uuid)) throw new Rej('Rechazado', 'Sin UUID válido en TimbreFiscalDigital');
    var tipo = r.getAttribute('TipoDeComprobante');
    var em = kid(r, NS_CFDI, 'Emisor'), rc = kid(r, NS_CFDI, 'Receptor');
    if (!em || !rc) throw new Rej('Rechazado', 'Falta Emisor o Receptor');
    var d = { file: fileName, sha: sha, uuid: uuid, tipo: tipo, serie: r.getAttribute('Serie') || '', folio: r.getAttribute('Folio') || '',
      fecha: parseDate(r.getAttribute('Fecha')), fechaTxt: (r.getAttribute('Fecha') || '').slice(0, 10),
      emisorRfc: em.getAttribute('Rfc'), emisor: em.getAttribute('Nombre') || '', receptor: rc.getAttribute('Rfc'),
      moneda: r.getAttribute('Moneda'), errors: [], obs: [] };
    if (tipo !== 'I' && tipo !== 'P') throw new Rej('Excluido', 'Tipo de comprobante "' + tipo + '" fuera de alcance (solo I y P)');
    if (tipo === 'I') {
      if (d.moneda !== 'MXN') throw new Rej('Excluido', 'Moneda "' + d.moneda + '" fuera de alcance (solo MXN)');
      d.metodo = r.getAttribute('MetodoPago'); d.forma = r.getAttribute('FormaPago');
      if (d.metodo !== 'PUE' && d.metodo !== 'PPD') throw new Rej('Excluido', 'MetodoPago "' + d.metodo + '" fuera de alcance');
      d.total = cents(r.getAttribute('Total'), 'Total');
      d.subtotal = cents(r.getAttribute('SubTotal'), 'SubTotal');
      d.descuento = r.getAttribute('Descuento') ? cents(r.getAttribute('Descuento'), 'Descuento') : 0;
      var imp = kid(r, NS_CFDI, 'Impuestos'), tr = 0, ret = 0;
      if (imp) {
        tr = imp.getAttribute('TotalImpuestosTrasladados') ? cents(imp.getAttribute('TotalImpuestosTrasladados'), 'TotalImpuestosTrasladados') : 0;
        ret = imp.getAttribute('TotalImpuestosRetenidos') ? cents(imp.getAttribute('TotalImpuestosRetenidos'), 'TotalImpuestosRetenidos') : 0;
        var trs = kid(imp, NS_CFDI, 'Traslados');
        (trs ? kids(trs, NS_CFDI, 'Traslado') : []).forEach(function (t) {
          if (t.getAttribute('TipoFactor') !== 'Tasa') return;
          var b = cents(t.getAttribute('Base'), 'Base'), i = cents(t.getAttribute('Importe'), 'Importe');
          var calc = mulRound(b, t.getAttribute('TasaOCuota'));
          if (calc !== i) d.obs.push('Impuesto trasladado ' + fmt(i) + ' vs redondeo de Base×Tasa ' + fmt(calc));
        });
      }
      d.iva = tr;
      if (d.subtotal - d.descuento + tr - ret !== d.total) d.errors.push('Total ' + fmt(d.total) + ' ≠ SubTotal − Descuento + Traslados − Retenciones (' + fmt(d.subtotal - d.descuento + tr - ret) + ')');
      var cs = kid(r, NS_CFDI, 'Conceptos');
      d.conceptos = (cs ? kids(cs, NS_CFDI, 'Concepto') : []).map(function (c) { return { desc: c.getAttribute('Descripcion') || '', importe: c.getAttribute('Importe') || '' }; });
    } else {
      if (d.moneda !== 'XXX' || r.getAttribute('Total') !== '0.00') d.errors.push('CFDI tipo P debe tener Moneda XXX y Total 0.00');
      var pagos = comp ? kid(comp, NS_PAGO, 'Pagos') : null;
      if (!pagos) throw new Rej('Rechazado', 'CFDI tipo P sin complemento Pagos 2.0');
      var tot = kid(pagos, NS_PAGO, 'Totales');
      if (!tot) throw new Rej('Rechazado', 'Pagos sin nodo Totales');
      d.montoTotal = cents(tot.getAttribute('MontoTotalPagos'), 'MontoTotalPagos');
      d.totBase = tot.getAttribute('TotalTrasladosBaseIVA16'); d.totImp = tot.getAttribute('TotalTrasladosImpuestoIVA16');
      d.nodes = [];
      kids(pagos, NS_PAGO, 'Pago').forEach(function (p, i) {
        if (p.getAttribute('MonedaP') !== 'MXN') throw new Rej('Excluido', 'MonedaP "' + p.getAttribute('MonedaP') + '" fuera de alcance');
        var nd = { idx: i + 1, fecha: parseDate(p.getAttribute('FechaPago')), fechaTxt: (p.getAttribute('FechaPago') || '').slice(0, 10),
          forma: p.getAttribute('FormaDePagoP'), monto: cents(p.getAttribute('Monto'), 'Monto'), numop: p.getAttribute('NumOperacion') || '', docs: [], errors: [] };
        var sumB = 0, sumI = 0;
        kids(p, NS_PAGO, 'DoctoRelacionado').forEach(function (x) {
          if (x.getAttribute('MonedaDR') !== 'MXN') throw new Rej('Excluido', 'MonedaDR "' + x.getAttribute('MonedaDR') + '" fuera de alcance');
          var insTxt = x.getAttribute('ImpSaldoInsoluto');
          var dd = { uuid: (x.getAttribute('IdDocumento') || '').toUpperCase(), serie: x.getAttribute('Serie') || '', folio: x.getAttribute('Folio') || '',
            parc: parseInt(x.getAttribute('NumParcialidad'), 10), ant: cents(x.getAttribute('ImpSaldoAnt'), 'ImpSaldoAnt'), pag: cents(x.getAttribute('ImpPagado'), 'ImpPagado'),
            objeto: x.getAttribute('ObjetoImpDR') };
          if (!/^-?\d+\.\d\d$/.test(insTxt || '')) throw new Rej('Rechazado', 'Importe inválido: ImpSaldoInsoluto="' + insTxt + '"');
          dd.ins = (insTxt.charAt(0) === '-' ? -1 : 1) * cents(insTxt.replace('-', ''), 'ImpSaldoInsoluto');
          if (dd.objeto === '02') {
            var ix = kid(x, NS_PAGO, 'ImpuestosDR'), trd = ix ? kid(ix, NS_PAGO, 'TrasladosDR') : null;
            var b = 0, im = 0;
            (trd ? kids(trd, NS_PAGO, 'TrasladoDR') : []).forEach(function (t) { b += dec6(t.getAttribute('BaseDR'), 'BaseDR'); im += dec6(t.getAttribute('ImporteDR'), 'ImporteDR'); });
            dd.base = b; dd.impDR = im; sumB += b; sumI += im;
            if (!trd) nd.errors.push('ObjetoImpDR=02 sin ImpuestosDR');
            else if (Math.abs((b + im) - dd.pag * 10000) > 10000) nd.errors.push('BaseDR + ImporteDR ≠ ImpPagado (±0.01) en ' + dd.uuid.slice(0, 8));
          }
          nd.docs.push(dd);
        });
        var ip = kid(p, NS_PAGO, 'ImpuestosP'), tp = ip ? kid(ip, NS_PAGO, 'TrasladosP') : null;
        if (tp) {
          var bp = 0, ipp = 0;
          kids(tp, NS_PAGO, 'TrasladoP').forEach(function (t) { bp += dec6(t.getAttribute('BaseP'), 'BaseP'); ipp += dec6(t.getAttribute('ImporteP'), 'ImporteP'); });
          nd.bp = bp; nd.ip = ipp;
          if (Math.abs(bp - sumB) > 10000 || Math.abs(ipp - sumI) > 10000) nd.errors.push('ImpuestosP ≠ suma de ImpuestosDR (±0.01)');
        } else if (sumB > 0) nd.errors.push('Falta ImpuestosP con documentos ObjetoImpDR=02');
        var sp = nd.docs.reduce(function (a, x) { return a + x.pag; }, 0);
        if (!nd.docs.length) nd.errors.push('Pago sin documentos relacionados');
        if (sp !== nd.monto) nd.errors.push('Monto ' + fmt(nd.monto) + ' ≠ suma de ImpPagado ' + fmt(sp));
        nd.docs.forEach(function (x) {
          if (x.ant - x.pag !== x.ins) nd.errors.push('ImpSaldoAnt − ImpPagado ≠ ImpSaldoInsoluto en ' + x.uuid.slice(0, 8) + ' (' + fmt(x.ant) + ' − ' + fmt(x.pag) + ' ≠ ' + fmt(x.ins) + ')');
          else if (x.ins < 0) nd.errors.push('ImpSaldoInsoluto negativo en ' + x.uuid.slice(0, 8));
          if (x.pag <= 0) nd.errors.push('ImpPagado debe ser > 0');
        });
        d.nodes.push(nd);
      });
      var smt = d.nodes.reduce(function (a, x) { return a + x.monto; }, 0);
      if (smt !== d.montoTotal) d.errors.push('MontoTotalPagos ' + fmt(d.montoTotal) + ' ≠ suma de Monto ' + fmt(smt));
      if (d.totBase !== null && d.totBase !== undefined) {
        var sb = 0, si = 0; d.nodes.forEach(function (n) { sb += n.bp || 0; si += n.ip || 0; });
        if (Math.abs(dec6(d.totBase, 'TotalTrasladosBaseIVA16') - sb) > 10000 || Math.abs(dec6(d.totImp, 'TotalTrasladosImpuestoIVA16') - si) > 10000) d.errors.push('Totales de impuestos ≠ suma de ImpuestosP');
      }
    }
    return d;
  }

  /* ---------- PDF (estado de cuenta) ---------- */
  var MESES = { ENE: 1, FEB: 2, MAR: 3, ABR: 4, MAY: 5, JUN: 6, JUL: 7, AGO: 8, SEP: 9, SET: 9, OCT: 10, NOV: 11, DIC: 12 };
  function linesFromItems(pages) { // pages: [[{str,x,y}]] -> [{page, text}]
    var out = [];
    pages.forEach(function (items, pi) {
      var rows = [];
      items.slice().sort(function (a, b) { return b.y - a.y || a.x - b.x; }).forEach(function (it) {
        if (!it.str || !it.str.trim()) return;
        var row = rows.length ? rows[rows.length - 1] : null;
        if (row && Math.abs(row.y - it.y) <= 2.5) row.items.push(it); else rows.push({ y: it.y, items: [it] });
      });
      rows.forEach(function (r) {
        r.items.sort(function (a, b) { return a.x - b.x; });
        out.push({ page: pi + 1, y: r.y, text: r.items.map(function (i) { return i.str.trim(); }).join('  ') });
      });
    });
    return out;
  }
  function parseStatement(pages) {
    var lines = linesFromItems(pages);
    var st = { movs: [], resumen: {}, errors: [], rfc: null, titular: null, pages: pages.length };
    var money = function (s) { return cents(s.replace(/,/g, ''), 'monto bancario'); };
    var all = lines.map(function (l) { return l.text; }).join('\n');
    var g = function (re) { var m = re.exec(all); return m ? money(m[1]) : null; };
    st.resumen.inicial = g(/Saldo inicial del periodo\s+\$?\s*([\d,]+\.\d\d)/i);
    st.resumen.depositos = g(/Total de dep[oó]sitos\s+\$?\s*([\d,]+\.\d\d)/i);
    st.resumen.retiros = g(/Total de retiros\s+\$?\s*([\d,]+\.\d\d)/i);
    st.resumen.final = g(/Saldo actual\s+\$?\s*([\d,]+\.\d\d)/i);
    var mc = /SPEI enviados\s*\((\d+)\s*operaciones\)/i.exec(all); st.resumen.nspei = mc ? parseInt(mc[1], 10) : null;
    var mr = /RFC:\s*([A-Z&Ñ0-9]{12,13})/.exec(all); st.rfc = mr ? mr[1] : null;
    if (/CONTRIBUYENTE[^\n]*/.test(all)) st.titular = /^(CONTRIBUYENTE[^\n]*?)(?:\s{2,}|$)/m.exec(all) ? /^(CONTRIBUYENTE[^\n]*?)(?:\s{2,}|$)/m.exec(all)[1] : null;
    var per = /Del\s+(\d\d)\/(\w+)\/(\d{4})\s+al\s+(\d\d)\/(\w+)\/(\d{4})/.exec(all); st.periodo = per ? per[0] : null;
    var prev = null, order = 0;
    lines.forEach(function (l) {
      var t = l.text;
      var ms = /^(\d\d)-([A-Z]{3})-(\d\d)\s+SALDO ANTERIOR\s+([\d,]+\.\d\d)/.exec(t);
      if (ms) { prev = money(ms[4]); st.saldoAnteriorLinea = prev; return; }
      var mm = /^(\d\d)-([A-Z]{3})-(\d\d)\s+(.+?)\s+([\d,]+\.\d\d)\s+([\d,]+\.\d\d)$/.exec(t);
      if (mm && !/SALDO AL CORTE/.test(mm[4]) && MESES[mm[2]]) {
        var amt = money(mm[5]), sal = money(mm[6]);
        var tipo = null;
        if (prev !== null) { if (prev - amt === sal) tipo = 'retiro'; else if (prev + amt === sal) tipo = 'deposito'; }
        var desc = mm[4];
        var mref = /^(.*?)\s+REF\s+(\w+)$/.exec(desc);
        var mp = /^(SPEI\s+\w+)\s+(.+)$/.exec(mref ? mref[1] : desc);
        var mov = { orden: ++order, fecha: Date.UTC(2000 + parseInt(mm[3], 10), MESES[mm[2]] - 1, parseInt(mm[1], 10)) / 86400000, fechaTxt: mm[1] + '-' + mm[2] + '-' + mm[3],
          desc: desc, tipoOp: mp ? mp[1] : '', prov: mp ? mp[2] : (mref ? mref[1] : desc), ref: mref ? mref[2] : '', imp: amt, saldo: sal, tipo: tipo, page: l.page, saldoPrevio: prev, error: null };
        if (tipo === null) mov.error = 'El saldo no es consistente con el movimiento anterior (' + (prev === null ? 'sin saldo previo' : 'esperado ' + fmt(prev - amt)) + ')';
        st.movs.push(mov); prev = sal; return;
      }
      var cut = /SALDO AL CORTE.*?(\d+)\s+MOVIMIENTOS\s+([\d,]+\.\d\d)\s+([\d,]+\.\d\d)\s+([\d,]+\.\d\d)/.exec(t);
      if (cut) st.corte = { n: parseInt(cut[1], 10), dep: money(cut[2]), ret: money(cut[3]), saldo: money(cut[4]) };
    });
    return st;
  }
  function bankIntegrity(st) {
    var checks = [];
    function add(nombre, ok, detalle) { checks.push({ nombre: nombre, ok: !!ok, detalle: detalle || '' }); }
    var r = st.resumen;
    add('Se reconocieron movimientos del estado de cuenta', st.movs.length > 0, st.movs.length + ' movimientos leídos');
    add('Resumen del periodo localizado', r.inicial !== null && r.retiros !== null && r.final !== null && r.depositos !== null, 'Saldo inicial, depósitos, retiros y saldo final');
    var badSal = st.movs.filter(function (m) { return m.error; });
    add('Saldos acumulados consistentes (movimiento por movimiento)', st.movs.length > 0 && badSal.length === 0, badSal.length ? 'Falla en ref ' + badSal.map(function (m) { return m.ref; }).slice(0, 5).join(', ') : 'Todos los saldos cuadran con importe y tipo de operación');
    var sumR = st.movs.filter(function (m) { return m.tipo === 'retiro'; }).reduce(function (a, m) { return a + m.imp; }, 0);
    var sumD = st.movs.filter(function (m) { return m.tipo === 'deposito'; }).reduce(function (a, m) { return a + m.imp; }, 0);
    st.sumRetiros = sumR; st.sumDepositos = sumD;
    add('Σ retiros del detalle = Total de retiros del resumen', r.retiros !== null && sumR === r.retiros, fmt(sumR) + ' vs ' + (r.retiros === null ? 'n/d' : fmt(r.retiros)));
    add('Σ depósitos del detalle = Total de depósitos del resumen', r.depositos !== null && sumD === r.depositos, fmt(sumD) + ' vs ' + (r.depositos === null ? 'n/d' : fmt(r.depositos)));
    var last = st.movs.length ? st.movs[st.movs.length - 1].saldo : null;
    add('Saldo final = saldo inicial − retiros + depósitos', r.inicial !== null && last !== null && r.final === last && r.inicial - sumR + sumD === r.final, 'Calculado ' + (r.inicial === null ? 'n/d' : fmt(r.inicial - sumR + sumD)) + ' · resumen ' + (r.final === null ? 'n/d' : fmt(r.final)));
    add('Primer saldo anterior = saldo inicial del resumen', st.saldoAnteriorLinea === r.inicial, 'n/d');
    add('Número de movimientos = SPEI enviados del resumen', r.nspei === st.movs.length, st.movs.length + ' vs ' + (r.nspei === null ? 'n/d' : r.nspei));
    if (st.corte) add('Renglón "Saldo al corte" coincide con el detalle', st.corte.n === st.movs.length && st.corte.ret === sumR && st.corte.saldo === last, st.corte.n + ' mov · ' + fmt(st.corte.ret));
    var refs = {}, dup = [];
    st.movs.forEach(function (m) { if (m.ref) { if (refs[m.ref]) dup.push(m.ref); refs[m.ref] = 1; } });
    add('Referencias sin duplicados', dup.length === 0, dup.length ? 'Duplicadas: ' + dup.join(', ') : 'Todas únicas');
    add('Todas las operaciones son retiros (alcance de esta práctica)', st.movs.every(function (m) { return m.tipo === 'retiro'; }), sumD > 0 ? 'Hay depósitos: fuera del alcance de esta práctica' : 'Solo retiros');
    st.integridad = checks;
    st.ok = checks.every(function (c) { return c.ok; });
    st.compatible = st.movs.length > 0 && r.inicial !== null;
    return checks;
  }

  /* ---------- conciliación ---------- */
  function conciliar(docs, st, opts) {
    opts = opts || {};
    var movs = st.movs.filter(function (m) { return m.tipo === 'retiro'; }).map(function (m, i) {
      return Object.assign({ id: 'M' + (i + 1), estado: null, unidad: null, aplicado: 0 }, m);
    });
    var inv = {}; docs.forEach(function (d) { if (d.tipo === 'I') inv[d.uuid] = d; });
    var nodes = [];
    docs.forEach(function (d) {
      if (d.tipo !== 'P') return;
      d.nodes.forEach(function (n) { n.rep = d; n.key = 'N:' + d.file + '#' + n.idx; n.err = d.errors.concat(n.errors); nodes.push(n); });
    });
    // --- capa documental
    var chains = {};
    nodes.forEach(function (n) { n.docs.forEach(function (x) { (chains[x.uuid] = chains[x.uuid] || []).push({ n: n, x: x }); }); });
    Object.keys(chains).forEach(function (u) {
      var lst = chains[u], f = inv[u];
      if (!f) { lst.forEach(function (e) { e.n.err.push('UUID relacionado inexistente en la carga: ' + u); }); return; }
      lst.forEach(function (e) {
        if (f.metodo !== 'PPD') e.n.err.push('La factura relacionada no es PPD');
        if (f.emisorRfc !== e.n.rep.emisorRfc) e.n.err.push('RFC emisor del REP ≠ RFC emisor de la factura');
        if (f.errors.length) e.n.err.push('La factura relacionada tiene errores de integridad');
      });
      lst.sort(function (a, b) { return a.x.parc - b.x.parc || a.n.fecha - b.n.fecha; });
      var esp = 1, saldo = f.total, roto = false;
      lst.forEach(function (e) {
        if (roto) { e.n.err.push('Cadena documental interrumpida por un pago anterior'); return; }
        if (e.x.parc !== esp) { e.n.err.push('NumParcialidad ' + e.x.parc + ' no es consecutiva (se esperaba ' + esp + ') o está duplicada'); roto = true; return; }
        if (e.x.ant !== saldo) { e.n.err.push('ImpSaldoAnt ' + fmt(e.x.ant) + ' ≠ saldo previo de la cadena ' + fmt(saldo)); roto = true; return; }
        if (e.x.pag > saldo) { e.n.err.push('ImpPagado ' + fmt(e.x.pag) + ' excede el saldo ' + fmt(saldo) + ' (doble aplicación)'); roto = true; return; }
        saldo = e.x.ins; esp++;
      });
    });
    nodes.forEach(function (n) { n.ok = n.err.length === 0; });
    Object.keys(inv).forEach(function (u) {
      var f = inv[u], pag = 0, nn = 0;
      (chains[u] || []).forEach(function (e) { if (e.n.ok) { pag += e.x.pag; nn++; } });
      f.pagadoDoc = pag; f.saldoDoc = f.total - pag; f.nPagos = nn; f.bancario = 0;
    });
    // --- capa bancaria: unidades
    var unidades = [];
    Object.keys(inv).forEach(function (u) {
      var f = inv[u];
      if (f.metodo === 'PUE' && !f.errors.length) unidades.push({ kind: 'PUE', f: f, monto: f.total, prov: f.emisor, fecha: f.fecha, ref: (f.folio.match(/\d+/) || [''])[0] || null, key: 'F:' + f.file });
    });
    nodes.forEach(function (n) { if (n.ok) unidades.push({ kind: 'REP', n: n, monto: n.monto, prov: n.rep.emisor, fecha: n.fecha, ref: n.numop || null, key: n.key }); });
    unidades.forEach(function (u) { u.estado = null; u.mov = null; u.regla = ''; u.motivo = ''; u.cands = []; });
    // Nivel A
    unidades.forEach(function (u) {
      u.cands = movs.filter(function (m) { return provOk(u.prov, m.prov) && u.ref && u.ref === m.ref && u.monto === m.imp; });
    });
    movs.forEach(function (m) { m.reclamantes = unidades.filter(function (u) { return u.cands.indexOf(m) >= 0; }); });
    unidades.forEach(function (u) {
      if (u.cands.length === 1 && u.cands[0].reclamantes.length === 1) {
        var m = u.cands[0]; u.estado = ST.COINC; u.mov = m; m.estado = ST.COINC; m.unidad = u; m.aplicado = m.imp;
        u.regla = 'Nivel A — importe exacto + proveedor + ' + (u.kind === 'REP' ? 'NumOperacion = REF' : 'folio = REF') + ', unicidad mutua';
        u.motivo = 'Importe ' + fmt(u.monto) + ' idéntico al centavo; proveedor coincide; ' + (u.kind === 'REP' ? 'NumOperacion ' + u.ref : 'folio ' + u.ref) + ' = REF ' + m.ref + '; único candidato y único reclamante.';
      } else if (u.cands.length) {
        u.estado = ST.AMBIG; u.mov = u.cands[0];
        u.regla = 'Nivel A con conflicto de unicidad';
        u.motivo = u.cands.length > 1 ? 'La unidad tiene ' + u.cands.length + ' retiros candidatos.' : 'El retiro REF ' + u.cands[0].ref + ' es reclamado por ' + u.cands[0].reclamantes.length + ' documentos con evidencia idéntica (' + u.cands[0].reclamantes.map(function (r) { return r.kind === 'PUE' ? r.f.file : r.n.rep.file; }).join(', ') + '). No se concilia automáticamente.';
        u.cands.forEach(function (m) { if (!m.estado) m.estado = ST.AMBIG; });
      }
    });
    // Nivel B (sugerida)
    unidades.forEach(function (u) {
      if (u.estado) return;
      var libres = function () { return movs.filter(function (m) { return !m.estado && !m.unidad; }); };
      var cs = libres().filter(function (m) { return provOk(u.prov, m.prov) && u.monto === m.imp && Math.abs(m.fecha - u.fecha) <= VENTANA_DIAS; });
      if (cs.length === 1) {
        var rivales = unidades.filter(function (v) { return !v.estado && v !== u && v.monto === cs[0].imp && provOk(v.prov, cs[0].prov); });
        if (!rivales.length) { u.estado = ST.SUGERIDA; u.mov = cs[0]; cs[0].estado = ST.SUGERIDA; u.regla = 'Nivel B — importe + proveedor + fecha en ventana ±' + VENTANA_DIAS + ' días, sin referencia'; u.motivo = 'Sin referencia común (NumOperacion/folio ≠ REF). Requiere decisión del contador; no se aplica el importe.'; return; }
      }
      if (cs.length > 1) { u.estado = ST.AMBIG; u.mov = cs[0]; u.regla = 'Nivel B con múltiples candidatos'; u.motivo = cs.length + ' retiros con mismo importe, proveedor y ventana de fechas.'; cs.forEach(function (m) { m.estado = ST.AMBIG; }); }
    });
    // Diferencia monetaria
    unidades.forEach(function (u) {
      if (u.estado || u.kind !== 'REP') return;
      var cs = movs.filter(function (m) { return !m.estado && !m.unidad && provOk(u.prov, m.prov) && u.ref && u.ref === m.ref && u.monto !== m.imp; });
      if (cs.length === 1) {
        var m = cs[0]; u.estado = ST.DIF; u.mov = m; m.estado = ST.DIF; u.dif = u.monto - m.imp;
        u.regla = 'Referencia + proveedor coinciden; importe distinto (sin tolerancia)';
        u.motivo = 'Nodo Pago ' + fmt(u.monto) + ' vs retiro ' + fmt(m.imp) + ': diferencia ' + fmt(u.dif) + '. No se aplica; el importe original se conserva.';
      }
    });
    // PPD con posible pago sin REP
    var ppdSin = [];
    Object.keys(inv).forEach(function (uu) {
      var f = inv[uu];
      if (f.metodo !== 'PPD' || f.errors.length || f.saldoDoc <= 0) return;
      var fol = (f.folio.match(/\d+/) || [''])[0];
      movs.forEach(function (m) {
        if (!m.estado && !m.unidad && fol && fol === m.ref && provOk(f.emisor, m.prov) && (m.imp === f.saldoDoc || m.imp === f.total)) { m.estado = ST.REP_NO_ID; m.facturaSinRep = f; ppdSin.push({ f: f, m: m }); }
      });
    });
    unidades.forEach(function (u) {
      if (u.estado) return;
      if (u.kind === 'REP') { u.estado = ST.REP_SIN_RETIRO; u.regla = 'Sin retiro con proveedor + referencia + importe'; u.motivo = 'No existe retiro que respalde el nodo Pago (NumOperacion ' + (u.ref || 'n/d') + ', ' + fmt(u.monto) + '). El REP no se aplica a banco.'; }
      else { u.estado = ST.SIN_PAGO; u.regla = 'PUE sin retiro con proveedor + referencia + importe'; u.motivo = 'No se identificó retiro bancario para este CFDI PUE.'; }
    });
    movs.forEach(function (m) { if (!m.estado) m.estado = ST.RETIRO_SIN_DOC; });
    // saldos bancarios por factura
    unidades.forEach(function (u) {
      if (u.estado !== ST.COINC) return;
      if (u.kind === 'PUE') u.f.bancario += u.monto;
      else u.n.docs.forEach(function (x) { if (inv[x.uuid]) inv[x.uuid].bancario += x.pag; });
    });
    Object.keys(inv).forEach(function (u) { inv[u].saldoBancario = inv[u].total - inv[u].bancario; });
    // estados documentales
    var invList = Object.keys(inv).map(function (u) { return inv[u]; });
    invList.forEach(function (f) {
      if (f.errors.length) f.estadoDoc = ST.INTEGRIDAD;
      else if (f.metodo === 'PUE') f.estadoDoc = f.bancario > 0 ? ST.COINC : null;
      else if (f.nPagos === 0) f.estadoDoc = ST.SIN_PAGO;
      else f.estadoDoc = f.saldoDoc === 0 ? ST.LIQUIDADA : ST.PARCIAL;
    });
    var aplicado = movs.reduce(function (a, m) { return a + m.aplicado; }, 0);
    var totRet = movs.reduce(function (a, m) { return a + m.imp; }, 0);
    return { movs: movs, inv: inv, invList: invList, nodes: nodes, unidades: unidades, chains: chains, ppdSin: ppdSin, aplicado: aplicado, noAplicado: totRet - aplicado, totRet: totRet };
  }

  /* ---------- proceso completo (reemplazo atómico: devuelve un resultado nuevo o lanza) ---------- */
  function process(input, parserFactory) {
    // input: { xml: [{name,size,text}], statement: parsed|null }
    var res = { archivos: [], excepciones: [], docs: [], meta: {} };
    var st = input.statement;
    var rfcTitular = st && st.rfc;
    var parsed = [];
    var files = input.xml.slice(0, LIMITS.xmlFiles);
    if (input.xml.length > LIMITS.xmlFiles) res.excepciones.push({ tipo: 'Rechazado', severidad: 'Alta', ref: '', archivo: '(lote)', detalle: 'Se excedió el límite de ' + LIMITS.xmlFiles + ' archivos XML; se omitieron ' + (input.xml.length - LIMITS.xmlFiles) + '.' });
    files.forEach(function (f) {
      var rec = { name: f.name, size: f.size, sha: f.sha, estado: 'Aceptado', detalle: '' };
      try {
        if (!/\.xml$/i.test(f.name)) throw new Rej('Rechazado', 'Extensión no permitida (solo .xml)');
        if (f.size > LIMITS.xmlBytes) throw new Rej('Rechazado', 'Excede el tamaño máximo de ' + (LIMITS.xmlBytes / 1048576) + ' MB');
        var d = parseXml(f.text, f.name, f.sha, parserFactory);
        rec.uuid = d.uuid; rec.tipo = d.tipo; parsed.push(d);
      } catch (e) {
        if (e instanceof Rej) { rec.estado = e.kind; rec.detalle = e.msg; }
        else { rec.estado = 'Rechazado'; rec.detalle = 'Error al leer el archivo: ' + (e && e.message ? e.message : e); }
      }
      res.archivos.push(rec);
    });
    var byName = {}; res.archivos.forEach(function (a) { byName[a.name] = a; });
    // RFC titular: PDF o receptor mayoritario
    if (!rfcTitular && parsed.length) {
      var cnt = {}; parsed.forEach(function (d) { cnt[d.receptor] = (cnt[d.receptor] || 0) + 1; });
      rfcTitular = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; })[0];
      res.excepciones.push({ tipo: 'Observación', severidad: 'Media', ref: '', archivo: '(PDF)', detalle: 'El PDF no declara RFC; se usó el receptor mayoritario ' + rfcTitular + '.' });
    }
    res.meta.rfcTitular = rfcTitular;
    var ok = [];
    parsed.forEach(function (d) {
      if (d.receptor !== rfcTitular) { var a = byName[d.file]; a.estado = 'Excluido'; a.detalle = 'RFC receptor ' + d.receptor + ' ≠ titular ' + rfcTitular; return; }
      ok.push(d);
    });
    // duplicados
    var byUuid = {}; ok.forEach(function (d) { (byUuid[d.uuid] = byUuid[d.uuid] || []).push(d); });
    var docs = [];
    Object.keys(byUuid).forEach(function (u) {
      var l = byUuid[u], shas = {}; l.forEach(function (d) { shas[d.sha] = 1; });
      if (Object.keys(shas).length > 1) {
        l.forEach(function (d) { var a = byName[d.file]; a.estado = 'Error de integridad'; a.detalle = 'UUID ' + u + ' duplicado con contenido distinto (' + l.map(function (x) { return x.file; }).join(' ↔ ') + '). Ambos se excluyen.'; });
      } else {
        docs.push(l[0]);
        l.slice(1).forEach(function (d) { var a = byName[d.file]; a.estado = 'Duplicado'; a.detalle = 'Contenido idéntico a ' + l[0].file + '; se cuenta una sola vez.'; });
      }
    });
    docs.sort(function (a, b) { return a.file < b.file ? -1 : a.file > b.file ? 1 : 0; });
    res.docs = docs;
    var c = conciliar(docs, st, {});
    res.c = c; res.st = st;
    // excepciones
    res.archivos.forEach(function (a) {
      if (a.estado === 'Aceptado') return;
      res.excepciones.push({ tipo: a.estado === 'Duplicado' ? 'Duplicado' : a.estado, severidad: a.estado === 'Duplicado' ? 'Baja' : 'Alta', ref: '', archivo: a.name, detalle: a.detalle });
    });
    docs.forEach(function (d) {
      d.errors.forEach(function (e) { res.excepciones.push({ tipo: ST.INTEGRIDAD, severidad: 'Alta', ref: d.folio, archivo: d.file, detalle: e }); });
      d.obs.forEach(function (e) { res.excepciones.push({ tipo: 'Observación', severidad: 'Baja', ref: d.folio, archivo: d.file, detalle: e + ' (dentro de ±0.01; se informa, no se corrige).' }); });
    });
    c.nodes.forEach(function (n) {
      if (!n.ok) n.err.forEach(function (e) { res.excepciones.push({ tipo: ST.INTEGRIDAD, severidad: 'Alta', ref: n.numop, archivo: n.rep.file + ' · Pago ' + n.idx, detalle: e }); });
      else {
        n.docs.forEach(function (x) { if (c.inv[x.uuid] && c.inv[x.uuid].obs.length === 0) return; });
      }
    });
    c.unidades.forEach(function (u) {
      var arch = u.kind === 'PUE' ? u.f.file : u.n.rep.file + ' · Pago ' + u.n.idx;
      if (u.estado === ST.AMBIG) res.excepciones.push({ tipo: ST.AMBIG, severidad: 'Alta', ref: u.ref || '', archivo: arch, detalle: u.motivo });
      if (u.estado === ST.DIF) res.excepciones.push({ tipo: ST.DIF, severidad: 'Alta', ref: u.ref || '', archivo: arch, detalle: u.motivo });
      if (u.estado === ST.REP_SIN_RETIRO) res.excepciones.push({ tipo: ST.REP_SIN_RETIRO, severidad: 'Media', ref: u.ref || '', archivo: arch, detalle: u.motivo });
      if (u.estado === ST.SIN_PAGO) res.excepciones.push({ tipo: ST.SIN_PAGO, severidad: 'Media', ref: u.f.folio, archivo: arch, detalle: u.motivo });
      if (u.estado === ST.SUGERIDA) res.excepciones.push({ tipo: ST.SUGERIDA, severidad: 'Media', ref: u.ref || '', archivo: arch, detalle: u.motivo });
    });
    c.ppdSin.forEach(function (p) {
      res.excepciones.push({ tipo: ST.REP_NO_ID, severidad: 'Alta', ref: p.m.ref, archivo: p.f.file, detalle: 'Retiro REF ' + p.m.ref + ' por ' + fmt(p.m.imp) + ' con proveedor y folio coincidentes con la factura PPD ' + p.f.file + ', sin REP que lo respalde. Posible pago sin REP; no se aplica. Considere plazo de emisión y documentos no cargados.' });
    });
    c.invList.forEach(function (f) {
      if (f.metodo === 'PPD' && f.nPagos === 0 && !f.errors.length && !c.ppdSin.some(function (p) { return p.f === f; })) res.excepciones.push({ tipo: ST.SIN_PAGO, severidad: 'Media', ref: f.folio, archivo: f.file, detalle: 'Factura PPD sin REP ni retiro identificado. Saldo documental ' + fmt(f.saldoDoc) + '.' });
    });
    c.movs.forEach(function (m) {
      if (m.estado === ST.RETIRO_SIN_DOC) res.excepciones.push({ tipo: ST.RETIRO_SIN_DOC, severidad: 'Alta', ref: m.ref, archivo: 'PDF p.' + m.page, detalle: 'Retiro de ' + fmt(m.imp) + ' a ' + m.prov + ' sin CFDI ni REP identificado.' });
      if (m.estado === ST.AMBIG && !m.reclamantes.length) res.excepciones.push({ tipo: ST.AMBIG, severidad: 'Alta', ref: m.ref, archivo: 'PDF p.' + m.page, detalle: 'Retiro con múltiples candidatos.' });
    });
    // métricas
    var inv = c.invList, nodos = c.nodes;
    res.metricas = {
      xmlCargados: input.xml.length, xmlAceptados: docs.length,
      cfdiIngreso: inv.length, pue: inv.filter(function (f) { return f.metodo === 'PUE'; }).length, ppd: inv.filter(function (f) { return f.metodo === 'PPD'; }).length,
      cfdiPago: docs.filter(function (d) { return d.tipo === 'P'; }).length, nodosPago: nodos.length, docsRel: nodos.reduce(function (a, n) { return a + n.docs.length; }, 0),
      movimientos: c.movs.length, retiros: c.totRet, conciliado: c.aplicado, noConciliado: c.noAplicado,
      facturasPendientes: inv.filter(function (f) { return f.metodo === 'PPD' ? f.saldoDoc > 0 : f.bancario === 0; }).length,
      pagosParciales: inv.filter(function (f) { return f.estadoDoc === ST.PARCIAL; }).length,
      repSinBanco: c.unidades.filter(function (u) { return u.kind === 'REP' && u.estado === ST.REP_SIN_RETIRO; }).length,
      movSinDoc: c.movs.filter(function (m) { return m.estado === ST.RETIRO_SIN_DOC; }).length,
      alertas: res.excepciones.filter(function (e) { return e.tipo === ST.INTEGRIDAD || e.tipo === 'Rechazado' || e.tipo === 'Error de integridad'; }).length + (st.ok ? 0 : 1),
      ambiguos: c.movs.filter(function (m) { return m.estado === ST.AMBIG; }).length,
      diferencias: c.movs.filter(function (m) { return m.estado === ST.DIF; }).length,
      rechazados: res.archivos.filter(function (a) { return a.estado !== 'Aceptado' && a.estado !== 'Duplicado'; }).length
    };
    return res;
  }

  var api = { ST: ST, LIMITS: LIMITS, VENTANA_DIAS: VENTANA_DIAS, cents: cents, fmt: fmt, sha256: sha256, norm: norm, provOk: provOk, parseXml: parseXml,
    parseStatement: parseStatement, bankIntegrity: bankIntegrity, linesFromItems: linesFromItems, conciliar: conciliar, process: process, isoDay: isoDay, Rej: Rej };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.E03Engine = api;
})(typeof window !== 'undefined' ? window : globalThis);
