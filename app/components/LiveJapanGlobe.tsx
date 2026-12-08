"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  forecastMapSelection,
  GLOW_QUIET_CENTER,
  initialGlowBounds,
  initialGlowCenter,
} from "../../lib/weather/rain/nationalForecastMap";
import {
  forecastTime,
  type NationalForecastFrame,
  type NationalForecastSnapshot,
} from "../../lib/weather/rain/nationalForecastSnapshot";
import { solarAltitude, sunPosition } from "../../lib/weather/solarAmbience";
import {
  GEMINIDS,
  geminidsActive,
  moonPhase,
  moonSubPoint,
  subPointOf,
} from "../../lib/weather/moon";
import type { EmergencyView } from "../../lib/weather/jmaXml/jmaEmergency";
import municipalityPoints from "../../lib/weather/rain/nationalMapMunicipalityPoints.json";
import globeGeo from "../../lib/weather/globeGeo.json";
import globeLights from "../../lib/weather/globeLights.json";
import {
  angularDistanceDeg,
  framingSpanDeg,
  projectPoint,
  scaleForSpan,
  visibleSpanDeg,
  GLOBE_QUIET_SPAN_DEG,
} from "../../lib/weather/globeProjection";
import {
  entryFromLines,
  type TleEntry,
} from "../../lib/weather/satellites/tle";
import {
  DISPLAY_REGION,
  groundTrack,
  inRegion,
  predictPasses,
  satelliteGeoAt,
  type GeoPoint,
} from "../../lib/weather/satellites/passes";
import styles from "./live-japan-globe.module.css";

// LIVE JAPAN globe face (case #365). The globe is the "show" side of the top
// page: a dark realistic earth with prefecture boundaries, day/night shading
// from the real sun position, VIIRS night lights, and the live rain forecast
// as glowing dots. Tapping it hands over to the flat map (the "use" side).
// Data comes from the same snapshot endpoint as the flat top; framing reuses
// the #361/#363 initial-framing rules via initialGlowCenter/initialGlowBounds.

const RAD = Math.PI / 180;
// Deepest-night veil strength (case #382). At 0.94 the land sank to
// near-black and the map stopped being readable at night; the floor
// keeps the land a deep indigo so the coastline and prefectures stay
// legible while the night side still reads as night.
const NIGHT_VEIL_MAX_ALPHA = 0.62;
// Night-light glow (case #384): points at or above this intensity get a
// soft halo, and the whole lights pass is drawn additively so dense
// urban clusters accumulate into a glowing area instead of pinpricks.
const NIGHT_LIGHT_HALO_MIN_INTENSITY = 0.3;
const NIGHT_LIGHT_HALO_RADIUS_FACTOR = 4;
// Radius grows with the visible span so dense city clusters merge into a
// glowing area on wide views; at the base span the look is unchanged.
const GLOBE_LIGHT_SCALE_BASE_SPAN_DEG = 7;
const GLOBE_LIGHT_SCALE_MAX = 2.6;
const TIER_COLORS: Record<number, string> = {
  30: "#FF9900",
  50: "#FF2800",
  80: "#B40068",
};

const pointsRecord = municipalityPoints as unknown as Record<
  string,
  number[] | undefined
>;

type Ring = {
  pts: [number, number][];
  cLat: number;
  cLon: number;
  radiusDeg: number;
};

function prepRings(raw: number[][][]): Ring[] {
  const rings: Ring[] = [];
  for (const ring of raw) {
    if (ring.length < 3) continue;
    // GeoJSON order is [lon, lat]; the projection helpers take [lat, lon].
    const pts = ring.map((coord) => [coord[1], coord[0]] as [number, number]);
    let cLat = 0;
    let cLon = 0;
    for (const [lat, lon] of pts) {
      cLat += lat;
      cLon += lon;
    }
    cLat /= pts.length;
    cLon /= pts.length;
    let radiusDeg = 0;
    for (const [lat, lon] of pts) {
      radiusDeg = Math.max(radiusDeg, angularDistanceDeg(cLat, cLon, lat, lon));
    }
    rings.push({ pts, cLat, cLon, radiusDeg });
  }
  return rings;
}

const geo = globeGeo as unknown as { world: number[][][]; japan: number[][][] };
const WORLD_RINGS = prepRings(geo.world);
const JAPAN_RINGS = prepRings(geo.japan);
const LIGHTS = globeLights as unknown as [number, number, number][];

// --- WebGL base (case #389) -------------------------------------------
// The base (ocean, land, day/night veil, VIIRS night lights) is rendered
// in WebGL so the night lights can be the very same VIIRS image the flat
// map shows, texture-mapped onto the sphere, instead of approximated
// light points. Rain dots, satellites, prefecture boundaries and all
// interaction stay on the 2D canvas above it. If WebGL is unavailable
// the component falls back to the full 2D base (light points included).
const VIIRS_MOSAIC_URL = "/viirs/viirs-mosaic-z7.webp";
// The mosaic stitches the production z7 tiles x107-119 / y45-55 into one
// 3328x2816 image in Web Mercator; the shader maps lat/lon back into it
// (tile origin and counts are literals there). The flat map alpha-blends
// the same tiles over a bright basemap; the globe adds them over a dark
// base with a modest gain (also a shader literal) so bright cores such
// as Tokyo read as bright as on the flat view.

const GLOBE_VERTEX_SHADER = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = vec2(a_pos.x * 0.5 + 0.5, a_pos.y * 0.5 + 0.5);
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const GLOBE_FRAGMENT_SHADER = `
precision highp float;
uniform vec2 u_res;
uniform vec2 u_center;
uniform float u_scale;
uniform vec2 u_view;
uniform vec3 u_sun;
uniform sampler2D u_mask;
uniform sampler2D u_lights;
uniform float u_lightsReady;
uniform float u_lightsOn;
uniform float u_veilOn;
varying vec2 v_uv;

const float PI = 3.14159265358979;

// The 2D base's terminator gradient stops (solar altitude in degrees ->
// veil colour), interpolated piecewise-linearly exactly like the canvas
// gradient did. The deepest alpha mirrors NIGHT_VEIL_MAX_ALPHA (0.62).
vec4 veilAt(float alt) {
  if (alt >= 16.0) return vec4(0.016, 0.039, 0.094, 0.0);
  if (alt >= 6.0)
    return mix(vec4(0.016, 0.039, 0.094, 0.05),
               vec4(0.016, 0.039, 0.094, 0.0), (alt - 6.0) / 10.0);
  if (alt >= 0.0)
    return mix(vec4(0.588, 0.259, 0.125, 0.20),
               vec4(0.016, 0.039, 0.094, 0.05), alt / 6.0);
  if (alt >= -6.0)
    return mix(vec4(0.012, 0.031, 0.078, 0.55),
               vec4(0.588, 0.259, 0.125, 0.20), (alt + 6.0) / 6.0);
  if (alt >= -16.0)
    return mix(vec4(0.008, 0.024, 0.071, 0.62),
               vec4(0.012, 0.031, 0.078, 0.55), (alt + 16.0) / 10.0);
  return vec4(0.008, 0.024, 0.071, 0.62);
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y);
  // Ocean: the same radial gradient as the 2D base.
  float gradR = max(u_scale, max(u_res.x, u_res.y));
  float d = length(px - u_center);
  float g = clamp((d - u_scale * 0.1) / max(1.0, gradR - u_scale * 0.1),
                  0.0, 1.0);
  vec3 col = g < 0.55
    ? mix(vec3(0.078, 0.212, 0.373), vec3(0.051, 0.153, 0.282), g / 0.55)
    : mix(vec3(0.051, 0.153, 0.282), vec3(0.027, 0.078, 0.137),
          (g - 0.55) / 0.45);
  float sx = (px.x - u_center.x) / u_scale;
  float sy = (u_center.y - px.y) / u_scale;
  float r2 = sx * sx + sy * sy;
  if (r2 <= 1.0) {
    float sz = sqrt(1.0 - r2);
    float lat0 = u_view.x;
    float lon0 = u_view.y;
    vec3 east = vec3(-sin(lon0), cos(lon0), 0.0);
    vec3 vdir = vec3(cos(lat0) * cos(lon0), cos(lat0) * sin(lon0),
                     sin(lat0));
    vec3 north = vec3(-sin(lat0) * cos(lon0), -sin(lat0) * sin(lon0),
                      cos(lat0));
    vec3 p = sx * east + sy * north + sz * vdir;
    float lat = asin(clamp(p.z, -1.0, 1.0));
    float lon = atan(p.y, p.x);
    float altDeg =
        asin(clamp(dot(p, u_sun), -1.0, 1.0)) * 180.0 / PI;
    // Land: screen-space mask rendered from the same vector rings the
    // 2D base fills, so the coastline stays exactly as crisp.
    vec4 mask = texture2D(u_mask, v_uv);
    vec3 surf = mix(col, mask.rgb, mask.a);
    vec4 veil = veilAt(altDeg);
    surf = mix(surf, veil.rgb, veil.a * u_veilOn);
    // Night lights: the VIIRS mosaic itself, sampled in Web Mercator,
    // faded in with the same (1.5 - alt) / 9 curve as the light points.
    if (u_lightsReady > 0.5) {
      float lf = clamp((1.5 - altDeg) / 9.0, 0.0, 1.0) * u_lightsOn;
      if (lf > 0.001) {
        float latC = clamp(lat, -1.45, 1.45);
        float lonDeg = lon * 180.0 / PI;
        float gu = (lonDeg + 180.0) / 360.0 * 128.0;
        float merc = (1.0 - log(tan(latC) + 1.0 / cos(latC)) / PI) / 2.0
            * 128.0;
        vec2 luv = vec2((gu - 107.0) / 13.0, (merc - 45.0) / 11.0);
        if (luv.x >= 0.0 && luv.x <= 1.0 && luv.y >= 0.0 &&
            luv.y <= 1.0) {
          vec4 tex = texture2D(u_lights, vec2(luv.x, 1.0 - luv.y));
          surf += tex.rgb * tex.a * lf * 1.3;
        }
      }
    }
    col = surf;
  }
  gl_FragColor = vec4(col, 1.0);
}
`;

type GlobeGl = {
  gl: WebGLRenderingContext;
  maskTex: WebGLTexture;
  lightsTex: WebGLTexture;
  lightsReady: boolean;
  maskKey: string;
  uRes: WebGLUniformLocation | null;
  uCenter: WebGLUniformLocation | null;
  uScale: WebGLUniformLocation | null;
  uView: WebGLUniformLocation | null;
  uSun: WebGLUniformLocation | null;
  uMask: WebGLUniformLocation | null;
  uLights: WebGLUniformLocation | null;
  uLightsReady: WebGLUniformLocation | null;
  uLightsOn: WebGLUniformLocation | null;
  uVeilOn: WebGLUniformLocation | null;
};

function initGlobeGl(
  canvas: HTMLCanvasElement,
  onLightsReady: () => void,
): GlobeGl | null {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) return null;
  const compile = (type: number, src: string): WebGLShader | null => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return null;
    return shader;
  };
  const vs = compile(gl.VERTEX_SHADER, GLOBE_VERTEX_SHADER);
  const fs = compile(gl.FRAGMENT_SHADER, GLOBE_FRAGMENT_SHADER);
  if (!vs || !fs) return null;
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const posLoc = gl.getAttribLocation(program, "a_pos");
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
  const makeTexture = (): WebGLTexture | null => {
    const tex = gl.createTexture();
    if (!tex) return null;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return tex;
  };
  const maskTex = makeTexture();
  const lightsTex = makeTexture();
  if (!maskTex || !lightsTex) return null;
  // Placeholder so sampling before the mosaic arrives is defined.
  gl.bindTexture(gl.TEXTURE_2D, lightsTex);
  gl.texImage2D(
    gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE,
    new Uint8Array([0, 0, 0, 0]),
  );
  const state: GlobeGl = {
    gl,
    maskTex,
    lightsTex,
    lightsReady: false,
    maskKey: "",
    uRes: gl.getUniformLocation(program, "u_res"),
    uCenter: gl.getUniformLocation(program, "u_center"),
    uScale: gl.getUniformLocation(program, "u_scale"),
    uView: gl.getUniformLocation(program, "u_view"),
    uSun: gl.getUniformLocation(program, "u_sun"),
    uMask: gl.getUniformLocation(program, "u_mask"),
    uLights: gl.getUniformLocation(program, "u_lights"),
    uLightsReady: gl.getUniformLocation(program, "u_lightsReady"),
    uLightsOn: gl.getUniformLocation(program, "u_lightsOn"),
    uVeilOn: gl.getUniformLocation(program, "u_veilOn"),
  };
  const img = new Image();
  img.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, lightsTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    state.lightsReady = true;
    onLightsReady();
  };
  img.src = VIIRS_MOSAIC_URL;
  return state;
}

type View = { lat: number; lon: number; scale: number };

// Layer toggles (case #391): the face's left bar switches each layer.
// All on by default; the state is session-only and never persisted.
type LayerKey = "rain" | "sat" | "lights" | "daynight" | "sky";
type LayerState = Record<LayerKey, boolean>;
const ALL_LAYERS_ON: LayerState = {
  rain: true,
  sat: true,
  lights: true,
  daynight: true,
  sky: true,
};

// Prototype chrome (case #393): the left menu's order and the right
// panel's pages follow the layer order below.
const LAYER_ORDER: LayerKey[] = ["rain", "sat", "lights", "daynight", "sky"];
const LAYER_LABELS: Record<LayerKey, string> = {
  rain: "雨",
  sat: "衛星",
  lights: "夜の光",
  daynight: "昼夜",
  sky: "空",
};
const LAYER_ICONS: Record<LayerKey, ReactNode> = {
  rain: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 15h9.6a3.4 3.4 0 0 0 .5-6.75A5.2 5.2 0 0 0 7.1 9.6 3.4 3.4 0 0 0 7 15Z" />
      <path d="M8.5 18l-.8 2.4M12.5 18l-.8 2.4M16.5 18l-.8 2.4" />
    </svg>
  ),
  sat: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="10" y="10" width="5" height="5" rx="1" transform="rotate(45 12.5 12.5)" />
      <path d="M10.7 10.7 6.2 6.2M14.3 14.3l4.5 4.5" />
      <rect x="3.4" y="3.4" width="5" height="5" rx="1" transform="rotate(45 5.9 5.9)" />
      <path d="M16.8 4.2a5.4 5.4 0 0 1 3 3" />
    </svg>
  ),
  lights: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 4l1.6 4.4L17 10l-4.4 1.6L11 16l-1.6-4.4L5 10l4.4-1.6L11 4Z" />
      <path d="M18.3 14.8l.8 2.1 2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8.8-2.1Z" />
    </svg>
  ),
  daynight: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="7.5" />
      <path d="M12 4.5a7.5 7.5 0 0 1 0 15Z" fill="currentColor" stroke="none" />
    </svg>
  ),
  sky: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19.5 14.5A8.2 8.2 0 1 1 9.5 4.5a6.6 6.6 0 0 0 10 10Z" />
      <path d="M17.5 3.5l.5 1.4 1.4.5-1.4.5-.5 1.4-.5-1.4-1.4-.5 1.4-.5.5-1.4Z" fill="currentColor" stroke="none" />
    </svg>
  ),
};
const RAIN_TIERS = [
  { tier: 30, color: "#FF9900", name: "激しい雨" },
  { tier: 50, color: "#FF2800", name: "非常に激しい雨" },
  { tier: 80, color: "#B40068", name: "猛烈な雨" },
] as const;

type SatelliteData = {
  iss: TleEntry | null;
  trains: { id: string; members: TleEntry[] }[];
};

export default function LiveJapanGlobe({
  onEnterFlat,
}: {
  onEnterFlat: () => void;
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewRef = useRef<View>({
    lat: GLOW_QUIET_CENTER[0],
    lon: GLOW_QUIET_CENTER[1],
    scale: 0,
  });
  const fitScaleRef = useRef(0);
  const initialViewRef = useRef<View | null>(null);
  const frameRef = useRef<NationalForecastFrame | null>(null);
  const emergencyRef = useRef<EmergencyView | null>(null);
  const emergencyFramedRef = useRef(false);
  const [emergency, setEmergency] = useState<EmergencyView | null>(null);
  const framedRef = useRef(false);
  const sizeRef = useRef({ w: 0, h: 0, dpr: 1 });
  const onEnterFlatRef = useRef(onEnterFlat);
  onEnterFlatRef.current = onEnterFlat;
  const satRef = useRef<SatelliteData | null>(null);
  const satHitsRef = useRef<{ x: number; y: number }[]>([]);
  const skyHitsRef = useRef<{ x: number; y: number }[]>([]);
  const sunHitRef = useRef<{ x: number; y: number } | null>(null);
  const moonImgRef = useRef<HTMLImageElement | null>(null);
  const satNoticeRef = useRef("");
  const [satNotice, setSatNotice] = useState("");
  const flyRef = useRef<{
    fromLat: number;
    fromLon: number;
    toLat: number;
    toLon: number;
    startedAt: number;
  } | null>(null);
  const flyRafRef = useRef(0);
  const [layers, setLayers] = useState<LayerState>(ALL_LAYERS_ON);
  const layersRef = useRef<LayerState>(ALL_LAYERS_ON);
  const [selectedLayer, setSelectedLayer] = useState<LayerKey>("rain");
  const [panelOpen, setPanelOpen] = useState(false);
  const [frameInfo, setFrameInfo] = useState<{
    label: string;
    counts: Record<number, number>;
  } | null>(null);
  const [nextPass, setNextPass] = useState<{
    label: string;
    start: Date;
  } | null>(null);
  const [now, setNow] = useState(() => new Date());
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const glStateRef = useRef<GlobeGl | null | undefined>(undefined);
  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawRef = useRef<() => void>(() => {});

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { w, h, dpr } = sizeRef.current;
    const view = viewRef.current;
    if (!w || !h || !view.scale) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h / 2;
    const R = view.scale;
    const span = visibleSpanDeg(R, Math.min(w, h));
    const now = new Date();
    const sun = sunPosition(now);

    // Land. Rings fully on the far side are culled by their bounding circle.
    const trace = (target: CanvasRenderingContext2D, rings: Ring[]) => {
      target.beginPath();
      for (const ring of rings) {
        if (
          angularDistanceDeg(view.lat, view.lon, ring.cLat, ring.cLon) >
          92 + ring.radiusDeg
        ) {
          continue;
        }
        let started = false;
        for (const [lat, lon] of ring.pts) {
          const p = projectPoint(lat, lon, view.lat, view.lon, R, cx, cy);
          if (!p.visible) {
            started = false;
            continue;
          }
          if (!started) {
            target.moveTo(p.x, p.y);
            started = true;
          } else {
            target.lineTo(p.x, p.y);
          }
        }
      }
    };

    // WebGL base (case #389): ocean, land, day/night veil and the VIIRS
    // lights image, all in one fragment-shader pass. The land is passed
    // as a screen-space mask rendered from the same rings and is only
    // regenerated when the view changes. Any failure leaves glActive
    // false and the 2D base below draws instead.
    let glActive = false;
    const glCanvas = glCanvasRef.current;
    if (glCanvas) {
      if (glStateRef.current === undefined) {
        glStateRef.current = initGlobeGl(glCanvas, () => drawRef.current());
      }
      const st = glStateRef.current;
      if (st) {
        const maskKey = `${view.lat.toFixed(4)}|${view.lon.toFixed(4)}|${R}|${w}|${h}|${dpr}`;
        if (st.maskKey !== maskKey) {
          let maskCanvas = maskCanvasRef.current;
          if (!maskCanvas) {
            maskCanvas = document.createElement("canvas");
            maskCanvasRef.current = maskCanvas;
          }
          maskCanvas.width = canvas.width;
          maskCanvas.height = canvas.height;
          const mctx = maskCanvas.getContext("2d");
          if (mctx) {
            mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            mctx.clearRect(0, 0, w, h);
            trace(mctx, WORLD_RINGS);
            mctx.fillStyle = "#2b4a73";
            mctx.fill();
            trace(mctx, JAPAN_RINGS);
            mctx.fillStyle = "#33567f";
            mctx.fill();
            const { gl } = st;
            gl.bindTexture(gl.TEXTURE_2D, st.maskTex);
            gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
            gl.texImage2D(
              gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE,
              maskCanvas,
            );
            st.maskKey = maskKey;
          }
        }
        const { gl } = st;
        gl.viewport(0, 0, glCanvas.width, glCanvas.height);
        gl.uniform2f(st.uRes, glCanvas.width, glCanvas.height);
        gl.uniform2f(st.uCenter, cx * dpr, cy * dpr);
        gl.uniform1f(st.uScale, R * dpr);
        gl.uniform2f(st.uView, view.lat * RAD, view.lon * RAD);
        gl.uniform3f(
          st.uSun,
          Math.cos(sun.declination) * Math.cos(sun.longitude),
          Math.cos(sun.declination) * Math.sin(sun.longitude),
          Math.sin(sun.declination),
        );
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, st.maskTex);
        gl.uniform1i(st.uMask, 0);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, st.lightsTex);
        gl.uniform1i(st.uLights, 1);
        gl.uniform1f(st.uLightsReady, st.lightsReady ? 1 : 0);
        gl.uniform1f(st.uLightsOn, layersRef.current.lights ? 1 : 0);
        gl.uniform1f(st.uVeilOn, layersRef.current.daynight ? 1 : 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        glActive = true;
      }
    }

    if (!glActive) {

    // Ocean.
    const ocean = ctx.createRadialGradient(
      cx,
      cy,
      R * 0.1,
      cx,
      cy,
      Math.max(R, Math.max(w, h)),
    );
    ocean.addColorStop(0, "#14365f");
    ocean.addColorStop(0.55, "#0d2748");
    ocean.addColorStop(1, "#071423");
    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, w, h);

    trace(ctx, WORLD_RINGS);
    ctx.fillStyle = "#2b4a73";
    ctx.fill();
    trace(ctx, JAPAN_RINGS);
    ctx.fillStyle = "#33567f";
    ctx.fill();

    if (layersRef.current.daynight) {
    // Day/night shading. Along the centre-to-antisolar axis a surface point
    // at angular distance theta has solar altitude altC - theta, so gradient
    // stops are placed at screen offsets sin(altC - alt): geographically
    // anchored, with a warm band on the terminator itself.
    const altC = solarAltitude(view.lat, view.lon, sun);
    const sp = projectPoint(
      sun.declination / RAD,
      sun.longitude / RAD,
      view.lat,
      view.lon,
      R,
      cx,
      cy,
    );
    let dx = sp.x - cx;
    let dy = sp.y - cy;
    const len = Math.hypot(dx, dy);
    if (len < 0.5) {
      dx = 0;
      dy = -1;
    } else {
      dx /= len;
      dy /= len;
    }
    const ax = -dx;
    const ay = -dy;
    const grad = ctx.createLinearGradient(
      cx - ax * R,
      cy - ay * R,
      cx + ax * R,
      cy + ay * R,
    );
    const stops: [number, string][] = [
      [0, "rgba(4,10,24,0)"],
      [1, `rgba(2,6,18,${NIGHT_VEIL_MAX_ALPHA})`],
    ];
    const addStop = (alt: number, color: string) => {
      const t = Math.sin((altC - alt) * RAD);
      stops.push([Math.min(1, Math.max(0, (t + 1) / 2)), color]);
    };
    addStop(16, "rgba(4,10,24,0)");
    addStop(6, "rgba(4,10,24,0.05)");
    addStop(0, "rgba(150,66,32,0.20)");
    addStop(-6, "rgba(3,8,20,0.55)");
    addStop(-16, `rgba(2,6,18,${NIGHT_VEIL_MAX_ALPHA})`);
    stops.sort((a, b) => a[0] - b[0]);
    let last = -1;
    for (const [pos, color] of stops) {
      const p = Math.min(1, Math.max(pos, last + 0.001));
      grad.addColorStop(p, color);
      last = p;
    }
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = grad;
    ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    ctx.restore();
    }
    }

    // Sun marker and track (case #399): the sub-solar point as a
    // glowing disc on its ±12h path, in the same track grammar as the
    // satellites. Tapping it opens the day/night panel (see onUp).
    sunHitRef.current = null;
    if (layersRef.current.daynight) {
      const baseMs = now.getTime();
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.beginPath();
      let started = false;
      for (let k = -24; k <= 24; k++) {
        const st = sunPosition(new Date(baseMs + k * 1800000));
        const p = projectPoint(
          st.declination / RAD,
          st.longitude / RAD,
          view.lat,
          view.lon,
          R,
          cx,
          cy,
        );
        if (!p.visible) {
          started = false;
          continue;
        }
        if (!started) {
          ctx.moveTo(p.x, p.y);
          started = true;
        } else {
          ctx.lineTo(p.x, p.y);
        }
      }
      ctx.strokeStyle = "rgba(255, 214, 140, 0.5)";
      ctx.lineWidth = 1.1;
      ctx.stroke();
      const ps = projectPoint(
        sun.declination / RAD,
        sun.longitude / RAD,
        view.lat,
        view.lon,
        R,
        cx,
        cy,
      );
      if (ps.visible) {
        const core = 5;
        const haloR = core * 5;
        const halo = ctx.createRadialGradient(ps.x, ps.y, 0, ps.x, ps.y, haloR);
        halo.addColorStop(0, "rgba(255, 226, 160, 0.75)");
        halo.addColorStop(0.35, "rgba(255, 205, 110, 0.32)");
        halo.addColorStop(1, "rgba(255, 205, 110, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(ps.x, ps.y, haloR, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255, 246, 216, 0.98)";
        ctx.beginPath();
        ctx.arc(ps.x, ps.y, core, 0, Math.PI * 2);
        ctx.fill();
        sunHitRef.current = { x: ps.x, y: ps.y };
      }
      ctx.restore();
    }

    // Prefecture boundaries are drawn above the night veil (case #382):
    // under it they vanished with the land at night.
    const prefAlpha = Math.min(0.8, Math.max(0, (30 - span) / 22));
    if (prefAlpha > 0.02) {
      trace(ctx, JAPAN_RINGS);
      ctx.strokeStyle = `rgba(190, 220, 255, ${(prefAlpha * 0.5).toFixed(3)})`;
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }

    // Night lights (VIIRS-derived points), lit only where the sun is
    // down. Drawn additively with a halo on the brighter points (case
    // #384), the same light grammar as the rain dots: overlapping
    // points in cities accumulate into a glowing area, while a lone
    // rural point stays a point. Fallback only: with the WebGL base
    // active the lights come from the VIIRS mosaic texture instead.
    if (!glActive && layersRef.current.lights) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const lightScale = Math.min(
      GLOBE_LIGHT_SCALE_MAX,
      Math.max(1, span / GLOBE_LIGHT_SCALE_BASE_SPAN_DEG),
    );
    for (const [lat, lon, intensity] of LIGHTS) {
      const alt = solarAltitude(lat, lon, sun);
      if (alt >= 1.5) continue;
      const p = projectPoint(lat, lon, view.lat, view.lon, R, cx, cy);
      if (!p.visible) continue;
      const alpha = Math.min(1, (1.5 - alt) / 9) * (0.2 + 0.8 * intensity);
      const core = (0.7 + intensity * 1.5) * lightScale;
      if (intensity >= NIGHT_LIGHT_HALO_MIN_INTENSITY) {
        const haloR = core * NIGHT_LIGHT_HALO_RADIUS_FACTOR;
        const halo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, haloR);
        halo.addColorStop(0, `rgba(255, 196, 110, ${(alpha * 0.28).toFixed(3)})`);
        halo.addColorStop(1, "rgba(255, 196, 110, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(p.x, p.y, haloR, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, core, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 214, 150, ${(alpha * 0.85).toFixed(3)})`;
      ctx.fill();
    }
    ctx.restore();
    }

    // Rain dots from the live forecast frame. Drawn additively with a
    // halo (case #369), calmed toward the flat map's rendering on
    // 2026-12-07 (owner's field check: the wide dense halo and the
    // white-hot centre read neon against the dark disc, and stacked
    // halos washed dense areas out): the halo is tighter and weaker,
    // and the centre is a whisper, not a lamp. No blinking: rain stays
    // a sustained glow in the face's light grammar.
    const frame = frameRef.current;
    if (frame && layersRef.current.rain) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const area of frame.municipalities) {
        const pt = pointsRecord[area.code];
        if (!pt) continue;
        const color = TIER_COLORS[area.minimumMmPerHour];
        if (!color) continue;
        const p = projectPoint(pt[0], pt[1], view.lat, view.lon, R, cx, cy);
        if (!p.visible) continue;
        const core =
          area.minimumMmPerHour === 80
            ? 4.6
            : area.minimumMmPerHour === 50
              ? 3.8
              : 3.0;
        const haloR = core * 3.5;
        const halo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, haloR);
        halo.addColorStop(0, `${color}80`);
        halo.addColorStop(0.35, `${color}40`);
        halo.addColorStop(1, `${color}00`);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(p.x, p.y, haloR, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, core, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.45)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, core * 0.32, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Emergency Mode (case #407; tiers: case #431): while a face-tier
    // warning (alert level 5) is in effect, its
    // municipalities glow in a sustained warning red — the strongest
    // steady light in the face's grammar, never blinking — and the
    // satellite / sky layers step aside below. Level-3 items (plain
    // 警報 kinds, 氾濫警戒情報) are layer items only: they never take
    // over the face. Tsunami forecast zones have no representative
    // point; they ride on the headline band alone.
    const emergencyView = emergencyRef.current;
    if (emergencyView?.faceActive) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const item of emergencyView.items) {
        if (!item.point || item.cancelled || item.tier !== "face") continue;
        const p = projectPoint(item.point[0], item.point[1], view.lat, view.lon, R, cx, cy);
        if (!p.visible) continue;
        const core = 5.6;
        const haloR = core * 5;
        const halo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, haloR);
        halo.addColorStop(0, "rgba(255,45,32,0.72)");
        halo.addColorStop(0.35, "rgba(255,45,32,0.35)");
        halo.addColorStop(1, "rgba(255,45,32,0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(p.x, p.y, haloR, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#FF2D20";
        ctx.beginPath();
        ctx.arc(p.x, p.y, core, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.95)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, core * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Satellites (case #379): ground tracks and flowing light dots for
    // the ISS and any qualifying Starlink train whose subpoint is inside
    // the display window. Nothing is drawn when no pass is near Japan —
    // the layer is event-shaped, not always-on. Positions are SGP4
    // predictions from CelesTrak TLE, recomputed on every draw.
    const sat = satRef.current;
    satHitsRef.current = [];
    if (sat && layersRef.current.sat && !emergencyRef.current?.faceActive) {
      const drawTrack = (entry: TleEntry) => {
        const track = groundTrack(entry, now, 45, 60);
        ctx.beginPath();
        let started = false;
        for (const g of track) {
          const p = projectPoint(g.lat, g.lon, view.lat, view.lon, R, cx, cy);
          if (!p.visible) {
            started = false;
            continue;
          }
          if (!started) {
            ctx.moveTo(p.x, p.y);
            started = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        }
        ctx.strokeStyle = "rgba(160, 220, 255, 0.45)";
        ctx.lineWidth = 1.1;
        ctx.stroke();
      };
      const drawDot = (g: GeoPoint, core: number) => {
        const p = projectPoint(g.lat, g.lon, view.lat, view.lon, R, cx, cy);
        if (!p.visible) return;
        const haloR = core * 5;
        const halo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, haloR);
        halo.addColorStop(0, "rgba(190,230,255,0.65)");
        halo.addColorStop(0.35, "rgba(150,210,255,0.30)");
        halo.addColorStop(1, "rgba(150,210,255,0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(p.x, p.y, haloR, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(235,248,255,0.98)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, core, 0, Math.PI * 2);
        ctx.fill();
        satHitsRef.current.push({ x: p.x, y: p.y });
      };
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      if (sat.iss) {
        const g = satelliteGeoAt(sat.iss, now);
        if (g && inRegion(g, DISPLAY_REGION)) {
          drawTrack(sat.iss);
          drawDot(g, 3.0);
        }
      }
      for (const train of sat.trains) {
        const geos = train.members
          .map((m) => satelliteGeoAt(m, now))
          .filter((g): g is GeoPoint => g !== null);
        if (!geos.some((g) => inRegion(g, DISPLAY_REGION))) continue;
        drawTrack(train.members[0]);
        for (const g of geos) drawDot(g, 1.9);
      }
      ctx.restore();
    }

    // Sky layer (case #395): the moon's phase photo at the sub-lunar
    // point, and — inside the Geminids window — a star at the radiant's
    // zenith point. Taps on either open the sky panel (see onUp).
    skyHitsRef.current = [];
    if (layersRef.current.sky && !emergencyRef.current?.faceActive) {
      const skyNow = new Date();
      // Moon track (case #399): the sub-lunar point's ±12h path at
      // 30-minute steps, so the photo marker reads as moving along it.
      const baseMs = skyNow.getTime();
      ctx.beginPath();
      let started = false;
      for (let k = -24; k <= 24; k++) {
        const tp = moonSubPoint(new Date(baseMs + k * 1800000));
        const p = projectPoint(tp.lat, tp.lon, view.lat, view.lon, R, cx, cy);
        if (!p.visible) {
          started = false;
          continue;
        }
        if (!started) {
          ctx.moveTo(p.x, p.y);
          started = true;
        } else {
          ctx.lineTo(p.x, p.y);
        }
      }
      ctx.strokeStyle = "rgba(255, 240, 200, 0.4)";
      ctx.lineWidth = 1.1;
      ctx.stroke();
      const mp = moonSubPoint(skyNow);
      const pm = projectPoint(mp.lat, mp.lon, view.lat, view.lon, R, cx, cy);
      if (pm.visible) {
        const r = 13;
        const glow = ctx.createRadialGradient(pm.x, pm.y, 0, pm.x, pm.y, r * 2.2);
        glow.addColorStop(0, "rgba(255,244,200,0.35)");
        glow.addColorStop(1, "rgba(255,244,200,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(pm.x, pm.y, r * 2.2, 0, Math.PI * 2);
        ctx.fill();
        const img = moonImgRef.current;
        if (img) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(pm.x, pm.y, r, 0, Math.PI * 2);
          ctx.clip();
          ctx.drawImage(img, pm.x - r, pm.y - r, r * 2, r * 2);
          ctx.restore();
        } else {
          ctx.fillStyle = "#f5eeda";
          ctx.beginPath();
          ctx.arc(pm.x, pm.y, r * 0.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = "rgba(255,240,200,0.55)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(pm.x, pm.y, r, 0, Math.PI * 2);
        ctx.stroke();
        skyHitsRef.current.push({ x: pm.x, y: pm.y });
      }
      if (geminidsActive(skyNow)) {
        const rp = subPointOf(GEMINIDS.raDeg, GEMINIDS.decDeg, skyNow);
        const pr = projectPoint(rp.lat, rp.lon, view.lat, view.lon, R, cx, cy);
        if (pr.visible) {
          const s = 15;
          const glow = ctx.createRadialGradient(pr.x, pr.y, 0, pr.x, pr.y, s * 2);
          glow.addColorStop(0, "rgba(255,233,168,0.55)");
          glow.addColorStop(1, "rgba(255,233,168,0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(pr.x, pr.y, s * 2, 0, Math.PI * 2);
          ctx.fill();
          const t = s * 0.18;
          ctx.fillStyle = "#ffe9a8";
          ctx.beginPath();
          ctx.moveTo(pr.x, pr.y - s);
          ctx.quadraticCurveTo(pr.x, pr.y - t, pr.x + s, pr.y);
          ctx.quadraticCurveTo(pr.x, pr.y - t, pr.x, pr.y + s);
          ctx.quadraticCurveTo(pr.x, pr.y - t, pr.x - s, pr.y);
          ctx.quadraticCurveTo(pr.x, pr.y - t, pr.x, pr.y - s);
          ctx.fill();
          skyHitsRef.current.push({ x: pr.x, y: pr.y });
        }
      }
    }

    // Atmosphere rim, only when the whole disc is on screen.
    if (R <= Math.min(w, h) * 0.75) {
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(140,190,255,0.35)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }, []);

  drawRef.current = draw;

  const applyFraming = useCallback(() => {
    if (framedRef.current) return;
    const frame = frameRef.current;
    const { w, h } = sizeRef.current;
    if (!frame || !w || !h) return;
    const center = initialGlowCenter(frame.municipalities, pointsRecord);
    const bounds = initialGlowBounds(frame.municipalities, pointsRecord);
    const span = framingSpanDeg(bounds, center);
    const scale = scaleForSpan(span, Math.min(w, h));
    viewRef.current = { lat: center[0], lon: center[1], scale };
    initialViewRef.current = { ...viewRef.current };
    framedRef.current = true;
  }, []);

  const clampScale = useCallback((scale: number) => {
    const fit = fitScaleRef.current;
    if (!fit) return scale;
    const max = (initialViewRef.current?.scale ?? fit * 8) * 2.2;
    return Math.min(max, Math.max(fit, scale));
  }, []);

  const cycleLayer = useCallback(
    (dir: 1 | -1) => {
      const idx = LAYER_ORDER.indexOf(selectedLayer);
      setSelectedLayer(
        LAYER_ORDER[(idx + dir + LAYER_ORDER.length) % LAYER_ORDER.length],
      );
    },
    [selectedLayer],
  );

  const zoomBy = useCallback(
    (factor: number) => {
      viewRef.current = {
        ...viewRef.current,
        scale: clampScale(viewRef.current.scale * factor),
      };
      draw();
    },
    [clampScale, draw],
  );

  const showAll = useCallback(() => {
    if (fitScaleRef.current) {
      viewRef.current = { ...viewRef.current, scale: fitScaleRef.current };
      draw();
    }
  }, [draw]);

  const resetInitial = useCallback(() => {
    if (initialViewRef.current) {
      viewRef.current = { ...initialViewRef.current };
      draw();
    }
  }, [draw]);

  // The during-pass notice chip flies the globe to the satellite's
  // current position instead of leaving for the pass list (case #414):
  // the pass is happening here and now, so the face stays the stage.
  // The zoom scale is left as the user set it.
  const flyToSatellite = useCallback(() => {
    const sat = satRef.current;
    if (!sat) return;
    const now = new Date();
    const nearGeo = (entry: TleEntry | null): GeoPoint | null => {
      if (!entry) return null;
      const g = satelliteGeoAt(entry, now);
      return g && inRegion(g, DISPLAY_REGION) ? g : null;
    };
    let target = nearGeo(sat.iss);
    if (!target) {
      for (const train of sat.trains) {
        for (const member of train.members) {
          target = nearGeo(member);
          if (target) break;
        }
        if (target) break;
      }
    }
    if (!target) return;
    cancelAnimationFrame(flyRafRef.current);
    flyRef.current = {
      fromLat: viewRef.current.lat,
      fromLon: viewRef.current.lon,
      toLat: Math.min(62, Math.max(-62, target.lat)),
      toLon: target.lon,
      startedAt: performance.now(),
    };
    const step = () => {
      const fly = flyRef.current;
      if (!fly) return;
      const t = Math.min(1, (performance.now() - fly.startedAt) / 900);
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      let dLon = fly.toLon - fly.fromLon;
      dLon = ((dLon + 540) % 360) - 180;
      viewRef.current = {
        ...viewRef.current,
        lat: fly.fromLat + (fly.toLat - fly.fromLat) * e,
        lon: fly.fromLon + dLon * e,
      };
      draw();
      if (t < 1) flyRafRef.current = requestAnimationFrame(step);
      else flyRef.current = null;
    };
    flyRafRef.current = requestAnimationFrame(step);
  }, [draw]);

  const toggleLayer = useCallback(
    (key: LayerKey) => {
      const next = { ...layersRef.current, [key]: !layersRef.current[key] };
      layersRef.current = next;
      setLayers(next);
      if (key === "sat" && !next.sat) {
        satNoticeRef.current = "";
        setSatNotice("");
      }
      setSelectedLayer(key);
      draw();
    },
    [draw],
  );

  // Size tracking + placeholder framing before data arrives.
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const observer = new ResizeObserver(() => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      sizeRef.current = { w: rect.width, h: rect.height, dpr };
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      const glCanvasEl = glCanvasRef.current;
      if (glCanvasEl) {
        glCanvasEl.width = Math.round(rect.width * dpr);
        glCanvasEl.height = Math.round(rect.height * dpr);
      }
      fitScaleRef.current = (Math.min(rect.width, rect.height) / 2) * 0.98;
      if (!viewRef.current.scale) {
        viewRef.current = {
          lat: GLOW_QUIET_CENTER[0],
          lon: GLOW_QUIET_CENTER[1],
          scale: scaleForSpan(
            GLOBE_QUIET_SPAN_DEG,
            Math.min(rect.width, rect.height),
          ),
        };
      }
      applyFraming();
      draw();
    });
    observer.observe(wrap);
    return () => observer.disconnect();
  }, [applyFraming, draw]);

  // Forecast data: same endpoint and initial selection as the flat top.
  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const response = await fetch("/api/rain/national-forecast", {
          cache: "no-store",
        });
        if (!response.ok) return;
        const raw: unknown = await response.json();
        // The endpoint returns a tile-built snapshot whose frame counts
        // vary by edition (future frames only; the extended band runs
        // from +10 min). The strict canonical reader
        // (readNationalForecastSnapshotForDisplay) rejects that shape
        // outright and silently drops the extended band even when it
        // passes, which left the globe blank on most editions (case
        // #373). The flat top reads the same response as-is, so the
        // globe does the same behind a minimal shape guard.
        if (
          !raw ||
          typeof raw !== "object" ||
          !Array.isArray((raw as NationalForecastSnapshot).frames)
        ) {
          return;
        }
        const snapshot = raw as NationalForecastSnapshot;
        // Same initial selection as the flat glow view (case #367): the
        // earliest future slot, not the all-times peak — with time = null
        // forecastMapSelection merges every valid time, which made the
        // globe's dots disagree with the flat map under the same label.
        const initial = forecastMapSelection(snapshot, "all", null);
        const next = initial.slots.find((slot) => slot.time > Date.now());
        const selection = next
          ? forecastMapSelection(snapshot, "all", next.time)
          : initial;
        if (!alive) return;
        frameRef.current = selection.frame ?? null;
        if (selection.frame) {
          const time = new Date(forecastTime(selection.frame.validTime));
          const counts: Record<number, number> = {};
          for (const m of selection.frame.municipalities) {
            counts[m.minimumMmPerHour] =
              (counts[m.minimumMmPerHour] ?? 0) + 1;
          }
          setFrameInfo({
            label: `${new Intl.DateTimeFormat("ja-JP", {
              hour: "2-digit",
              minute: "2-digit",
              timeZone: "Asia/Tokyo",
            }).format(time)}の予報`,
            counts,
          });
        }
        applyFraming();
        draw();
      } catch {
        // Keep the previous frame; the next refresh retries.
      }
    };
    void load();
    const id = setInterval(load, 60_000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [applyFraming, draw]);

  // Emergency Mode (case #407): poll the current warning state. When an
  // emergency with municipality points first appears, frame on the
  // warned area once (the #361/#363 framing helpers, fed with the warned
  // municipalities); the user's own pan/zoom keeps control afterwards.
  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const response = await fetch("/api/emergency/current", { cache: "no-store" });
        if (!response.ok) return;
        const view = (await response.json()) as EmergencyView;
        if (!alive) return;
        const wasActive = emergencyRef.current?.faceActive ?? false;
        emergencyRef.current = view;
        setEmergency(view);
        if (view.faceActive && !wasActive && !emergencyFramedRef.current) {
          const areas = [...new Map(view.items
            .filter(item => item.point && item.tier === "face")
            .map(item => [item.areaCode.slice(0, 5), { code: item.areaCode.slice(0, 5), minimumMmPerHour: 80 as const }]))
            .values()];
          const { w, h } = sizeRef.current;
          if (areas.length && w && h) {
            const center = initialGlowCenter(areas, pointsRecord);
            const bounds = initialGlowBounds(areas, pointsRecord);
            const span = framingSpanDeg(bounds, center);
            const scale = scaleForSpan(span, Math.min(w, h));
            viewRef.current = { lat: center[0], lon: center[1], scale };
            initialViewRef.current = { ...viewRef.current };
            framedRef.current = true;
            emergencyFramedRef.current = true;
          }
        }
        if (!view.faceActive) emergencyFramedRef.current = false;
        draw();
      } catch {
        // Keep the previous state; the next refresh retries.
      }
    };
    void load();
    const id = setInterval(load, 60_000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [draw]);

  // The sun moves: refresh the shading once a minute.
  useEffect(() => {
    const id = setInterval(draw, 60_000);
    return () => clearInterval(id);
  }, [draw]);

  // Prototype clock (case #393): one-second tick for the JST/UTC readout.
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // Moon phase still (case #395): reload when the 1/32-cycle index rolls.
  const moonIndex = moonPhase(now).imageIndex;
  useEffect(() => {
    const img = new Image();
    img.src = `/moon/moon-${String(moonIndex).padStart(2, "0")}.jpg`;
    img.onload = () => {
      moonImgRef.current = img;
      draw();
    };
  }, [moonIndex, draw]);

  // Satellite data (case #379): our own API route selects the ISS and
  // the qualifying trains from CelesTrak TLE (cached server-side for
  // hours). Refetched every 30 minutes; failures simply leave the
  // satellite layer off and never affect the rain globe.
  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const response = await fetch("/api/satellites/tle");
        if (!response.ok) return;
        const payload = (await response.json()) as {
          iss: { name: string; line1: string; line2: string } | null;
          trains: {
            id: string;
            members: { name: string; line1: string; line2: string }[];
          }[];
        };
        if (!alive) return;
        satRef.current = {
          iss: payload.iss
            ? entryFromLines(payload.iss.name, payload.iss.line1, payload.iss.line2)
            : null,
          trains: payload.trains
            .map((t) => ({
              id: t.id,
              members: t.members
                .map((m) => entryFromLines(m.name, m.line1, m.line2))
                .filter((e): e is TleEntry => e !== null),
            }))
            .filter((t) => t.members.length > 0),
        };
        // Next Japan-region pass for the satellite panel page (case #393).
        const nowD = new Date();
        let best: { label: string; start: Date } | null = null;
        const consider = (label: string, entry: TleEntry | null) => {
          if (!entry) return;
          const first = predictPasses(entry, nowD, 48)[0];
          if (first && (!best || first.start < best.start)) {
            best = { label, start: first.start };
          }
        };
        consider("ISS", satRef.current.iss);
        for (const train of satRef.current.trains) {
          consider("スターリンクトレイン", train.members[0] ?? null);
        }
        setNextPass(best);
        draw();
      } catch {
        // Keep the previous data; the next refresh retries.
      }
    };
    void load();
    const id = setInterval(load, 30 * 60_000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [draw]);

  // Satellites move fast: while one is in the display window, redraw
  // every 5 seconds so the light actually flows, and keep the notice
  // chip in sync.
  useEffect(() => {
    const id = setInterval(() => {
      const sat = satRef.current;
      if (!sat) return;
      const now = new Date();
      const near = (entry: TleEntry | null): boolean => {
        if (!entry) return false;
        const g = satelliteGeoAt(entry, now);
        return !!g && inRegion(g, DISPLAY_REGION);
      };
      const issNear = near(sat.iss);
      const trainNear = sat.trains.some((t) => t.members.some((m) => near(m)));
      const notice =
        issNear && trainNear
          ? "ISSとスターリンクトレインが日本付近を通過中"
          : issNear
            ? "ISSが日本付近を通過中"
            : trainNear
              ? "スターリンクトレインが日本付近を通過中"
              : "";
      const shownNotice = layersRef.current.sat ? notice : "";
      if (shownNotice !== satNoticeRef.current) {
        satNoticeRef.current = shownNotice;
        setSatNotice(shownNotice);
      }
      if (shownNotice) draw();
    }, 5_000);
    return () => clearInterval(id);
  }, [draw]);

  // Drag to rotate, pinch / wheel to zoom, tap to hand over to the flat map.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pointers = new Map<number, { x: number; y: number }>();
    let lastX = 0;
    let lastY = 0;
    let moved = 0;
    let pinchDist = 0;

    const onDown = (event: PointerEvent) => {
      // A touch of the globe cancels any notice-chip flight (case #414):
      // the user's hand always wins over the animation.
      flyRef.current = null;
      cancelAnimationFrame(flyRafRef.current);
      canvas.setPointerCapture(event.pointerId);
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      lastX = event.clientX;
      lastY = event.clientY;
      moved = 0;
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
      }
    };
    const onMove = (event: PointerEvent) => {
      if (!pointers.has(event.pointerId)) return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      const view = viewRef.current;
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinchDist > 0 && dist > 0) {
          viewRef.current = {
            ...view,
            scale: clampScale(view.scale * (dist / pinchDist)),
          };
          draw();
        }
        pinchDist = dist;
        moved += 10;
        return;
      }
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      lastX = event.clientX;
      lastY = event.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      if (!view.scale) return;
      const dLon = -(dx / view.scale) / RAD;
      const dLat = (dy / view.scale) / RAD;
      viewRef.current = {
        lat: Math.min(62, Math.max(-62, view.lat + dLat)),
        lon: view.lon + dLon,
        scale: view.scale,
      };
      draw();
    };
    const onUp = (event: PointerEvent) => {
      pointers.delete(event.pointerId);
      if (pointers.size === 0 && moved < 7) {
        // A tap on a satellite dot goes to the satellite layer top
        // (case #379); any other tap hands over to the flat map.
        const rect = canvas.getBoundingClientRect();
        const tx = event.clientX - rect.left;
        const ty = event.clientY - rect.top;
        if (
          skyHitsRef.current.some(
            (hit) => Math.hypot(hit.x - tx, hit.y - ty) < 30,
          )
        ) {
          setSelectedLayer("sky");
          setPanelOpen(true);
          return;
        }
        const sunHit = sunHitRef.current;
        if (sunHit && Math.hypot(sunHit.x - tx, sunHit.y - ty) < 30) {
          setSelectedLayer("daynight");
          setPanelOpen(true);
          return;
        }
        if (
          satHitsRef.current.some(
            (hit) => Math.hypot(hit.x - tx, hit.y - ty) < 30,
          )
        ) {
          window.location.assign("/satellites");
          return;
        }
        onEnterFlatRef.current();
      }
    };
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const view = viewRef.current;
      if (!view.scale) return;
      viewRef.current = {
        ...view,
        scale: clampScale(view.scale * Math.exp(-event.deltaY * 0.0012)),
      };
      draw();
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("wheel", onWheel);
    };
  }, [clampScale, draw]);

  const clockDate = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    timeZone: "Asia/Tokyo",
  }).format(now);
  const clockTime = (tz: string) =>
    new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZone: tz,
    }).format(now);
  const sunNow = sunPosition(now);
  const subLat = (sunNow.declination / RAD).toFixed(1);
  const subLon = (((sunNow.longitude / RAD + 540) % 360) - 180).toFixed(1);
  const phase = moonPhase(now);
  const moonSrc = `/moon/moon-${String(phase.imageIndex).padStart(2, "0")}.jpg`;
  const geminidsNow = geminidsActive(now);
  const nextPassText = nextPass
    ? `次の日本付近通過：${nextPass.label} ${new Intl.DateTimeFormat("ja-JP", {
        month: "numeric",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Tokyo",
      }).format(nextPass.start)}ごろ`
    : "48時間以内に日本付近の通過はありません";
  // Emergency band (levels 5 and 4): when a face-tier item exists the
  // band speaks for it alone; a band-tier item (level 4) gets the band
  // without the takeover.
  const bandItems = (emergency?.items ?? []).filter(item => item.tier !== "layer");
  const bandShown = bandItems.some(item => item.tier === "face")
    ? bandItems.filter(item => item.tier === "face")
    : bandItems;

  return (
    <div ref={wrapRef} className={emergency?.bandActive ? `${styles.globeWrap} ${styles.globeWrapBand}` : styles.globeWrap}>
      <canvas
        ref={glCanvasRef}
        className={styles.globeGlCanvas}
        aria-hidden="true"
      />
      <canvas
        ref={canvasRef}
        className={styles.globeCanvas}
        aria-label="LIVE JAPAN 地球儀"
      />
      {emergency?.bandActive && (
        <a href="/emergency" className={styles.globeEmergencyBand}>
          <span className={styles.globeEmergencyKind}>
            緊急 {[...new Set(bandShown.map(item => item.kindName))].join("・")}
          </span>
          <span className={styles.globeEmergencyHeadline}>
            {bandShown.find(item => !item.cancelled)?.headline ?? bandShown[0]?.headline}
          </span>
        </a>
      )}
      <div className={styles.globeSide}>
        <div className={styles.globeLayers} role="group" aria-label="レイヤー表示切替">
          {LAYER_ORDER.map((key) => (
            <button
              key={key}
              type="button"
              className={styles.globeLayerBtn}
              aria-pressed={layers[key]}
              data-on={layers[key] ? "true" : "false"}
              data-selected={selectedLayer === key ? "true" : "false"}
              onClick={() => toggleLayer(key)}
            >
              {LAYER_ICONS[key]}
              <span className={styles.globeLayerLabel}>{LAYER_LABELS[key]}</span>
              <span
                className={styles.globeLayerDot}
                data-on={layers[key] ? "true" : "false"}
              />
            </button>
          ))}
        </div>
        <button type="button" className={styles.globeResetBtn} onClick={resetInitial}>
          初期に戻す
        </button>
        <div className={styles.globeSideDivider} />
        <button type="button" className={styles.globeZoomBtn} onClick={() => zoomBy(1.45)} aria-label="拡大">
          ＋
        </button>
        <button type="button" className={styles.globeZoomBtn} onClick={() => zoomBy(1 / 1.45)} aria-label="縮小">
          −
        </button>
        <button type="button" className={styles.globeFullBtn} onClick={showAll}>
          全体
        </button>
      </div>
      {satNotice && (
        <button
          type="button"
          className={styles.globeSatNotice}
          onClick={flyToSatellite}
        >
          {satNotice} — 軌跡へ
        </button>
      )}
      {panelOpen ? (
        <section className={styles.globePanel} aria-label="レイヤー情報">
          {selectedLayer === "rain" && (
            <>
              <h3>雨の強さ</h3>
              <p className={styles.globePanelSub}>
                大雨予報の階調 ・ 1時間雨量
                <br />
                {frameInfo
                  ? `${frameInfo.label} 時点の予報中事案`
                  : "予報を取得中"}
              </p>
              {RAIN_TIERS.map(({ tier, color, name }) => (
                <div key={tier} className={styles.globePanelRow}>
                  <span
                    className={styles.globePanelDot}
                    style={{ background: color }}
                  />
                  {tier} mm/h {name}（
                  {frameInfo ? (frameInfo.counts[tier] ?? 0) : "—"}）
                </div>
              ))}
              <p className={styles.globePanelNote}>
                地球儀をタップすると平面マップ（雨のレイヤートップ）へ進みます。
              </p>
              <p className={styles.globePanelCredit}>
                地形：Natural Earth・都道府県：dataofjapan／夜の光：VIIRS
                (EOG)／雨：気象庁
              </p>
            </>
          )}
          {selectedLayer === "sat" && (
            <>
              <h3>衛星</h3>
              <p className={styles.globePanelSub}>
                日本上空を横切る軌道
                <br />
                軌道データ（TLE）による予測
              </p>
              <div className={styles.globePanelRow}>
                <span
                  className={styles.globePanelDot}
                  style={{ background: "#7ce7ff", borderRadius: "50%" }}
                />
                ISS
              </div>
              <div className={styles.globePanelRow}>
                <span
                  className={styles.globePanelDot}
                  style={{ background: "#ffe9a8", borderRadius: "50%" }}
                />
                スターリンクトレイン
              </div>
              <p className={styles.globePanelNote}>
                {nextPassText}
                <br />
                軌道の線や光の点をタップすると、通過リストへ進みます。
              </p>
              <p className={styles.globePanelNote}>
                <a className={styles.globePanelLink} href="/satellites/skyview">
                  空にかざして見る
                </a>
                ：スマホを空に向けるとISSの通り道が見えます
              </p>
            </>
          )}
          {selectedLayer === "lights" && (
            <>
              <h3>夜の光</h3>
              <p className={styles.globePanelSub}>
                夜側で灯る都市の光
                <br />
                太陽の位置で明るさが変わる
              </p>
              <div className={styles.globePanelRow}>
                <span
                  className={styles.globePanelDot}
                  style={{ background: "#ffd9a0", borderRadius: "50%" }}
                />
                都市の光
              </div>
              <p className={styles.globePanelNote}>
                明暗の境界（夕焼けの帯）が列島を横切る時間帯がいちばん映えます。
              </p>
            </>
          )}
          {selectedLayer === "daynight" && (
            <>
              <h3>昼と夜</h3>
              <p className={styles.globePanelSub}>
                太陽の位置で地表の明るさが変わる
                <br />
                1分ごとに再計算
              </p>
              <div className={styles.globePanelRow}>
                <span className={styles.globePanelHalf} />
                昼側 / 夜側
              </div>
              <div className={styles.globePanelRow}>
                <span
                  className={styles.globePanelDot}
                  style={{ background: "#ffd9a0", borderRadius: "50%" }}
                />
                夜の街の光
              </div>
              <p className={styles.globePanelNote}>
                現在の太陽直下点
                <br />
                緯度 {subLat}° / 経度 {subLon}°
              </p>
            </>
          )}
          {selectedLayer === "sky" && (
            <>
              <h3>空</h3>
              <p className={styles.globePanelSub}>
                今日の月と、空の出来事
              </p>
              <img
                className={styles.globeMoonImg}
                src={moonSrc}
                alt={`今日の月（${phase.nameJa}）`}
              />
              <div className={styles.globePanelRow}>
                <span
                  className={styles.globePanelDot}
                  style={{ background: "#f5eeda", borderRadius: "50%" }}
                />
                {phase.nameJa}
              </div>
              <div className={styles.globePanelRow}>
                <span
                  className={styles.globePanelDot}
                  style={{ background: "#a9c3e2", borderRadius: "50%" }}
                />
                月齢 {phase.ageDays.toFixed(1)}日 ・ 照らし具合{" "}
                {Math.round(phase.illumination * 100)}%
              </div>
              <p className={styles.globePanelNote}>
                次の空イベント
                <br />
                <a className={styles.globePanelLink} href="/sky/2026-12-14-geminids">
                  ふたご座流星群
                </a>
                ：12月14日 23時ごろ極大
                {geminidsNow && (
                  <>
                    <br />
                    いま、放射点の星が出ています。
                  </>
                )}
              </p>
              <p className={styles.globePanelNote}>
                <a className={styles.globePanelLink} href="/sky">
                  空の予定を見る
                </a>
                ：これからの空の出来事（カレンダー）
              </p>
              <p className={styles.globePanelCredit}>
                月の画像：NASA SVS／放射点：国立天文台の公表値
              </p>
            </>
          )}
          <div className={styles.globePanelNav}>
            <button type="button" onClick={() => cycleLayer(-1)} aria-label="前のレイヤー">
              ‹
            </button>
            <button type="button" onClick={() => setPanelOpen(false)} aria-label="パネルを閉じる">
              ≡
            </button>
            <button type="button" onClick={() => cycleLayer(1)} aria-label="次のレイヤー">
              ›
            </button>
          </div>
        </section>
      ) : (
        <button
          type="button"
          className={styles.globePanelOpen}
          onClick={() => setPanelOpen(true)}
          aria-label="パネルを開く"
        >
          ≡
        </button>
      )}
      <div className={styles.globeClock} aria-hidden="true">
        <div className={styles.globeClockDate}>{clockDate}</div>
        <div className={styles.globeClockTimes}>
          <span>
            <b>{clockTime("Asia/Tokyo")}</b>
            <small>JST</small>
          </span>
          <span className={styles.globeClockUtc}>
            <b>{clockTime("UTC")}</b>
            <small>UTC</small>
          </span>
        </div>
      </div>
    </div>
  );
}
