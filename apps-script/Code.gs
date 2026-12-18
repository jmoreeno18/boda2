/**
 * Recibe las confirmaciones de la web de la boda y las guarda en la hoja de cálculo.
 *
 * Cómo instalarlo (ver README.md para el paso a paso):
 *  1. Abre la hoja de Google → Extensiones → Apps Script.
 *  2. Pega este código, guarda.
 *  3. Implementar → Nueva implementación → Aplicación web
 *     · Ejecutar como: Yo   · Quién tiene acceso: Cualquier usuario
 *  4. Copia la URL (termina en /exec) en js/config.js de la web.
 *
 * Las respuestas se guardan en una pestaña llamada "Confirmaciones"
 * (se crea sola la primera vez), así no se pisa nada de lo que ya tengáis en la hoja.
 */

const NOMBRE_PESTANA = 'Confirmaciones';

const CABECERAS = [
  'Fecha de envío',
  'Nombre',
  'Apellidos',
  '¿Asiste?',
  'Nº personas',
  'Adultos',
  'Niños',
  'Asistentes',
  'Alergias / intolerancias',
  'Habitación',
  'Autobús',
  'Plazas autobús',
  '¿Necesita vehículo en Villarrobledo?',
  'Detalle vehículo',
  'Mensaje'
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const d = JSON.parse(e.postData.contents);
    const hoja = obtenerHoja_();

    const invitados = Array.isArray(d.invitados) ? d.invitados : [];
    const ninos = invitados.filter(function (g) { return g.nino; }).length;
    const asistentes = invitados
      .map(function (g) { return g.nombre + (g.nino ? ' (niño/a)' : ''); })
      .join('\n');
    const alergias = invitados
      .filter(function (g) { return g.alergias; })
      .map(function (g) { return g.nombre + ': ' + g.alergias; })
      .join('\n');

    hoja.appendRow([
      new Date(),
      limpiar_(d.nombre),
      limpiar_(d.apellidos),
      limpiar_(d.asiste),
      Number(d.numPersonas) || 0,
      invitados.length - ninos,
      ninos,
      limpiar_(asistentes),
      limpiar_(alergias),
      limpiar_(d.habitacion || ''),
      limpiar_(d.autobus || ''),
      Number(d.plazasAutobus) || 0,
      limpiar_(d.vehiculo || ''),
      limpiar_(d.vehiculoDetalle || ''),
      limpiar_(d.mensaje || '')
    ]);

    return respuesta_({ ok: true });
  } catch (err) {
    return respuesta_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Permite comprobar que la URL funciona abriéndola en el navegador
function doGet() {
  return respuesta_({ ok: true, mensaje: 'El formulario de la boda está conectado.' });
}

function obtenerHoja_() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  let hoja = libro.getSheetByName(NOMBRE_PESTANA);
  if (!hoja) hoja = libro.insertSheet(NOMBRE_PESTANA);
  if (hoja.getLastRow() === 0) {
    hoja.appendRow(CABECERAS);
    hoja.getRange(1, 1, 1, CABECERAS.length)
      .setFontWeight('bold').setBackground('#ede5d8').setWrap(true);
    hoja.setFrozenRows(1);
    hoja.getRange('H:I').setWrap(true);
  }
  return hoja;
}

// Evita que un texto que empiece por = + - @ se interprete como fórmula
function limpiar_(valor) {
  const s = String(valor == null ? '' : valor).slice(0, 2000);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function respuesta_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
