import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  Color,
  LinearSRGBColorSpace,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  UnsignedByteType,
  Vector2,
  Vector4,
  WebGLRenderTarget,
  WebGLRenderer,
} from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import type { EstadoEscena, EstadoSeda } from "./coreografia";
import type { Punto } from "./disposicion";
import type { DatosParticulas } from "./particulas";
import {
  FRAGMENTOS_ECLIPSE,
  FRAGMENTOS_PARTICULAS,
  FRAGMENTOS_PELICULA,
  VERTICES_PARTICULAS,
  VERTICES_PLANO,
} from "./sombreadores";

// Escena WebGL de Scila Intelligent (Three.js): la esfera (un plano de luz
// que se suma y un disco oscuro que escribe profundidad, para tapar la tinta
// que pasa por detrás) y las partículas de tinta, con resplandor (bloom) y
// un pase final de película. En reposo la esfera es la de seda; al
// transformarse, el eclipse (ver FRAGMENTOS_ECLIPSE). Cámara en perspectiva
// cuyo eje pasa por el centro de la esfera (el origen): de frente, el plano
// z = 0 coincide con los píxeles del escenario.

const FOV = 35;
// La luz de la esfera llega a 2,4 radios de la bola
const KE = 2.4;
// El negro de la web; sin gestión de color: se pinta tal cual
const FONDO = new Color(8 / 255, 9 / 255, 13 / 255);

// Resplandor (intensidad, radio y umbral) de cada referencia, con la
// intensidad dividida entre 3: desde la r128 de las referencias, Three.js la
// multiplica por 3 al componer el bloom (y ya no la pondera por su alfa);
// así suma lo mismo. El eclipse de la transformación, el de giro-tinta.html;
// la esfera en reposo, el de scila-intelligent-seda.html.
const RESPLANDOR_ECLIPSE = { intensidad: 0.9 / 3, radio: 0.55, umbral: 0.09 };
const RESPLANDOR_SEDA = { intensidad: 0.55 / 3, radio: 0.55, umbral: 0.25 };

// De a (k = 0) a b (k = 1), exactos en los extremos
const mezclar = (a: number, b: number, k: number) => a * (1 - k) + b * k;

// Margen (en px) en que la luz se apaga antes de cada borde del lienzo
export type Bordes = { izquierda: number; derecha: number; arriba: number; abajo: number };

export type Ajuste = {
  // Escenario, en px
  ancho: number;
  alto: number;
  // Lo que el lienzo sobresale por encima del escenario
  extra: number;
  // Centro del eclipse, en píxeles del escenario
  centro: Punto;
  radio: number;
  bordes: Bordes;
};

const densidad = () => Math.min(window.devicePixelRatio || 1, window.innerWidth < 860 ? 1.5 : 1.75);

export class Escena3d {
  readonly lienzo: HTMLCanvasElement;
  private renderer: WebGLRenderer;
  private escena = new Scene();
  private camara = new PerspectiveCamera(FOV, 1, 1, 8000);
  private compositor: EffectComposer;
  private bloom: UnrealBloomPass;
  private pelicula: ShaderPass;
  private corona: Mesh<PlaneGeometry, ShaderMaterial>;
  private disco: Mesh<CircleGeometry, MeshBasicMaterial>;
  private tinta: Points<BufferGeometry, ShaderMaterial>;
  private particulas = 0;
  // Centro del mapa (coordenadas del mundo): los destinos de la tinta se
  // miden desde él
  private centroMapa: Punto = { x: 0, y: 0 };
  // Distancia de la cámara al plano z = 0
  private dz = 1000;
  private radio = 100;
  private ancho = 1;
  private alto = 1;
  // El posprocesado se vuelve a ajustar dos cuadros después de cambiar de
  // tamaño: si no, al encoger el escenario se deforma
  private reajuste = 0;

  // Lanza un error si no hay WebGL 2 con aceleración gráfica (el contexto se
  // pide antes: así Three.js no llega a escribir el fallo en la consola).
  // Este archivo solo importa tipos de la coreografía: así la experiencia
  // sigue en un único archivo y Three.js en otro.
  constructor(alPerderContexto: () => void) {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: true,
      stencil: false,
      failIfMajorPerformanceCaveat: true,
    });
    if (!context) throw new Error("Sin WebGL 2");
    this.renderer = new WebGLRenderer({ canvas, context });
    // Sin gestión de color: los shaders ya trabajan en el espacio de salida
    this.renderer.outputColorSpace = LinearSRGBColorSpace;
    this.renderer.setClearColor(FONDO, 1);
    this.renderer.setPixelRatio(densidad());
    this.lienzo = this.renderer.domElement;
    this.lienzo.setAttribute("aria-hidden", "true");
    this.lienzo.addEventListener("webglcontextlost", (evento) => {
      evento.preventDefault();
      alPerderContexto();
    });

    // 8 bits por canal, como en la referencia: la luz que se suma se satura
    // en el blanco
    this.compositor = new EffectComposer(
      this.renderer,
      new WebGLRenderTarget(1, 1, { type: UnsignedByteType }),
    );
    this.compositor.addPass(new RenderPass(this.escena, this.camara));
    // Empieza en reposo: el resplandor de la seda (fijar() lo funde con el
    // del eclipse)
    this.bloom = new UnrealBloomPass(
      new Vector2(256, 256),
      RESPLANDOR_SEDA.intensidad,
      RESPLANDOR_SEDA.radio,
      RESPLANDOR_SEDA.umbral,
    );
    this.compositor.addPass(this.bloom);
    this.pelicula = new ShaderPass({
      uniforms: {
        tDiffuse: { value: null },
        uT: { value: 0 },
        uFuerza: { value: 0 },
        uBorde: { value: new Vector4() },
      },
      vertexShader: VERTICES_PLANO,
      fragmentShader: FRAGMENTOS_PELICULA,
    });
    this.compositor.addPass(this.pelicula);

    // La esfera: el disco tapa (se dibuja el primero y escribe profundidad)
    // y su luz se suma encima de todo. Empieza en reposo, de seda.
    this.disco = new Mesh(new CircleGeometry(1, 96), new MeshBasicMaterial({ color: FONDO }));
    this.disco.renderOrder = -1;
    this.escena.add(this.disco);
    this.corona = new Mesh(
      new PlaneGeometry(2, 2),
      new ShaderMaterial({
        uniforms: {
          uT: { value: 0 },
          uE: { value: 0 },
          uCorona: { value: 1 },
          uDisco: { value: 1 },
          uSeda: { value: 1 },
          uTs: { value: 0 },
          uFoco: { value: -Math.PI / 2 },
          uFocoOn: { value: 0 },
          uPulso: { value: 0 },
        },
        vertexShader: VERTICES_PLANO,
        fragmentShader: FRAGMENTOS_ECLIPSE,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: AdditiveBlending,
      }),
    );
    this.corona.renderOrder = 2;
    this.escena.add(this.corona);

    // La tinta: sin datos hasta que se elige un proceso (sus destinos son el
    // mapa), pero ya en la escena para que su shader se compile antes
    this.tinta = new Points(
      new BufferGeometry(),
      new ShaderMaterial({
        uniforms: {
          uT: { value: 0 },
          uPx: { value: 1 },
          uDz: { value: 1000 },
          uR: { value: 100 },
          uTilt: { value: 1.2 },
          uRoll: { value: -0.32 },
          uFade: { value: 0 },
        },
        vertexShader: VERTICES_PARTICULAS,
        fragmentShader: FRAGMENTOS_PARTICULAS,
        transparent: true,
        depthWrite: false,
        depthTest: true,
        blending: AdditiveBlending,
      }),
    );
    this.tinta.frustumCulled = false;
    this.tinta.visible = false;
    this.escena.add(this.tinta);
  }

  // Compila los shaders de la escena sin bloquear la página (en otro hilo
  // si el navegador lo permite)
  async compilar() {
    await this.renderer.compileAsync(this.escena, this.camara);
  }

  ajustar({ ancho, alto, extra, centro, radio, bordes }: Ajuste) {
    const altoLienzo = alto + extra;
    this.ancho = ancho;
    this.alto = altoLienzo;
    this.radio = radio;
    const d = densidad();
    if (d !== this.renderer.getPixelRatio()) {
      this.renderer.setPixelRatio(d);
      this.compositor.setPixelRatio(d);
    }
    this.renderer.setSize(ancho, altoLienzo, false);
    this.compositor.setSize(ancho, altoLienzo);
    this.reajuste = 2;
    // DZ = (H/2)/tan(fov/2), con H el alto del escenario: así, de frente,
    // un píxel del plano z = 0 mide un píxel. El eje de la cámara pasa por
    // el centro del eclipse aunque no sea el del lienzo (desplazamiento de
    // la vista).
    this.dz = alto / 2 / Math.tan(MathUtils.degToRad(FOV / 2));
    this.camara.near = 1;
    this.camara.far = this.dz * 6;
    this.camara.setViewOffset(ancho, alto, ancho / 2 - centro.x, alto / 2 - centro.y - extra, ancho, altoLienzo);
    const u = this.tinta.material.uniforms;
    u.uDz.value = this.dz;
    u.uR.value = radio;
    u.uPx.value = d;
    (this.pelicula.uniforms.uBorde.value as Vector4).set(
      Math.max(1e-4, bordes.izquierda / ancho),
      Math.max(1e-4, bordes.derecha / ancho),
      Math.max(1e-4, bordes.arriba / altoLienzo),
      Math.max(1e-4, bordes.abajo / altoLienzo),
    );
  }

  // La tinta del proceso elegido (null: ninguna). centroMapa: el origen de
  // sus destinos, en coordenadas del mundo.
  ponerParticulas(datos: DatosParticulas | null, centroMapa: Punto = { x: 0, y: 0 }) {
    this.centroMapa = centroMapa;
    this.tinta.geometry.dispose();
    const geometria = new BufferGeometry();
    if (datos) {
      const destino = new BufferAttribute(datos.aTgt, 3);
      // La posición la calcula el shader: position solo da el número de
      // puntos (comparte los datos de aTgt, no ocupa más)
      geometria.setAttribute("position", destino);
      geometria.setAttribute("aTgt", destino);
      geometria.setAttribute("aS", new BufferAttribute(datos.aS, 4));
      geometria.setAttribute("aG", new BufferAttribute(datos.aG, 2));
    }
    this.tinta.geometry = geometria;
    this.particulas = datos?.cantidad ?? 0;
  }

  // seda: el aspecto de la esfera en reposo y cuánto se ve (se funde con el
  // eclipse de la coreografía, que no lo conoce)
  fijar(e: EstadoEscena, seda: EstadoSeda) {
    const p = this.tinta.material.uniforms;
    p.uT.value = e.t;
    p.uFade.value = e.tinta;
    p.uTilt.value = e.inclinacion;
    p.uRoll.value = e.giro;
    this.tinta.position.set(this.centroMapa.x * e.viaje, this.centroMapa.y * e.viaje, 0);
    this.tinta.visible = this.particulas > 0 && e.tinta > 0.001;

    const c = this.corona.material.uniforms;
    c.uT.value = e.reloj;
    c.uE.value = e.energia;
    c.uCorona.value = e.corona;
    c.uDisco.value = e.corona;
    c.uSeda.value = seda.cuanto;
    c.uTs.value = seda.reloj;
    c.uFoco.value = seda.foco;
    c.uFocoOn.value = seda.focoOn;
    c.uPulso.value = seda.pulso;
    // El resplandor y la película también pasan de los de la seda a los del
    // eclipse (con movimiento reducido, mientras la esfera se apaga)
    const s = seda.cuanto * e.corona;
    this.bloom.strength = mezclar(RESPLANDOR_ECLIPSE.intensidad, RESPLANDOR_SEDA.intensidad, s);
    this.bloom.radius = mezclar(RESPLANDOR_ECLIPSE.radio, RESPLANDOR_SEDA.radio, s);
    this.bloom.threshold = mezclar(RESPLANDOR_ECLIPSE.umbral, RESPLANDOR_SEDA.umbral, s);
    this.pelicula.uniforms.uFuerza.value = 1 - s;
    this.corona.scale.setScalar(this.radio * KE * e.escala);
    this.corona.visible = e.corona > 0.003;
    this.disco.scale.setScalar(Math.max(0.001, this.radio * 0.99 * e.disco));
    this.disco.visible = e.disco > 0.01;

    // Un leve giro y acercamiento; con camara = 0, exactamente de frente
    const ay = 0.2 * e.camara;
    const ax = -0.14 * e.camara;
    const dz = this.dz * (1 - 0.07 * e.camara);
    this.camara.position.set(Math.sin(ay) * dz, Math.sin(ax) * dz, Math.cos(ay) * Math.cos(ax) * dz);
    this.camara.lookAt(0, 0, 0);
  }

  // segundos: reloj del grano de la película
  pintar(segundos: number) {
    this.pelicula.uniforms.uT.value = segundos;
    this.compositor.render();
    if (this.reajuste && --this.reajuste === 0) this.compositor.setSize(this.ancho, this.alto);
  }

  destruir() {
    for (const malla of [this.disco, this.corona, this.tinta]) {
      malla.geometry.dispose();
      malla.material.dispose();
    }
    this.bloom.dispose();
    this.pelicula.dispose();
    this.compositor.dispose();
    this.renderer.dispose();
    this.lienzo.remove();
  }
}
