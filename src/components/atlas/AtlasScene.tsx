"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Hand, RotateCw } from "lucide-react";
import { mountStage, type MountedStage } from "@/lib/three-stage";
import { createGlowSprite, createLabelSprite } from "@/lib/three-helpers";
import { atlas } from "@/lib/preview-fixtures";

export type AtlasLayer = "demand" | "competition" | "probability";

type AtlasSceneProps = {
  layer: AtlasLayer;
  replayToken: number;
};

type SceneStatus = "loading" | "ready" | "error";

const LAYER_IDS: AtlasLayer[] = ["demand", "competition", "probability"];

const ROUTES: Record<AtlasLayer, [number, number][]> = {
  demand: [
    [-5.1, -3.1],
    [-4.0, -1.8],
    [-2.6, -0.9],
    [-1.2, -0.1],
    [0.55, 0.75],
  ],
  competition: [
    [-5.0, 1.4],
    [-3.4, 1.0],
    [-2.0, 0.6],
    [-0.5, -0.2],
    [0.9, -0.9],
  ],
  probability: [
    [-5.0, 0.9],
    [-3.8, 0.3],
    [-2.4, -0.4],
    [-0.6, -0.8],
    [0.8, -0.1],
    [2.2, 0.9],
  ],
};

const HOTSPOTS: Record<
  AtlasLayer,
  { label: string; x: number; z: number }[]
> = {
  demand: [
    { label: "AI search demand", x: 0.55, z: 0.75 },
    { label: "Pricing intent", x: -2.6, z: -0.9 },
    { label: "Local pack", x: 2.7, z: -1.15 },
  ],
  competition: [
    { label: "Crowded ridge", x: 0.9, z: -0.9 },
    { label: "Weak incumbent", x: -2.0, z: 0.6 },
    { label: "Open flank", x: 3.0, z: 1.1 },
  ],
  probability: [
    { label: "Quickest win", x: 0.9, z: -0.9 },
    { label: "Pricing pages", x: -3.1, z: 0.0 },
    { label: "AI answers", x: 2.2, z: 0.9 },
  ],
};

const WIDTH = 11;
const DEPTH = 7.4;
const SEG_X = 96;
const SEG_Z = 64;
const ROW = SEG_X + 1;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function gauss(
  x: number,
  z: number,
  cx: number,
  cz: number,
  sx: number,
  sz: number,
  amp: number,
) {
  const dx = (x - cx) / sx;
  const dz = (z - cz) / sz;
  return amp * Math.exp(-(dx * dx + dz * dz));
}

function baseHeight(x: number, z: number) {
  return (
    0.09 +
    0.035 * Math.sin(x * 0.9 + z * 0.6) * Math.cos(z * 0.8) +
    0.025 * Math.sin(x * 1.7 - z * 0.5)
  );
}

const HEIGHT_FUNCTIONS: Record<AtlasLayer, (x: number, z: number) => number> = {
  demand: (x, z) =>
    baseHeight(x, z) +
    gauss(x, z, -2.6, -0.9, 1.25, 0.85, 1.55) +
    gauss(x, z, 0.55, 0.75, 1.0, 0.8, 1.15) +
    gauss(x, z, 2.7, -1.15, 0.8, 0.6, 0.95) +
    gauss(x, z, 1.85, 1.9, 0.9, 0.55, 0.68),
  competition: (x, z) =>
    baseHeight(x, z) +
    gauss(x, z, -2.0, 0.6, 1.5, 1.0, 1.25) +
    gauss(x, z, 0.9, -0.9, 1.2, 0.95, 1.25) +
    gauss(x, z, 3.0, 1.1, 0.9, 0.75, 1.0) +
    gauss(x, z, -0.3, 2.0, 1.1, 0.55, 0.55),
  probability: (x, z) =>
    baseHeight(x, z) +
    gauss(x, z, -3.1, 0.0, 0.95, 0.75, 1.05) +
    gauss(x, z, -0.6, -0.8, 1.15, 0.85, 1.55) +
    gauss(x, z, 1.5, 0.5, 1.05, 0.85, 1.2) +
    gauss(x, z, 3.2, 1.5, 0.8, 0.6, 0.72),
};

function AtlasFallback() {
  return (
    <div
      className="scene-fallback"
      role="img"
      aria-label="Static terrain diagram with three peaks and an orange route climbing to the highest one."
    >
      <svg viewBox="0 0 420 300" fill="none" aria-hidden>
        <path d="M28 224L126 118L196 166L266 82L392 196L392 252L28 252Z" fill="#DED5C3" />
        <path d="M28 224L126 118L196 166L266 82L392 196" stroke="#151510" strokeWidth="1.6" />
        <path d="M126 118L140 252M196 166L204 252M266 82L284 252" stroke="#151510" strokeOpacity="0.22" />
        {[178, 204, 228].map((y) => (
          <path key={y} d={`M40 ${y}H384`} stroke="#151510" strokeOpacity="0.12" />
        ))}
        <path d="M64 242C112 214 116 176 166 184C214 192 214 110 266 82" stroke="#F2552C" strokeWidth="4" strokeLinecap="round" />
        <circle cx="266" cy="82" r="8" fill="#F2552C" />
        <circle cx="266" cy="82" r="19" stroke="#F2552C" strokeOpacity="0.3" strokeWidth="2" />
        <rect x="278" y="48" width="112" height="30" rx="15" fill="#151510" />
        <text x="334" y="67" textAnchor="middle" fill="#FFF7EC" fontSize="11" fontWeight="600">
          Quickest win
        </text>
      </svg>
      <p>3D preview needs WebGL. This is the same terrain as a still diagram.</p>
    </div>
  );
}

export default function AtlasScene({ layer, replayToken }: AtlasSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<MountedStage | null>(null);
  const layerRef = useRef<AtlasLayer>(layer);
  const replayRef = useRef(0);
  const [status, setStatus] = useState<SceneStatus>("loading");
  const [attempt, setAttempt] = useState(0);

  const activeLayer = atlas.layers.find((item) => item.id === layer) ?? atlas.layers[0];

  useEffect(() => {
    layerRef.current = layer;
    stageRef.current?.invalidate();
  }, [layer]);

  useEffect(() => {
    replayRef.current += 1;
    stageRef.current?.invalidate();
  }, [replayToken]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setStatus("loading");

    const mounted = mountStage({
      canvas,
      maxDpr: 1.7,
      onReady: () => setStatus("ready"),
      onError: () => setStatus("error"),
      init: () => {
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 120);
        const lookAt = new THREE.Vector3(-0.15, 0.55, 0);

        const hemisphere = new THREE.HemisphereLight(0xfffbf1, 0x8a8376, 1.35);
        scene.add(hemisphere);
        const keyLight = new THREE.DirectionalLight(0xfff4e2, 2.25);
        keyLight.position.set(5, 9, 4);
        scene.add(keyLight);
        const fillLight = new THREE.DirectionalLight(0x9fb4ff, 0.55);
        fillLight.position.set(-6, 4, -5);
        scene.add(fillLight);

        const grid = new THREE.GridHelper(18, 18, 0x151510, 0x151510);
        grid.position.y = -0.38;
        const gridMaterial = grid.material as THREE.LineBasicMaterial;
        gridMaterial.transparent = true;
        gridMaterial.opacity = 0.065;
        scene.add(grid);

        /* Terrain ------------------------------------------------------- */
        const geometry = new THREE.PlaneGeometry(WIDTH, DEPTH, SEG_X, SEG_Z);
        geometry.rotateX(-Math.PI / 2);
        const positionAttr = geometry.attributes.position as THREE.BufferAttribute;
        const vertexCount = positionAttr.count;

        const xs = new Float32Array(vertexCount);
        const zs = new Float32Array(vertexCount);
        for (let i = 0; i < vertexCount; i += 1) {
          xs[i] = positionAttr.getX(i);
          zs[i] = positionAttr.getZ(i);
        }

        const layerHeights = {} as Record<AtlasLayer, Float32Array>;
        const layerMax = {} as Record<AtlasLayer, number>;
        for (const layerId of LAYER_IDS) {
          const heights = new Float32Array(vertexCount);
          let max = 0;
          for (let i = 0; i < vertexCount; i += 1) {
            const value = HEIGHT_FUNCTIONS[layerId](xs[i], zs[i]);
            heights[i] = value;
            if (value > max) max = value;
          }
          layerHeights[layerId] = heights;
          layerMax[layerId] = max;
        }

        const indexFor = (x: number, z: number) => {
          const ix = clamp(Math.round(((x + WIDTH / 2) / WIDTH) * SEG_X), 0, SEG_X);
          const iz = clamp(
            Math.round(((DEPTH / 2 - z) / DEPTH) * SEG_Z),
            0,
            SEG_Z,
          );
          return iz * ROW + ix;
        };

        const heightAt = (heights: Float32Array, x: number, z: number) =>
          heights[indexFor(x, z)];

        const colors = new Float32Array(vertexCount * 3);
        geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

        const lowColor = new THREE.Color("#d9d0be");
        const midColor = new THREE.Color("#7c93ef");
        const highColor = new THREE.Color("#ff6338");
        const tempColor = new THREE.Color();

        const applyTerrain = (heights: Float32Array, maxHeight: number) => {
          for (let i = 0; i < vertexCount; i += 1) {
            const height = heights[i];
            positionAttr.setY(i, height);
            const t = clamp(height / maxHeight, 0, 1);
            if (t < 0.55) {
              tempColor.copy(lowColor).lerp(midColor, t / 0.55);
            } else {
              tempColor.copy(midColor).lerp(highColor, (t - 0.55) / 0.45);
            }
            colors[i * 3] = tempColor.r;
            colors[i * 3 + 1] = tempColor.g;
            colors[i * 3 + 2] = tempColor.b;
          }
          positionAttr.needsUpdate = true;
          geometry.attributes.color.needsUpdate = true;
          geometry.computeVertexNormals();
        };

        const currentHeights = new Float32Array(layerHeights[layerRef.current]);
        const fromHeights = new Float32Array(vertexCount);
        let targetLayer = layerRef.current;
        let lastLayer = targetLayer;
        let morph = 1;
        applyTerrain(currentHeights, layerMax[targetLayer]);

        const terrainMaterial = new THREE.MeshLambertMaterial({
          vertexColors: true,
          side: THREE.DoubleSide,
        });
        const terrain = new THREE.Mesh(geometry, terrainMaterial);
        scene.add(terrain);

        const wireMaterial = new THREE.MeshBasicMaterial({
          color: 0x151510,
          wireframe: true,
          transparent: true,
          opacity: 0.13,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        });
        const wireTerrain = new THREE.Mesh(geometry, wireMaterial);
        wireTerrain.renderOrder = 1;
        scene.add(wireTerrain);

        const plinth = new THREE.Mesh(
          new THREE.BoxGeometry(WIDTH + 0.08, 0.2, DEPTH + 0.08),
          new THREE.MeshLambertMaterial({ color: 0x1a1a15 }),
        );
        plinth.position.y = -0.055;
        scene.add(plinth);

        /* Hotspot pins --------------------------------------------------- */
        const pinSets = {} as Record<
          AtlasLayer,
          { group: THREE.Group; x: number; z: number }[]
        >;
        for (const layerId of LAYER_IDS) {
          pinSets[layerId] = HOTSPOTS[layerId].map((spot, index) => {
            const group = new THREE.Group();
            const stem = new THREE.Mesh(
              new THREE.CylinderGeometry(0.012, 0.012, 0.62, 6),
              new THREE.MeshBasicMaterial({
                color: 0x151510,
                transparent: true,
                opacity: 0.55,
              }),
            );
            stem.position.y = 0.31;
            group.add(stem);

            const head = new THREE.Mesh(
              new THREE.SphereGeometry(index === 0 ? 0.09 : 0.07, 16, 16),
              new THREE.MeshBasicMaterial({
                color: index === 0 ? 0xf2552c : 0x1f45ff,
              }),
            );
            head.position.y = 0.62;
            group.add(head);

            const label = createLabelSprite(spot.label, {
              theme: "light",
              height: 0.32,
            });
            label.position.y = 0.95;
            group.add(label);

            group.position.set(
              spot.x,
              heightAt(currentHeights, spot.x, spot.z),
              spot.z,
            );
            group.visible = layerId === targetLayer;
            scene.add(group);
            return { group, x: spot.x, z: spot.z };
          });
        }

        /* Routes --------------------------------------------------------- */
        const orangeGlow: [number, string][] = [
          [0, "rgba(255, 122, 82, 0.95)"],
          [0.3, "rgba(242, 85, 44, 0.42)"],
          [1, "rgba(242, 85, 44, 0)"],
        ];

        type RouteEntry = {
          group: THREE.Group;
          tube: THREE.Mesh;
          tubeMaterial: THREE.MeshBasicMaterial;
          indexCount: number;
          beacon: THREE.Group;
          glow: THREE.Sprite;
          label: THREE.Sprite;
        };

        const routeEntries = {} as Record<AtlasLayer, RouteEntry>;

        for (const layerId of LAYER_IDS) {
          const group = new THREE.Group();
          const heights = layerHeights[layerId];
          const controlPoints = ROUTES[layerId].map(
            ([x, z]) => new THREE.Vector3(x, heightAt(heights, x, z) + 0.15, z),
          );
          const curve = new THREE.CatmullRomCurve3(controlPoints);
          const tubeGeometry = new THREE.TubeGeometry(curve, 220, 0.052, 7, false);
          const tubeMaterial = new THREE.MeshBasicMaterial({
            color: 0xf2552c,
            transparent: true,
            opacity: 0,
            depthWrite: false,
          });
          const tube = new THREE.Mesh(tubeGeometry, tubeMaterial);
          tube.renderOrder = 3;
          group.add(tube);

          const end = controlPoints[controlPoints.length - 1];
          const beacon = new THREE.Group();
          beacon.position.set(end.x, end.y + 0.08, end.z);
          const sphere = new THREE.Mesh(
            new THREE.SphereGeometry(0.14, 20, 20),
            new THREE.MeshBasicMaterial({ color: 0xff5a2a }),
          );
          beacon.add(sphere);
          const glow = createGlowSprite(orangeGlow, 1.35, 0.85);
          beacon.add(glow);
          beacon.visible = false;
          group.add(beacon);

          const label = createLabelSprite("Route to page one", {
            theme: "light",
            height: 0.34,
          });
          label.position.set(end.x + 0.25, end.y + 0.86, end.z);
          (label.material as THREE.SpriteMaterial).opacity = 0;
          group.add(label);

          group.visible = layerId === targetLayer;
          scene.add(group);

          const index = tubeGeometry.index;
          routeEntries[layerId] = {
            group,
            tube,
            tubeMaterial,
            indexCount: index ? index.count : 0,
            beacon,
            glow,
            label,
          };
        }

        let routeProgress = 0;
        let routeOpacity = 0;
        let lastReplay = -1;

        const resetRoute = () => {
          routeProgress = 0;
          routeOpacity = 0;
        };

        /* Camera and pointer orbit -------------------------------------- */
        let yaw = 0.74;
        let pitch = 0.62;
        let targetYaw = yaw;
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        let targetPitch = pitch;
        let radius = 17.6;
        let dragging = false;
        let lastX = 0;
        let lastY = 0;

        const placeCamera = () => {
          const cosPitch = Math.cos(pitch);
          camera.position.set(
            lookAt.x + radius * cosPitch * Math.sin(yaw),
            lookAt.y + radius * Math.sin(pitch),
            lookAt.z + radius * cosPitch * Math.cos(yaw),
          );
          camera.lookAt(lookAt);
        };
        placeCamera();

        const onPointerDown = (event: PointerEvent) => {
          dragging = true;
          lastX = event.clientX;
          lastY = event.clientY;
          canvas.setPointerCapture(event.pointerId);
          canvas.style.cursor = "grabbing";
        };
        const onPointerMove = (event: PointerEvent) => {
          if (!dragging) return;
          const dx = event.clientX - lastX;
          const dy = event.clientY - lastY;
          lastX = event.clientX;
          lastY = event.clientY;
          targetYaw -= dx * 0.005;
          targetPitch = clamp(targetPitch + dy * 0.0035, 0.3, 1.12);
        };
        const endDrag = (event: PointerEvent) => {
          dragging = false;
          if (canvas.hasPointerCapture(event.pointerId)) {
            canvas.releasePointerCapture(event.pointerId);
          }
          canvas.style.cursor = "grab";
        };
        canvas.addEventListener("pointerdown", onPointerDown);
        canvas.addEventListener("pointermove", onPointerMove);
        canvas.addEventListener("pointerup", endDrag);
        canvas.addEventListener("pointercancel", endDrag);
        canvas.addEventListener("lostpointercapture", endDrag);

        return {
          update: (_elapsed, delta) => {
            const active = layerRef.current;
            if (active !== lastLayer) {
              fromHeights.set(currentHeights);
              targetLayer = active;
              lastLayer = active;
              morph = 0;
              resetRoute();
              for (const layerId of LAYER_IDS) {
                for (const pin of pinSets[layerId]) {
                  pin.group.visible = layerId === active;
                }
                routeEntries[layerId].group.visible = layerId === active;
              }
            }

            const replay = replayRef.current;
            if (replay !== lastReplay) {
              lastReplay = replay;
              resetRoute();
            }

            if (morph < 1) {
              morph = Math.min(1, morph + delta / 0.78);
              const eased =
                morph < 0.5
                  ? 2 * morph * morph
                  : 1 - Math.pow(-2 * morph + 2, 2) / 2;
              const destination = layerHeights[targetLayer];
              for (let i = 0; i < vertexCount; i += 1) {
                currentHeights[i] =
                  fromHeights[i] + (destination[i] - fromHeights[i]) * eased;
              }
              applyTerrain(currentHeights, layerMax[targetLayer]);
            }

            for (const pin of pinSets[targetLayer]) {
              pin.group.position.y = heightAt(currentHeights, pin.x, pin.z);
            }

            if (!dragging && !reducedMotion) targetYaw += delta * 0.052;
            const follow = 1 - Math.exp(-delta * 6);
            yaw += (targetYaw - yaw) * follow;
            pitch += (targetPitch - pitch) * follow;
            placeCamera();

            const visibleFactor =
              morph < 0.62 ? 0 : Math.min(1, (morph - 0.62) / 0.38);
            routeProgress = Math.min(1, routeProgress + delta / 1.75);
            const routeEase = 1 - Math.pow(1 - routeProgress, 3);
            const entry = routeEntries[targetLayer];
            if (entry) {
              entry.tube.geometry.setDrawRange(
                0,
                Math.max(6, Math.floor(entry.indexCount * routeEase)),
              );
              routeOpacity = Math.min(1, routeOpacity + delta * 2.2);
              entry.tubeMaterial.opacity = 0.96 * visibleFactor * routeOpacity;
              const labelOpacity =
                visibleFactor * clamp((routeProgress - 0.68) / 0.32, 0, 1);
              (entry.label.material as THREE.SpriteMaterial).opacity = labelOpacity;
              const beaconVisible = routeProgress > 0.86 && visibleFactor > 0.5;
              entry.beacon.visible = beaconVisible;
              if (beaconVisible) {
                const grow = clamp((routeProgress - 0.86) / 0.14, 0, 1);
                entry.beacon.scale.setScalar(0.4 + grow * 0.6);
                (entry.glow.material as THREE.SpriteMaterial).opacity =
                  0.55 + Math.sin(_elapsed * 2) * 0.12;
              }
            }

            wireMaterial.opacity = 0.11 + (1 - morph) * 0.05;
          },
          render: (renderer) => {
            renderer.render(scene, camera);
          },
          resize: (width, height) => {
            const nextAspect = width / height;
            camera.aspect = nextAspect;
            radius = 19.4 / Math.max(0.7, Math.min(nextAspect, 1.25));
            placeCamera();
            camera.updateProjectionMatrix();
          },
          dispose: () => {
            canvas.removeEventListener("pointerdown", onPointerDown);
            canvas.removeEventListener("pointermove", onPointerMove);
            canvas.removeEventListener("pointerup", endDrag);
            canvas.removeEventListener("pointercancel", endDrag);
            canvas.removeEventListener("lostpointercapture", endDrag);
            scene.traverse((object) => {
              const mesh = object as THREE.Mesh;
              mesh.geometry?.dispose?.();
              const material = (
                mesh as THREE.Mesh & {
                  material?: THREE.Material | THREE.Material[];
                }
              ).material;
              const materials = Array.isArray(material)
                ? material
                : material
                  ? [material]
                  : [];
              for (const item of materials) {
                const mapped = item as THREE.Material & {
                  map?: THREE.Texture | null;
                };
                mapped.map?.dispose?.();
                item.dispose();
              }
            });
          },
        };
      },
    });

    stageRef.current = mounted;
    return () => {
      mounted.dispose();
      stageRef.current = null;
    };
  }, [attempt]);

  return (
    <div className="atlas-stage scene-stage" data-status={status}>
      <canvas
        ref={canvasRef}
        className="scene-canvas"
        role="img"
        aria-label={`Interactive 3D search terrain showing the ${activeLayer.tab.toLowerCase()} layer. The landscape rises into peaks, with an orange route climbing to the highest-priority cluster. Drag to tilt the terrain.`}
      />

      <div className="scene-hud">
        <div className="hud-top">
          <span className="hud-chip hud-chip--label">
            <span className="hud-pulse" aria-hidden />
            Terrain model
          </span>
          <span className="hud-chip hud-chip--quiet">
            {activeLayer.tab} layer
          </span>
        </div>
        <div className="hud-bottom">
          <span className="hud-hint">
            <Hand size={15} strokeWidth={1.8} aria-hidden />
            Drag to tilt
          </span>
          <span className="hud-legend" aria-hidden>
            <span>Low</span>
            <span className="hud-gradient" />
            <span>High</span>
          </span>
        </div>
      </div>

      {status === "loading" ? (
        <div className="scene-loading" role="status">
          <span className="scene-loading-dot" aria-hidden />
          Surveying terrain…
        </div>
      ) : null}

      {status === "error" ? (
        <div className="scene-error">
          <AtlasFallback />
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => setAttempt((value) => value + 1)}
          >
            <RotateCw size={15} strokeWidth={1.8} aria-hidden />
            Retry 3D
          </button>
        </div>
      ) : null}
    </div>
  );
}
