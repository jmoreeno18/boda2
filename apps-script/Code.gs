/**
 * Confirmaciones de la boda de María y Sergio.
 *
 * Instalación (README.md tiene el paso a paso):
 *  1. En la hoja de Google: Extensiones > Apps Script. Borra lo que haya, pega esto y guarda.
 *  2. Ejecuta una vez la función ponerBonita (desplegable junto a «Ejecutar»).
 *  3. Implementar > Nueva implementación > Aplicación web.
 *     Ejecutar como: yo. Quién tiene acceso: Cualquier usuario.
 *  4. Copia la dirección que acaba en /exec en LISTA, al final de index.html.
 *
 * Las respuestas van a la pestaña «Confirmaciones» y el recuento a «Resumen».
 * Las pestañas que ya tengáis en la hoja no se tocan.
 */

const PESTANA = 'Confirmaciones';
const CABECERAS = ['Fecha', 'Nombre', 'Apellidos', '¿Vienen?', 'Personas', 'Adultos', 'Niños', 'Asistentes',
  'Alergias', 'Habitación', 'Autobús', 'Plazas de autobús', 'Transporte en Villarrobledo', 'Cómo llegan', 'Mensaje'];
const HABITACIONES = ['No', 'Individual (46 €)', 'Doble (60 €)', 'Triple (78 €)'];
const VERDE = '#123e35', MEDIO = '#2f7565', AMARILLO = '#f6cd45', CLARO = '#fdf3cf', LETRA = 'Alegreya';

function doPost(e) {
  const cerrojo = LockService.getScriptLock();
  let ok = false;
  try {
    cerrojo.waitLock(20000);
    const d = JSON.parse(e.postData.contents);
    const nombre = texto_(d.nombre, 80);
    if (nombre) {
      const va = d.asiste === 'Sí';
      const personas = va && Array.isArray(d.personas) ? d.personas.slice(0, 10) : [];
      const ninos = personas.filter(p => p && p.nino === true).length;
      const si = (v, opciones) => opciones.indexOf(v) >= 0 ? v : '';
      hoja_().appendRow([
        new Date(),
        seguro_(nombre),
        seguro_(texto_(d.apellidos, 120)),
        va ? 'Sí' : 'No',
        personas.length,
        personas.length - ninos,
        ninos,
        seguro_(personas.map(p => texto_(p && p.nombre, 120) + (p && p.nino === true ? ' (niño/a)' : '')).join('\n')),
        seguro_(personas.filter(p => p && texto_(p.alergias, 200)).map(p => texto_(p.nombre, 120) + ': ' + texto_(p.alergias, 200)).join('\n')),
        va ? si(d.habitacion, HABITACIONES) : '',
        va ? si(d.autobus, ['Sí', 'No']) : '',
        va && d.autobus === 'Sí' ? Math.min(10, Math.max(0, Math.floor(Number(d.plazasAutobus)) || 0)) : 0,
        va ? si(d.vehiculo, ['Sí', 'No']) : '',
        seguro_(va && d.vehiculo === 'Sí' ? texto_(d.vehiculoDetalle, 300) : ''),
        seguro_(texto_(d.mensaje, 1000))
      ]);
      ok = true;
    }
  } catch (err) {
    console.error(err);
  } finally {
    cerrojo.releaseLock();
  }
  return ContentService.createTextOutput(JSON.stringify({ ok })).setMimeType(ContentService.MimeType.JSON);
}

// Abrir la dirección /exec en el navegador sirve para comprobar que está publicada.
function doGet() {
  return ContentService.createTextOutput(JSON.stringify({ ok: true, mensaje: 'El formulario de la boda está conectado.' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function texto_(v, max) { return String(v == null ? '' : v).trim().slice(0, max); }
// El apóstrofo evita que un texto que empiece por = + - @ se ejecute como fórmula.
function seguro_(s) { return /^[=+\-@]/.test(s) ? "'" + s : s; }

function hoja_() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  let h = libro.getSheetByName(PESTANA);
  if (!h) h = libro.insertSheet(PESTANA, 0);
  if (h.getLastRow() === 0) h.appendRow(CABECERAS);
  return h;
}

/** Da formato a la pestaña de confirmaciones y crea «Resumen». Se puede repetir sin perder nada. */
function ponerBonita() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  if (!libro) throw new Error('Abre Apps Script desde el menú Extensiones de la propia hoja.');
  const h = hoja_();
  const n = CABECERAS.length, filas = h.getMaxRows() - 1;
  h.setHiddenGridlines(true).setTabColor(VERDE).setFrozenRows(1);
  [140, 120, 160, 80, 80, 80, 70, 240, 240, 150, 90, 90, 120, 220, 280].forEach((w, i) => h.setColumnWidth(i + 1, w));
  h.setRowHeight(1, 48);
  h.getRange(1, 1, 1, n).setBackground(VERDE).setFontColor(CLARO).setFontFamily(LETRA).setFontSize(12)
    .setFontWeight('bold').setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true);
  h.getRange(2, 1, filas, n).setFontFamily(LETRA).setFontSize(11).setFontColor(VERDE).setVerticalAlignment('top');
  h.getRange(2, 1, filas, 1).setNumberFormat('dd/mm/yyyy hh:mm');
  h.getRange(2, 4, filas, 4).setHorizontalAlignment('center');
  h.getRange(2, 10, filas, 4).setHorizontalAlignment('center');
  h.getRange(2, 8, filas, 2).setWrap(true);
  h.getRange(2, 14, filas, 2).setWrap(true);
  const regla = (f, r) => SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied(f).setRanges([h.getRange(r)]);
  h.setConditionalFormatRules([
    regla('=AND($B2<>"";COUNTIFS($B$2:$B;$B2;$C$2:$C;$C2)>1)', 'B2:C').setBackground('#f7b267').setBold(true).build(),
    regla('=$D2="Sí"', 'D2:D').setBackground(MEDIO).setFontColor('#ffffff').setBold(true).build(),
    regla('=$D2="No"', 'D2:D').setBackground('#d9d9d9').setFontColor('#555555').build(),
    regla('=AND($B2<>"";ISEVEN(ROW()))', 'A2:O').setBackground(CLARO).build()
  ]);

  let r = libro.getSheetByName('Resumen');
  const total = r ? Number(r.getRange('C4').getValue()) || 200 : 200;
  if (r) { r.getRange(1, 1, r.getMaxRows(), r.getMaxColumns()).breakApart(); r.clear(); }
  else r = libro.insertSheet('Resumen', 1);
  r.setHiddenGridlines(true).setTabColor(AMARILLO);
  [30, 300, 260].forEach((w, i) => r.setColumnWidth(i + 1, w));
  r.getRange('A1:C80').setFontFamily(LETRA).setFontSize(13).setFontColor(VERDE).setVerticalAlignment('middle');
  r.setRowHeight(1, 64);
  r.getRange('B1:C1').merge().setValue('Boda de María y Sergio').setBackground(VERDE).setFontColor(AMARILLO)
    .setFontSize(26).setFontWeight('bold').setHorizontalAlignment('center');
  r.getRange('B2:C2').merge().setValue('26 de junio de 2027 · Casa Lorenzo, Villarrobledo').setBackground(VERDE)
    .setFontColor(CLARO).setHorizontalAlignment('center');

  const C = "'" + PESTANA + "'!";
  const filasResumen = [
    ['Invitados en total (cámbialo aquí)', total],
    ['Personas que vienen', '=SUMIF(' + C + 'D2:D;"Sí";' + C + 'E2:E)'],
    ['Adultos', '=SUMIF(' + C + 'D2:D;"Sí";' + C + 'F2:F)'],
    ['Niños', '=SUMIF(' + C + 'D2:D;"Sí";' + C + 'G2:G)'],
    ['Familias que vienen', '=COUNTIF(' + C + 'D2:D;"Sí")'],
    ['Familias que no pueden ir', '=COUNTIF(' + C + 'D2:D;"No")'],
    ['Habitaciones individuales', '=COUNTIF(' + C + 'J2:J;"' + HABITACIONES[1] + '")'],
    ['Habitaciones dobles', '=COUNTIF(' + C + 'J2:J;"' + HABITACIONES[2] + '")'],
    ['Habitaciones triples', '=COUNTIF(' + C + 'J2:J;"' + HABITACIONES[3] + '")'],
    ['Plazas de autobús', '=SUM(' + C + 'L2:L)'],
    ['Necesitan transporte en Villarrobledo', '=COUNTIF(' + C + 'M2:M;"Sí")']
  ];
  filasResumen.forEach(([etiqueta, v], i) => {
    const f = 4 + i;
    r.setRowHeight(f, 34);
    r.getRange(f, 2).setValue(etiqueta);
    const c = r.getRange(f, 3);
    if (typeof v === 'string') c.setFormula(v); else c.setValue(v);
    c.setHorizontalAlignment('center').setFontWeight('bold').setFontSize(16).setNumberFormat('0');
    if (i % 2) r.getRange(f, 2, 1, 2).setBackground(CLARO);
  });
  r.getRange('B5:C5').setBackground(AMARILLO);
  r.getRange('C5').setFontSize(22);
  r.getRange(4, 2, filasResumen.length, 2).setBorder(true, true, true, true, false, true, '#d9b440', SpreadsheetApp.BorderStyle.SOLID);

  const barra = 4 + filasResumen.length + 1;
  r.setRowHeight(barra, 36);
  r.getRange(barra, 2, 1, 2).merge()
    .setFormula('=REPT("█";MIN(20;ROUND(20*C5/MAX(1;C4))))&REPT("░";20-MIN(20;ROUND(20*C5/MAX(1;C4))))&"  "&ROUND(100*C5/MAX(1;C4))&" % confirmados"')
    .setFontColor(MEDIO).setFontSize(15).setHorizontalAlignment('center');

  const al = barra + 2;
  r.setRowHeight(al, 36);
  r.getRange(al, 2, 1, 2).setValues([['Familia', 'Alergias e intolerancias']]).setBackground(VERDE).setFontColor(CLARO).setFontWeight('bold');
  r.getRange(al + 1, 2).setFormula('=IFERROR(QUERY(' + C + 'A2:O;"select B, I where D = \'Sí\' and I is not null and I <> \'\'";0);"Ninguna de momento")');
  r.getRange(al + 1, 2, 60, 2).setWrap(true).setVerticalAlignment('top');
  libro.setActiveSheet(r);
}
