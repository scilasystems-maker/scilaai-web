/* Webs de ejemplo de Scila AI (/paginas-web-3d/ejemplos/…): lo que comparten.
   Fotos reales con efecto 3D hecho con CSS (sin WebGL): escenario con capas en
   profundidad que sigue al ratón (o se mece solo), chips en órbita, carrusel 3D,
   tarjetas que se inclinan con brillo y fotos que se abren o se desplazan al
   bajar. Además: apariciones, formularios de ejemplo (no envían nada) y el modo
   vista (?vista), que recorre la web sola dentro del marco de /paginas-web-3d.
   Todo se para fuera de pantalla y respeta «reducir movimiento». No guarda nada. */
(function () {
  "use strict";
  var rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var VISTA = /[?&]vista\b/.test(location.search);
  var enMarco = window.top !== window.self;
  var raton = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var root = document.documentElement;
  root.classList.add("js");
  if (VISTA) root.classList.add("vista");
  if (enMarco) root.classList.add("en-marco");
  if (rm) root.classList.add("quieto");

  // Dentro del marco, los enlaces a Scila AI salen del marco
  if (enMarco) {
    document.querySelectorAll("a[data-fuera]").forEach(function (a) { a.target = "_top"; });
  }

  // El marco de /paginas-web-3d avisa cuando sale de pantalla
  var pausada = false;
  window.addEventListener("message", function (e) {
    if (e.origin !== location.origin || !e.data || typeof e.data.scila !== "string") return;
    pausada = e.data.scila === "pausa";
  });
  function parada() { return pausada || document.hidden; }

  function alVer(el, cb) {
    if (!window.IntersectionObserver) { cb(true); return; }
    new IntersectionObserver(function (en) { cb(en[0].isIntersecting); }, { rootMargin: "80px" }).observe(el);
  }

  // Posición del ratón en la ventana (una sola escucha para todo)
  var px = -1, py = -1;
  if (raton) {
    window.addEventListener("pointermove", function (e) { px = e.clientX; py = e.clientY; }, { passive: true });
    document.addEventListener("pointerleave", function () { px = py = -1; });
  }

  /* Escenario con profundidad:
     <div data-prof="7"><div class="mundo"> …capas con style="--z:120;--py:-30"… </div></div>
     Con ratón encima, gira hacia él; si no, se mece despacio. Las capas con --py se
     desplazan al bajar (--p va de -1 a 1 según la posición en pantalla).
     <div data-orbita="0.5"> con hijos (style="top:30%") los hace girar alrededor. */
  function profundidad(el) {
    var mundo = el.querySelector(".mundo");
    if (!mundo) return;
    var max = parseFloat(el.getAttribute("data-prof")) || 7;
    var orb = el.querySelector("[data-orbita]");
    var chips = orb ? [].slice.call(orb.children) : [];
    var radio = orb ? parseFloat(orb.getAttribute("data-orbita")) || 0.5 : 0;
    chips.forEach(function (c, i, a) {
      // Con «reducir movimiento», quietos y repartidos por delante
      c._a = rm ? (a.length > 1 ? (i / (a.length - 1) - 0.5) * 2.2 : 0) : i / a.length * Math.PI * 2;
    });
    var visible = false, rx = 0, ry = 0, t0 = performance.now(), ancho = 1;
    function medir() {
      var r = el.getBoundingClientRect();
      ancho = r.width;
      // Que los chips no se salgan de la pantalla (en el móvil, el radio se encoge)
      var cx = r.left + r.width / 2, margen = Math.min(cx, document.documentElement.clientWidth - cx);
      chips.forEach(function (c) { c._R = Math.max(40, Math.min(ancho * radio, margen - c.offsetWidth / 2 - 8)); });
    }
    function orbitas(t) {
      chips.forEach(function (c) {
        var R = c._R || ancho * radio;
        var a = c._a + (rm ? 0 : t * 0.3);
        var x = Math.sin(a) * R, z = Math.cos(a) * R * 0.6;
        c.style.transform = "translate(-50%,-50%) translate3d(" + x.toFixed(1) + "px,0," + z.toFixed(1) + "px)";
        c.style.opacity = z < -R * 0.15 ? "0.35" : "1";
      });
    }
    function paso(ahora) {
      var r = el.getBoundingClientRect();
      var t = (ahora - t0) / 1000;
      var tx, ty;
      var dentro = px >= r.left - 40 && px <= r.right + 40 && py >= r.top - 40 && py <= r.bottom + 40;
      if (dentro) {
        tx = ((px - r.left) / r.width - 0.5) * 2;
        ty = ((py - r.top) / r.height - 0.5) * 2;
      } else {
        tx = Math.sin(t * 0.42) * 0.55;
        ty = Math.cos(t * 0.33) * 0.4;
      }
      rx += (-ty * max * 0.7 - rx) * 0.06;
      ry += (tx * max - ry) * 0.06;
      mundo.style.transform = "rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg)";
      var p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      el.style.setProperty("--p", Math.max(-1.2, Math.min(1.2, p)).toFixed(3));
      orbitas(t);
    }
    function bucle(ahora) {
      if (!visible) return;
      requestAnimationFrame(bucle);
      if (parada()) return;
      paso(ahora);
    }
    medir();
    if (window.ResizeObserver) new ResizeObserver(function () { medir(); if (rm) orbitas(0); }).observe(el);
    if (rm) { orbitas(0); return; }
    alVer(el, function (v) {
      var antes = visible;
      visible = v;
      if (v && !antes) requestAnimationFrame(bucle);
    });
  }

  /* Carrusel 3D:
     <div class="cf" data-carrusel aria-label="…"><div class="cf-escena"><div class="cf-pista">
       <article class="cf-item" data-nombre="…">…</article>…
     </div></div><div class="cf-ctrl">…</div><p class="sr cf-estado" aria-live="polite"></p></div>
     Gira solo cada 4,5 s hasta que lo tocas; se para con el ratón encima, con el
     foco dentro o fuera de pantalla. Flechas, puntos, arrastrar, teclado ← → y
     clic en una lateral para traerla al frente. */
  var FL_A = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  var FL_S = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
  var PAUSA = '<svg class="stop" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg><svg class="play" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg>';
  function carrusel(el) {
    var pista = el.querySelector(".cf-pista");
    var items = [].slice.call(pista.children);
    var n = items.length;
    if (!n) return;
    var esp = parseFloat(el.getAttribute("data-esp")) || 62;
    var ang = parseFloat(el.getAttribute("data-ang")) || 40;
    var prof = parseFloat(el.getAttribute("data-hondo")) || 200;
    var que = el.getAttribute("data-que") || "elemento";
    var i = 0, parado = false, encima = false, foco = false, visible = false;
    el.setAttribute("role", "region");
    el.setAttribute("aria-roledescription", "carrusel");
    items.forEach(function (it, k) {
      it.setAttribute("role", "group");
      it.setAttribute("aria-roledescription", que);
      it.setAttribute("aria-label", (k + 1) + " de " + n + (it.getAttribute("data-nombre") ? ": " + it.getAttribute("data-nombre") : ""));
    });
    // Controles
    var ctrl = document.createElement("div");
    ctrl.className = "cf-ctrl";
    var ant = document.createElement("button");
    ant.type = "button"; ant.className = "fl"; ant.innerHTML = FL_A; ant.setAttribute("aria-label", "Anterior");
    var sig = document.createElement("button");
    sig.type = "button"; sig.className = "fl"; sig.innerHTML = FL_S; sig.setAttribute("aria-label", "Siguiente");
    var puntos = document.createElement("div");
    puntos.className = "cf-puntos";
    var dots = items.map(function (it, k) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", it.getAttribute("data-nombre") || String(k + 1));
      b.addEventListener("click", function () { para(); ir(k, true); });
      puntos.appendChild(b);
      return b;
    });
    var pausa = document.createElement("button");
    pausa.type = "button"; pausa.className = "fl cf-pausa"; pausa.innerHTML = PAUSA;
    pausa.setAttribute("aria-label", "Parar el giro automático");
    pausa.setAttribute("aria-pressed", "false");
    ctrl.appendChild(ant); ctrl.appendChild(puntos); ctrl.appendChild(sig); ctrl.appendChild(pausa);
    el.appendChild(ctrl);
    var estado = document.createElement("p");
    estado.className = "sr"; estado.setAttribute("aria-live", "polite");
    el.appendChild(estado);

    function pinta() {
      items.forEach(function (it, k) {
        var off = k - i;
        if (off > n / 2) off -= n;
        if (off < -n / 2) off += n;
        var a = Math.abs(off), s = off < 0 ? -1 : off > 0 ? 1 : 0;
        var x = s * (Math.min(a, 1) * esp + Math.max(0, a - 1) * esp * 0.5);
        var giro = -s * (Math.min(a, 1) * ang + Math.max(0, a - 1) * ang * 0.25);
        it.style.transform = "translateX(" + x.toFixed(1) + "%) translateZ(" + (-a * prof) + "px) rotateY(" + giro.toFixed(1) + "deg)";
        it.style.zIndex = String(20 - Math.round(a * 2));
        it.style.opacity = a > 2.4 ? "0" : "1";
        it.style.visibility = a > 2.4 ? "hidden" : "";
        it.classList.toggle("on", off === 0);
        it.classList.toggle("lejos", a >= 2);
        it.setAttribute("aria-hidden", off === 0 ? "false" : "true");
      });
      dots.forEach(function (d, k) { d.setAttribute("aria-current", k === i ? "true" : "false"); });
    }
    function ir(k, anuncia) {
      i = (k % n + n) % n;
      pinta();
      if (anuncia) estado.textContent = items[i].getAttribute("aria-label");
    }
    function para() {
      parado = true;
      pausa.setAttribute("aria-pressed", "true");
      pausa.setAttribute("aria-label", "Seguir con el giro automático");
    }
    pausa.addEventListener("click", function () {
      parado = !parado;
      pausa.setAttribute("aria-pressed", String(parado));
      pausa.setAttribute("aria-label", parado ? "Seguir con el giro automático" : "Parar el giro automático");
    });
    ant.addEventListener("click", function () { para(); ir(i - 1, true); });
    sig.addEventListener("click", function () { para(); ir(i + 1, true); });
    el.addEventListener("keydown", function (e) {
      if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
      if (e.key === "ArrowLeft") { e.preventDefault(); para(); ir(i - 1, true); }
      if (e.key === "ArrowRight") { e.preventDefault(); para(); ir(i + 1, true); }
    });
    // Arrastrar (y clic en una lateral para traerla)
    var x0 = null, arrastrado = false;
    pista.addEventListener("pointerdown", function (e) { x0 = e.clientX; arrastrado = false; });
    window.addEventListener("pointermove", function (e) {
      if (x0 === null) return;
      var dx = e.clientX - x0;
      if (Math.abs(dx) > 46) { arrastrado = true; para(); ir(i + (dx < 0 ? 1 : -1), true); x0 = e.clientX; }
    }, { passive: true });
    window.addEventListener("pointerup", function () { x0 = null; });
    window.addEventListener("pointercancel", function () { x0 = null; });
    items.forEach(function (it, k) {
      it.addEventListener("click", function (e) {
        if (arrastrado) { e.preventDefault(); arrastrado = false; return; }
        if (k !== i) { e.preventDefault(); para(); ir(k, true); }
      });
    });
    el.addEventListener("mouseenter", function () { encima = true; });
    el.addEventListener("mouseleave", function () { encima = false; });
    el.addEventListener("focusin", function () { foco = true; });
    el.addEventListener("focusout", function () { foco = false; });
    alVer(el, function (v) { visible = v; });
    if (!rm) {
      setInterval(function () {
        if (!parado && !encima && !foco && visible && !parada()) ir(i + 1, false);
      }, 4500);
    } else {
      parado = true;
    }
    ir(0, false);
  }

  // Tarjetas que se inclinan con el ratón, con brillo
  function inclinar() {
    if (rm || !raton) return;
    document.querySelectorAll("[data-tilt]").forEach(function (el) {
      var f = parseFloat(el.getAttribute("data-tilt")) || 8;
      var b = document.createElement("span");
      b.className = "brillo";
      b.setAttribute("aria-hidden", "true");
      el.appendChild(b);
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = "perspective(1100px) rotateY(" + (x * f).toFixed(2) + "deg) rotateX(" + (-y * f).toFixed(2) + "deg) translateZ(10px)";
        el.style.setProperty("--gx", ((x + 0.5) * 100).toFixed(1) + "%");
        el.style.setProperty("--gy", ((y + 0.5) * 100).toFixed(1) + "%");
        el.classList.add("brilla");
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; el.classList.remove("brilla"); });
    });
  }

  // Fotos que se abren al llegar ([data-abre]) y fotos con parallax ([data-par="60"])
  function alBajar() {
    var els = [].slice.call(document.querySelectorAll("[data-abre],[data-par]"));
    if (!els.length || rm) return;
    var pendiente = false;
    function act() {
      pendiente = false;
      var h = innerHeight;
      els.forEach(function (e) {
        var r = e.getBoundingClientRect();
        if (r.bottom < -150 || r.top > h + 150) return;
        if (e.hasAttribute("data-abre")) {
          var a = (h - r.top) / (h * 0.6);
          e.style.setProperty("--a", Math.max(0, Math.min(1, a)).toFixed(3));
        }
        if (e.hasAttribute("data-par")) {
          var c = Math.max(-0.6, Math.min(0.6, (r.top + r.height / 2 - h / 2) / h));
          e.style.setProperty("--py", (c * (parseFloat(e.getAttribute("data-par")) || 60)).toFixed(1) + "px");
        }
      });
    }
    function pide() { if (!pendiente) { pendiente = true; requestAnimationFrame(act); } }
    window.addEventListener("scroll", pide, { passive: true });
    window.addEventListener("resize", pide);
    act();
  }

  // Apariciones al bajar
  function revelar() {
    var els = document.querySelectorAll("[data-rev]");
    if (rm || !window.IntersectionObserver) { els.forEach(function (e) { e.classList.add("rev"); }); return; }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("rev"); io.unobserve(x.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (e) { io.observe(e); });
  }

  // Aviso pequeño (formularios y botones de ejemplo)
  var avisoT;
  function aviso(texto) {
    var a = document.getElementById("ej-aviso");
    if (!a) {
      a = document.createElement("div");
      a.id = "ej-aviso"; a.setAttribute("role", "status");
      document.body.appendChild(a);
    }
    a.textContent = texto;
    a.classList.add("on");
    clearTimeout(avisoT);
    avisoT = setTimeout(function () { a.classList.remove("on"); }, 4200);
  }
  function formularios() {
    document.querySelectorAll("form[data-demo]").forEach(function (f) {
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        aviso(f.getAttribute("data-demo") || "Es un ejemplo: en tu web, esto te llegaría por WhatsApp o por correo. Aquí no se envía nada.");
      });
    });
    document.querySelectorAll("a[data-ejemplo],button[data-ejemplo]").forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.preventDefault();
        aviso(b.getAttribute("data-ejemplo"));
      });
    });
    // Grupos de botones de una sola elección
    document.querySelectorAll("[data-elige]").forEach(function (g) {
      g.addEventListener("click", function (e) {
        var b = e.target.closest("button");
        if (!b || !g.contains(b) || b.disabled) return;
        g.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      });
    });
  }

  // Modo vista: dentro del marco, la web baja sola hasta que la tocas
  function recorrido() {
    if (!VISTA || rm) return;
    var activo = true, espera = 1600, vel = 46;
    function parar() { activo = false; }
    ["wheel", "touchstart", "pointerdown", "keydown"].forEach(function (ev) { window.addEventListener(ev, parar, { passive: true, once: true }); });
    var ult = performance.now(), pos = 0, fin = 0;
    function paso(ahora) {
      if (!activo) return;
      requestAnimationFrame(paso);
      var dt = Math.min(0.05, (ahora - ult) / 1000); ult = ahora;
      if (parada()) return;
      if (espera > 0) { espera -= dt * 1000; return; }
      var max = document.documentElement.scrollHeight - innerHeight;
      if (pos >= max - 1) {
        fin += dt;
        if (fin > 2.4) { fin = 0; pos = 0; window.scrollTo({ top: 0, behavior: "instant" }); espera = 1800; }
        return;
      }
      pos = Math.min(max, pos + vel * dt);
      window.scrollTo({ top: pos, behavior: "instant" });
    }
    requestAnimationFrame(paso);
  }

  // Clics a WhatsApp de Scila AI, si la analítica está activa
  function medirClics() {
    document.querySelectorAll("a[data-wa]").forEach(function (a) {
      a.addEventListener("click", function () {
        try { if (window.umami) window.umami.track("scila_contacto", { canal: "whatsapp", donde: "ejemplo-" + (document.body.getAttribute("data-ejemplo") || "") }); } catch { /* sin analítica */ }
      });
    });
  }

  window.Ejemplo = { rm: rm, vista: VISTA, aviso: aviso };
  function arrancar() {
    document.querySelectorAll("[data-prof]").forEach(profundidad);
    document.querySelectorAll("[data-carrusel]").forEach(carrusel);
    inclinar(); alBajar(); revelar(); formularios(); recorrido(); medirClics();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arrancar);
  else arrancar();
})();
