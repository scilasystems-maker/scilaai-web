import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  LinearSRGBColorSpace,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  UnsignedByteType,
  Vector2,
  Vector3,
  WebGLRenderTarget,
  WebGLRenderer,
} from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { leerTokens, type Rgb } from "./colores";
import {
  FRAGMENTOS_ESFERA,
  FRAGMENTOS_ESTELA,
  FRAGMENTOS_HALO,
  FRAGMENTOS_ORBE,
  VERTICES_ESFERA,
  VERTICES_ESTELA,
  VERTICES_SIMPLES,
} from "./sombreadores";

// Escena WebGL de Scila Intelligent (Three.js): la esfera, su halo, las
// esferas pequeñas que construyen el mapa y sus estelas, con un resplandor
// (bloom) suave y constante. Trabaja en píxeles del escenario: (0, 0) es su
// esquina superior izquierda.

const BLOOM = 0.5;
export const HALO = 0.2;
// Estelas: puntos por esfera y segundos que dura el rastro
const PUNTOS_ESTELA = 40;
const MAX_ESTELA = 48 * PUNTOS_ESTELA;
const VIDA_ESTELA = 0.5;

export type Orbe = {
  malla: Mesh<SphereGeometry, ShaderMaterial>;
  radio: number;
  // Rastro: [x, y, escala, segundo]
  estela: [number, number, number, number][];
};

const vector = ([r, g, b]: Rgb) => new Vector3(r / 255, g / 255, b / 255);
const color = ([r, g, b]: Rgb) => new Color(r / 255, g / 255, b / 255);

export class Escena3d {
  readonly lienzo: HTMLCanvasElement;
  private renderer: WebGLRenderer;
  private escena = new Scene();
  private camara = new OrthographicCamera(-1, 1, 1, -1, -2000, 2000);
  private compositor: EffectComposer;
  private bloom: UnrealBloomPass;
  private esfera: Mesh<SphereGeometry, ShaderMaterial>;
  private halo: Mesh<PlaneGeometry, ShaderMaterial>;
  private geoOrbe = new SphereGeometry(1, 32, 20);
  private coloresOrbe: Color[];
  private estelas: Points<BufferGeometry, ShaderMaterial>;
  private posEstela = new Float32Array(MAX_ESTELA * 3);
  private colEstela = new Float32Array(MAX_ESTELA * 3);
  private datEstela = new Float32Array(MAX_ESTELA * 2);
  private ancho = 1;
  private alto = 1;
  // El posprocesado se vuelve a ajustar dos cuadros después de cambiar de
  // tamaño: si no, al encoger el escenario se deforma
  private reajuste = 0;
  readonly orbes: Orbe[] = [];

  // Lanza un error si no hay WebGL 2 con aceleración gráfica
  constructor(alPerderContexto: () => void) {
    this.renderer = new WebGLRenderer({ antialias: true, failIfMajorPerformanceCaveat: true });
    // Sin gestión de color: los shaders ya trabajan en el espacio de salida
    this.renderer.outputColorSpace = LinearSRGBColorSpace;
    this.renderer.setClearColor(new Color(8 / 255, 9 / 255, 13 / 255), 1);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 860 ? 1.5 : 1.75));
    this.lienzo = this.renderer.domElement;
    this.lienzo.setAttribute("aria-hidden", "true");
    this.lienzo.addEventListener("webglcontextlost", (evento) => {
      evento.preventDefault();
      alPerderContexto();
    });

    this.camara.position.z = 1000;
    this.compositor = new EffectComposer(
      this.renderer,
      new WebGLRenderTarget(1, 1, { type: UnsignedByteType }),
    );
    this.compositor.addPass(new RenderPass(this.escena, this.camara));
    this.bloom = new UnrealBloomPass(new Vector2(256, 256), BLOOM, 0.6, 0.55);
    // El resplandor se suma ponderado por su alfa: suave, sin sobreiluminar
    this.bloom.blendMaterial.premultipliedAlpha = false;
    this.compositor.addPass(this.bloom);

    const t = leerTokens([
      "petalo-magenta",
      "petalo-cian",
      "petalo-azul",
      "petalo-violeta",
      "petalo-verde",
      "orbe-magenta",
      "orbe-cian",
      "orbe-azul",
      "orbe-violeta",
    ] as const);
    this.coloresOrbe = [t["orbe-magenta"], t["orbe-cian"], t["orbe-azul"], t["orbe-violeta"]].map(color);

    this.esfera = new Mesh(
      new SphereGeometry(1, 128, 96),
      new ShaderMaterial({
        vertexShader: VERTICES_ESFERA,
        fragmentShader: FRAGMENTOS_ESFERA,
        uniforms: {
          uT: { value: 0 },
          uE: { value: 0 },
          uC: { value: 0 },
          uAmp: { value: 0.008 },
          uMag: { value: vector(t["petalo-magenta"]) },
          uCia: { value: vector(t["petalo-cian"]) },
          uAzu: { value: vector(t["petalo-azul"]) },
          uVio: { value: vector(t["petalo-violeta"]) },
          uVer: { value: vector(t["petalo-verde"]) },
        },
      }),
    );
    this.escena.add(this.esfera);

    this.halo = new Mesh(
      new PlaneGeometry(1, 1),
      new ShaderMaterial({
        vertexShader: VERTICES_SIMPLES,
        fragmentShader: FRAGMENTOS_HALO,
        uniforms: { uA: { value: HALO } },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    );
    this.halo.position.z = -400;
    this.escena.add(this.halo);

    const geoEstela = new BufferGeometry();
    geoEstela.setAttribute("position", new BufferAttribute(this.posEstela, 3));
    geoEstela.setAttribute("aColor", new BufferAttribute(this.colEstela, 3));
    geoEstela.setAttribute("aDat", new BufferAttribute(this.datEstela, 2));
    geoEstela.setDrawRange(0, 0);
    this.estelas = new Points(
      geoEstela,
      new ShaderMaterial({
        vertexShader: VERTICES_ESTELA,
        fragmentShader: FRAGMENTOS_ESTELA,
        uniforms: { uPR: { value: this.renderer.getPixelRatio() } },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    );
    this.estelas.frustumCulled = false;
    this.estelas.position.z = 150;
    this.escena.add(this.estelas);
  }

  // Compila los shaders de la escena sin bloquear la página (en otro hilo
  // si el navegador lo permite)
  async compilar() {
    await this.renderer.compileAsync(this.escena, this.camara);
  }

  get uniformes() {
    return this.esfera.material.uniforms as Record<"uT" | "uE" | "uC" | "uAmp", { value: number }>;
  }

  set brilloHalo(valor: number) {
    this.halo.material.uniforms.uA.value = valor;
  }

  ajustar(ancho: number, alto: number) {
    this.ancho = ancho;
    this.alto = alto;
    this.renderer.setSize(ancho, alto, false);
    this.compositor.setSize(ancho, alto);
    this.reajuste = 2;
    Object.assign(this.camara, { left: -ancho / 2, right: ancho / 2, top: alto / 2, bottom: -alto / 2 });
    this.camara.updateProjectionMatrix();
  }

  // De píxeles del escenario a coordenadas de la escena
  private mundo(x: number, y: number): [number, number] {
    return [x - this.ancho / 2, this.alto / 2 - y];
  }

  colocarEsfera(x: number, y: number, radio: number) {
    const [mx, my] = this.mundo(x, y);
    this.esfera.position.set(mx, my, 0);
    this.halo.position.set(mx, my, -400);
    this.halo.scale.setScalar(radio * 4.4);
  }

  escalarEsfera(x: number, y = x, z = x) {
    this.esfera.scale.set(x, y, z);
  }

  set esferaVisible(visible: boolean) {
    this.esfera.visible = visible;
  }

  nuevoOrbe(radio: number, i: number): Orbe {
    const malla = new Mesh(
      this.geoOrbe,
      new ShaderMaterial({
        vertexShader: VERTICES_SIMPLES,
        fragmentShader: FRAGMENTOS_ORBE,
        uniforms: {
          uColor: { value: this.coloresOrbe[i % this.coloresOrbe.length] },
          uBrillo: { value: 1.2 },
        },
      }),
    );
    malla.scale.setScalar(0.001);
    malla.position.z = 200;
    malla.visible = false;
    this.escena.add(malla);
    const orbe: Orbe = { malla, radio, estela: [] };
    this.orbes.push(orbe);
    return orbe;
  }

  moverOrbe(orbe: Orbe, x: number, y: number, escala: number, brillo = 0.95) {
    const [mx, my] = this.mundo(x, y);
    orbe.malla.visible = true;
    orbe.malla.position.set(mx, my, 200);
    orbe.malla.scale.setScalar(Math.max(0.001, escala));
    orbe.malla.material.uniforms.uBrillo.value = brillo;
  }

  borrarOrbes() {
    for (const orbe of this.orbes) {
      this.escena.remove(orbe.malla);
      orbe.malla.material.dispose();
    }
    this.orbes.length = 0;
  }

  // Cada esfera pequeña deja un rastro que se apaga en medio segundo
  private actualizarEstelas(ahora: number) {
    let n = 0;
    for (const orbe of this.orbes) {
      const rastro = orbe.estela;
      const { x, y } = orbe.malla.position;
      const escala = orbe.malla.scale.x;
      if (orbe.malla.visible && escala > 0.6) {
        const ultimo = rastro[0];
        if (!ultimo) rastro.unshift([x, y, escala, ahora]);
        else {
          const distancia = Math.hypot(x - ultimo[0], y - ultimo[1]);
          // Rellena los huecos para que el rastro sea continuo aunque baje
          // la tasa de cuadros
          if (distancia > 2) {
            const pasos = Math.min(12, Math.ceil(distancia / 4));
            for (let i = 1; i <= pasos; i++) {
              const k = i / pasos;
              rastro.unshift([
                ultimo[0] + (x - ultimo[0]) * k,
                ultimo[1] + (y - ultimo[1]) * k,
                escala,
                ultimo[3] + (ahora - ultimo[3]) * k,
              ]);
            }
          }
        }
      }
      while (rastro.length && (ahora - rastro[rastro.length - 1][3] > VIDA_ESTELA || rastro.length > PUNTOS_ESTELA)) {
        rastro.pop();
      }
      const c = orbe.malla.material.uniforms.uColor.value as Color;
      for (let k = 0; k < rastro.length && n < MAX_ESTELA; k++, n++) {
        const [px, py, escalaPunto, nacido] = rastro[k];
        const vida = 1 - (ahora - nacido) / VIDA_ESTELA;
        this.posEstela[n * 3] = px;
        this.posEstela[n * 3 + 1] = py;
        this.posEstela[n * 3 + 2] = 0;
        this.colEstela[n * 3] = c.r;
        this.colEstela[n * 3 + 1] = c.g;
        this.colEstela[n * 3 + 2] = c.b;
        this.datEstela[n * 2] = escalaPunto * 2.2 * (0.35 + 0.65 * vida);
        this.datEstela[n * 2 + 1] = 0.32 * vida * vida;
      }
    }
    const geo = this.estelas.geometry;
    geo.setDrawRange(0, n);
    geo.attributes.position.needsUpdate = true;
    geo.attributes.aColor.needsUpdate = true;
    geo.attributes.aDat.needsUpdate = true;
  }

  // dt: segundos desde el cuadro anterior (0 con la esfera congelada)
  pintar(dt: number, ahora: number) {
    const u = this.uniformes;
    u.uT.value += dt * (0.8 + u.uE.value * 2.5);
    this.actualizarEstelas(ahora);
    this.compositor.render();
    if (this.reajuste && --this.reajuste === 0) this.compositor.setSize(this.ancho, this.alto);
  }

  destruir() {
    this.borrarOrbes();
    this.geoOrbe.dispose();
    for (const malla of [this.esfera, this.halo, this.estelas]) {
      malla.geometry.dispose();
      malla.material.dispose();
    }
    this.bloom.dispose();
    this.compositor.dispose();
    this.renderer.dispose();
    this.lienzo.remove();
  }
}
