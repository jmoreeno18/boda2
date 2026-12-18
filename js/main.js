(function () {
  "use strict";

  var CFG = window.BODA_CONFIG || {};
  var WEDDING = new Date(CFG.FECHA_BODA || "2027-06-26T19:00:00+02:00");
  var MAX = CFG.MAX_PERSONAS || 10;

  /* ---------- Cuenta atrás ---------- */
  var cd = document.getElementById("countdown");
  var units = {};
  cd.querySelectorAll("[data-unit]").forEach(function (el) { units[el.dataset.unit] = el; });

  function pad(n) { return String(n).padStart(2, "0"); }
  function tick() {
    var diff = WEDDING - new Date();
    if (diff <= 0) {
      cd.innerHTML = '<p class="lead" style="grid-column:1/-1">¡Hoy es el gran día!</p>';
      clearInterval(timer);
      return;
    }
    var s = Math.floor(diff / 1000);
    units.dias.textContent = Math.floor(s / 86400);
    units.horas.textContent = pad(Math.floor(s % 86400 / 3600));
    units.minutos.textContent = pad(Math.floor(s % 3600 / 60));
    units.segundos.textContent = pad(s % 60);
  }
  var timer = setInterval(tick, 1000);
  tick();

  /* ---------- Google Calendar ---------- */
  var gcal = "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    "&text=" + encodeURIComponent("Boda de María y Sergio") +
    "&dates=20270626T170000Z/20270627T020000Z" +
    "&location=" + encodeURIComponent("Casa Lorenzo, Villarrobledo, Albacete") +
    "&details=" + encodeURIComponent("Ceremonia 19:00 · Cóctel 20:15 · Cena 21:30\n" + location.href.split("#")[0]);
  document.getElementById("gcal").href = gcal;

  /* ---------- Aparición al hacer scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Formulario ---------- */
  var form = document.getElementById("rsvp");
  var siAsiste = document.getElementById("si-asiste");
  var numSel = document.getElementById("numPersonas");
  var guestsBox = document.getElementById("invitados");
  var plazasWrap = document.getElementById("plazasWrap");
  var plazasSel = document.getElementById("plazasAutobus");
  var vehiculoWrap = document.getElementById("vehiculoWrap");
  var errorBox = document.getElementById("formError");
  var submitBtn = document.getElementById("submitBtn");

  function fillSelect(sel, max, selected) {
    var html = "";
    for (var i = 1; i <= max; i++) {
      html += '<option value="' + i + '"' + (i === selected ? " selected" : "") + ">" + i + "</option>";
    }
    sel.innerHTML = html;
  }
  fillSelect(numSel, MAX, 1);

  function escapeAttr(s) { return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;"); }

  function renderGuests() {
    var n = parseInt(numSel.value, 10) || 1;
    // conservar lo que ya se haya escrito
    var prev = Array.prototype.map.call(guestsBox.querySelectorAll(".guest"), function (g) {
      return {
        nombre: g.querySelector('[data-k="nombre"]').value,
        nino: g.querySelector('[data-k="nino"]').checked,
        alergias: g.querySelector('[data-k="alergias"]').value
      };
    });
    if (!prev.length) {
      var full = (form.nombre.value + " " + form.apellidos.value).trim();
      prev = [{ nombre: full, nino: false, alergias: "" }];
    }
    var html = "";
    for (var i = 0; i < n; i++) {
      var p = prev[i] || { nombre: "", nino: false, alergias: "" };
      html +=
        '<div class="guest">' +
          '<div class="guest__title"><strong>Persona ' + (i + 1) + "</strong>" +
            '<label class="check"><input type="checkbox" data-k="nino"' + (p.nino ? " checked" : "") + "> Es niño/a</label></div>" +
          '<label class="field"><span>Nombre y apellidos</span>' +
            '<input type="text" data-k="nombre" value="' + escapeAttr(p.nombre) + '" required></label>' +
          '<label class="field"><span>Restricción alimentaria, alergia o intolerancia</span>' +
            '<input type="text" data-k="alergias" value="' + escapeAttr(p.alergias) + '" placeholder="Ninguna"></label>' +
        "</div>";
    }
    guestsBox.innerHTML = html;
    var plazas = parseInt(plazasSel.value, 10) || n;
    fillSelect(plazasSel, n, Math.min(plazas, n) || n);
  }

  function radioValue(name) {
    var el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : "";
  }

  function updateVisibility() {
    var asiste = radioValue("asiste");
    siAsiste.hidden = asiste !== "Sí";
    if (asiste === "Sí" && !guestsBox.children.length) renderGuests();
    plazasWrap.hidden = radioValue("autobus") !== "Sí";
    vehiculoWrap.hidden = radioValue("vehiculo") !== "Sí";
  }

  numSel.addEventListener("change", function () {
    renderGuests();
    plazasSel.value = numSel.value;
  });
  form.addEventListener("change", function (e) {
    if (e.target.name === "asiste" || e.target.name === "autobus" || e.target.name === "vehiculo") updateVisibility();
    var fs = e.target.closest("fieldset");
    if (fs) fs.classList.remove("is-invalid");
    e.target.classList && e.target.classList.remove("is-invalid");
  });
  form.addEventListener("input", function (e) { e.target.classList.remove("is-invalid"); });

  function showError(msg, el) {
    errorBox.textContent = msg;
    errorBox.hidden = false;
    if (el) {
      el.classList.add("is-invalid");
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      if (el.focus) setTimeout(function () { el.focus({ preventScroll: true }); }, 400);
    }
  }

  function collect() {
    var asiste = radioValue("asiste");
    var data = {
      nombre: form.nombre.value.trim(),
      apellidos: form.apellidos.value.trim(),
      asiste: asiste,
      mensaje: form.mensaje.value.trim()
    };
    if (asiste === "Sí") {
      var guests = Array.prototype.map.call(guestsBox.querySelectorAll(".guest"), function (g) {
        return {
          nombre: g.querySelector('[data-k="nombre"]').value.trim(),
          nino: g.querySelector('[data-k="nino"]').checked,
          alergias: g.querySelector('[data-k="alergias"]').value.trim()
        };
      });
      data.invitados = guests;
      data.numPersonas = guests.length;
      data.habitacion = radioValue("habitacion");
      data.autobus = radioValue("autobus");
      data.plazasAutobus = data.autobus === "Sí" ? parseInt(plazasSel.value, 10) : 0;
      data.vehiculo = radioValue("vehiculo");
      data.vehiculoDetalle = data.vehiculo === "Sí" ? form.vehiculoDetalle.value.trim() : "";
    } else {
      data.numPersonas = 0;
    }
    return data;
  }

  function validate(data) {
    if (!data.nombre) return showError("Escribe tu nombre.", form.nombre), false;
    if (!data.apellidos) return showError("Escribe tus apellidos.", form.apellidos), false;
    if (!data.asiste) {
      return showError("Indícanos si vais a venir.", form.querySelector('input[name="asiste"]').closest("fieldset")), false;
    }
    if (data.asiste === "Sí") {
      var inputs = guestsBox.querySelectorAll('[data-k="nombre"]');
      for (var i = 0; i < inputs.length; i++) {
        if (!inputs[i].value.trim()) {
          return showError("Falta el nombre completo de la persona " + (i + 1) + ".", inputs[i]), false;
        }
      }
    }
    errorBox.hidden = true;
    return true;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var data = collect();
    if (!validate(data)) return;

    var url = CFG.APPS_SCRIPT_URL || "";
    if (!/^https:\/\/script\.google\.com\//.test(url)) {
      console.warn("Formulario sin conectar. Datos que se enviarían:", data);
      showError("El formulario todavía no está conectado. Si eres uno de los novios, revisa js/config.js.");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Enviando…";

    // text/plain evita la petición previa CORS; Apps Script lee el JSON de e.postData.contents
    fetch(url, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(data)
    }).then(function () {
      thanks(data);
    }).catch(function () {
      submitBtn.disabled = false;
      submitBtn.textContent = "Enviar confirmación";
      showError("No hemos podido enviar el formulario. Revisa tu conexión e inténtalo de nuevo.");
    });
  });

  function thanks(data) {
    var box = document.getElementById("gracias");
    var first = data.nombre.split(" ")[0];
    if (data.asiste === "Sí") {
      document.getElementById("graciasTitulo").textContent = "¡Gracias, " + first + "!";
      document.getElementById("graciasTexto").textContent =
        "Hemos recibido tu confirmación" + (data.numPersonas > 1 ? " para " + data.numPersonas + " personas" : "") +
        ". ¡Qué ganas de celebrarlo con vosotros el 26 de junio!";
    } else {
      document.getElementById("graciasTitulo").textContent = "¡Gracias por avisarnos, " + first + "!";
      document.getElementById("graciasTexto").textContent =
        "Sentimos que no podáis venir. Os tendremos muy presentes ese día.";
    }
    form.hidden = true;
    box.hidden = false;
    box.scrollIntoView({ behavior: "smooth", block: "center" });
    box.focus({ preventScroll: true });
  }

  updateVisibility();
})();
