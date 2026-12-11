// @ts-nocheck
/* Innerve 11 — Infinity Castle (無限城) v2.
   Scroll-driven Three.js flythrough, with a shared route for the camera and scenery.
   The scroll driver (lib/scroll/driver.ts) pins #castle and writes window.CASTLE.progress (0..1).
   This renders, fires biwa "shifts" that rearrange the castle, and emits
   `castle-moon` / `castle-night` / `castle-gates` / `castle-shift` events
   consumed by the React HUD (components/sections/castle/InfinityCastle.tsx). */
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { gsap } from "gsap";
import { BEND_Z, distanceToRide, ENTRANCE_Z, EXIT_Z, EYE_HEIGHT, routeFraction, routePoint, turnAngle } from "./route";
import {
  CASTLE_FLOOR_A,
  NIGHT_GATES,
} from "../../data/timelineCastle";
import {
  canvasTex,
  drawPlaque,
  drawShoji,
  drawTatami,
  drawWood,
} from "./textures";

export function startCastle(host: HTMLCanvasElement): (() => void) | undefined {
  let disposed = false;
  let rafId = 0;

  const state = (window.CASTLE = window.CASTLE || { progress: 0 });
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobile = innerWidth < 700;
  const level = () => (window.SFX && window.SFX.level ? window.SFX.level() : 0);

  const attributes: WebGLContextAttributes = { antialias: !mobile, powerPreference: "high-performance" };
  const context = host.getContext("webgl2", attributes) ?? host.getContext("webgl", attributes);
  if (!context) return;
  const renderer = new THREE.WebGLRenderer({ canvas: host, context, ...attributes });
  const DPR_MAX = Math.min(devicePixelRatio, mobile ? 1.25 : 1.5);
  let dpr = DPR_MAX;
  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#0b0407");
  scene.fog = new THREE.FogExp2("#12060b", 0.026);
  const camera = new THREE.PerspectiveCamera(64, 1, 0.1, 500);

  state.info = renderer.info;
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.56, 0.45, 0.55);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  /* ---------- textures ---------- */
  const drawWallPanel = (context, width, height) => drawShoji(context, width, height, true);
  const shojiTex = canvasTex(256, 384, drawWallPanel);
  const shaftBays = 20;
  const shaftPaper = canvasTex(256, 384, drawWallPanel, [2, shaftBays]);
  const woodTex = canvasTex(256, 256, drawWood, [1, 8]);
  const tatamiTex = canvasTex(128, 256, drawTatami);

  /* ---------- materials ---------- */
  // Lambert keeps per-pixel cost low; everything static is merged below into a few draw calls
  const M = {
    // Keep the flat gold under the bloom threshold so the paper stays crisp.
    shoji: new THREE.MeshBasicMaterial({ map: shojiTex, side: THREE.DoubleSide }),
    shaftWall: new THREE.MeshBasicMaterial({ map: shaftPaper }),
    wood: new THREE.MeshLambertMaterial({ map: woodTex }),
    beam: new THREE.MeshLambertMaterial({ color: "#1d1808" }),
    gold: new THREE.MeshLambertMaterial({ color: "#8e6d0a", emissive: new THREE.Color("#3a2c00") }),
    tatami: new THREE.MeshLambertMaterial({ map: tatamiTex }),
    lantern: new THREE.MeshLambertMaterial({ color: "#d99b38", emissive: new THREE.Color("#e09f1f"), emissiveIntensity: 2.15 }),
  };
  // floating rooms/stairs (instanced only) dissolve as they near the lens, so a tumbling block never fills the view
  [M.shoji, M.wood, M.tatami, M.beam, M.gold].forEach((mat) => {
    mat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader
        .replace("void main() {", "#ifdef USE_INSTANCING\nvarying float vNearD;\n#endif\nvoid main() {")
        .replace("#include <project_vertex>", "#include <project_vertex>\n#ifdef USE_INSTANCING\nvNearD = length(mvPosition.xyz);\n#endif");
      sh.fragmentShader = sh.fragmentShader.replace(
        "void main() {",
        "#ifdef USE_INSTANCING\nvarying float vNearD;\n#endif\nvoid main() {\n#ifdef USE_INSTANCING\n{ float fa = smoothstep(5.0, 15.0, vNearD); float dn = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); if (fa < dn) discard; }\n#endif"
      );
    };
  });
  scene.add(new THREE.HemisphereLight("#ffda6a", "#1a1506", 0.6));
  const camLight = new THREE.PointLight("#ffe28a", 5.5, 22, 1.6);
  scene.add(camLight);

  const box = (w, h, d, mat) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  const lanternGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.62, 10);
  const lantern = (x, y, z, parent) => {
    const l = new THREE.Mesh(lanternGeo, M.lantern);
    l.position.set(x, y, z);
    parent.add(l);
  };

  /* ---------- architecture ---------- */
  const world = new THREE.Group();
  scene.add(world);
  const lip = BEND_Z + 3;
  const floor = box(6, 0.4, 10 - lip, M.wood);
  floor.position.set(0, CASTLE_FLOOR_A, (10 + lip) / 2);
  world.add(floor);

  // Build the shaft in corridor coordinates, then tip the whole frame down.
  const shaft = new THREE.Group();
  shaft.rotation.x = -Math.PI / 2;
  shaft.position.copy(routePoint(0, 0, EXIT_Z));
  shaft.translateZ(-EXIT_Z);
  world.add(shaft);

  {
    const fy = CASTLE_FLOOR_A;
    for (let z = 8, i = 0; z > lip; z -= 10, i++) {
      [-3.1, 3.1].forEach((x) => {
        const p = box(0.45, 6.4, 0.45, M.beam);
        p.position.set(x, fy + 3, z);
        world.add(p);
      });
      const lin = box(7.4, 0.45, 0.55, M.gold);
      lin.position.set(0, fy + 6.1, z);
      world.add(lin);
      const lin2 = box(6.8, 0.25, 0.4, M.beam);
      lin2.position.set(0, fy + 5.5, z);
      world.add(lin2);
      for (const side of [-1, 1]) {
        lantern(-side * 2.4, fy + 4.8, z - 5, world);
      }
    }
  }

  // Four inward-facing sheets meet at the corners. The paper lattice repeats
  // along each sheet, so the walls stay continuous between the timber frames.
  {
    const width = 9;
    const half = width / 2;
    const top = BEND_Z + CASTLE_FLOOR_A + 0.2 - EYE_HEIGHT;
    const bottom = -222;
    const length = top - bottom;
    const middle = (top + bottom) / 2;
    const addCorridorPanel = (side: number, startZ: number, endZ: number) => {
      const panelLength = startZ - endZ;
      const panelGeometry = new THREE.PlaneGeometry(5.4, panelLength);
      const uv = panelGeometry.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        uv.setY(i, uv.getY(i) * panelLength / length);
      }
      panelGeometry.rotateZ(-Math.PI / 2);
      panelGeometry.rotateY(-side * Math.PI / 2);
      const panel = new THREE.Mesh(panelGeometry, M.shaftWall);
      panel.position.set(side * 3.1, CASTLE_FLOOR_A + 2.75, (startZ + endZ) / 2);
      world.add(panel);
    };

    // Stagger the entrance panels from left to right until the second date marker.
    const secondGateZ = NIGHT_GATES[1].z;
    const panelSpacing = 14;
    const panelDepth = 9;
    for (let z = 10, side = -1; z > secondGateZ; z -= panelSpacing, side *= -1) {
      addCorridorPanel(side, z, Math.max(secondGateZ, z - panelDepth));
    }

    for (const side of [-1, 1]) {
      addCorridorPanel(side, secondGateZ, lip);
    }

    const wall = new THREE.PlaneGeometry(width, length);
    wall.rotateX(-Math.PI / 2);
    wall.translate(0, -half, 0);
    for (let side = 0; side < 4; side++) {
      const panel = new THREE.Mesh(wall, M.shaftWall);
      panel.rotation.z = side * Math.PI / 2;
      panel.position.set(0, EYE_HEIGHT, middle);
      shaft.add(panel);
    }

    const timber = 0.22;
    const edge = half - timber / 2;
    for (const x of [-edge, edge]) {
      for (const y of [-edge, edge]) {
        const post = box(timber, timber, length, M.beam);
        post.position.set(x, EYE_HEIGHT + y, middle);
        shaft.add(post);
      }
    }

    const span = width - 2 * timber;
    for (let bay = 0; bay <= shaftBays; bay++) {
      const z = top - length * bay / shaftBays;
      for (const offset of [-edge, edge]) {
        const across = box(span, timber, 0.32, M.beam);
        across.position.set(0, EYE_HEIGHT + offset, z);
        shaft.add(across);
        const upright = box(timber, span, 0.32, M.beam);
        upright.position.set(offset, EYE_HEIGHT, z);
        shaft.add(upright);
      }
      if (bay === 0) {
        for (const x of [-2.6, 2.6]) lantern(x, EYE_HEIGHT + half - 0.5, z, shaft);
      } else if (bay % 2 === 1) {
        const side = bay % 4 === 1 ? 1 : -1;
        lantern(side * (half - 0.4), EYE_HEIGHT + side * 1.8, z, shaft);
      }
    }
  }
  // Two lights mark the edge. The space below is open for the descent.
  for (const x of [-2.8, 2.8]) {
    const post = box(0.28, 1.2, 0.28, M.beam);
    post.position.set(x, CASTLE_FLOOR_A + 0.66, lip + 0.3);
    world.add(post);
    lantern(x, CASTLE_FLOOR_A + 1.55, lip + 0.3, world);
  }

  /* ---------- bake the static architecture: one draw call per material ---------- */
  {
    world.updateMatrixWorld(true);
    const byMat = new Map();
    world.traverse((o) => {
      if (!o.isMesh) return;
      const g = o.geometry.clone();
      g.applyMatrix4(o.matrixWorld);
      if (!byMat.has(o.material)) byMat.set(o.material, []);
      byMat.get(o.material).push(g);
    });
    world.clear();
    byMat.forEach((geos, mat) => world.add(new THREE.Mesh(mergeGeometries(geos, false), mat)));
  }

  /* ---------- floating rooms in every orientation (instanced) ----------
     Rooms never sit inside the camera tube (rejection-sampled against the flight path) and the
     "shift" re-places them with a smooth tween instead of popping them in and out. */
  const rooms = new THREE.Group();
  scene.add(rooms);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const roomMats = [M.shoji, M.wood, M.tatami, M.beam, M.gold];
  const perMat = mobile ? 22 : 44;
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const instanced = [];
  const dummy = new THREE.Object3D();
  // keep floating rooms clear of the timeline gate plaques
  const anchors = NIGHT_GATES.map((n) => routePoint(0, n.fy + 4.35, n.z));
  const clearOfDemons = (wx, wy, wz, radius) => {
    const need = radius + 8;
    for (const a of anchors) {
      const dx = a.x - wx;
      const dy = a.y - wy;
      const dz = a.z - wz;
      if (dx * dx + dy * dy + dz * dz < need * need) return false;
    }
    return true;
  };
  // the right-hand side of the terminal approach (final doors at z=-208):
  // keep big room faces out of the end view's right half so only the authored
  // doors and corridor remain there. Front (doors) and left side untouched.
  const endClearance = new THREE.Box3().setFromPoints([
    routePoint(2, CASTLE_FLOOR_A - 5.8, -186),
    routePoint(16, CASTLE_FLOOR_A + 12.2, -224),
  ]);
  const clearancePoint = new THREE.Vector3();
  const clearOfEnd = (wx, wy, wz, radius) => {
    return endClearance.distanceToPoint(clearancePoint.set(wx, wy, wz)) >= radius;
  };
  // oriented-box overlap (SAT, Gottschalk): true when the two boxes interpenetrate
  const qAxes = (q) => {
    const x = q.x, y = q.y, z = q.z, w = q.w;
    const x2 = x + x, y2 = y + y, z2 = z + z;
    const xx = x * x2, xy = x * y2, xz = x * z2;
    const yy = y * y2, yz = y * z2, zz = z * z2;
    const wx2 = w * x2, wy2 = w * y2, wz2 = w * z2;
    return [
      [1 - (yy + zz), xy - wz2, xz + wy2],
      [xy + wz2, 1 - (xx + zz), yz - wx2],
      [xz - wy2, yz + wx2, 1 - (xx + yy)],
    ];
  };
  const obbOverlap = (aA, eA, aB, eB, t) => {
    const R = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    const AR = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      R[i][j] = aA[i][0] * aB[j][0] + aA[i][1] * aB[j][1] + aA[i][2] * aB[j][2];
      AR[i][j] = Math.abs(R[i][j]) + 1e-6;
    }
    const tA = [
      t[0] * aA[0][0] + t[1] * aA[0][1] + t[2] * aA[0][2],
      t[0] * aA[1][0] + t[1] * aA[1][1] + t[2] * aA[1][2],
      t[0] * aA[2][0] + t[1] * aA[2][1] + t[2] * aA[2][2],
    ];
    for (let i = 0; i < 3; i++) {
      if (Math.abs(tA[i]) > eA[i] + eB[0] * AR[i][0] + eB[1] * AR[i][1] + eB[2] * AR[i][2]) return false;
    }
    for (let j = 0; j < 3; j++) {
      const tB = tA[0] * R[0][j] + tA[1] * R[1][j] + tA[2] * R[2][j];
      if (Math.abs(tB) > eB[j] + eA[0] * AR[0][j] + eA[1] * AR[1][j] + eA[2] * AR[2][j]) return false;
    }
    for (let i = 0; i < 3; i++) {
      const i1 = (i + 1) % 3, i2 = (i + 2) % 3;
      for (let j = 0; j < 3; j++) {
        const j1 = (j + 1) % 3, j2 = (j + 2) % 3;
        const val = Math.abs(tA[i2] * R[i1][j] - tA[i1] * R[i2][j]);
        const rhs = eA[i1] * AR[i2][j] + eA[i2] * AR[i1][j] + eB[j1] * AR[i][j2] + eB[j2] * AR[i][j1];
        if (val > rhs) return false;
      }
    }
    return true;
  };
  // near the route, a new room must not interpenetrate an already-placed one
  const clearOfRooms = (px, py, pz, q, s) => {
    const e1 = [s.x / 2, s.y / 2, s.z / 2];
    const r1 = Math.hypot(e1[0], e1[1], e1[2]);
    let a1 = null;
    for (const inst of instanced) {
      if (!inst.userData.scaled) continue;
      const cur = inst.userData.cur;
      for (let i = 0; i < cur.length; i++) {
        const c = cur[i];
        if (!c || c.s.x === 0) continue;
        const e2 = [c.s.x / 2, c.s.y / 2, c.s.z / 2];
        const r2 = Math.hypot(e2[0], e2[1], e2[2]);
        const tx = c.p.x - px;
        const ty = c.p.y - py;
        const tz = c.p.z - pz;
        if (Math.hypot(tx, ty, tz) > r1 + r2) continue;
        if (!a1) a1 = qAxes(q);
        if (obbOverlap(a1, e1, qAxes(c.q), e2, [tx, ty, tz])) return false;
      }
    }
    return true;
  };
  // a biwa shift glides rooms to new slots: the glide path must not sweep
  // through the camera corridor or across a character
  const clearGlide = (fromSlot, t, bound) => {
    const dwx = t.p.x - fromSlot.p.x;
    const dwy = t.p.y - fromSlot.p.y;
    const dwz = t.p.z - fromSlot.p.z;
    const length = Math.hypot(dwx, dwy, dwz);
    const steps = Math.max(1, Math.ceil(length / 6));
    // Each midpoint covers half a step on either side, including between samples.
    const fBound = Math.max(bound, fromSlot.s.length() * 0.5) + length / (2 * steps);
    for (let k = 0; k < steps; k++) {
      const e = (k + 0.5) / steps;
      const x = fromSlot.p.x + dwx * e;
      const y = fromSlot.p.y + dwy * e;
      const z = fromSlot.p.z + dwz * e;
      if (distanceToRide(x, y, z) < fBound + 8) return false;
      if (!clearOfDemons(x, y, z, fBound)) return false;
      if (!clearOfEnd(x, y, z, fBound)) return false;
    }
    return true;
  };
  // per-instance transform: current + target (position, quaternion, scale).
  // fromSlot set (biwa shift): the glide from it must stay clear too; returns
  // null when nothing fits so the caller keeps the room where it is.
  const makeSlot = (scaled, fromSlot = null) => {
    const t = { p: new THREE.Vector3(), q: new THREE.Quaternion(), s: new THREE.Vector3(1, 1, 1) };
    for (let tries = 0; tries < 40; tries++) {
      const ang = rnd(0, Math.PI * 2);
      const r = rnd(12, 70);
      routePoint(Math.cos(ang) * r, rnd(-100, 60), -105 + Math.sin(ang) * r * 1.8, t.p);
      t.q.setFromEuler(
        new THREE.Euler(
          rnd(-0.6, 0.6) + (Math.random() < 0.25 ? Math.PI / 2 : 0),
          rnd(0, Math.PI),
          rnd(-0.6, 0.6) + (Math.random() < 0.2 ? Math.PI : 0)
        )
      );
      if (scaled) t.s.set(rnd(2, 10), rnd(0.4, 7), rnd(2, 12));
      else t.s.set(1, 1, 1);
      const bound = scaled ? t.s.length() * 0.5 : 9.5;
      const { x, y, z } = t.p;
      const dmin = distanceToRide(x, y, z);
      if (dmin < bound + 8) continue;
      if (!clearOfDemons(x, y, z, bound) || !clearOfEnd(x, y, z, bound)) continue;
      if (scaled && dmin < 34 && !clearOfRooms(x, y, z, t.q, t.s)) continue;
      if (fromSlot && !clearGlide(fromSlot, t, bound)) continue;
      return t;
    }
    if (fromSlot) return null;
    t.s.set(0, 0, 0);
    return t; // nowhere safe: leave it out
  };
  const writeSlot = (inst, i, p, q, sc) => {
    dummy.position.copy(p);
    dummy.quaternion.copy(q);
    dummy.scale.copy(sc);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  };
  const addInst = (inst, scaled) => {
    inst.userData.scaled = scaled;
    inst.userData.cur = [];
    inst.userData.from = [];
    inst.userData.to = [];
    instanced.push(inst);
    for (let i = 0; i < inst.count; i++) {
      const t = makeSlot(scaled);
      inst.userData.cur.push(t);
      inst.userData.from.push(null);
      inst.userData.to.push(null);
      writeSlot(inst, i, t.p, t.q, t.s);
    }
    inst.instanceMatrix.needsUpdate = true;
    inst.frustumCulled = false;
    rooms.add(inst);
  };
  roomMats.forEach((mat, k) => addInst(new THREE.InstancedMesh(boxGeo, mat, k === 0 ? perMat * 2 : perMat), true));
  {
    // staircases: one merged flight, instanced
    const steps = [];
    for (let k = 0; k < 10; k++) {
      const g = new THREE.BoxGeometry(2.4, 0.3, 0.9);
      g.translate(0, k * 0.45, -k * 0.8);
      steps.push(g);
    }
    addInst(new THREE.InstancedMesh(mergeGeometries(steps), M.wood, 22), false);
  }

  /* ---------- the final doors ---------- */
  const DOOR_Z = -208;
  const DY = CASTLE_FLOOR_A + 3.2;
  const doorway = new THREE.Group();
  routePoint(0, DY, DOOR_Z, doorway.position);
  doorway.rotation.x = -turnAngle(DOOR_Z);
  scene.add(doorway);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 6.2), new THREE.MeshBasicMaterial({ color: "#ffc310", fog: false, toneMapped: false }));
  glow.position.z = -0.6;
  doorway.add(glow);
  const doorPaper = canvasTex(256, 384, drawShoji);
  const doorMaterial = new THREE.MeshLambertMaterial({
    color: "#b89b4a",
    map: doorPaper,
    emissive: "#e6b22e",
    emissiveMap: doorPaper,
    emissiveIntensity: 0.58,
    side: THREE.DoubleSide,
  });
  const doorL = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 6), doorMaterial);
  doorL.position.x = -1.6;
  doorway.add(doorL);
  const doorR = doorL.clone();
  doorR.position.x = 1.6;
  doorway.add(doorR);
  const df = box(7.4, 0.5, 0.5, M.gold);
  df.position.y = 3.2;
  doorway.add(df);

  /* ---------- suspended timeline boards ---------- */
  const tickerUpdates = [];
  const createTicker = (gate) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 460;
    const context = canvas.getContext("2d");
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    if (!context) return { texture, draw: () => {}, animated: false };

    const rows = [
      { text: gate.what.toUpperCase(), y: 336, font: "800 44px 'Outfit', sans-serif", color: "#efc444" },
      { text: gate.at, y: 404, font: "600 28px 'DM Sans', sans-serif", color: "rgba(255,255,255,.9)" },
    ].filter((row) => row.text);
    const visibleWidth = canvas.width - 128;
    const gap = 96;
    const measuredRows = rows.map((row) => {
      context.font = row.font;
      return { ...row, width: context.measureText(row.text).width };
    });
    const animated = measuredRows.some((row) => row.width > visibleWidth);

    const draw = (elapsed) => {
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.textAlign = "left";
      context.textBaseline = "alphabetic";
      measuredRows.forEach((row) => {
        context.save();
        context.beginPath();
        context.rect(64, row.y - 48, visibleWidth, 58);
        context.clip();
        context.font = row.font;
        context.fillStyle = row.color;

        if (row.width <= visibleWidth) {
          context.fillText(row.text, 64, row.y);
        } else {
          const cycle = row.width + gap;
          let x = 64 - ((elapsed * 92) % cycle);
          while (x < canvas.width - 64) {
            context.fillText(row.text, x, row.y);
            x += cycle;
          }
        }
        context.restore();
      });
      texture.needsUpdate = true;
    };

    draw(0);
    return { texture, draw, animated };
  };

  NIGHT_GATES.forEach((gate) => {
    const board = new THREE.Group();
    routePoint(0, gate.fy + 6, gate.z, board.position);
    board.rotation.x = -turnAngle(gate.z);

    const beam = box(7.4, 0.42, 0.55, M.gold);
    board.add(beam);
    const signFrame = box(6.45, 2.5, 0.2, M.beam);
    signFrame.position.set(0, -1.3, 0);
    board.add(signFrame);
    for (const x of [-2.65, 2.65]) {
      const hanger = box(0.1, 0.95, 0.12, M.gold);
      hanger.position.set(x, -0.5, 0);
      board.add(hanger);
    }

    const plaqueTexture = canvasTex(1024, 460, drawPlaque(gate));
    const plaqueMaterial = new THREE.MeshBasicMaterial({
      map: plaqueTexture,
      side: THREE.DoubleSide,
    });
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(6.15, 2.2), plaqueMaterial);
    plaque.position.set(0, -1.3, 0.111);
    board.add(plaque);

    const ticker = createTicker(gate);
    const tickerMaterial = new THREE.MeshBasicMaterial({
      map: ticker.texture,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const tickerPlane = new THREE.Mesh(new THREE.PlaneGeometry(6.15, 2.2), tickerMaterial);
    tickerPlane.position.set(0, -1.3, 0.116);
    board.add(tickerPlane);
    tickerUpdates.push(ticker);
    scene.add(board);
  });

  const nights = NIGHT_GATES.map((n) => ({ ...n }));
  // where on the scroll (0..1) the camera passes each gate: invert the same easing the camera uses
  const progressAt = (z) => {
    const bu = routeFraction(z);
    let lo = 0;
    let hi = 0.93;
    for (let i = 0; i < 30; i++) {
      const mid = (lo + hi) / 2;
      if (THREE.MathUtils.smoothstep(mid, 0, 0.93) < bu) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  };
  nights.forEach((n) => {
    n.p = progressAt(n.z);
  });
  state.nights = nights.map(({ k, n, day, yr, what, at, p }) => ({ k, n, day, yr, what, at, p }));
  window.dispatchEvent(new CustomEvent("castle-gates", { detail: state.nights }));

  /* ---------- dust ---------- */
  const dustN = mobile ? 700 : 1500;
  const dust = new Float32Array(dustN * 3);
  const mote = new THREE.Vector3();
  for (let i = 0; i < dustN; i++) {
    routePoint(rnd(-24, 24), rnd(-55, 15), rnd(-225, 12), mote).toArray(dust, i * 3);
  }
  const dg = new THREE.BufferGeometry();
  dg.setAttribute("position", new THREE.BufferAttribute(dust, 3));
  const dustMat = new THREE.PointsMaterial({ color: "#ffda6b", size: 0.08, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending });
  scene.add(new THREE.Points(dg, dustMat));

  /* ---------- biwa shifts: the castle rearranges itself ---------- */
  const SHIFTS = nights.map((n) => ({ at: n.p + 0.01, armed: true }));
  let lastShift = 0;
  let shiftKick = 0;
  let shiftRaw = 0; // the kick's target: set to 1 by a shift, decays in real time
  let shiftT = 1; // 0..1 while rooms glide to their new places
  const shift = () => {
    window.SFX && window.SFX.play("biwa");
    instanced.forEach((inst) => {
      const u = inst.userData;
      for (let i = 0; i < inst.count; i++) {
        u.from[i] = { p: u.cur[i].p.clone(), q: u.cur[i].q.clone(), s: u.cur[i].s.clone() };
        const ns = Math.random() < 0.3 ? makeSlot(u.scaled, u.cur[i]) : null;
        const dst = ns || u.cur[i];
        u.to[i] = { p: dst.p.clone(), q: dst.q.clone(), s: dst.s.clone() };
      }
    });
    shiftT = 0;
    shiftRaw = 1;
    window.dispatchEvent(new CustomEvent("castle-shift", { detail: { shaft: 0 } }));
  };
  const glideRooms = (dt) => {
    if (shiftT >= 1) return;
    shiftT = Math.min(1, shiftT + dt / 1.1);
    const e = 1 - Math.pow(1 - shiftT, 3);
    instanced.forEach((inst) => {
      const u = inst.userData;
      for (let i = 0; i < inst.count; i++) {
        const f = u.from[i];
        const t = u.to[i];
        const c = u.cur[i];
        c.p.lerpVectors(f.p, t.p, e);
        c.q.slerpQuaternions(f.q, t.q, e);
        c.s.lerpVectors(f.s, t.s, e);
        writeSlot(inst, i, c.p, c.q, c.s);
      }
      inst.instanceMatrix.needsUpdate = true;
    });
  };

  /* ---------- loop ---------- */
  const resize = () => {
    const w = host.clientWidth || innerWidth;
    const h = host.clientHeight || innerHeight;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  const sizes = new ResizeObserver(resize);
  sizes.observe(host);

  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  const onPointer = (e) => {
    mouse.x = e.clientX / innerWidth - 0.5;
    mouse.y = e.clientY / innerHeight - 0.5;
  };
  addEventListener("pointermove", onPointer);
  let pendingMoon = -1;
  let pendingAt = 0;
  let pendingNight = -1;
  let pendingNightAt = 0;
  let curNight = -1;
  let visible = false;
  let smooth = 0;
  let moon = -1;
  let ft = 1 / 60;
  let frames = -60;
  const io = new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;
      state.visible = visible;
      if (visible) smooth = state.progress;
    },
    { rootMargin: "0px" }
  );
  io.observe(host);

  const clock = new THREE.Clock();
  const fwd = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  const smoothstep = THREE.MathUtils.smoothstep;

  const frame = () => {
    if (disposed) return;
    rafId = requestAnimationFrame(frame);
    const dtRaw = clock.getDelta();
    const dt = Math.min(dtRaw, 0.05);
    if (!visible) return;
    const t = clock.elapsedTime;
    const lv = level();
    smooth += (state.progress - smooth) * (reduced ? 1 : 1 - Math.exp(-Math.min(dtRaw, 0.25) * 8));
    // adaptive resolution: keep the flythrough fluid on any GPU
    ft = ft * 0.95 + dt * 0.05;
    frames++;
    if (frames > 150 && !document.hidden) {
      if (ft > 0.026 && dpr > 0.75) {
        dpr = Math.max(0.75, dpr * 0.9);
        renderer.setPixelRatio(dpr);
        composer.setPixelRatio(dpr);
        resize();
        frames = 0;
      } else if (ft < 0.012 && dpr < DPR_MAX) {
        dpr = Math.min(DPR_MAX, dpr * 1.05);
        renderer.setPixelRatio(dpr);
        composer.setPixelRatio(dpr);
        resize();
        frames = 0;
      }
    }
    const p = smooth;

    // Consume every crossed gate, including ones skipped in a fast scroll.
    let crossedGate = false;
    SHIFTS.forEach((s) => {
      if (s.armed && p >= s.at) {
        s.armed = false;
        crossedGate = true;
      } else if (!s.armed && p < s.at - 0.06) {
        s.armed = true;
      }
    });
    if (crossedGate && performance.now() - lastShift > 1500) {
      lastShift = performance.now();
      shift();
    }
    // sudden but not a one-frame snap: the kick rises in ~40ms and decays at the same rate on any frame rate
    shiftRaw *= Math.exp(-Math.min(dtRaw, 0.25) * 5);
    shiftKick += (shiftRaw - shiftKick) * (1 - Math.exp(-Math.min(dtRaw, 0.25) * 25));

    // Keep the visitor's left and right steady as the camera pitches into the shaft.
    const u = smoothstep(p, 0, 0.93);
    const z = THREE.MathUtils.lerp(ENTRANCE_Z, EXIT_Z, u);
    const angle = turnAngle(z);
    fwd.set(0, -Math.sin(angle), -Math.cos(angle));
    const kM = 1 - Math.exp(-dt * 3);
    mouse.sx += (mouse.x - mouse.sx) * kM;
    mouse.sy += (mouse.y - mouse.sy) * kM;
    routePoint(Math.sin(p * 11) * 0.28 + mouse.sx, EYE_HEIGHT + Math.sin(p * 15) * 0.14 - mouse.sy * 0.6, z, camera.position);
    camera.rotation.set(-angle - mouse.sy * 0.12, -mouse.sx * 0.18, shiftKick * 0.018, "XYZ");
    const baseFov = camera.aspect < 0.8 ? 80 : 64;
    camera.fov += (baseFov + shiftKick * 2 - camera.fov) * (1 - Math.exp(-dt * 6));
    camera.updateProjectionMatrix();
    camLight.position.copy(camera.position).addScaledVector(fwd, 3);

    // world motion
    glideRooms(dt);
    tickerUpdates.forEach((ticker) => {
      if (ticker.animated) ticker.draw(t);
    });
    M.lantern.emissiveIntensity = 2.05 + Math.sin(t * 9) * 0.1 + Math.sin(t * 23) * 0.06 + lv * 0.45;
    doorMaterial.emissiveIntensity = 0.57 + lv * 0.16 + shiftKick * 0.08;
    dustMat.size = 0.08 + lv * 0.12;

    // Leave the next board unobstructed before showing its event text.
    let night = -1;
    for (let i = 0; i < nights.length; i++) {
      const nextGateProgress = nights[i + 1]?.p ?? 0.86;
      const boardPreviewStart = nextGateProgress - 0.06;
      if (p >= nights[i].p + 0.006 && p < boardPreviewStart && p < 0.86) {
        night = i;
        break;
      }
    }
    if (night !== pendingNight) {
      pendingNight = night;
      pendingNightAt = performance.now();
    }
    if (pendingNight !== curNight && (pendingNight < 0 || performance.now() - pendingNightAt > 90)) {
      curNight = pendingNight;
      window.dispatchEvent(new CustomEvent("castle-night", { detail: curNight }));
    }

    // doors
    const open = smoothstep(p, 0.88, 0.985);
    doorL.position.x = -1.6 - open * 3.4;
    doorR.position.x = 1.6 + open * 3.4;
    scene.fog.density = 0.026 - open * 0.012;

    bloom.strength = 0.55 + lv * 0.18 + shiftKick * 0.1 + open * 0.14;
    renderer.toneMappingExposure = 1 + shiftKick * 0.05;
    composer.render();
  };
  rafId = requestAnimationFrame(frame);

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    sizes.disconnect();
    removeEventListener("pointermove", onPointer);
    io.disconnect();
    state.visible = false;
    state.info = undefined;
    const resources = new Set();
    scene.traverse((object) => {
      if (!object.geometry) return;
      resources.add(object.geometry);
      if (object.isInstancedMesh) object.dispose();
      resources.add(object.material);
      if (object.material.map) resources.add(object.material.map);
    });
    resources.forEach((resource) => resource.dispose());
    composer.passes.forEach((pass) => pass.dispose());
    composer.dispose();
    renderer.dispose();
  };
}

