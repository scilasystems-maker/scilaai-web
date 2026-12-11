/* Webs de ejemplo de Scila AI (/paginas-web-3d/ejemplos/…): lo que comparten.
   Escena 3D (three.js 0.128.0, global THREE), giro con el dedo, pausa fuera de
   pantalla, «reducir movimiento», tarjetas que se inclinan, apariciones,
   formularios de ejemplo (no envían nada) y el modo vista (?vista), que recorre
   la web sola dentro del marco de /paginas-web-3d. No guarda nada. */
(function () {
  "use strict";
  var rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var VISTA = /[?&]vista\b/.test(location.search);
  var enMarco = window.top !== window.self;
  var root = document.documentElement;
  root.classList.add("js");
  if (VISTA) root.classList.add("vista");
  if (enMarco) root.classList.add("en-marco");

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

  function hayWebGL() {
    try {
      var c = document.createElement("canvas");
      return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
    } catch { return false; }
  }

  // Entorno de estudio para reflejos (sin archivos: cajas que brillan)
  function entorno(renderer, tonos) {
    var T = THREE, es = new T.Scene();
    es.background = new T.Color(tonos.fondo || 0x222222);
    var luces = tonos.luces || [[0xffffff, 6, [0, 6, 0], [8, 0.2, 8]]];
    luces.forEach(function (l) {
      var m = new T.Mesh(new T.BoxGeometry(l[3][0], l[3][1], l[3][2]), new T.MeshBasicMaterial({ color: new T.Color(l[0]).multiplyScalar(l[1]) }));
      m.position.set(l[2][0], l[2][1], l[2][2]);
      m.lookAt(0, 0, 0);
      es.add(m);
    });
    var pm = new T.PMREMGenerator(renderer);
    var tex = pm.fromScene(es, 0.04).texture;
    pm.dispose();
    return tex;
  }

  /* escena({ caja, lienzo, fov, camara:[x,y,z], mira:[x,y,z], construir(T, grupo, ctx),
             cada(t, dt, ctx), autogiro, inclinacion, sombras })
     Devuelve ctx o null si no hay 3D (la caja queda con .sin3d y se ve su foto). */
  function escena(o) {
    var caja = o.caja, lienzo = o.lienzo;
    if (!window.THREE || !hayWebGL()) { caja.classList.add("sin3d"); return null; }
    var T = THREE;
    var renderer;
    try {
      renderer = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch { caja.classList.add("sin3d"); return null; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = o.exposicion || 1;
    if (o.sombras) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; }
    var scene = new T.Scene();
    var cam = new T.PerspectiveCamera(o.fov || 32, 1, 0.1, 100);
    var c = o.camara || [0, 2, 8];
    cam.position.set(c[0], c[1], c[2]);
    var mira = new T.Vector3().fromArray(o.mira || [0, 0, 0]);
    cam.lookAt(mira);
    var grupo = new T.Group();
    scene.add(grupo);
    var ctx = {
      T: T, renderer: renderer, scene: scene, camara: cam, grupo: grupo, mira: mira,
      rm: rm, giro: 0, inclina: 0, arrastre: 0, raton: { x: 0, y: 0 }, scroll: 0,
      ancho: 1, alto: 1, entorno: function (t, global) { var tex = entorno(renderer, t); if (global !== false) scene.environment = tex; return tex; },
      proyectar: function (v) {
        var p = v.clone().applyMatrix4(grupo.matrixWorld).project(cam);
        return { x: (p.x + 1) / 2 * ctx.ancho, y: (1 - p.y) / 2 * ctx.alto, z: p.z };
      }
    };
    o.construir(T, grupo, ctx);
    // Los colores se escriben como en CSS (sRGB); three.js 0.128 los espera lineales
    scene.traverse(function (ob) {
      var mats = ob.material ? (Array.isArray(ob.material) ? ob.material : [ob.material]) : [];
      mats.forEach(function (m) {
        if (m.userData.lineal) return;
        if (m.color) m.color.convertSRGBToLinear();
        if (m.emissive) m.emissive.convertSRGBToLinear();
        m.userData.lineal = true;
      });
      if (ob.isLight) { ob.color.convertSRGBToLinear(); if (ob.groundColor) ob.groundColor.convertSRGBToLinear(); }
    });
    caja.classList.add("con3d");

    function medir() {
      var r = caja.getBoundingClientRect();
      ctx.ancho = Math.max(1, r.width); ctx.alto = Math.max(1, r.height);
      renderer.setSize(ctx.ancho, ctx.alto, false);
      cam.aspect = ctx.ancho / ctx.alto;
      if (o.encuadre) o.encuadre(ctx);
      cam.updateProjectionMatrix();
    }
    medir();
    if (window.ResizeObserver) new ResizeObserver(medir).observe(caja);
    else window.addEventListener("resize", medir);

    // Arrastrar para girar (horizontal); el scroll vertical del móvil sigue funcionando
    var abajo = null, vel = 0;
    lienzo.addEventListener("pointerdown", function (e) {
      abajo = { x: e.clientX, y: e.clientY, g: ctx.arrastre, mov: false };
      caja.classList.add("tocada");
    });
    window.addEventListener("pointermove", function (e) {
      var r = caja.getBoundingClientRect();
      ctx.raton.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ctx.raton.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (!abajo) return;
      var dx = e.clientX - abajo.x;
      if (Math.abs(dx) > 4) abajo.mov = true;
      var nuevo = abajo.g + dx * 0.012;
      vel = nuevo - ctx.arrastre;
      ctx.arrastre = nuevo;
    }, { passive: true });
    window.addEventListener("pointerup", function () { abajo = null; });
    window.addEventListener("pointercancel", function () { abajo = null; });
    lienzo.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { ctx.arrastre -= 0.3; e.preventDefault(); }
      if (e.key === "ArrowRight") { ctx.arrastre += 0.3; e.preventDefault(); }
    });

    var visible = true;
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { rootMargin: "80px" }).observe(caja);
    }
    var t0 = performance.now(), ultimo = t0, suaveX = 0, suaveY = 0;
    function bucle(ahora) {
      requestAnimationFrame(bucle);
      if (!visible || pausada || document.hidden) { ultimo = ahora; return; }
      var dt = Math.min(0.05, (ahora - ultimo) / 1000); ultimo = ahora;
      var t = (ahora - t0) / 1000;
      if (!abajo) { ctx.arrastre += vel; vel *= 0.93; }
      if (!rm && o.autogiro !== 0) ctx.giro += dt * (o.autogiro || 0.18);
      suaveX += ((rm ? 0 : ctx.raton.x) - suaveX) * 0.05;
      suaveY += ((rm ? 0 : ctx.raton.y) - suaveY) * 0.05;
      var r = caja.getBoundingClientRect();
      ctx.scroll = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)));
      grupo.rotation.y = ctx.giro + ctx.arrastre + suaveX * 0.18;
      grupo.rotation.x = (o.inclinacion || 0) + suaveY * 0.06;
      if (o.cada) o.cada(t, dt, ctx);
      renderer.render(scene, cam);
    }
    requestAnimationFrame(bucle);
    return ctx;
  }

  // Tarjetas que se inclinan con el ratón
  function inclinar() {
    if (rm || !matchMedia("(hover: hover)").matches) return;
    document.querySelectorAll("[data-tilt]").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = "perspective(900px) rotateY(" + (x * 9).toFixed(2) + "deg) rotateX(" + (-y * 9).toFixed(2) + "deg) translateZ(6px)";
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });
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
    document.querySelectorAll("[data-ejemplo]").forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.preventDefault();
        aviso(b.getAttribute("data-ejemplo"));
      });
    });
    // Grupos de botones de una sola elección
    document.querySelectorAll("[data-elige]").forEach(function (g) {
      g.addEventListener("click", function (e) {
        var b = e.target.closest("button");
        if (!b || !g.contains(b)) return;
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
      if (pausada || document.hidden) return;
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

  function color(c) { return new THREE.Color(c).convertSRGBToLinear(); }
  window.Ejemplo = { rm: rm, vista: VISTA, escena: escena, aviso: aviso, color: color };
  // Clics a WhatsApp de Scila AI, si la analítica está activa
  function medir() {
    document.querySelectorAll("a[data-wa]").forEach(function (a) {
      a.addEventListener("click", function () {
        try { if (window.umami) window.umami.track("scila_contacto", { canal: "whatsapp", donde: "ejemplo-" + (document.body.getAttribute("data-ejemplo") || "") }); } catch { /* sin analítica */ }
      });
    });
  }
  function arrancar() { inclinar(); revelar(); formularios(); recorrido(); medir(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arrancar);
  else arrancar();
})();
