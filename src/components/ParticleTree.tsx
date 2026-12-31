import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export interface ParticleTreeProps {
  tab: "skills" | "plain";
  /** For skills: 0 = seed, 1 = Plan, 2 = Build, 3 = Check, 4 = Grow, 5 = Summary. */
  step: number;
  /** For plain: 0..4 fallen pieces count. */
  fallen?: number;
  theme: "dark" | "light";
  /** Hide floating blossom labels (e.g. during certain projector beats). */
  hideLabels?: boolean;
  /** Optional custom origin override for Projector mode. */
  origin?: { x: number; y: number };
  className?: string;
}

export const PART = {
  ring: 0,
  plan: 1,
  build: 2,
  check: 3,
  grow: 4,
  weak: 5,
  piece: 6, // 6, 7, 8, 9
  seed: 10,
  loop: 11,
} as const;

const TOTAL_PARTS = 12;
export const LOGICAL_W = 1488;
export const LOGICAL_H = 676;
export const TREE_Y_LEVELS = [0.95, 3.6, 6.25, 8.75];
const SKILLS_ORIGIN = { x: 654, y: 616 };
const PLAIN_ORIGIN = { x: 1000, y: 540 };
const SCALE = 55;
const CAM_DIST = 30;
const CAM_DOWN = 0.15;
const CAM_MIDDLE = 5;
const MAX_TURN = (12 / 180) * Math.PI;

const STAGE_ACCENTS = ["cyan", "cyan", "orange", "green", "violet"] as const;

function parseHexRawSRGB(hex: string, target: THREE.Vector3): THREE.Vector3 {
  const clean = hex.trim().replace("#", "");
  if (!clean) return target.set(1, 1, 1);
  const full =
    clean.length === 3
      ? clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2]
      : clean;
  if (/^[0-9a-fA-F]{6}$/.test(full)) {
    const n = parseInt(full, 16);
    return target.set(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
  }
  const m = hex.match(/rgb\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
  if (m) {
    return target.set(Number(m[1]) / 255, Number(m[2]) / 255, Number(m[3]) / 255);
  }
  return target.set(1, 1, 1);
}

function getPartCssVar(part: number): string {
  if (part >= 5 && part < 10) return "--v3-faint";
  if (part === 10 || part === 11) return "--v3-green-shape";
  return `--v3-${STAGE_ACCENTS[Math.min(part, 4)]}-shape`;
}

// Verbatim LCG PRNG seeded with 7
function createRng() {
  let s = 7;
  const next = () => {
    s = (1664525 * s + 0x3c6ef35f) % 0x100000000;
    return s / 0x100000000;
  };
  const spread = (amount: number) => (next() + next() + next() - 1.5) * amount;
  return { next, spread };
}

type Vec3Tuple = [number, number, number];

function polar(a: number, r: number, y: number): Vec3Tuple {
  const ang = a * Math.PI * 2;
  return [Math.cos(ang) * r, y, Math.sin(ang) * r];
}

function quadBezier(p0: Vec3Tuple, p1: Vec3Tuple, p2: Vec3Tuple, t: number): Vec3Tuple {
  const inv = 1 - t;
  return [
    inv * inv * p0[0] + 2 * inv * t * p1[0] + t * t * p2[0],
    inv * inv * p0[1] + 2 * inv * t * p1[1] + t * t * p2[1],
    inv * inv * p0[2] + 2 * inv * t * p1[2] + t * t * p2[2],
  ];
}

function loopPoint(t: number): Vec3Tuple {
  const ang = t * Math.PI * 2;
  return [-2.2 + 0.42 * Math.sin(ang), 5.4 + 1.2 * Math.cos(ang), 1.9];
}

function weakPoint(t: number): Vec3Tuple {
  return quadBezier([-0.35, 0, 0], [-0.55, 3.8, 0], [1.05, 7.3, 0.2], t);
}

interface LabelDef {
  id: string;
  part: number;
  at: number;
  text: string;
  side: "left" | "right";
  spot: Vec3Tuple;
  isLoop?: boolean;
}

const TREE_LABELS: LabelDef[] = [
  // Plan (1)
  { id: "p-sp", part: 1, at: 0.5, text: "Superpowers", side: "left", spot: [-2.05, 2.15, 0.5] },
  { id: "p-ar", part: 1, at: 0.66, text: "Archify", side: "right", spot: [2.1, 1.75, 0.4] },
  // Build (2)
  { id: "b-ctx", part: 2, at: 0.5, text: "Context7", side: "left", spot: [-2.95, 4.5, 0.7] },
  { id: "b-fe", part: 2, at: 0.66, text: "Frontend Design", side: "right", spot: [2.85, 4.75, 0.5] },
  { id: "b-pony", part: 2, at: 0.82, text: "Ponytail", side: "right", spot: [2.5, 3.6, 0.9] },
  // Check (3)
  { id: "c-pw", part: 3, at: 0.5, text: "Playwright", side: "left", spot: [-3.55, 7.2, 0.3] },
  { id: "c-sp", part: 3, at: 0.66, text: "Superpowers", side: "right", spot: [3.5, 7.15, 0.3] },
  { id: "c-pr", part: 3, at: 0.82, text: "Ponytail review", side: "right", spot: [2.95, 5.85, 1.1] },
  // Grow (4)
  { id: "g-gr", part: 4, at: 0.5, text: "Graphify", side: "left", spot: [-2.6, 9.85, 0.4] },
  { id: "g-sc", part: 4, at: 0.66, text: "Skill Creator", side: "right", spot: [2.75, 9.6, 0.5] },
  // Loop (11) — ONLY shown when step === 3!
  { id: "loop", part: 11, at: 0.5, text: "Loop: build, test, fix", side: "left", spot: loopPoint(0.78), isLoop: true },
  // Plain/weak (5)
  { id: "w-prompt", part: 5, at: 0.25, text: "Prompt", side: "right", spot: weakPoint(0.13) },
  { id: "w-code", part: 5, at: 0.5, text: "Code", side: "left", spot: weakPoint(0.52) },
  { id: "w-hope", part: 5, at: 0.75, text: "Hope it works", side: "right", spot: weakPoint(0.98) },
];

// Verbatim GLSL shared header (fB)
const SHARED_GLSL = /* glsl */ `
  uniform float uGrown[12];
  uniform float uLight[12];
  uniform float uFallen[12];
  uniform vec3 uColor[12];
  attribute float aPart;
  attribute float aAt;
  varying vec3 vColor;
  varying float vAlpha;

  float open(int part) {
    return smoothstep(aAt, aAt + 0.14, uGrown[part] * 1.14);
  }
  vec3 place(vec3 spot, int part) {
    if (part >= 5 && part < 10) {
      float fallen = uFallen[part];
      spot.y *= smoothstep(0.0, 0.75, uGrown[part]);
      spot.y -= fallen * fallen * max(spot.y - 0.1, 0.0);
      spot.x += fallen * 0.5 * sin(spot.y * 3.0);
    }
    return spot;
  }
`;

// Verbatim Points vertex shader (fC)
const POINTS_VERT = /* glsl */ `
  ${SHARED_GLSL}
  uniform float uSeconds;
  uniform float uPixels;
  uniform float uGlow;
  attribute vec3 aCentre;
  attribute vec2 aLook;
  void main() {
    int part = int(aPart + 0.5);
    float shown = open(part);
    vec3 spot = place(mix(aCentre, position, 0.15 + 0.85 * shown), part);
    vec4 view = modelViewMatrix * vec4(spot, 1.0);
    gl_Position = projectionMatrix * view;
    float light = uLight[part];
    float twinkle = 0.82 + 0.18 * sin(uSeconds * (0.6 + aLook.y) + aLook.y * 40.0);
    gl_PointSize = aLook.x * uPixels * (0.55 + 0.45 * shown) * (0.8 + 0.2 * light)
      * uGlow * 30.0 / -view.z;
    vColor = uColor[part];
    vAlpha = shown * light * twinkle * (1.0 - uFallen[part]);
  }
`;

// Verbatim Points fragment shader (fD)
const POINTS_FRAG = /* glsl */ `
  uniform float uDark;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float far = length(gl_PointCoord - 0.5) * 2.0;
    if (far > 1.0) discard;
    float glow = exp(-far * far * 14.0) + 0.34 * pow(1.0 - far, 2.0);
    float dot = smoothstep(0.62, 0.42, far) + 0.16 * (1.0 - far);
    float alpha = clamp(mix(dot, glow, uDark), 0.0, 1.0) * vAlpha;
    vec3 color = mix(vColor, vec3(1.0), uDark * 0.45 * exp(-far * far * 40.0));
    gl_FragColor = vec4(color * alpha, alpha);
  }
`;

// Verbatim Strands vertex shader (fE)
const STRANDS_VERT = /* glsl */ `
  ${SHARED_GLSL}
  uniform float uDark;
  attribute vec3 aAlong;
  attribute vec2 aSide;
  varying float vSide;
  void main() {
    int part = int(aPart + 0.5);
    vec4 view = modelViewMatrix * vec4(place(position, part), 1.0);
    vec4 ahead = modelViewMatrix * vec4(place(position + aAlong * 0.05, part), 1.0);
    vec2 way = normalize(ahead.xy - view.xy + vec2(0.00001, 0.0));
    view.xy += vec2(-way.y, way.x) * aSide.x * aSide.y * mix(1.0, 2.2, uDark);
    gl_Position = projectionMatrix * view;
    vSide = aSide.x;
    vColor = uColor[part];
    vAlpha = open(part) * uLight[part] * (1.0 - uFallen[part]);
  }
`;

// Verbatim Strands fragment shader (fF)
const STRANDS_FRAG = /* glsl */ `
  uniform float uDark;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vSide;
  void main() {
    float far = abs(vSide);
    float soft = mix(
      smoothstep(1.0, 0.6, far) * 0.85,
      exp(-far * far * 9.0) * 0.7 + 0.1 * (1.0 - far),
      uDark
    );
    float alpha = soft * vAlpha;
    gl_FragColor = vec4(vColor * alpha, alpha);
  }
`;

function buildTreeGeometries(): {
  pointsGeo: THREE.BufferGeometry;
  strandsGeo: THREE.BufferGeometry;
} {
  const { next, spread } = createRng();

  // Point buffers
  const ptPos: number[] = [];
  const ptCen: number[] = [];
  const ptPart: number[] = [];
  const ptAt: number[] = [];
  const ptLook: number[] = [];

  const addPoint = (
    spot: Vec3Tuple,
    part: number,
    at: number,
    size: number,
    centre: Vec3Tuple = spot
  ) => {
    ptPos.push(spot[0], spot[1], spot[2]);
    ptCen.push(centre[0], centre[1], centre[2]);
    ptPart.push(part);
    ptAt.push(at);
    ptLook.push(size, next());
  };

  // Strand ribbon buffers
  const stPos: number[] = [];
  const stAlong: number[] = [];
  const stSide: number[] = [];
  const stPart: number[] = [];
  const stAt: number[] = [];

  const addStrand = (
    samples: Vec3Tuple[],
    part: number,
    ats: number[],
    width: number
  ) => {
    const n = samples.length;
    if (n < 2) return;
    const tangents: Vec3Tuple[] = samples.map((_, i) => {
      const a = samples[Math.max(0, i - 1)];
      const b = samples[Math.min(n - 1, i + 1)];
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const dz = b[2] - a[2];
      const len = Math.hypot(dx, dy, dz) || 1;
      return [dx / len, dy / len, dz / len];
    });
    const pushVert = (i: number, side: number) => {
      const p = samples[i];
      const tg = tangents[i];
      stPos.push(p[0], p[1], p[2]);
      stAlong.push(tg[0], tg[1], tg[2]);
      stSide.push(side, width * 0.5);
      stPart.push(part);
      stAt.push(ats[i]);
    };
    for (let i = 0; i < n - 1; i++) {
      // Two triangles per quad
      pushVert(i, -1);
      pushVert(i, 1);
      pushVert(i + 1, -1);
      pushVert(i, 1);
      pushVert(i + 1, 1);
      pushVert(i + 1, -1);
    }
  };

  const addBranch = (
    p0: Vec3Tuple,
    p1: Vec3Tuple,
    p2: Vec3Tuple,
    part: number,
    opts: {
      count?: number;
      thick?: number;
      width?: number;
      start?: number;
      end?: number;
      size?: number;
    } = {}
  ) => {
    const count = opts.count ?? 60;
    const thick = opts.thick ?? 0.1;
    const width = opts.width ?? 0.05;
    const start = opts.start ?? 0;
    const end = opts.end ?? 0.6;
    const size = opts.size ?? 5;

    for (let i = 0; i < count; i++) {
      const t = i / Math.max(1, count - 1);
      const base = quadBezier(p0, p1, p2, t);
      const n = thick * (1 - 0.65 * t);
      const spot: Vec3Tuple = [
        base[0] + spread(n),
        base[1] + spread(n),
        base[2] + spread(n),
      ];
      addPoint(spot, part, start + t * (end - start), size * (0.6 + 0.8 * next()), base);
    }

    if (width > 0) {
      const samples: Vec3Tuple[] = [];
      const ats: number[] = [];
      for (let i = 0; i <= 18; i++) {
        const t = i / 18;
        samples.push(quadBezier(p0, p1, p2, t));
        ats.push(start + t * (end - start));
      }
      addStrand(samples, part, ats, width);
    }
  };

  const addBlossom = (
    spot: Vec3Tuple,
    part: number,
    at: number,
    opts: { count?: number; radius?: number } = {}
  ) => {
    const count = opts.count ?? 90;
    const radius = opts.radius ?? 0.42;
    addPoint(spot, part, at, 46, spot);
    addPoint(spot, part, at, 20, spot);
    for (let i = 0; i < count; i++) {
      const u = next() * Math.PI * 2;
      const v = Math.acos(2 * next() - 1);
      const r = radius * (0.35 + 0.65 * Math.sqrt(next()));
      const p: Vec3Tuple = [
        spot[0] + r * Math.sin(v) * Math.cos(u),
        spot[1] + r * Math.cos(v),
        spot[2] + r * Math.sin(v) * Math.sin(u),
      ];
      addPoint(p, part, at + 0.08 * next(), 5 + 7 * next(), spot);
    }
  };

  const addCircle = (
    r: number,
    cy: number,
    tilt: number,
    part: number,
    width: number,
    start = 0
  ) => {
    const samples: Vec3Tuple[] = [];
    const ats: number[] = [];
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      samples.push([x, cy + x * tilt, z]);
      ats.push(start + (i / 96) * 0.5);
    }
    addStrand(samples, part, ats, width);
  };

  // --- PART 0: Concentric Cyan Ground Rings ---
  for (let i = 0; i < 620; i++) {
    const r = i % 3 === 0 ? 1.2 + 1.6 * next() : 2.8 + spread(0.14);
    const a = next() * Math.PI * 2;
    const y = spread(0.03);
    addPoint([Math.cos(a) * r, y, Math.sin(a) * r], PART.ring, 0.3 * next(), 3 + 4 * next(), [0, 0, 0]);
  }
  addCircle(2.8, 0, 0, PART.ring, 0.06, 0);
  addCircle(2.0, 0, 0, PART.ring, 0.03, 0.2);

  // --- PART 10: Seed Orb (shown only at step 0) ---
  addPoint([0, 0.25, 0], PART.seed, 0, 90, [0, 0.25, 0]);
  addBlossom([0, 0.25, 0], PART.seed, 0, { count: 70, radius: 0.34 });

  // --- PART 1: Plan (Roots + Trunk + 2 blossom branches) ---
  for (let i = 0; i < 10; i++) {
    const a = i / 10 + spread(0.04);
    const len = 1.5 + 1.1 * next();
    addBranch(
      polar(a, 0.3, 0.75),
      polar(a + spread(0.04), 0.4 * len, 0.05),
      polar(a, len, 0),
      PART.plan,
      { count: 50, thick: 0.13, end: 0.35 }
    );
  }
  for (let i = 0; i < 9; i++) {
    const a = i / 9;
    addBranch(
      polar(a, 0.62, 0.05),
      polar(a + 0.1, 0.1, 1.6),
      polar(a + 0.3, 0.2, 3.4),
      PART.plan,
      { count: 90, thick: 0.14, start: 0.1, end: 0.6 }
    );
  }
  // Connecting branches to Plan blossoms
  addBranch([-0.15, 1.35, 0.1], [-1.25, 1.4, 0.35], [-2.05, 2.15, 0.5], PART.plan, {
    count: 55,
    thick: 0.08,
    width: 0.045,
    start: 0.3,
    end: 0.65,
  });
  addBranch([0.15, 1.25, 0.1], [1.25, 1.2, 0.25], [2.1, 1.75, 0.4], PART.plan, {
    count: 55,
    thick: 0.08,
    width: 0.045,
    start: 0.35,
    end: 0.7,
  });

  // --- PART 2: Build (11 primary × 3 sub-branches) ---
  const buildTips: Vec3Tuple[] = [];
  for (let i = 0; i < 11; i++) {
    const a = 0.382 * i + spread(0.03);
    const len = 1.5 + 1.15 * next();
    const p0: Vec3Tuple = [0, 2.75 + (i / 11) * 0.85, 0];
    const p2 = polar(a, len, 4.7 + 1.1 * next());
    const p1 = polar(a + spread(0.07), 0.75 * len, p0[1] + 0.55 + 0.4 * next());
    addBranch(p0, p1, p2, PART.build, { count: 90, thick: 0.17, width: 0.06, end: 0.55 });

    for (const off of [-0.08, 0.02, 0.09]) {
      const sa = a + off + spread(0.02);
      const slen = len + 0.45 + 0.5 * next();
      const sp2 = polar(sa, slen, p2[1] + 0.8 + 0.8 * next());
      const sp1 = polar(sa + spread(0.03), (len + slen) * 0.48, p2[1] + 0.3);
      addBranch(p2, sp1, sp2, PART.build, {
        count: 34,
        thick: 0.1,
        width: 0.035,
        start: 0.4,
        end: 0.8,
        size: 4,
      });
      buildTips.push(sp2);
    }
  }
  // Connect Build blossom labels smoothly from trunk/branches
  addBranch([-0.25, 3.2, 0.15], [-1.7, 3.45, 0.5], [-2.95, 4.5, 0.7], PART.build, {
    count: 55,
    thick: 0.09,
    width: 0.045,
    start: 0.32,
    end: 0.65,
  });
  addBranch([0.25, 3.3, 0.12], [1.7, 3.65, 0.38], [2.85, 4.75, 0.5], PART.build, {
    count: 55,
    thick: 0.09,
    width: 0.045,
    start: 0.35,
    end: 0.7,
  });
  addBranch([0.2, 3.05, 0.2], [1.45, 3.1, 0.6], [2.5, 3.6, 0.9], PART.build, {
    count: 48,
    thick: 0.08,
    width: 0.04,
    start: 0.4,
    end: 0.78,
  });

  // --- PART 3: Check (Double Halo Circle + 720 particles + blossom stalks) ---
  addCircle(3.15, 6.25, 0.05, PART.check, 0.085, 0);
  addCircle(2.95, 6.13, 0.05, PART.check, 0.035, 0.15);
  for (let i = 0; i < 720; i++) {
    const a = next();
    const r = 3.15 + spread(0.28);
    const p = polar(a, r, 6.25);
    p[1] = 6.25 + 0.05 * p[0] + spread(0.16);
    addPoint(p, PART.check, 0.5 * a, 3 + 5 * next(), [0, 6.25, 0]);
  }
  addBranch([-3.0, 6.1, 0.15], [-3.35, 6.65, 0.25], [-3.55, 7.2, 0.3], PART.check, {
    count: 34,
    thick: 0.08,
    width: 0.04,
    start: 0.4,
    end: 0.7,
  });
  addBranch([3.0, 6.38, 0.15], [3.3, 6.82, 0.24], [3.5, 7.15, 0.3], PART.check, {
    count: 34,
    thick: 0.08,
    width: 0.04,
    start: 0.45,
    end: 0.75,
  });
  addBranch([2.6, 6.2, 0.85], [2.85, 6.02, 1.0], [2.95, 5.85, 1.1], PART.check, {
    count: 28,
    thick: 0.07,
    width: 0.035,
    start: 0.5,
    end: 0.82,
  });

  // --- PART 11: Check Loop Ring ("Loop: build, test, fix" — ONLY visible at step 3) ---
  {
    const samples: Vec3Tuple[] = [];
    const ats: number[] = [];
    for (let i = 0; i <= 72; i++) {
      const t = i / 72;
      const p = loopPoint(t);
      samples.push(p);
      ats.push(t * 0.5);
      if (i % 2 === 0) {
        addPoint(
          [p[0] + spread(0.06), p[1] + spread(0.06), p[2] + spread(0.06)],
          PART.loop,
          t * 0.5,
          3.5 + 3.5 * next(),
          p
        );
      }
    }
    addStrand(samples, PART.loop, ats, 0.065);
  }

  // --- PART 4: Grow (72 Fibonacci-hemisphere canopy arcs + foliage dust) ---
  for (let i = 0; i < 72; i++) {
    const d = 1 - (i + 0.5) / 72;
    const radScale = i % 4 ? 0.88 + 0.12 * next() : 0.5;
    const r = 3.15 * Math.sqrt(Math.max(0, 1 - d * d)) * radScale;
    const y = 6.95 + 3.4 * d;
    const a = 0.382 * i;
    const target = polar(a, r, y);

    // Connect from nearest build tip
    let bestTip = buildTips[0];
    let bestDist = Infinity;
    for (const tip of buildTips) {
      const dist = (tip[0] - target[0]) ** 2 + (tip[2] - target[2]) ** 2;
      if (dist < bestDist) {
        bestDist = dist;
        bestTip = tip;
      }
    }
    const mid: Vec3Tuple = [
      (bestTip[0] + target[0]) * 0.5 + spread(0.28),
      (bestTip[1] + target[1]) * 0.5 + 0.35 + 0.3 * next(),
      (bestTip[2] + target[2]) * 0.5 + spread(0.28),
    ];
    addBranch(bestTip, mid, target, PART.grow, {
      count: 26,
      thick: 0.16,
      width: i % 2 === 0 ? 0.032 : 0,
      start: 0.08 + (i / 72) * 0.38,
      end: 0.65 + (i / 72) * 0.25,
      size: 4.4,
    });
  }
  // Soft airy violet dome shimmer
  for (let i = 0; i < 950; i++) {
    const u = next() * Math.PI * 2;
    const d = Math.pow(next(), 0.7);
    const rr = 3.0 * Math.sqrt(Math.max(0, 1 - d * d)) * (0.45 + 0.58 * Math.sqrt(next()));
    const y = 6.75 + 3.55 * d;
    addPoint(
      [Math.cos(u) * rr, y, Math.sin(u) * rr],
      PART.grow,
      0.2 + 0.6 * next(),
      2.4 + 3.4 * next(),
      [0, 8.2, 0]
    );
  }
  addBranch([-1.5, 8.7, 0.25], [-2.1, 9.3, 0.35], [-2.6, 9.85, 0.4], PART.grow, {
    count: 34,
    thick: 0.07,
    width: 0.038,
    start: 0.4,
    end: 0.72,
  });
  addBranch([1.55, 8.6, 0.25], [2.2, 9.15, 0.4], [2.75, 9.6, 0.5], PART.grow, {
    count: 34,
    thick: 0.07,
    width: 0.038,
    start: 0.45,
    end: 0.75,
  });

  // --- Blossom bursts at exact label coordinates ---
  for (const lbl of TREE_LABELS) {
    if (lbl.part >= 1 && lbl.part <= 4) {
      addBlossom(lbl.spot, lbl.part, lbl.at, { count: 90, radius: 0.42 });
    }
  }

  // --- PART 5: Plain / Weak Plant + PART 6..9 Falling Twigs ---
  // Sparse ground dust
  for (let i = 0; i < 80; i++) {
    const r = Math.sqrt(next()) * 0.95;
    const a = next() * Math.PI * 2;
    addPoint([Math.cos(a) * r - 0.35, spread(0.04), Math.sin(a) * r * 0.6], PART.weak, 0, 2.5 + 2.5 * next(), [-0.35, 0, 0]);
  }
  // Thin main stem along weakPoint(t)
  {
    const samples: Vec3Tuple[] = [];
    const ats: number[] = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      samples.push(weakPoint(t));
      ats.push(t * 0.4);
    }
    addStrand(samples, PART.weak, ats, 0.065);
    for (let i = 0; i < 160; i++) {
      const t = i / 159;
      const p = weakPoint(t);
      addPoint(
        [p[0] + spread(0.06), p[1] + spread(0.06), p[2] + spread(0.06)],
        PART.weak,
        t * 0.4,
        3.0 + 3.2 * next(),
        p
      );
    }
  }
  // 3 bright knot anchors along the weak stem (Prompt, Code, Hope it works)
  for (const t of [0.13, 0.52, 0.98]) {
    const k = weakPoint(t);
    addPoint(k, PART.weak, 0.1 + t * 0.3, 42, k);
    addBlossom(k, PART.weak, 0.1 + t * 0.3, { count: 48, radius: 0.24 });
  }
  // 4 falling twig pieces (parts 6, 7, 8, 9)
  const twigDefs: { tStart: number; dx: number; dy: number; dz: number }[] = [
    { tStart: 0.28, dx: -1.35, dy: 0.32, dz: 0.2 },
    { tStart: 0.44, dx: 1.45, dy: 0.38, dz: -0.15 },
    { tStart: 0.68, dx: -1.25, dy: 0.42, dz: 0.18 },
    { tStart: 0.82, dx: 1.15, dy: 0.18, dz: -0.18 },
  ];
  twigDefs.forEach((tw, idx) => {
    const p0 = weakPoint(tw.tStart);
    const p1: Vec3Tuple = [p0[0] + tw.dx * 0.55, p0[1] + tw.dy + 0.35, p0[2] + tw.dz * 0.5];
    const p2: Vec3Tuple = [p0[0] + tw.dx, p0[1] - 0.15, p0[2] + tw.dz];
    addBranch(p0, p1, p2, PART.piece + idx, {
      count: 42,
      thick: 0.08,
      width: 0.04,
      start: 0.15,
      end: 0.45,
      size: 3.8,
    });
  });

  const pointsGeo = new THREE.BufferGeometry();
  pointsGeo.setAttribute("position", new THREE.Float32BufferAttribute(ptPos, 3));
  pointsGeo.setAttribute("aCentre", new THREE.Float32BufferAttribute(ptCen, 3));
  pointsGeo.setAttribute("aPart", new THREE.Float32BufferAttribute(ptPart, 1));
  pointsGeo.setAttribute("aAt", new THREE.Float32BufferAttribute(ptAt, 1));
  pointsGeo.setAttribute("aLook", new THREE.Float32BufferAttribute(ptLook, 2));

  const strandsGeo = new THREE.BufferGeometry();
  strandsGeo.setAttribute("position", new THREE.Float32BufferAttribute(stPos, 3));
  strandsGeo.setAttribute("aAlong", new THREE.Float32BufferAttribute(stAlong, 3));
  strandsGeo.setAttribute("aSide", new THREE.Float32BufferAttribute(stSide, 2));
  strandsGeo.setAttribute("aPart", new THREE.Float32BufferAttribute(stPart, 1));
  strandsGeo.setAttribute("aAt", new THREE.Float32BufferAttribute(stAt, 1));

  return { pointsGeo, strandsGeo };
}

function moveToward(cur: number, target: number, maxStep: number): number {
  if (cur < target) return Math.min(cur + maxStep, target);
  if (cur > target) return Math.max(cur - maxStep, target);
  return cur;
}

export function ParticleTree({
  tab,
  step,
  fallen = 0,
  theme,
  hideLabels = false,
  origin,
  className = "",
}: ParticleTreeProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const labelRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const loopDotRef = useRef<HTMLDivElement | null>(null);

  const stateRef = useRef({ tab, step, fallen, theme, origin });
  stateRef.current = { tab, step, fallen, theme, origin };

  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const gl = canvas.getContext("webgl2", {
      alpha: true,
      depth: false,
      antialias: false,
      premultipliedAlpha: true,
    });
    if (!gl) {
      setFallback(true);
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        context: gl,
        alpha: true,
        antialias: false,
        premultipliedAlpha: true,
      });
      renderer.setClearColor(0x000000, 0);
    } catch {
      setFallback(true);
      return;
    }

    const handleLost = (e: Event) => {
      e.preventDefault();
      setFallback(true);
    };
    canvas.addEventListener("webglcontextlost", handleLost);

    const scene = new THREE.Scene();
    // Exact camera math matching SCALE = 55, CAM_DIST = 30, LOGICAL_H = 676
    const fov = (2 * Math.atan(LOGICAL_H / (2 * SCALE * CAM_DIST)) * 180) / Math.PI;
    const camera = new THREE.PerspectiveCamera(fov, LOGICAL_W / LOGICAL_H, 0.1, 100);
    camera.position.set(0, CAM_MIDDLE + CAM_DOWN * CAM_DIST, CAM_DIST);
    camera.lookAt(0, CAM_MIDDLE, 0);

    const group = new THREE.Group();
    scene.add(group);

    const { pointsGeo, strandsGeo } = buildTreeGeometries();

    const colorUniforms = Array.from({ length: TOTAL_PARTS }, () => new THREE.Vector3(1, 1, 1));
    const readThemeColors = () => {
      const style = getComputedStyle(container.closest("[data-look]") ?? document.documentElement);
      for (let p = 0; p < TOTAL_PARTS; p++) {
        const val = style.getPropertyValue(getPartCssVar(p));
        parseHexRawSRGB(val, colorUniforms[p]);
      }
    };
    readThemeColors();

    const initialDark = stateRef.current.theme === "dark" ? 1 : 0;
    const uniforms = {
      uGrown: { value: Array(TOTAL_PARTS).fill(0) },
      uLight: { value: Array(TOTAL_PARTS).fill(1) },
      uFallen: { value: Array(TOTAL_PARTS).fill(0) },
      uColor: { value: colorUniforms },
      uSeconds: { value: 0 },
      uPixels: { value: 1 },
      uGlow: { value: 1 },
      uDark: { value: initialDark },
    };

    // Custom premultiplied alpha blending (matches gl_FragColor = vec4(color * alpha, alpha))
    const makeMaterial = (vert: string, frag: string, doubleSide = false) =>
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader: vert,
        fragmentShader: frag,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        side: doubleSide ? THREE.DoubleSide : THREE.FrontSide,
        blending: THREE.CustomBlending,
        blendEquation: THREE.AddEquation,
        blendSrc: THREE.OneFactor,
        blendDst: initialDark > 0.5 ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor,
        blendSrcAlpha: THREE.OneFactor,
        blendDstAlpha: initialDark > 0.5 ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor,
      });

    const strandsMat = makeMaterial(STRANDS_VERT, STRANDS_FRAG, true);
    const pointsMat = makeMaterial(POINTS_VERT, POINTS_FRAG, false);

    const strandsMesh = new THREE.Mesh(strandsGeo, strandsMat);
    const pointsMesh = new THREE.Points(pointsGeo, pointsMat);
    group.add(strandsMesh);
    group.add(pointsMesh);

    // Initialize grown/light/fallen immediately so first frame renders with no blank delay
    const getTargets = (s: typeof stateRef.current) => {
      const isSkills = s.tab === "skills";
      const grown = Array.from({ length: TOTAL_PARTS }, (_, p) => {
        if (p >= 5 && p < 10) return isSkills ? 0 : 1;
        if (!isSkills) return 0;
        if (p === PART.ring) return 1;
        if (p === PART.seed) return s.step === 0 ? 1 : 0;
        if (p === PART.loop) return s.step === 3 ? 1 : 0;
        return p <= s.step ? 1 : 0;
      });
      const light = Array.from({ length: TOTAL_PARTS }, (_, p) => {
        if (p >= 1 && p <= 4 && s.step !== 5 && p !== s.step) return 0.42;
        if (p >= 5 && p < 10) return 0.6;
        return 1;
      });
      const fallenArr = Array.from({ length: TOTAL_PARTS }, (_, p) =>
        p >= 6 && p < 10 && p - 6 < s.fallen ? 1 : 0
      );
      return { grown, light, fallenArr };
    };

    const initT = getTargets(stateRef.current);
    for (let i = 0; i < TOTAL_PARTS; i++) {
      uniforms.uGrown.value[i] = initT.grown[i];
      uniforms.uLight.value[i] = initT.light[i];
      uniforms.uFallen.value[i] = initT.fallenArr[i];
    }

    let curTheme = stateRef.current.theme;
    const initOrigin =
      stateRef.current.origin ??
      (stateRef.current.tab === "skills" ? SKILLS_ORIGIN : PLAIN_ORIGIN);
    let curOriginX = initOrigin.x;
    let curOriginY = initOrigin.y;
    const labelY = new Map<string, number>();

    const resize = () => {
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      uniforms.uPixels.value = (w / LOGICAL_W) * dpr;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const projVec = new THREE.Vector3();
    let rafId = 0;
    const t0 = performance.now();
    let tPrev = t0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - tPrev) / 1000, 0.05);
      tPrev = now;
      const seconds = prefersReduced ? 0 : (now - t0) / 1000;

      const s = stateRef.current;
      const isDark = s.theme === "dark";

      // Update colors & blending cleanly when theme toggles
      if (s.theme !== curTheme) {
        curTheme = s.theme;
        readThemeColors();
      }
      const targetDark = isDark ? 1 : 0;
      uniforms.uDark.value = targetDark;
      uniforms.uGlow.value = isDark ? 1.75 : 0.85;
      const desiredDst = isDark ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor;
      if (pointsMat.blendDst !== desiredDst) {
        pointsMat.blendDst = desiredDst;
        pointsMat.blendDstAlpha = desiredDst;
        strandsMat.blendDst = desiredDst;
        strandsMat.blendDstAlpha = desiredDst;
      }

      // Smooth targets matching exact production rates
      const tgt = getTargets(s);
      const easeLight = 1 - Math.exp(-dt / 0.18);
      for (let p = 0; p < TOTAL_PARTS; p++) {
        const curG = uniforms.uGrown.value[p];
        const tG = tgt.grown[p];
        const rateG = tG > curG ? (p === PART.ring ? 0.9 : 1.2) : 0.45;
        uniforms.uGrown.value[p] = moveToward(curG, tG, dt / rateG);
        uniforms.uLight.value[p] += (tgt.light[p] - uniforms.uLight.value[p]) * easeLight;
        uniforms.uFallen.value[p] = moveToward(uniforms.uFallen.value[p], tgt.fallenArr[p], dt / 1.1);
      }

      // Smooth origin positioning in logical 1488x676 space
      const desiredOrigin = s.origin ?? (s.tab === "skills" ? SKILLS_ORIGIN : PLAIN_ORIGIN);
      curOriginX += (desiredOrigin.x - curOriginX) * easeLight;
      curOriginY += (desiredOrigin.y - curOriginY) * easeLight;

      // Convert logical origin into world translation so y=0 projects exactly to (curOriginX, curOriginY)
      const worldX = (curOriginX - LOGICAL_W * 0.5) / SCALE;
      const worldY = (LOGICAL_H * 0.5 - curOriginY) / SCALE + CAM_MIDDLE;
      group.position.set(worldX, worldY, 0);
      group.rotation.y = Math.sin(0.32 * seconds) * MAX_TURN;
      uniforms.uSeconds.value = seconds;

      renderer.render(scene, camera);

      // Orbiting green bead on Check loop ring (visible ONLY when step === 3)
      group.updateMatrixWorld();
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      const scaleX = w / LOGICAL_W;
      const scaleY = h / LOGICAL_H;

      const loopEl = loopDotRef.current;
      if (loopEl) {
        const loopAlpha = uniforms.uGrown.value[PART.loop];
        if (s.tab === "skills" && s.step === 3 && loopAlpha > 0.25) {
          const lt = prefersReduced ? 0.12 : (seconds / 3.2) % 1;
          const lp = loopPoint(lt);
          projVec.set(lp[0], lp[1], lp[2]).applyMatrix4(group.matrixWorld).project(camera);
          loopEl.style.left = `${(projVec.x * 0.5 + 0.5) * w}px`;
          loopEl.style.top = `${(-projVec.y * 0.5 + 0.5) * h}px`;
          loopEl.style.opacity = `${Math.min(1, loopAlpha)}`;
        } else {
          loopEl.style.opacity = "0";
        }
      }

      // Projected 2D label positions with vertical collision avoidance (min gap 34 in 676h)
      const smoothLabel = 1 - Math.exp(-dt / 0.09);
      const activeLeft: { id: string; x: number; y: number; alpha: number; lit: boolean }[] = [];
      const activeRight: { id: string; x: number; y: number; alpha: number; lit: boolean }[] = [];

      for (const lbl of TREE_LABELS) {
        const el = labelRefs.current.get(lbl.id);
        if (!el) continue;

        const isVisible =
          s.tab === "plain"
            ? lbl.part === PART.weak
            : lbl.part !== PART.weak &&
              (lbl.part === PART.loop
                ? s.step === 3 && uniforms.uGrown.value[PART.loop] > 0.35
                : lbl.part <= s.step && uniforms.uGrown.value[lbl.part] > 0.35);

        if (!isVisible) {
          el.style.opacity = "0";
          continue;
        }

        projVec.set(lbl.spot[0], lbl.spot[1], lbl.spot[2]).applyMatrix4(group.matrixWorld).project(camera);
        const lx = (projVec.x * 0.5 + 0.5) * LOGICAL_W;
        const ly = (-projVec.y * 0.5 + 0.5) * LOGICAL_H;
        const isLit = s.tab === "plain" || s.step >= 5 || lbl.part === s.step || lbl.part === PART.loop;
        const item = { id: lbl.id, x: lx, y: ly, alpha: isLit ? 1 : isDark ? 0.55 : 0.65, lit: isLit };

        if (lbl.side === "left") activeLeft.push(item);
        else activeRight.push(item);
      }

      const relax = (arr: typeof activeLeft) => {
        arr.sort((a, b) => a.y - b.y);
        const minGap = 34;
        for (let i = 1; i < arr.length; i++) {
          if (arr[i].y - arr[i - 1].y < minGap) {
            arr[i].y = arr[i - 1].y + minGap;
          }
        }
        for (let i = arr.length - 1; i >= 0; i--) {
          if (arr[i].y > 662) arr[i].y = 662;
          if (i > 0 && arr[i].y - arr[i - 1].y < minGap) {
            arr[i - 1].y = arr[i].y - minGap;
          }
        }
        for (const it of arr) {
          it.y = Math.max(14, Math.min(662, it.y));
        }
      };
      relax(activeLeft);
      relax(activeRight);

      for (const it of [...activeLeft, ...activeRight]) {
        const el = labelRefs.current.get(it.id);
        if (!el) continue;
        const prev = labelY.get(it.id) ?? it.y;
        const nextY = prev + (it.y - prev) * smoothLabel;
        labelY.set(it.id, nextY);

        el.style.left = `${it.x * scaleX}px`;
        el.style.top = `${nextY * scaleY}px`;
        el.style.opacity = `${it.alpha}`;
        el.style.fontWeight = it.lit ? "500" : "400";
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener("webglcontextlost", handleLost);
      pointsGeo.dispose();
      strandsGeo.dispose();
      pointsMat.dispose();
      strandsMat.dispose();
      renderer.dispose();
    };
  }, []);

  if (fallback) {
    return (
      <div className={`flex items-center justify-center ${className}`}>
        <div className="rounded-card border border-line bg-panel/80 px-6 py-4 text-lead text-muted">
          {tab === "plain"
            ? "Prompt → Code → Hope it works"
            : "Seed → Plan → Build → Check → Grow"}
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className={`pointer-events-none relative size-full overflow-hidden ${className}`}>
      <canvas ref={canvasRef} className="block size-full" />

      {/* Orbiting glowing pulse bead for the Check loop ring */}
      <div
        ref={loopDotRef}
        style={{ opacity: 0 }}
        className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--v3-green-shape)] shadow-[0_0_0.75rem_var(--v3-green-shape)] transition-opacity duration-200"
        aria-hidden="true"
      />

      {!hideLabels && (
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {TREE_LABELS.map((lbl) => (
            <div
              key={lbl.id}
              ref={(el) => {
                if (el) labelRefs.current.set(lbl.id, el);
                else labelRefs.current.delete(lbl.id);
              }}
              style={{ opacity: 0 }}
              className={`absolute flex items-center gap-2 whitespace-nowrap text-note leading-none text-ink transition-opacity duration-200 ${
                lbl.side === "left"
                  ? "-translate-x-full -translate-y-1/2 flex-row-reverse pr-3.5"
                  : "-translate-y-1/2 pl-3.5"
              }`}
            >
              {!lbl.isLoop && (
                <span
                  aria-hidden="true"
                  className="inline-block w-4 border-t border-dashed border-ink/50"
                />
              )}
              <span className={lbl.isLoop ? "text-[var(--v3-green)]" : ""}>
                {lbl.text}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
