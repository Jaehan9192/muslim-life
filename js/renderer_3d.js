// Muslim Life v9 — Full Real-Time 3D Sims-Style Renderer (Three.js + Blender 4.3 GLB)
import * as THREE from "../vendor/three/three.module.min.js";
import { GLTFLoader } from "../vendor/three/GLTFLoader.js";
import { PRAYER_TIMES, SKIN_TONES } from "./data_v7.js";

const loader = new GLTFLoader();
const texLoader = new THREE.TextureLoader();

const GLB_CACHE = new Map();       // name -> Promise<ArrayBuffer | null>
const TEMPLATE_CACHE = new Map();  // name -> Promise<THREE.Group | null>
const TEX_CACHE = new Map();       // path -> THREE.Texture

const AVAILABLE_GLBS = new Set([
  "bed", "nightstand", "wardrobe", "sofa", "coffee_table", "bookshelf",
  "floor_cushion", "dining_table", "stove", "fridge", "wudu_sink",
  "floor_lantern", "pendant_lamp", "small_plant", "iznik_vase",
  "prayer_mat", "kilim_rug", "slippers", "kitchen_sink",
  "bldg_home", "bldg_cafe", "bldg_shop", "bldg_mosque",
  "olive_tree", "palm_tree", "fountain", "bench", "street_lamp", "planter_box", "shrub",
  "cafe_counter", "cafe_table", "cafe_chair", "pastry_case", "tea_shelf", "window_bench", "menu_board",
  "shop_counter", "shop_shelf", "attar_display", "hijab_stand", "tasbih_rack", "mat_rolls", "basket_cloth",
  "mihrab", "minbar", "chandelier", "quran_stand", "shoe_rack"
]);

const GLB_ALIAS = {
  "decor_books": "bookshelf",
  "potted_plant": "small_plant",
  "flower_bed": "planter_box",
  "park_bench": "bench",
  "park_fountain": "fountain",
  "lamp_post": "street_lamp",
  "wudu_station": "wudu_sink",
  "towel_rack": "tasbih_rack",
  "tea_table": "cafe_table",
  "coffee_bar": "cafe_counter",
  "books_table": "coffee_table",
  "cafe_stool": "cafe_chair",
  "chair": "cafe_chair",
  "stool": "cafe_chair",
  "table": "cafe_table",
  "counter": "cafe_counter",
  "espresso": "cafe_counter",
  "samovar": "cafe_counter",
  "cake_case": "pastry_case",
  "menu": "menu_board",
  "hanging_lamp": "pendant_lamp",
  "lantern": "floor_lantern",
  "lamp": "floor_lantern",
  "rug": "kilim_rug",
  "carpet": "kilim_rug",
  "vase": "iznik_vase",
  "plant": "small_plant",
  "tree": "olive_tree",
  "cypress": "olive_tree",
  "bush": "shrub",
  "hedge": "shrub",
  "planter": "planter_box",
  "cushion": "floor_cushion",
  "pouf": "floor_cushion",
  "shelf": "shop_shelf",
  "rack": "hijab_stand",
  "basket": "basket_cloth",
  "towel": "basket_cloth",
  "wudu": "wudu_sink",
  "mihrab_niche": "mihrab",
  "mosque_chandelier": "chandelier",
  "quran": "quran_stand",
  "books": "bookshelf",
  "coffee_grinder": "cafe_counter",
  "tea_pot": "cafe_table",
  "pastry_stand": "pastry_case",
  "shop_display": "attar_display",
  "fabric_roll": "mat_rolls",
  "incense_burner": "attar_display",
  "perfume_rack": "attar_display",
  "abaya_rack": "hijab_stand",
  "kufi_display": "tasbih_rack",
  "cafe_chair_b": "cafe_chair",
  "col": "basket_cloth",
  "towel_rail": "basket_cloth",
  "wall_clock": "basket_cloth"
};

let CONTACT_AO_TEX = null;
function createContactShadowTex() {
  if (CONTACT_AO_TEX) return CONTACT_AO_TEX;
  const c = document.createElement("canvas");
  c.width = 128; c.height = 128;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(64, 64, 14, 64, 64, 62);
  g.addColorStop(0.0, "rgba(26, 16, 10, 0.44)");
  g.addColorStop(0.55, "rgba(26, 16, 10, 0.22)");
  g.addColorStop(1.0, "rgba(26, 16, 10, 0.0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  CONTACT_AO_TEX = new THREE.CanvasTexture(c);
  return CONTACT_AO_TEX;
}

function createFramedArt(matWood) {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.84, 0.045), matWood);
  frame.castShadow = true;
  const artMat = new THREE.MeshStandardMaterial({ map: getV9Texture("wall_art", 1, 1), roughness: 0.65 });
  const canvas = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.74), artMat);
  canvas.position.z = 0.025;
  g.add(frame, canvas);
  return g;
}

function getV9Texture(name, repeatX = 1, repeatY = 1) {
  const key = "v9_" + name + "|" + repeatX + "|" + repeatY;
  if (TEX_CACHE.has(key)) return TEX_CACHE.get(key);
  const t = texLoader.load("./assets/v9/textures/tex_" + name + ".jpg");
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  t.anisotropy = 4;
  TEX_CACHE.set(key, t);
  return t;
}

function getTexture(name, repeatX = 1, repeatY = 1) {
  const key = name + "|" + repeatX + "|" + repeatY;
  if (TEX_CACHE.has(key)) return TEX_CACHE.get(key);
  const t = texLoader.load("./assets/v8/tex_" + name + ".jpg");
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  t.anisotropy = 4;
  TEX_CACHE.set(key, t);
  return t;
}

function fetchGlbBuffer(name) {
  if (GLB_CACHE.has(name)) return GLB_CACHE.get(name);
  const p = fetch("./assets/v9/models/" + name + ".glb")
    .then(r => (r.ok ? r.arrayBuffer() : null))
    .catch(() => null);
  GLB_CACHE.set(name, p);
  return p;
}

function loadFurnitureTemplate(name) {
  if (TEMPLATE_CACHE.has(name)) return TEMPLATE_CACHE.get(name);
  const p = fetchGlbBuffer(name).then(buf => {
    if (!buf) return null;
    return new Promise((resolve) => {
      loader.parse(buf, "", (gltf) => {
        const g = gltf.scene;
        g.traverse(n => {
          if (n.isMesh) {
            n.castShadow = !(n.name === "HijabHood" || n.name === "HijabRim");
            n.receiveShadow = !(n.name === "Face" || n.name === "Face.baked");
            if (n.material && n.material.map) n.material.map.colorSpace = THREE.SRGBColorSpace;
            if (n.material && n.material.name === "LanternGlow") { n.material.emissive.setHex(0xff9b28); n.material.emissiveIntensity = 1.4; }
          }
        });
        resolve(g);
      }, () => resolve(null));
    });
  });
  TEMPLATE_CACHE.set(name, p);
  return p;
}

function createCharacterInstance(gender) {
  const name = gender === "male" ? "char_male" : "char_female";
  return fetchGlbBuffer(name).then(buf => {
    if (!buf) return null;
    return new Promise((resolve) => {
      loader.parse(buf, "", (gltf) => {
        const root = gltf.scene;
        const mats = {};
        const parts = {};
        const NO_FACE_SHADOW_CAST = new Set(["HijabHead", "HijabShawl", "HijabWrapUpper", "MaleKufi", "HairMale", "BrowL", "BrowR", "LashL", "LashR", "EyeL", "EyeR"]);
        const NO_SHADOW_RECV = new Set(["HeadMesh", "EyeL", "EyeR", "HandL", "HandR", "Face", "Face.baked"]);
        root.traverse(n => {
          if (n.isMesh) {
            parts[n.name] = n;
            n.castShadow = !NO_FACE_SHADOW_CAST.has(n.name);
            n.receiveShadow = !NO_SHADOW_RECV.has(n.name);
            if (n.material) {
              const mn = n.material.name || "";
              if (mn && mats[mn]) {
                n.material = mats[mn];
              } else {
                const cloned = n.material.clone();
                if (mn === "MatSkin" || mn === "MatFace" || mn === "MatFaceSkin" || mn === "MatEyes" || mn.includes("_EYE") || mn.includes("_FACE")) {
                  cloned.side = THREE.DoubleSide;
                  if (cloned.isMeshStandardMaterial && cloned.map) {
                    cloned.emissiveMap = cloned.map;
                    cloned.emissive = new THREE.Color(0xfff5ec);
                    cloned.emissiveIntensity = (mn === "MatEyes" || mn.includes("EyeHighlight")) ? 0.22 : 0.11;
                  }
                  if (mn.includes("Eyelash") || mn.includes("Eyeline") || mn.includes("Brow") || mn.includes("Highlight") || mn.includes("EyeExtra") || mn.includes("Mouth")) {
                    cloned.alphaTest = 0.18;
                    cloned.transparent = true;
                  }
                } else if (mn === "MatMain" || mn === "MatHead" || mn === "MatOuter" || mn === "MatHair") {
                  cloned.side = THREE.DoubleSide;
                }
                n.material = cloned;
                if (mn) mats[mn] = cloned;
              }
            }
          }
        });
        // Grounded soft contact shadow under character feet
        const cAo = new THREE.Mesh(
          new THREE.PlaneGeometry(0.82, 0.82),
          new THREE.MeshBasicMaterial({ map: createContactShadowTex(), transparent: true, depthWrite: false })
        );
        cAo.rotation.x = -Math.PI / 2;
        cAo.position.y = 0.012;
        root.add(cAo);
        const mixer = new THREE.AnimationMixer(root);
        const actions = {};
        for (const clip of gltf.animations || []) {
          actions[clip.name] = mixer.clipAction(clip);
        }
        if (actions.Idle) actions.Idle.play();
        resolve({ root, mixer, actions, mats, parts, activeAnim: "Idle" });
      }, () => resolve(null));
    });
  });
}

// Create a crisp 3D arched wall segment (1m wide along local +X, height H along +Y, thickness T along Z)
function createArchedWallGeo(width, height, thick) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(0, height);
  shape.lineTo(width, height);
  shape.lineTo(width, 0);
  const margin = 0.10;
  const springY = height * 0.56;
  const apexY = height * 0.84;
  shape.lineTo(width - margin, 0);
  shape.lineTo(width - margin, springY);
  shape.quadraticCurveTo(width - margin, apexY * 0.96, width * 0.5, apexY);
  shape.quadraticCurveTo(margin, apexY * 0.96, margin, springY);
  shape.lineTo(margin, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false, curveSegments: 14 });
  geo.translate(0, 0, -thick * 0.5);
  return geo;
}

// Create a 3D recessed mashrabiya window with wood lattice & cream linen curtains
function createWindowUnit(matWood, matCurtain, matGlass, matBrass, arched = true) {
  const g = new THREE.Group();
  const w = 0.82, h = 1.24;
  // Backlit warm glass pane
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), matGlass);
  pane.position.set(0, 1.38, 0.02);
  g.add(pane);
  // Outer walnut frame
  const fTop = new THREE.Mesh(new THREE.BoxGeometry(w + 0.10, 0.07, 0.10), matWood);
  fTop.position.set(0, 1.38 + h * 0.5, 0.05);
  const fBot = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, 0.08, 0.14), matWood);
  fBot.position.set(0, 1.38 - h * 0.5, 0.06);
  const fL = new THREE.Mesh(new THREE.BoxGeometry(0.07, h, 0.10), matWood);
  fL.position.set(-w * 0.5, 1.38, 0.05);
  const fR = new THREE.Mesh(new THREE.BoxGeometry(0.07, h, 0.10), matWood);
  fR.position.set(w * 0.5, 1.38, 0.05);
  g.add(fTop, fBot, fL, fR);
  // Mashrabiya diamond lattice bars
  for (let i = -3; i <= 3; i++) {
    const bar1 = new THREE.Mesh(new THREE.BoxGeometry(0.022, h * 0.92, 0.03), matWood);
    bar1.position.set(i * 0.11, 1.38, 0.05);
    bar1.rotation.z = 0.52;
    const bar2 = new THREE.Mesh(new THREE.BoxGeometry(0.022, h * 0.92, 0.03), matWood);
    bar2.position.set(i * 0.11, 1.38, 0.05);
    bar2.rotation.z = -0.52;
    g.add(bar1, bar2);
  }
  // Brass curtain rod + pleated cream linen curtains on both sides
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, w + 0.54, 8), matBrass);
  rod.rotation.z = Math.PI / 2;
  rod.position.set(0, 1.38 + h * 0.5 + 0.12, 0.12);
  g.add(rod);
  for (const sx of [-1, 1]) {
    const curt = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, h + 0.42, 10), matCurtain);
    curt.scale.set(1.0, 1.0, 0.55);
    curt.position.set(sx * (w * 0.5 + 0.12), 1.38 - 0.10, 0.12);
    curt.castShadow = true;
    g.add(curt);
  }
  return g;
}

// Create a glowing brass wall sconce
function createWallSconce(matBrass, matGlow) {
  const g = new THREE.Group();
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.16, 0.04), matBrass);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.22, 8), matGlow);
  body.position.set(0, -0.02, 0.09);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.09, 8), matBrass);
  cap.position.set(0, 0.13, 0.09);
  g.add(back, body, cap);
  return g;
}

// Simple stylized 3D fallback for non-Home objects before Milestone 2 GLBs are built
function createFallbackMesh(obj) {
  const w = (obj.w || 1) * 0.84, h = (obj.h || 1) * 0.84;
  const g = new THREE.Group();
  const isBldg = obj.type.startsWith("bldg_");
  const isTree = obj.type.includes("tree");
  if (isBldg) {
    const bh = obj.type === "bldg_mosque" ? 3.8 : 3.2;
    const cols = { bldg_home: 0xe9dcc5, bldg_cafe: 0xebd7bc, bldg_shop: 0xe3ece6, bldg_mosque: 0xf0eadc };
    const mat = new THREE.MeshStandardMaterial({ color: cols[obj.type] || 0xeae0cc, roughness: 0.72 });
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, bh, h), mat);
    box.position.y = bh * 0.5; box.castShadow = true; box.receiveShadow = true;
    g.add(box);
    if (obj.type === "bldg_mosque") {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(1.3, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color: 0x246b57, roughness: 0.4 }));
      dome.position.set(0, bh, 0); dome.castShadow = true; g.add(dome);
    } else {
      const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.35, h + 0.2), new THREE.MeshStandardMaterial({ color: obj.type === "bldg_home" ? 0xb55e3d : 0xd4b68c, roughness: 0.75 }));
      roof.position.y = bh + 0.18; g.add(roof);
    }
  } else if (isTree) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 1.5, 10), new THREE.MeshStandardMaterial({ color: 0x5c4028, roughness: 0.85 }));
    trunk.position.y = 0.75; trunk.castShadow = true; g.add(trunk);
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.85, 14, 10), new THREE.MeshStandardMaterial({ color: 0x456b38, roughness: 0.75 }));
    crown.position.y = 1.95; crown.castShadow = true; g.add(crown);
  } else {
    const ht = obj.walkable ? 0.04 : 0.95;
    const mat = new THREE.MeshStandardMaterial({ color: obj.color || 0x8b6743, roughness: 0.6 });
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, ht, h), mat);
    box.position.y = ht * 0.5; box.castShadow = !obj.walkable; box.receiveShadow = true;
    g.add(box);
  }
  return g;
}

export class IsoRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.width = canvas.clientWidth || 390;
    this.height = canvas.clientHeight || 844;
    this.zoom = 1.0;
    this.userZoom = null;
    this.panOffsetX = 0;
    this.panOffsetY = 0;
    this.yaw = 0.48;                    // ~38-degree Sims architectural portrait angle (matches concept!)
    this.targetYaw = 0.48;
    this._camInit = false;
    this._qaCam = null;

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.setSize(this.width, this.height, false);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x28332e);

    // Narrow-FOV architectural Sims perspective camera (clean depth, minimal distortion!)
    this.camera = new THREE.PerspectiveCamera(32, this.width / Math.max(1, this.height), 0.5, 160);
    this.lookTarget = new THREE.Vector3(6.5, 0.5, 6.0);
    this.camDist = 20;

    // Warm golden-hour sunlit architectural lighting
    this.hemiLight = new THREE.HemisphereLight(0xfff5e2, 0x624e3c, 0.72);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xffead0, 2.65);
    this.sunLight.position.set(-10, 22, 8);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 60;
    const sc = 16;
    this.sunLight.shadow.camera.left = -sc;
    this.sunLight.shadow.camera.right = sc;
    this.sunLight.shadow.camera.top = sc;
    this.sunLight.shadow.camera.bottom = -sc;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.025;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Warm subtle fill from opposite side so shadows stay luminous
    this.fillLight = new THREE.DirectionalLight(0xffe2ba, 0.38);
    this.fillLight.position.set(14, 10, -10);
    this.scene.add(this.fillLight);

    // Subtle warm back-rim light for semi-realistic character & furniture separation
    this.rimLight = new THREE.DirectionalLight(0xfff2d8, 0.36);
    this.rimLight.position.set(8, 14, 16);
    this.scene.add(this.rimLight);

    this.mapGroup = new THREE.Group();
    this.objGroup = new THREE.Group();
    this.charGroup = new THREE.Group();
    this.fxGroup = new THREE.Group();
    this.scene.add(this.mapGroup, this.objGroup, this.charGroup, this.fxGroup);

    this.currentMapId = null;
    this.outerWallUnits = [];     // { full, low, nx, nz } for Sims auto-cutaway
    this.objMeshes = new Map();   // uid -> { group, sig }
    this.playerChar = null;
    this.playerGender = null;
    this.npcChars = new Map();    // id -> char record
    this.plumbob = null;
    this.walkRing = null;
    this.decorGrid = null;
    this.doorMarkers = [];
    this.lastTime = performance.now();

    // Shared architectural materials
    const wallBakedTex = new THREE.TextureLoader().load("assets/v9/textures/wall_baked_v92.webp");
    wallBakedTex.colorSpace = THREE.SRGBColorSpace;
    wallBakedTex.wrapS = THREE.RepeatWrapping;
    wallBakedTex.wrapT = THREE.ClampToEdgeWrapping;
    this.matPlaster = new THREE.MeshStandardMaterial({ map: wallBakedTex, color: 0xfbf4e8, roughness: 0.86 });
    this.matWallCap = new THREE.MeshStandardMaterial({ color: 0xfbf8f1, roughness: 0.78 });
    this.matBaseboard = new THREE.MeshStandardMaterial({ color: 0xe6dccb, roughness: 0.65 });
    this.matWinWood = new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.48 });
    this.matCurtain = new THREE.MeshStandardMaterial({ color: 0xf2eadb, roughness: 0.88 });
    this.matWinGlass = new THREE.MeshStandardMaterial({ color: 0xfff7e2, emissive: 0xfff0cc, emissiveIntensity: 0.75, roughness: 0.2 });
    this.matBrass = new THREE.MeshStandardMaterial({ color: 0xc89a45, roughness: 0.28, metalness: 0.85 });
    this.matGlow = new THREE.MeshStandardMaterial({ color: 0xffd27a, emissive: 0xff9d2e, emissiveIntensity: 1.45, roughness: 0.22 });

    this._initFx();
    this.raycaster = new THREE.Raycaster();
    this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  }

  _initFx() {
    // Iconic Sims green diamond plumbob
    const pbGeo = new THREE.OctahedronGeometry(0.16, 0);
    pbGeo.scale(0.85, 1.45, 0.85);
    const pbMat = new THREE.MeshStandardMaterial({ color: 0x34e07c, emissive: 0x1aa856, emissiveIntensity: 0.65, roughness: 0.22, metalness: 0.15 });
    this.plumbob = new THREE.Mesh(pbGeo, pbMat);
    this.fxGroup.add(this.plumbob);

    // Subtle golden walk target ripple ring
    const ringGeo = new THREE.RingGeometry(0.22, 0.30, 28);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xf2c96b, transparent: true, opacity: 0.85, side: THREE.DoubleSide });
    this.walkRing = new THREE.Mesh(ringGeo, ringMat);
    this.walkRing.position.y = 0.03;
    this.walkRing.visible = false;
    this.fxGroup.add(this.walkRing);
  }

  resize(width, height) {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.width, this.height, false);
  }

  rotateBy(deltaRad) {
    this.targetYaw += deltaRad;
  }

  getMapBounds(map) {
    if (map._bounds3d) return map._bounds3d;
    let minC = Infinity, maxC = -Infinity, minR = Infinity, maxR = -Infinity;
    for (let r = 0; r < map.rows; r++) for (let c = 0; c < map.cols; c++) {
      const t = map.tiles[r][c];
      if (!t || t === "void") continue;
      if (c < minC) minC = c;
      if (c + 1 > maxC) maxC = c + 1;
      if (r < minR) minR = r;
      if (r + 1 > maxR) maxR = r + 1;
    }
    const cx = (minC + maxC) * 0.5, cz = (minR + maxR) * 0.5;
    map._bounds3d = { minC, maxC, minR, maxR, cx, cz, spanC: maxC - minC, spanR: maxR - minR, minX: -280, maxX: 280, minY: -280, maxY: 280 };
    return map._bounds3d;
  }

  worldToViewport(col, row) {
    const v = new THREE.Vector3(col, 0.8, row).project(this.camera);
    return {
      x: (v.x * 0.5 + 0.5) * this.width,
      y: (-v.y * 0.5 + 0.5) * this.height
    };
  }

  viewportToIso(vx, vy) {
    const ndc = new THREE.Vector2((vx / this.width) * 2 - 1, -(vy / this.height) * 2 + 1);
    this.raycaster.setFromCamera(ndc, this.camera);
    const hit = new THREE.Vector3();
    if (this.raycaster.ray.intersectPlane(this.groundPlane, hit)) {
      return { col: hit.x, row: hit.z };
    }
    return { col: this.lookTarget.x, row: this.lookTarget.z };
  }

  _buildMapGeometry(map) {
    // Clear previous map
    while (this.mapGroup.children.length) this.mapGroup.remove(this.mapGroup.children[0]);
    this.outerWallUnits = [];
    this.doorMarkers = [];
    this.currentMapId = map.id;

    // 1. Floor tiles grouped by tile type (batched InstancedMesh per material -> super fast!)
    const buckets = new Map();
    const isFloor = (c, r) => {
      const t = map.tiles[r] && map.tiles[r][c];
      return !!t && t !== "void";
    };
    for (let r = 0; r < map.rows; r++) {
      for (let c = 0; c < map.cols; c++) {
        const t = map.tiles[r][c];
        if (!t || t === "void") continue;
        if (!buckets.has(t)) buckets.set(t, []);
        buckets.get(t).push([c, r]);
      }
    }

    const tileMats = {
      oak_wood:      new THREE.MeshStandardMaterial({ map: getV9Texture("wood_v9", 0.36, 0.36), color: map.id === "shop" ? 0xf5e8d6 : 0xf0dcc4, roughness: 0.34, metalness: 0.04 }),
      herringbone:   new THREE.MeshStandardMaterial({ map: getV9Texture("wood_v9", 0.36, 0.36), color: 0xe6d2be, roughness: 0.38 }),
      zellige_bath:  new THREE.MeshStandardMaterial({ map: getV9Texture("zellige_v9", 0.42, 0.42), roughness: 0.34 }),
      kitchen_tile:  new THREE.MeshStandardMaterial({ map: getV9Texture("zellige_v9", 0.42, 0.42), roughness: 0.34 }),
      limestone:     new THREE.MeshStandardMaterial({ map: getV9Texture("limestone_v9", 0.45, 0.45), roughness: 0.46 }),
      travertine:    new THREE.MeshStandardMaterial({ map: getV9Texture("limestone_v9", 0.45, 0.45), roughness: 0.46 }),
      mosque_carpet: new THREE.MeshStandardMaterial({ map: getV9Texture("mosque_carpet_v94", 0.5, 0.5), roughness: 0.88 }),
      marble:        new THREE.MeshStandardMaterial({ map: getTexture("marble", 0.5, 0.5), roughness: 0.24 }),
      grass:         new THREE.MeshStandardMaterial({ map: getTexture("grass", 0.4, 0.4), roughness: 0.88 }),
      border_grass:  new THREE.MeshStandardMaterial({ map: getTexture("grass", 0.4, 0.4), color: 0xd0d8c8, roughness: 0.90 }),
      cobble:        new THREE.MeshStandardMaterial({ map: getTexture("cobble", 0.85, 0.85), roughness: 0.72 }),
      sidewalk:      new THREE.MeshStandardMaterial({ map: getTexture("limestone", 0.5, 0.5), color: 0xf5eee0, roughness: 0.65 }),
      park_path:     new THREE.MeshStandardMaterial({ map: getTexture("limestone", 0.5, 0.5), color: 0xf7f1e5, roughness: 0.62 }),
      building_pad:  new THREE.MeshStandardMaterial({ map: getTexture("sandstone", 0.5, 0.5), roughness: 0.75 })
    };

    const floorGeo = new THREE.BoxGeometry(1.002, 0.16, 1.002);
    const dummy = new THREE.Object3D();
    for (const [type, cells] of buckets) {
      const mat = tileMats[type] || tileMats.limestone;
      const inst = new THREE.InstancedMesh(floorGeo, mat, cells.length);
      inst.receiveShadow = true;
      for (let i = 0; i < cells.length; i++) {
        const [c, r] = cells[i];
        dummy.position.set(c + 0.5, -0.08, r + 0.5);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
      this.mapGroup.add(inst);
    }

        // Blender Cycles baked GI / diagonal window sunbeams / lantern glow / corner AO lightmap on Home!
    if (map.id === "home" || map.id === "cafe" || map.id === "shop" || map.id === "mosque") {
      const lmTex = new THREE.TextureLoader().load(`assets/v9/textures/${map.id}_lightmap.webp`);
      lmTex.colorSpace = THREE.SRGBColorSpace;
      const lmGeo = new THREE.PlaneGeometry(map.cols, map.rows);
      lmGeo.rotateX(-Math.PI * 0.5);
      const lmMat = new THREE.MeshBasicMaterial({
        map: lmTex,
        blending: THREE.MultiplyBlending,
        transparent: true,
        depthWrite: false
      });
      const lmMesh = new THREE.Mesh(lmGeo, lmMat);
      lmMesh.position.set(map.cols * 0.5, 0.004, map.rows * 0.5);
      lmMesh.renderOrder = 2;
      this.mapGroup.add(lmMesh);
    }

    if (!map.indoor) {
      this.scene.background = new THREE.Color(0x9bc4d8);
      return;
    }

    this.scene.background = new THREE.Color(0xcabca6);
    // Warm sunlit limestone courtyard surround apron (eliminates ugly dark background void!)
    const bnd = this.getMapBounds(map);
    const apronMat = new THREE.MeshStandardMaterial({
      map: getV9Texture("limestone_v9", 10, 10),
      color: 0xd4c6b0,
      roughness: 0.92
    });
    const apron = new THREE.Mesh(new THREE.PlaneGeometry(54, 54), apronMat);
    apron.rotation.x = -Math.PI * 0.5;
    apron.position.set(bnd.cx, -0.17, bnd.cz);
    apron.receiveShadow = true;
    this.mapGroup.add(apron);
    const H = map.id === "mosque" ? 2.65 : 2.28;
    const T = 0.24;
    const lowH = 0.34;

    // 2. Build outer walls on all 4 sides with Sims auto-cutaway support!
    const buildOuterSegment = (x, z, len, alongX, nx, nz, addWindows) => {
      const full = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(alongX ? len + T : T, H, alongX ? T : len + T), this.matPlaster);
      body.position.set(x, H * 0.5, z);
      body.castShadow = true; body.receiveShadow = true;
      full.add(body);

      // Crisp flat cream top wall cap
      const cap = new THREE.Mesh(new THREE.BoxGeometry(alongX ? len + T + 0.02 : T + 0.02, 0.05, alongX ? T + 0.02 : len + T + 0.02), this.matWallCap);
      cap.position.set(x, H + 0.025, z);
      full.add(cap);

      // Baseboard trim
      const base = new THREE.Mesh(new THREE.BoxGeometry(alongX ? len + T + 0.03 : T + 0.03, 0.12, alongX ? T + 0.03 : len + T + 0.03), this.matBaseboard);
      base.position.set(x, 0.06, z);
      full.add(base);

      // Add mashrabiya curtained windows on long unobstructed stretches
      if (addWindows && len >= 3) {
        const count = Math.max(1, Math.floor(len / 3.4));
        for (let i = 0; i < count; i++) {
          const offset = -len * 0.5 + (i + 0.5) * (len / count);
          const win = createWindowUnit(this.matWinWood, this.matCurtain, this.matWinGlass, this.matBrass, i % 2 === 0);
          if (alongX) {
            win.position.set(x + offset, 0, z + (nz < 0 ? T * 0.5 : -T * 0.5));
            win.rotation.y = nz < 0 ? 0 : Math.PI;
          } else {
            win.position.set(x + (nx < 0 ? T * 0.5 : -T * 0.5), 0, z + offset);
            win.rotation.y = nx < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
          }
          full.add(win);
        }
      }

      // Low cutaway sill for when this wall faces the camera!
      const low = new THREE.Group();
      const lBody = new THREE.Mesh(new THREE.BoxGeometry(alongX ? len + T : T, lowH, alongX ? T : len + T), this.matPlaster);
      lBody.position.set(x, lowH * 0.5, z);
      lBody.receiveShadow = true;
      const lCap = new THREE.Mesh(new THREE.BoxGeometry(alongX ? len + T + 0.02 : T + 0.02, 0.045, alongX ? T + 0.02 : len + T + 0.02), this.matWallCap);
      lCap.position.set(x, lowH + 0.022, z);
      low.add(lBody, lCap);

      this.mapGroup.add(full, low);
      this.outerWallUnits.push({ full, low, nx, nz });
    };

    // Extract contiguous outer boundary runs on all 4 sides
    const runs = { north: new Map(), south: new Map(), west: new Map(), east: new Map() };
    const pushRun = (m, fixed, val) => { if (!m.has(fixed)) m.set(fixed, []); m.get(fixed).push(val); };
    for (let r = 0; r < map.rows; r++) {
      for (let c = 0; c < map.cols; c++) {
        if (!isFloor(c, r)) continue;
        if (!isFloor(c, r - 1)) pushRun(runs.north, r, c);
        if (!isFloor(c, r + 1)) pushRun(runs.south, r + 1, c);
        if (!isFloor(c - 1, r)) pushRun(runs.west, c, r);
        if (!isFloor(c + 1, r)) pushRun(runs.east, c + 1, r);
      }
    }
    const emitRuns = (m, fn) => {
      for (const [fixed, vals] of m) {
        vals.sort((a, b) => a - b);
        let st = vals[0], prev = vals[0];
        for (let i = 1; i <= vals.length; i++) {
          if (i < vals.length && vals[i] === prev + 1) { prev = vals[i]; continue; }
          fn(fixed, st, prev - st + 1);
          if (i < vals.length) st = prev = vals[i];
        }
      }
    };
    emitRuns(runs.north, (r, c0, len) => buildOuterSegment(c0 + len * 0.5, r - T * 0.5, len, true,   0, -1, true));
    emitRuns(runs.south, (r, c0, len) => buildOuterSegment(c0 + len * 0.5, r + T * 0.5, len, true,   0,  1, false));
    emitRuns(runs.west,  (c, r0, len) => buildOuterSegment(c - T * 0.5, r0 + len * 0.5, len, false, -1,  0, true));
    emitRuns(runs.east,  (c, r0, len) => buildOuterSegment(c + T * 0.5, r0 + len * 0.5, len, false,  1,  0, false));

    // 3. Full-height thick interior partition walls with REAL 3D arched doorways & warm sconces!
    const divH = Math.min(1.80, H - 0.42);
    const archGeo = createArchedWallGeo(1.0, divH, T);
    for (const d of map.dividers || []) {
      for (let t = d.from; t < d.to; t++) {
        const isArch = Array.isArray(d.arches) && d.arches.includes(t);
        const hasSconce = Array.isArray(d.sconces) && d.sconces.includes(t);
        const alongX = d.type === "row";
        const seg = new THREE.Group();
        if (isArch) {
          const m = new THREE.Mesh(archGeo, this.matPlaster);
          m.castShadow = true; m.receiveShadow = true;
          if (!alongX) { m.rotation.y = -Math.PI * 0.5; m.position.set(d.at, 0, t); }
          else         { m.position.set(t, 0, d.at); }
          seg.add(m);
        } else {
          const m = new THREE.Mesh(new THREE.BoxGeometry(alongX ? 1.02 : T, divH, alongX ? T : 1.02), this.matPlaster);
          m.position.set(alongX ? t + 0.5 : d.at, divH * 0.5, alongX ? d.at : t + 0.5);
          m.castShadow = true; m.receiveShadow = true;
          seg.add(m);
          const bs = new THREE.Mesh(new THREE.BoxGeometry(alongX ? 1.02 : T + 0.03, 0.11, alongX ? T + 0.03 : 1.02), this.matBaseboard);
          bs.position.set(alongX ? t + 0.5 : d.at, 0.055, alongX ? d.at : t + 0.5);
          seg.add(bs);
        }
        // Continuous crisp flat cream top wall cap
        const cap = new THREE.Mesh(new THREE.BoxGeometry(alongX ? 1.04 : T + 0.02, 0.045, alongX ? T + 0.02 : 1.04), this.matWallCap);
        cap.position.set(alongX ? t + 0.5 : d.at, divH + 0.022, alongX ? d.at : t + 0.5);
        seg.add(cap);

        if (hasSconce && !isArch) {
          const sc1 = createWallSconce(this.matBrass, this.matGlow);
          if (alongX) { sc1.position.set(t + 0.5, 1.55, d.at + T * 0.52); }
          else        { sc1.position.set(d.at + T * 0.52, 1.55, t + 0.5); sc1.rotation.y = Math.PI * 0.5; }
          seg.add(sc1);
        }
        this.mapGroup.add(seg);
      }
    }

    // 3b. Framed Islamic geometric & botanical art across Home, Cafe & Shop walls (zero text, zero faces!)
    if (map.id === "home") {
      for (const [ax, ay, az, ry] of [
        [1.02, 1.46, 3.0, Math.PI * 0.5],   // Bedroom west wall
        [3.1,  1.42, 6.14, 0],              // Living Room north divider wall
        [1.02, 1.46, 8.2, Math.PI * 0.5],   // Living Room west wall above credenza
        [10.8, 1.46, 1.04, 0],              // Dining area art
      ]) {
        const art = createFramedArt(this.matWinWood);
        art.position.set(ax, ay, az);
        art.rotation.y = ry;
        this.mapGroup.add(art);
      }
    } else if (map.id === "cafe") {
      for (const [ax, ay, az, ry] of [
        [1.02, 1.48, 6.2, Math.PI * 0.5],
        [4.5,  1.48, 1.04, 0],
      ]) {
        const art = createFramedArt(this.matWinWood);
        art.position.set(ax, ay, az);
        art.rotation.y = ry;
        this.mapGroup.add(art);
      }
    } else if (map.id === "shop") {
      for (const [ax, ay, az, ry] of [
        [1.02, 1.48, 3.5, Math.PI * 0.5],
        [6.5,  1.48, 1.04, 0],
      ]) {
        const art = createFramedArt(this.matWinWood);
        art.position.set(ax, ay, az);
        art.rotation.y = ry;
        this.mapGroup.add(art);
      }
    }

    // 4. Warm golden interior point lights (dining pendant, living room, prayer room)
    if (map.id === "home") {
      for (const [lx, ly, lz, inten] of [
        [9.0, 2.2, 3.8, 2.6],   // Dining chandelier glow
        [3.2, 1.9, 8.2, 2.2],   // Living room warm glow
        [10.2, 1.5, 7.8, 2.0],  // Prayer nook brass lantern glow
        [2.5, 1.6, 2.5, 1.9]    // Bedroom bedside lamp glow
      ]) {
        const pl = new THREE.PointLight(0xffcb78, inten, 8.0, 1.5);
        pl.position.set(lx, ly, lz);
        this.mapGroup.add(pl);
      }
    } else if (map.id === "cafe" || map.id === "shop" || map.id === "mosque") {
      const lights = map.id === "cafe"
        ? [[4.5, 2.1, 5.2, 2.4], [8.5, 2.1, 2.5, 2.0], [11.0, 1.8, 6.5, 1.8]]
        : map.id === "shop"
        ? [[4.5, 2.1, 3.5, 2.4], [8.5, 2.1, 4.5, 2.2], [4.5, 1.9, 8.0, 1.6]]
        : [[6.0, 2.5, 4.0, 2.8], [3.0, 2.2, 3.5, 1.8], [9.5, 2.2, 3.5, 1.8]];
      for (const [lx, ly, lz, inten] of lights) {
        const pl = new THREE.PointLight(0xffcc7e, inten, 8.5, 1.5);
        pl.position.set(lx, ly, lz);
        this.mapGroup.add(pl);
      }
    }

    // 5. Decorate grid overlay (hidden until decorateMode === true)
    const gridHelper = new THREE.Group();
    const gMat = new THREE.LineBasicMaterial({ color: 0xf0c65c, transparent: true, opacity: 0.35 });
    const pts = [];
    for (let r = 1; r < map.rows; r++) for (let c = 1; c < map.cols; c++) {
      if (!isFloor(c, r)) continue;
      pts.push(c, 0.025, r, c + 1, 0.025, r, c + 1, 0.025, r, c + 1, 0.025, r + 1);
    }
    const gg = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    gridHelper.add(new THREE.LineSegments(gg, gMat));
    gridHelper.visible = false;
    this.decorGrid = gridHelper;
    this.mapGroup.add(gridHelper);
  }

  _syncObjects(map, selectedUid) {
    const activeUids = new Set();
    for (const obj of map.objects) {
      if (obj.type.startsWith("door_")) {
        activeUids.add(obj.uid);
        if (!this.objMeshes.has(obj.uid)) {
          const w = obj.w || 1, h = obj.h || 1;
          const g = new THREE.Group();
          const pad = new THREE.Mesh(
            new THREE.PlaneGeometry(w * 0.78, h * 0.78),
            new THREE.MeshBasicMaterial({ color: obj.type === "door_out" ? 0xe0ba66 : 0x2eb280, transparent: true, opacity: 0.42, side: THREE.DoubleSide })
          );
          pad.rotation.x = -Math.PI / 2;
          pad.position.set(obj.col + w * 0.5, 0.025, obj.row + h * 0.5);
          g.add(pad);
          this.objGroup.add(g);
          this.objMeshes.set(obj.uid, { group: g, sig: "door" });
        }
        continue;
      }

      activeUids.add(obj.uid);
      const sig = [obj.type, obj.col, obj.row, obj.w || 1, obj.h || 1, obj.dir || "se", obj.color || ""].join("|");
      const existing = this.objMeshes.get(obj.uid);
      if (existing && existing.sig === sig) continue;

      if (existing) {
        this.objGroup.remove(existing.group);
        this.objMeshes.delete(obj.uid);
      }

      const container = new THREE.Group();
      const w = obj.w || 1, h = obj.h || 1;
      container.position.set(obj.col + w * 0.5, obj.hanging ? 2.35 : 0, obj.row + h * 0.5);

      // Map logical facing ("se", "sw", "ne", "nw") to exact Y rotation!
      // In Blender our models have front at +Y -> glTF -Z -> rotation.y = Math.PI faces +Z (+row)!
      const dirRot = {
        se: Math.PI,            // Back against -Z (row-min wall), front facing +Z (+row)
        sw: -Math.PI * 0.5,     // Back against -X (col-min wall), front facing +X (+col)
        nw: 0,                  // Back against +Z, front facing -Z (-row)
        ne: Math.PI * 0.5       // Back against +X, front facing -X (-col)
      };
      // Special natural wall alignment for objects placed flush against left wall (col=1)
      let yaw = dirRot[obj.dir || "se"] ?? Math.PI;
      if (obj.rotY !== undefined) yaw = obj.rotY;
      container.rotation.y = yaw;

      if (!obj.walkable && !obj.hanging) {
        const aoMesh = new THREE.Mesh(
          new THREE.PlaneGeometry(w * 1.18, h * 1.18),
          new THREE.MeshBasicMaterial({ map: createContactShadowTex(), transparent: true, depthWrite: false })
        );
        aoMesh.rotation.x = -Math.PI / 2;
        aoMesh.position.y = 0.008;
        container.add(aoMesh);
      }
      this.objGroup.add(container);
      this.objMeshes.set(obj.uid, { group: container, sig });

      if (obj.type === "kilim_rug") {
        const rx = w >= h ? 1 : (w / h);
        const ry = h >= w ? 1 : (h / w);
        const rugTex = getV9Texture("rug", rx, ry);
        const rugMat = new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.88 });
        const rugMesh = new THREE.Mesh(new THREE.BoxGeometry(w * 0.95, 0.022, h * 0.95), rugMat);
        rugMesh.position.y = 0.011;
        rugMesh.receiveShadow = true;
        container.add(rugMesh);
        // Subtle cream woven end fringes
        const fringeMat = new THREE.MeshStandardMaterial({ color: 0xeee4d0, roughness: 0.92 });
        for (const sgn of [-1, 1]) {
          const fr = new THREE.Mesh(new THREE.BoxGeometry(w * 0.93, 0.012, 0.08), fringeMat);
          fr.position.set(0, 0.007, sgn * (h * 0.475 + 0.035));
          fr.receiveShadow = true;
          container.add(fr);
        }
      } else if (AVAILABLE_GLBS.has(GLB_ALIAS[obj.type] || obj.type)) {
        const glbKey = GLB_ALIAS[obj.type] || obj.type;
        loadFurnitureTemplate(glbKey).then(tpl => {
          if (!tpl || this.objMeshes.get(obj.uid)?.group !== container) return;
          const inst = tpl.clone(true);
          if (obj.type === "kilim_rug") {
            inst.scale.set(w * 0.96, 1, h * 0.96);
          }
          // Apply custom user recolor on recolorable home objects
          if (obj.recolorable && obj.color && obj.color !== "#1f6f58" && obj.color !== "#6a8e79") {
            const cTint = new THREE.Color(obj.color);
            inst.traverse(n => {
              if (n.isMesh && n.material && (n.material.name.includes("Emerald") || n.material.name.includes("Cobalt"))) {
                n.material = n.material.clone();
                n.material.color.copy(cTint);
              }
            });
          }
          container.add(inst);
        });
      } else {
        container.add(createFallbackMesh(obj));
      }
    }

    // Remove deleted / previous-map objects
    for (const [uid, rec] of this.objMeshes) {
      if (!activeUids.has(uid)) {
        this.objGroup.remove(rec.group);
        this.objMeshes.delete(uid);
      }
    }
  }

  _applyCharAppearance(rec, gender, toneId, outfit, npcMeta) {
    const toneObj = SKIN_TONES.find(s => s.id === toneId) || SKIN_TONES[2];
    if (rec.mats.MatSkin && toneObj) rec.mats.MatSkin.color.set(toneObj.skin).lerp(new THREE.Color(0xffffff), 0.74);
    if (rec.mats.MatHands && toneObj) rec.mats.MatHands.color.set(toneObj.skin).lerp(new THREE.Color(0xffffff), 0.30);
    if (rec.mats.MatFaceSkin && toneObj) {
      rec.mats.MatFaceSkin.color.set(toneObj.skin).lerp(new THREE.Color(0xffffff), 0.48);
    }
    if (rec.mats.MatFace && toneObj) {
      rec.mats.MatFace.color.set(toneObj.skin).lerp(new THREE.Color(0xffffff), 0.55);
    }
    if (rec.mats.MatHead && outfit?.headColor) rec.mats.MatHead.color.set(outfit.headColor);
    if (rec.mats.MatMain && outfit?.mainColor) rec.mats.MatMain.color.set(outfit.mainColor);
    if (rec.mats.MatOuter && outfit?.outerColor) rec.mats.MatOuter.color.set(outfit.outerColor);
    if (rec.mats.MatShoes && outfit?.shoesColor) rec.mats.MatShoes.color.set(outfit.shoesColor);
    if (rec.mats.MatAccent) {
      const accHex = outfit?.outer && outfit.outer !== "none" && outfit.outerColor ? outfit.outerColor : (outfit?.headColor || "#8b6d4a");
      rec.mats.MatAccent.color.set(accHex).multiplyScalar(0.82);
    }
    const p = rec.parts || {};
    const hasOuter = Boolean(outfit?.outer && outfit.outer !== "none");
    if (p.OuterPanelL) p.OuterPanelL.visible = hasOuter;
    if (p.OuterPanelR) p.OuterPanelR.visible = hasOuter;
    if (p.OuterCardigan) p.OuterCardigan.visible = hasOuter;
    const hasGlass = outfit?.acc === "glasses";
    if (p.GlassL) p.GlassL.visible = hasGlass;
    if (p.GlassR) p.GlassR.visible = hasGlass;
    if (p.GlassBridge) p.GlassBridge.visible = hasGlass;
    if (p.Glasses) p.Glasses.visible = hasGlass;
    if (gender === "male") {
      if (p.MaleKufi) p.MaleKufi.visible = Boolean(outfit?.head && outfit.head !== "none");
      const hasBeard = Boolean(npcMeta?.beard && npcMeta.beard !== "none");
      if (p.MaleBeard) p.MaleBeard.visible = hasBeard;
      const isSilver = npcMeta?.beard === "silver" || npcMeta?.age === "elder";
      if (rec.mats.MatBeard) rec.mats.MatBeard.color.set(isSilver ? "#c8c6c2" : "#221a16");
      if (rec.mats.MatHair)  rec.mats.MatHair.color.set(isSilver ? "#c8c6c2" : (toneObj?.hair || "#1d1613"));
    }
    // Scale neighborhood kids gracefully (~0.78 height)
    const hVar = npcMeta?.id ? (0.96 + ((npcMeta.id.charCodeAt(0) + npcMeta.id.length) % 9) * 0.011) : 1.0;
    const sc = npcMeta?.age === "kid" ? 0.88 : (hVar * 1.16);
    rec.root.scale.set(sc, sc, sc);
  }

  _updateCharacterAnim(rec, dt, isWalking) {
    const want = isWalking ? "Walk" : "Idle";
    if (rec.activeAnim !== want && rec.actions[want]) {
      const prev = rec.actions[rec.activeAnim];
      const next = rec.actions[want];
      if (prev) prev.fadeOut(0.18);
      next.reset().fadeIn(0.18).play();
      rec.activeAnim = want;
    }
    rec.mixer.update(dt);
    // Natural periodic eye blink on VRoid Face morphTarget
    const fm = rec.parts && (rec.parts.Face || rec.parts["Face.baked"] || Object.values(rec.parts).find(m => m.morphTargetDictionary && m.morphTargetDictionary.Blink !== undefined));
    if (fm && fm.morphTargetInfluences && fm.morphTargetDictionary.Blink !== undefined) {
      rec._blinkT = (rec._blinkT || (Math.random() * 3.5)) + dt;
      const bi = fm.morphTargetDictionary.Blink;
      const cycle = rec._blinkT % 4.2;
      fm.morphTargetInfluences[bi] = (cycle > 3.98 && cycle < 4.14) ? Math.sin(((cycle - 3.98) / 0.16) * Math.PI) : 0;
    }
  }

  _dirToYaw(dir) {
    // Blender +Y front -> glTF -Z; yaw = -0.75*PI faces (+X, +Z) directly toward Sims camera!
    if (dir === "se") return -Math.PI * 0.75;
    if (dir === "sw") return  Math.PI * 0.75;
    if (dir === "ne") return -Math.PI * 0.25;
    if (dir === "nw") return  Math.PI * 0.25;
    return -Math.PI * 0.75;
  }

  render(state, map, npcs, critters, tFn) {
    const now = performance.now();
    const dt = Math.min(0.05, (now - this.lastTime) / 1000 || 0.016);
    this.lastTime = now;

    if (this.currentMapId !== map.id) {
      this._buildMapGeometry(map);
      this._camInit = false;
    }
    if (this.decorGrid) this.decorGrid.visible = Boolean(state.decorateMode && map.id === "home");

    this._syncObjects(map, state.selectedDecorUid);

    // Sync Player 3D Character
    const wantGender = state.gender === "male" ? "male" : "female";
    if (this.playerGender !== wantGender) {
      if (this.playerChar) this.charGroup.remove(this.playerChar.root);
      this.playerChar = null;
      this.playerGender = wantGender;
      createCharacterInstance(wantGender).then(rec => {
        if (!rec || this.playerGender !== wantGender) return;
        this.playerChar = rec;
        this.charGroup.add(rec.root);
      });
    }
    if (this.playerChar) {
      this.playerChar.root.position.set(state.player.col, 0, state.player.row);
      this.playerChar.root.rotation.y = this._dirToYaw(state.player.dir);
      this._applyCharAppearance(this.playerChar, wantGender, state.tone, state.outfit);
      this._updateCharacterAnim(this.playerChar, dt, state.player.pose === "walk");
    }

    // Floating spinning green Sims plumbob above player
    if (this.plumbob) {
      this.plumbob.position.set(state.player.col, 2.34 + Math.sin(now * 0.0032) * 0.06, state.player.row);
      this.plumbob.rotation.y = now * 0.0018;
    }

    // Sync NPC 3D Characters on current map
    const activeNpcs = new Set();
    for (const npc of npcs) {
      activeNpcs.add(npc.id);
      let rec = this.npcChars.get(npc.id);
      if (!rec) {
        rec = { loading: true };
        this.npcChars.set(npc.id, rec);
        createCharacterInstance(npc.gender).then(inst => {
          if (!inst || !this.npcChars.has(npc.id)) return;
          this.npcChars.set(npc.id, inst);
          this.charGroup.add(inst.root);
        });
      }
      if (rec && rec.root) {
        rec.root.position.set(npc.col, 0, npc.row);
        rec.root.rotation.y = this._dirToYaw(npc.dir || "se");
        this._applyCharAppearance(rec, npc.gender, npc.tone, npc.outfit, npc);
        this._updateCharacterAnim(rec, dt, npc.pose === "walk");
      }
    }
    for (const [id, rec] of this.npcChars) {
      if (!activeNpcs.has(id)) {
        if (rec.root) this.charGroup.remove(rec.root);
        this.npcChars.delete(id);
      }
    }

    // Walk target ripple ring
    if (state.walkTarget) {
      this.walkRing.visible = true;
      this.walkRing.position.set(state.walkTarget.col, 0.03, state.walkTarget.row);
      const s = 0.85 + Math.sin(now * 0.008) * 0.18;
      this.walkRing.scale.set(s, s, s);
    } else {
      this.walkRing.visible = false;
    }

    // Prayer-time sunlight atmosphere
    const prayer = PRAYER_TIMES[state.prayerIdx] || PRAYER_TIMES[1];
    const isNight = prayer.lantern > 0.6;
    const isSunset = prayer.lantern > 0.25 && !isNight;
    this.sunLight.intensity = isNight ? 0.55 : (isSunset ? 1.85 : 2.65);
    this.sunLight.color.setHex(isNight ? 0x8ea8d6 : (isSunset ? 0xffb978 : 0xfff1d6));
    this.hemiLight.intensity = isNight ? 0.44 : 0.74;

    // Smooth camera orbit, zoom, pan & player follow!
    this.yaw += (this.targetYaw - this.yaw) * 0.14;
    const b = this.getMapBounds(map);
    const baseZoom = map.indoor ? 1.0 : 0.85;
    this.zoom = this.userZoom !== null ? Math.min(5.50, Math.max(0.50, this.userZoom)) : baseZoom;

    // Default indoor distance fills the 390x844 phone portrait screen richly like the Sims concept!
    const indoorPortraitDist = map.id === "home" ? 27.6 : (map.id === "mosque" ? 25.2 : (map.id === "cafe" ? 22.8 : 22.0));
    const baseDist = map.indoor
      ? (this.width < 500 ? indoorPortraitDist : 19.5)
      : (this.width < 500 ? 29.5 : 25.0);
    this.camDist = baseDist / this.zoom;

    const panScale = 0.024;
    let tx = map.indoor
      ? (map.id === "home" ? (state.player.col * 0.12 + (b.cx - 0.25) * 0.88) : (state.player.col * 0.22 + b.cx * 0.78))
      : state.player.col;
    let tz = map.indoor
      ? (map.id === "home" ? (state.player.row * 0.12 + (b.cz - 0.35) * 0.88) : (state.player.row * 0.22 + b.cz * 0.78))
      : (state.player.row - 1.8);
    if (this._qaCam) { tx = this._qaCam.col; tz = this._qaCam.row; }
    else {
      // Pan along screen-projected camera right & forward axes
      const cosY = Math.cos(this.yaw), sinY = Math.sin(this.yaw);
      tx += (this.panOffsetX * cosY + this.panOffsetY * sinY) * panScale;
      tz += (-this.panOffsetX * sinY + this.panOffsetY * cosY) * panScale;
    }

    if (!this._camInit) {
      this.lookTarget.set(tx, 0.55, tz);
      this._camInit = true;
    } else {
      this.lookTarget.x += (tx - this.lookTarget.x) * 0.14;
      this.lookTarget.z += (tz - this.lookTarget.z) * 0.14;
      this.lookTarget.y = this.zoom > 2.0 ? 0.95 : 0.55;
    }

    const elev = map.indoor ? 0.84 : 0.74; // Steeper Sims architectural portrait elevation filling 390x844!
    const horiz = Math.cos(elev) * this.camDist;
    const vert  = Math.sin(elev) * this.camDist;
    const cx = this.lookTarget.x + Math.sin(this.yaw) * horiz;
    const cz = this.lookTarget.z + Math.cos(this.yaw) * horiz;
    this.camera.position.set(cx, this.lookTarget.y + vert, cz);
    this.camera.lookAt(this.lookTarget);

    // Keep shadow frustum centered on look target
    this.sunLight.position.set(this.lookTarget.x - 10, 21, this.lookTarget.z + 8);
    this.sunLight.target.position.copy(this.lookTarget);

    // Real-time Sims Auto-Cutaway: lower any exterior wall facing toward the camera!
    const toCamX = Math.sin(this.yaw), toCamZ = Math.cos(this.yaw);
    for (const w of this.outerWallUnits) {
      const facingCam = (w.nx * toCamX + w.nz * toCamZ) > 0.12;
      w.full.visible = !facingCam;
      w.low.visible  = facingCam;
    }

    this.renderer.render(this.scene, this.camera);
  }
}
