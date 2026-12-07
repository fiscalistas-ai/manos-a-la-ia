/* Exportación de papeles de trabajo a Excel (ExcelJS local). */
(function () {
  'use strict';
  var E = window.E03Engine, ST = E.ST;
  var GREEN = 'FF0B3B2C', GOLD = 'FFC8A24A';
  function sheet(wb, name, cols, rows) {
    var ws = wb.addWorksheet(name, { views: [{ state: 'frozen', ySplit: 1 }] });
    ws.columns = cols.map(function (c) { return { header: c.h, key: c.k, width: c.w || 16, style: c.money ? { numFmt: '#,##0.00' } : {} }; });
    rows.forEach(function (r) { ws.addRow(r); });
    var hr = ws.getRow(1);
    hr.font = { bold: true, color: { argb: 'FFFFFFFF' } }; hr.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GREEN } };
    ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: cols.length } };
    return ws;
  }
  function m(c) { return c / 100; }
  function toExcel(r) {
    var c = r.c, wb = new ExcelJS.Workbook();
    wb.creator = 'Conciliador Fiscal y Bancario — Manos a la IA E03'; wb.created = new Date();
    var mt = r.metricas, st = r.st;
    var ws = wb.addWorksheet('Resumen');
    ws.columns = [{ width: 46 }, { width: 24 }, { width: 70 }];
    ws.addRow(['Conciliador Fiscal y Bancario — Manos a la IA E03']).font = { bold: true, size: 14, color: { argb: GREEN } };
    ws.addRow(['Papel de trabajo generado localmente. Datos sintéticos, sin validez fiscal. Versión de respaldo preparada antes de la sesión.']);
    ws.addRow(['Generado', r.generadoEn.toISOString()]);
    ws.addRow(['PDF', st.nombre, 'SHA-256 ' + st.sha]);
    ws.addRow([]);
    [['XML cargados', mt.xmlCargados], ['CFDI de ingreso', mt.cfdiIngreso], ['CFDI PUE', mt.pue], ['CFDI PPD', mt.ppd], ['CFDI de pago', mt.cfdiPago], ['Nodos Pago', mt.nodosPago], ['Documentos relacionados', mt.docsRel],
      ['Movimientos bancarios', mt.movimientos], ['Retiros totales', m(mt.retiros)], ['Importe conciliado', m(mt.conciliado)], ['Importe no conciliado', m(mt.noConciliado)], ['Facturas pendientes', mt.facturasPendientes],
      ['Pagos parciales', mt.pagosParciales], ['REP sin banco', mt.repSinBanco], ['Movimientos sin documentación', mt.movSinDoc], ['Alertas de integridad', mt.alertas]].forEach(function (x) {
      var row = ws.addRow(x); if (typeof x[1] === 'number' && /conciliado|Retiros/.test(x[0])) row.getCell(2).numFmt = '#,##0.00';
    });
    ws.addRow([]); ws.addRow(['Nota: coincidencia operativa no es cumplimiento fiscal.']);
    sheet(wb, 'Integridad_Banco', [{ h: 'Control', k: 'n', w: 60 }, { h: 'Resultado', k: 'ok', w: 12 }, { h: 'Detalle', k: 'd', w: 70 }],
      st.integridad.map(function (k) { return { n: k.nombre, ok: k.ok ? 'OK' : 'FALLA', d: k.detalle }; }));
    sheet(wb, 'Facturas_PUE', [{ h: 'Archivo', k: 'a', w: 22 }, { h: 'Folio', k: 'f' }, { h: 'Fecha', k: 'fe' }, { h: 'Proveedor', k: 'p', w: 36 }, { h: 'UUID', k: 'u', w: 40 }, { h: 'Total', k: 't', money: 1 }, { h: 'Estado', k: 'e', w: 36 }, { h: 'REF banco', k: 'r' }],
      c.unidades.filter(function (u) { return u.kind === 'PUE'; }).map(function (u) { return { a: u.f.file, f: u.f.folio, fe: u.f.fechaTxt, p: u.f.emisor, u: u.f.uuid, t: m(u.f.total), e: u.estado, r: u.mov ? u.mov.ref : '' }; }));
    sheet(wb, 'Facturas_PPD', [{ h: 'Archivo', k: 'a', w: 22 }, { h: 'Folio', k: 'f' }, { h: 'Proveedor', k: 'p', w: 36 }, { h: 'UUID', k: 'u', w: 40 }, { h: 'Total', k: 't', money: 1 }, { h: 'Pagado (REP)', k: 'pg', money: 1 }, { h: 'Saldo documental', k: 'sd', money: 1 }, { h: 'Conciliado banco', k: 'cb', money: 1 }, { h: 'Saldo bancario', k: 'sb', money: 1 }, { h: 'Estado documental', k: 'e', w: 34 }],
      c.invList.filter(function (f) { return f.metodo === 'PPD'; }).map(function (f) { return { a: f.file, f: f.folio, p: f.emisor, u: f.uuid, t: m(f.total), pg: m(f.pagadoDoc), sd: m(f.saldoDoc), cb: m(f.bancario), sb: m(f.saldoBancario), e: f.estadoDoc }; }));
    sheet(wb, 'REP_Nodos', [{ h: 'Archivo REP', k: 'a', w: 22 }, { h: 'UUID REP', k: 'u', w: 40 }, { h: 'Nodo', k: 'i' }, { h: 'FechaPago', k: 'fp' }, { h: 'NumOperacion', k: 'no' }, { h: 'Monto', k: 'mo', money: 1 }, { h: 'Docs relacionados', k: 'd', w: 60 }, { h: 'Estado bancario', k: 'e', w: 36 }],
      c.unidades.filter(function (u) { return u.kind === 'REP'; }).map(function (u) { return { a: u.n.rep.file, u: u.n.rep.uuid, i: u.n.idx, fp: u.n.fechaTxt, no: u.n.numop, mo: m(u.n.monto), d: u.n.docs.map(function (d) { return d.uuid + ' #' + d.parc + ' pag ' + E.fmt(d.pag); }).join(' | '), e: u.estado }; }));
    sheet(wb, 'Movimientos_Banco', [{ h: 'Pág.', k: 'pg' }, { h: 'Fecha', k: 'f' }, { h: 'Proveedor', k: 'p', w: 38 }, { h: 'REF', k: 'r' }, { h: 'Retiro', k: 'i', money: 1 }, { h: 'Saldo', k: 's', money: 1 }, { h: 'Aplicado', k: 'a', money: 1 }, { h: 'Estado', k: 'e', w: 38 }],
      c.movs.map(function (x) { return { pg: x.page, f: x.fechaTxt, p: x.prov, r: x.ref, i: m(x.imp), s: m(x.saldo), a: m(x.aplicado), e: x.estado }; }));
    sheet(wb, 'Conciliaciones', [{ h: 'Tipo', k: 't' }, { h: 'Proveedor', k: 'p', w: 36 }, { h: 'Origen', k: 'o', w: 30 }, { h: 'UUID factura(s)', k: 'uf', w: 60 }, { h: 'UUID REP', k: 'ur', w: 40 }, { h: 'Nodo', k: 'n' }, { h: 'Importe', k: 'i', money: 1 }, { h: 'REF banco', k: 'r' }, { h: 'Pág. PDF', k: 'pg' }, { h: 'Aplicado', k: 'a', money: 1 }, { h: 'Estado', k: 'e', w: 36 }, { h: 'Regla', k: 'rg', w: 60 }, { h: 'Motivo', k: 'mo', w: 80 }],
      c.unidades.map(function (u) {
        return { t: u.kind === 'PUE' ? 'PUE' : (u.n.docs.length > 1 ? 'REP agrupado' : 'REP'), p: u.prov, o: u.kind === 'PUE' ? u.f.file : u.n.rep.file, uf: u.kind === 'PUE' ? u.f.uuid : u.n.docs.map(function (d) { return d.uuid; }).join(' | '), ur: u.kind === 'REP' ? u.n.rep.uuid : '', n: u.kind === 'REP' ? u.n.idx : '',
          i: m(u.monto), r: u.mov ? u.mov.ref : '', pg: u.mov ? u.mov.page : '', a: m(u.estado === ST.COINC ? u.monto : 0), e: u.estado, rg: u.regla, mo: u.motivo };
      }));
    sheet(wb, 'Excepciones', [{ h: 'Severidad', k: 's' }, { h: 'Tipo', k: 't', w: 38 }, { h: 'Ref.', k: 'r' }, { h: 'Origen', k: 'a', w: 40 }, { h: 'Detalle', k: 'd', w: 110 }], r.excepciones.map(function (e) { return { s: e.severidad, t: e.tipo, r: e.ref, a: e.archivo, d: e.detalle }; }));
    sheet(wb, 'Archivos', [{ h: 'Archivo', k: 'a', w: 40 }, { h: 'Resultado', k: 'r' }, { h: 'Tipo', k: 't' }, { h: 'UUID', k: 'u', w: 40 }, { h: 'Detalle', k: 'd', w: 80 }, { h: 'SHA-256', k: 's', w: 66 }], r.archivos.map(function (a) { return { a: a.name, r: a.estado, t: a.tipo || '', u: a.uuid || '', d: a.detalle, s: a.sha }; }));
    // protección contra inyección de fórmulas: ExcelJS escribe cadenas como texto; se prefija ' si inicia con = + - @
    wb.eachSheet(function (w) { w.eachRow(function (row) { row.eachCell(function (cell) { if (typeof cell.value === 'string' && /^[=+\-@]/.test(cell.value)) cell.value = "'" + cell.value; }); }); });
    return wb.xlsx.writeBuffer().then(function (buf) { return new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }); });
  }
  window.E03Export = { toExcel: toExcel };
})();
