/* Piezas comunes de las demos: botón claro/oscuro de la barra, botones
   flotantes (WhatsApp a Hermes y «Pregúntale a Scila») y el chat con la IA
   de la web (/api/chat), igual que en el resto de la web
   (src/components/chat/Flotantes.tsx). El tema se guarda con la misma clave
   que la web (scila-tema); el script del <head> de cada demo lo aplica antes
   de pintar. La conversación vive en memoria: no se guarda nada. */
(function () {
  "use strict";
  var TELEFONO = "641 42 97 38";
  var WA = "https://wa.me/34641429738?text=";
  var enlaceWA = function (t) {
    return WA + encodeURIComponent(t || "Hola, Hermes. Vengo de la web de Scila AI.");
  };
  var raiz = document.documentElement;

  /* ── Claro / oscuro ─────────────────────────────────────────────────── */
  var LUNA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>';
  var SOL =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  function pintarBotonesTema() {
    var oscuro = raiz.dataset.theme === "dark";
    document.querySelectorAll("[data-sd-tema]").forEach(function (b) {
      b.innerHTML = oscuro ? SOL : LUNA;
      b.setAttribute("aria-label", oscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
    });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-sd-tema]");
    if (!b) return;
    var nuevo = raiz.dataset.theme === "dark" ? "light" : "dark";
    raiz.dataset.theme = nuevo;
    try {
      localStorage.setItem("scila-tema", nuevo);
    } catch (x) {
      /* sin almacenamiento: vale para esta visita */
    }
  });
  new MutationObserver(function () {
    pintarBotonesTema();
    window.dispatchEvent(new CustomEvent("scila:tema", { detail: { tema: raiz.dataset.theme } }));
  }).observe(raiz, { attributes: true, attributeFilter: ["data-theme"] });

  /* ── Botones de la barra que cada demo enlaza a lo suyo ─────────────────
     data-sd-click="#id": pulsa ese botón de la demo (su «empezar de cero»).
     data-sd-reiniciar: borra lo que la demo guardó (scila-demo-*) y recarga.
     data-sd-tour: recorre los pasos de window.SCILA_TOUR. */
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-sd-click],[data-sd-reiniciar],[data-sd-tour]");
    if (!b) return;
    if (b.hasAttribute("data-sd-click")) {
      var o = document.querySelector(b.getAttribute("data-sd-click"));
      if (o) o.click();
    } else if (b.hasAttribute("data-sd-reiniciar")) {
      try {
        Object.keys(localStorage).forEach(function (k) {
          if (k.indexOf("scila-demo") === 0) localStorage.removeItem(k);
        });
      } catch (x) {
        /* nada guardado */
      }
      location.href = location.pathname;
    } else if (window.SCILA_TOUR) {
      tour(window.SCILA_TOUR);
    }
  });

  /* ── Demo guiada sencilla: una tarjeta abajo y el bloque de cada paso
     resaltado. Pasos: [{ sel, titulo, texto }]. ─────────────────────────── */
  var tarjeta = null;
  function tour(pasos) {
    var i = 0;
    if (!tarjeta) {
      tarjeta = document.createElement("section");
      tarjeta.className = "sd-guia";
      tarjeta.setAttribute("role", "dialog");
      tarjeta.setAttribute("aria-label", "Demo guiada");
      document.body.appendChild(tarjeta);
    }
    function quitarFoco() {
      document.querySelectorAll(".sd-foco").forEach(function (x) {
        x.classList.remove("sd-foco");
      });
    }
    function cerrar() {
      quitarFoco();
      tarjeta.hidden = true;
      document.removeEventListener("keydown", teclas);
    }
    function teclas(e) {
      if (e.key === "Escape") cerrar();
    }
    function pintar() {
      var p = pasos[i];
      quitarFoco();
      var el = document.querySelector(p.sel);
      if (el) {
        el.classList.add("sd-foco");
        el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
      }
      tarjeta.hidden = false;
      tarjeta.innerHTML =
        '<p class="sd-guia-n">Paso ' + (i + 1) + " de " + pasos.length + '</p><div class="sd-guia-barra"><i style="width:' + ((i + 1) / pasos.length) * 100 + '%"></i></div><h2></h2><p class="sd-guia-t"></p>' +
        '<div class="sd-guia-b">' +
        (i ? '<button type="button" class="sd-boton" data-g="-1">Anterior</button>' : "") +
        '<button type="button" class="sd-boton sd-principal" data-g="1">' + (i === pasos.length - 1 ? "Terminar" : "Siguiente") + "</button>" +
        '<button type="button" class="sd-guia-x" data-g="0" aria-label="Salir de la demo guiada">' + ICONO_CERRAR + "</button></div>";
      tarjeta.querySelector("h2").textContent = p.titulo;
      tarjeta.querySelector(".sd-guia-t").textContent = p.texto;
      tarjeta.querySelectorAll("[data-g]").forEach(function (b) {
        b.addEventListener("click", function () {
          var g = +b.getAttribute("data-g");
          if (!g || (g > 0 && i === pasos.length - 1)) return cerrar();
          i += g;
          pintar();
        });
      });
      tarjeta.querySelector('[data-g="1"]').focus({ preventScroll: true });
    }
    document.addEventListener("keydown", teclas);
    pintar();
  }
  window.ScilaDemo = { tour: tour };

  /* ── Texto del chat: **negrita**, viñetas y enlaces [texto](ruta) ─────── */
  var ENLACE = /\[([^\]]{1,80})\]\(([^)\s]{1,300})\)|\*\*([^*]{1,120})\*\*/g;
  function permitido(h) {
    return /^\/[a-z0-9\-/#?=&]*$/i.test(h) || h.indexOf("https://wa.me/") === 0 || h.indexOf("tel:") === 0 || h.indexOf("mailto:") === 0 || h.indexOf("https://scilaai.com/") === 0;
  }
  function enLinea(padre, texto) {
    var ultimo = 0,
      m;
    ENLACE.lastIndex = 0;
    while ((m = ENLACE.exec(texto))) {
      if (m.index > ultimo) padre.appendChild(document.createTextNode(texto.slice(ultimo, m.index)));
      if (m[3]) {
        var b = document.createElement("strong");
        b.textContent = m[3];
        padre.appendChild(b);
      } else if (!permitido(m[2])) {
        padre.appendChild(document.createTextNode(m[1]));
      } else {
        var a = document.createElement("a");
        var href = m[2].replace("https://scilaai.com", "") || "/";
        a.href = href;
        a.textContent = m[1];
        if (href.charAt(0) !== "/") {
          a.target = "_blank";
          a.rel = "noopener";
        }
        padre.appendChild(a);
      }
      ultimo = m.index + m[0].length;
    }
    if (ultimo < texto.length) padre.appendChild(document.createTextNode(texto.slice(ultimo)));
  }
  function pintarTexto(caja, texto) {
    caja.textContent = "";
    texto
      .trim()
      .split(/\n{2,}/)
      .forEach(function (bloque) {
        var lineas = bloque.split("\n");
        if (
          lineas.every(function (l) {
            return /^\s*[-•*]\s+/.test(l);
          })
        ) {
          var ul = document.createElement("ul");
          lineas.forEach(function (l) {
            var li = document.createElement("li");
            enLinea(li, l.replace(/^\s*[-•*]\s+/, ""));
            ul.appendChild(li);
          });
          caja.appendChild(ul);
        } else {
          var p = document.createElement("p");
          lineas.forEach(function (l, i) {
            if (i) p.appendChild(document.createElement("br"));
            enLinea(p, l);
          });
          caja.appendChild(p);
        }
      });
  }

  /* ── Botones flotantes y chat ───────────────────────────────────────── */
  var ICONO_WA =
    '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3C9 3 3.4 8.6 3.4 15.6c0 2.4.7 4.7 1.9 6.7L3.3 29l6.9-1.8a12.5 12.5 0 0 0 5.8 1.5h.1c6.9 0 12.6-5.6 12.6-12.6 0-3.4-1.3-6.5-3.7-8.9A12.4 12.4 0 0 0 16 3zm0 23.4c-1.9 0-3.7-.5-5.3-1.4l-.4-.2-4.1 1.1 1.1-4-.2-.4a10.4 10.4 0 0 1-1.6-5.6C5.5 9.8 10.2 5.1 16 5.1c2.8 0 5.4 1.1 7.4 3.1a10.4 10.4 0 0 1 3.1 7.4c0 5.8-4.7 10.8-10.5 10.8zm5.8-7.8c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.3-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.3.3-.6.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.2-1.2 2.9s1.2 3.4 1.4 3.6c.2.2 2.4 3.7 5.9 5.2 2.9 1.2 3.5 1 4.1.9.6-.1 1.9-.8 2.2-1.6.3-.8.3-1.4.2-1.6-.1-.1-.3-.2-.6-.4z"/></svg>';
  var ICONO_CERRAR = '<svg class="sd-icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  var ICONO_ENVIAR = '<svg class="sd-icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var SALUDO = "Hola, soy Scila, la asistente de IA de Scila AI. Cuéntame a qué se dedica tu negocio o pregúntame lo que quieras: precios, planes, cómo trabajamos…";
  var SUGERENCIAS = ["¿Cuánto cuesta Hermes?", "¿Qué haría un agente en mi negocio?", "Quiero salir en Google", "Quiero hablar con una persona"];

  function montar() {
    if (document.querySelector(".sd-flotantes")) return;
    var flot = document.createElement("div");
    flot.className = "sd-flotantes";
    flot.innerHTML =
      '<a class="sd-wa" target="_blank" rel="noopener" title="Escribir a Hermes por WhatsApp" aria-label="Escribir por WhatsApp a Hermes, nuestro agente, al ' +
      TELEFONO +
      ' (se abre en otra pestaña)">' +
      ICONO_WA +
      "</a>" +
      '<button type="button" class="sd-abrir" aria-expanded="false" aria-label="Abrir el chat de Scila, la asistente de IA"><span class="sd-abrir-icono"><span class="sd-logo-marca"></span></span><span class="sd-abrir-texto">Pregúntale a Scila</span></button>';
    flot.querySelector(".sd-wa").href = enlaceWA("Hola, Hermes. Vengo de una demo de la web de Scila AI.");

    var chat = document.createElement("section");
    chat.className = "sd-chat";
    chat.hidden = true;
    chat.setAttribute("role", "dialog");
    chat.setAttribute("aria-labelledby", "sd-chat-titulo");
    chat.innerHTML =
      '<header class="sd-chat-cab"><span><span class="sd-logo-marca"></span></span><div><h2 id="sd-chat-titulo">Scila</h2><p><i></i>Asistente de IA de Scila AI</p></div>' +
      '<a target="_blank" rel="noopener" title="Seguir por WhatsApp" aria-label="Seguir por WhatsApp con Hermes (se abre en otra pestaña)">' +
      ICONO_WA.replace("<svg", '<svg class="sd-icono" style="fill:currentColor;stroke:none"') +
      "</a>" +
      '<button type="button" data-cerrar aria-label="Cerrar el chat">' +
      ICONO_CERRAR +
      "</button></header>" +
      '<div class="sd-chat-lista" aria-live="polite"></div>' +
      '<form class="sd-chat-form"><div class="sd-chat-campo"><label for="sd-chat-campo" class="sd-oculto">Tu mensaje para Scila</label>' +
      '<textarea id="sd-chat-campo" rows="1" maxlength="800" placeholder="Escribe tu pregunta…"></textarea>' +
      '<button type="submit" aria-label="Enviar" disabled>' +
      ICONO_ENVIAR +
      "</button></div>" +
      '<p class="sd-chat-nota">Scila es una IA y puede equivocarse. No escribas datos personales delicados. <a href="/privacidad">Privacidad</a></p></form>';
    chat.querySelector(".sd-chat-cab a").href = enlaceWA("Hola, Hermes. Vengo del chat de la web.");

    document.body.appendChild(chat);
    document.body.appendChild(flot);

    var lista = chat.querySelector(".sd-chat-lista");
    var campo = chat.querySelector("textarea");
    var enviarBtn = chat.querySelector('button[type="submit"]');
    var abrirBtn = flot.querySelector(".sd-abrir");
    var historial = [];
    var conversacion = "";
    var esperando = false;
    var corte = null;

    function burbuja(rol, texto) {
      var d = document.createElement("div");
      d.className = "sd-msg" + (rol === "usuario" ? " sd-yo" : "");
      if (rol === "usuario") d.textContent = texto;
      else if (texto) pintarTexto(d, texto);
      else d.innerHTML = '<span class="sd-escribiendo" aria-label="Scila está escribiendo"><i></i><i></i><i></i></span>';
      lista.appendChild(d);
      lista.scrollTop = lista.scrollHeight;
      return d;
    }
    burbuja("asistente", SALUDO);
    var sug = document.createElement("div");
    sug.className = "sd-sugerencias";
    SUGERENCIAS.forEach(function (s) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = s;
      b.addEventListener("click", function () {
        enviar(s);
      });
      sug.appendChild(b);
    });
    lista.appendChild(sug);

    function abrir(si) {
      chat.hidden = !si;
      raiz.classList.toggle("sd-abierto", si);
      abrirBtn.setAttribute("aria-expanded", String(si));
      abrirBtn.querySelector(".sd-abrir-texto").textContent = si ? "Cerrar" : "Pregúntale a Scila";
      abrirBtn.querySelector(".sd-abrir-icono").innerHTML = si ? ICONO_CERRAR : '<span class="sd-logo-marca"></span>';
      abrirBtn.setAttribute("aria-label", si ? "Cerrar el chat de Scila" : "Abrir el chat de Scila, la asistente de IA");
      flot.querySelector(".sd-wa").hidden = si;
      if (si) campo.focus({ preventScroll: true });
    }
    abrirBtn.addEventListener("click", function () {
      abrir(chat.hidden);
    });
    chat.querySelector("[data-cerrar]").addEventListener("click", function () {
      abrir(false);
      abrirBtn.focus();
    });
    chat.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        abrir(false);
        abrirBtn.focus();
      }
    });
    campo.addEventListener("input", function () {
      enviarBtn.disabled = !campo.value.trim() || esperando;
    });
    campo.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        enviar(campo.value);
      }
    });
    chat.querySelector("form").addEventListener("submit", function (e) {
      e.preventDefault();
      enviar(campo.value);
    });

    function enviar(pregunta) {
      var limpia = String(pregunta || "").trim().slice(0, 800);
      if (!limpia || esperando) return;
      if (sug.parentNode) sug.remove();
      if (!conversacion) conversacion = Date.now().toString(36) + Math.random().toString(36).slice(2);
      historial.push({ rol: "usuario", texto: limpia });
      burbuja("usuario", limpia);
      var caja = burbuja("asistente", "");
      campo.value = "";
      esperando = true;
      enviarBtn.disabled = true;
      corte = "AbortController" in window ? new AbortController() : null;
      var acumulado = "";
      fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: corte ? corte.signal : undefined,
        body: JSON.stringify({ conversacion: conversacion, pagina: location.pathname, mensajes: historial }),
      })
        .then(function (r) {
          if (!r.body) throw new Error("Sin respuesta");
          var lector = r.body.getReader();
          var dec = new TextDecoder();
          function leer() {
            return lector.read().then(function (x) {
              if (x.done) return;
              acumulado += dec.decode(x.value, { stream: true });
              pintarTexto(caja, acumulado);
              lista.scrollTop = lista.scrollHeight;
              return leer();
            });
          }
          return leer();
        })
        .then(function () {
          if (!acumulado.trim()) throw new Error("Respuesta vacía");
          historial.push({ rol: "asistente", texto: acumulado });
        })
        .catch(function (err) {
          if (err && err.name === "AbortError") return;
          pintarTexto(caja, "No he podido contestarte ahora mismo. Escríbenos por WhatsApp al " + TELEFONO + " y te contesta Hermes, o usa el [formulario de contacto](/contacto).");
        })
        .then(function () {
          esperando = false;
          enviarBtn.disabled = !campo.value.trim();
        });
    }

    // Abrir desde cualquier botón de la demo, con una pregunta o sin ella
    window.addEventListener("scila:chat", function (e) {
      abrir(true);
      var p = e.detail && e.detail.pregunta;
      if (p) setTimeout(function () {
        enviar(p);
      }, 60);
    });
  }

  function iniciar() {
    pintarBotonesTema();
    montar();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
