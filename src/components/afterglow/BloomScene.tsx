"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Hand, RotateCw } from "lucide-react";
import { mountStage, type MountedStage } from "@/lib/three-stage";
import { createGlowSprite, makeRadialTexture } from "@/lib/three-helpers";
import { afterglow } from "@/lib/preview-fixtures";

type BloomSceneProps = {
  week: number;
};

type SceneStatus = "loading" | "ready" | "error";

type RingDefinition = {
  count: number;
  length: number;
  width: number;
  curl: number;
  cup: number;
  closedTilt: number;
  openTilt: number;
  phase: number;
  scale: number;
  colors: { deep: string; mid: string; tip: string; cream: string };
  seed: number;
};

const RINGS: RingDefinition[] = [
  {
    count: 6,
    length: 1.62,
    width: 0.95,
    curl: 0.36,
    cup: 0.52,
    closedTilt: 0.08,
    openTilt: 0.72,
    phase: 0.2,
    scale: 0.92,
    colors: {
      deep: "#4a1c2b",
      mid: "#c75d61",
      tip: "#ffd4bb",
      cream: "#fff2e5",
    },
    seed: 0.2,
  },
  {
    count: 9,
    length: 2.1,
    width: 1.18,
    curl: 0.56,
    cup: 0.66,
    closedTilt: 0.12,
    openTilt: 1.08,
    phase: 0.72,
    scale: 0.95,
    colors: {
      deep: "#3a1522",
      mid: "#aa4654",
      tip: "#ff9d81",
      cream: "#ffe5cf",
    },
    seed: 0.52,
  },
  {
    count: 12,
    length: 2.48,
    width: 1.42,
    curl: 0.72,
    cup: 0.78,
    closedTilt: 0.17,
    openTilt: 1.36,
    phase: 0.1,
    scale: 0.97,
    colors: {
      deep: "#2a0f1a",
      mid: "#7e3147",
      tip: "#f38c77",
      cream: "#f5d6a7",
    },
    seed: 0.84,
  },
];

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function BloomFallback() {
  const petals = [0, 45, 90, 135, 180, 225, 270, 315];
  return (
    <div
      className="scene-fallback"
      role="img"
      aria-label="Static illustration of a peach and rose flower opening over twelve weeks."
    >
      <svg viewBox="0 0 360 320" fill="none" aria-hidden>
        <defs>
          <radialGradient id="bloom-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFA07F" stopOpacity="0.45" />
            <stop offset="55%" stopColor="#B3475A" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#120E11" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="bloom-petal" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#7E3147" />
            <stop offset="58%" stopColor="#FF9D81" />
            <stop offset="100%" stopColor="#F5D6A7" />
          </linearGradient>
          <linearGradient id="bloom-inner" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#C75D61" />
            <stop offset="100%" stopColor="#FFF2E5" />
          </linearGradient>
        </defs>
        <circle cx="180" cy="160" r="148" fill="url(#bloom-halo)" />
        <g transform="translate(180 168)">
          {petals.map((angle) => (
            <g key={angle} transform={`rotate(${angle})`}>
              <path
                d="M0 4C-34 -28 -42 -88 -8 -126C8 -142 22 -140 34 -122C62 -84 48 -28 0 4Z"
                fill="url(#bloom-petal)"
                stroke="#F5D6A7"
                strokeOpacity="0.24"
                transform="translate(0 8)"
              />
            </g>
          ))}
          {[20, 80, 140, 200, 260, 320].map((angle) => (
            <g key={angle} transform={`rotate(${angle})`}>
              <path
                d="M0 4C-24 -22 -30 -68 -6 -98C8 -112 20 -108 28 -94C44 -64 32 -24 0 4Z"
                fill="url(#bloom-inner)"
                opacity="0.96"
                transform="translate(0 5)"
              />
            </g>
          ))}
          <circle cx="0" cy="2" r="23" fill="#FFE2BF" />
          <circle cx="0" cy="2" r="44" fill="#FFA07F" fillOpacity="0.22" />
        </g>
      </svg>
      <p>3D preview needs WebGL. This is the bloom as a still illustration.</p>
    </div>
  );
}

function createPetalGeometry(
  length: number,
  width: number,
  curl: number,
  cup: number,
) {
  const geometry = new THREE.PlaneGeometry(width, length, 16, 30);
  const position = geometry.attributes.position as THREE.BufferAttribute;
  const uv = geometry.attributes.uv as THREE.BufferAttribute;

  for (let i = 0; i < position.count; i += 1) {
    const across = position.getX(i) / (width * 0.5);
    const along = clamp(position.getY(i) / length + 0.5, 0, 1);
    const shape = Math.pow(Math.sin(Math.PI * Math.pow(along, 0.86)), 0.78);
    const x = across * width * 0.5 * shape;
    const y = along * length;
    const z =
      -cup * Math.pow(Math.abs(across), 1.55) * shape +
      curl * Math.pow(along, 2.15) +
      0.045 * Math.sin(along * Math.PI * 2.6) * shape;
    position.setXYZ(i, x, y, z);
    uv.setXY(i, across * 0.5 + 0.5, along);
  }

  position.needsUpdate = true;
  uv.needsUpdate = true;
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

function createPetalMaterial(
  colors: RingDefinition["colors"],
  seed: number,
) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      uOpen: { value: 0.6 },
      uTime: { value: 0 },
      uSeed: { value: seed },
      uDeep: { value: new THREE.Color(colors.deep) },
      uMid: { value: new THREE.Color(colors.mid) },
      uTip: { value: new THREE.Color(colors.tip) },
      uCream: { value: new THREE.Color(colors.cream) },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vView = normalize(-mvPosition.xyz);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform float uOpen;
      uniform float uTime;
      uniform float uSeed;
      uniform vec3 uDeep;
      uniform vec3 uMid;
      uniform vec3 uTip;
      uniform vec3 uCream;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vec3 normal = normalize(vNormal);
        vec3 view = normalize(vView);
        float facing = abs(dot(normal, view));
        float edge = pow(1.0 - facing, 1.7);
        float along = smoothstep(0.0, 0.72, vUv.y);
        vec3 colour = mix(uDeep, uMid, along);
        colour = mix(colour, uTip, smoothstep(0.58, 1.0, vUv.y) * 0.88);

        float vein = smoothstep(0.78, 1.0, abs(sin(vUv.x * 15.7079 + uSeed * 5.0)));
        vein *= 0.15 * (1.0 - vUv.y * 0.55);
        colour = mix(colour, uCream, vein);

        float rim = smoothstep(0.74, 1.0, vUv.y) * smoothstep(0.7, 1.0, abs(vUv.x - 0.5) * 2.0);
        colour = mix(colour, uCream, rim * 0.34);

        colour = mix(colour, uCream, edge * (0.34 + 0.18 * uOpen));
        colour += uTip * edge * (0.12 + 0.22 * uOpen);

        float pulse = 0.016 * sin(uTime * 0.8 + uSeed * 8.0 + vUv.y * 4.0);
        colour += pulse;

        gl_FragColor = vec4(colour, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}

export default function BloomScene({ week }: BloomSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<MountedStage | null>(null);
  const progressRef = useRef(clamp(week / 12, 0, 1));
  const [status, setStatus] = useState<SceneStatus>("loading");
  const [attempt, setAttempt] = useState(0);

  const phase =
    [...afterglow.phases].reverse().find((item) => week >= item.week) ??
    afterglow.phases[0];

  useEffect(() => {
    progressRef.current = clamp(week / 12, 0, 1);
    stageRef.current?.invalidate();
  }, [week]);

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
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
        const lookAt = new THREE.Vector3(0, -0.05, 0);

        const flower = new THREE.Group();
        flower.position.set(0, 0.05, 0);
        scene.add(flower);

        const aura = createGlowSprite(
          [
            [0, "rgba(255, 160, 127, 0.46)"],
            [0.3, "rgba(190, 82, 102, 0.24)"],
            [0.66, "rgba(88, 34, 58, 0.12)"],
            [1, "rgba(18, 14, 17, 0)"],
          ],
          8.5,
          0.7,
        );
        aura.position.set(0, 0.2, -2.1);
        scene.add(aura);

        /* Petals -------------------------------------------------------- */
        const petalMaterials: THREE.ShaderMaterial[] = [];
        const petals: {
          mesh: THREE.Mesh;
          ring: RingDefinition;
          index: number;
          wobble: number;
        }[] = [];

        RINGS.forEach((ring) => {
          const geometry = createPetalGeometry(
            ring.length,
            ring.width,
            ring.curl,
            ring.cup,
          );
          const material = createPetalMaterial(ring.colors, ring.seed);
          petalMaterials.push(material);

          for (let i = 0; i < ring.count; i += 1) {
            const pivot = new THREE.Group();
            pivot.rotation.y =
              ring.phase + (i / ring.count) * Math.PI * 2 + (i % 2) * 0.07;
            const mesh = new THREE.Mesh(geometry, material);
            mesh.position.z = 0.08 + (i % 2) * 0.025;
            mesh.rotation.x = ring.closedTilt;
            mesh.rotation.z = 0.085 * Math.sin(i * 2.4 + ring.seed * 6);
            pivot.add(mesh);
            flower.add(pivot);
            petals.push({
              mesh,
              ring,
              index: i,
              wobble: 0.045 * Math.sin(i * 1.9 + ring.seed * 4),
            });
          }
        });

        /* Core and stamens ---------------------------------------------- */
        const coreGroup = new THREE.Group();
        coreGroup.position.y = 0.1;
        flower.add(coreGroup);

        const core = new THREE.Mesh(
          new THREE.SphereGeometry(0.35, 28, 28),
          new THREE.MeshBasicMaterial({ color: 0xffe3bd }),
        );
        coreGroup.add(core);

        const coreHalo = createGlowSprite(
          [
            [0, "rgba(255, 240, 214, 0.95)"],
            [0.3, "rgba(255, 180, 140, 0.52)"],
            [1, "rgba(255, 160, 127, 0)"],
          ],
          2.8,
          0.85,
        );
        coreGroup.add(coreHalo);

        const stamenGroup = new THREE.Group();
        coreGroup.add(stamenGroup);
        const filamentMaterial = new THREE.MeshBasicMaterial({ color: 0xf3c696 });
        const tipMaterial = new THREE.MeshBasicMaterial({ color: 0xffe8c8 });

        for (let i = 0; i < 16; i += 1) {
          const angle = i * 2.39996;
          const reach = 0.14 + ((i * 7) % 5) * 0.028;
          const height = 0.5 + ((i * 11) % 4) * 0.065;
          const filament = new THREE.Mesh(
            new THREE.CylinderGeometry(0.01, 0.016, height, 5),
            filamentMaterial,
          );
          filament.position.set(
            Math.cos(angle) * reach,
            height * 0.5,
            Math.sin(angle) * reach,
          );
          filament.rotation.z = -Math.cos(angle) * 0.42;
          filament.rotation.x = Math.sin(angle) * 0.42;
          stamenGroup.add(filament);

          const tip = new THREE.Mesh(
            new THREE.SphereGeometry(0.042, 10, 10),
            tipMaterial,
          );
          tip.position.set(
            Math.cos(angle) * (reach + height * 0.29),
            height * 0.96,
            Math.sin(angle) * (reach + height * 0.29),
          );
          stamenGroup.add(tip);
        }

        /* Pollen -------------------------------------------------------- */
        const pollenCount = 250;
        const pollenBase = new Float32Array(pollenCount * 3);
        const pollenPhases = new Float32Array(pollenCount);
        const pollenPositions = new Float32Array(pollenCount * 3);
        for (let i = 0; i < pollenCount; i += 1) {
          const angle = i * 2.39996;
          const radius = 1.25 + ((i * 37) % 100) * 0.018;
          pollenBase[i * 3] = Math.cos(angle) * radius;
          pollenBase[i * 3 + 1] = (((i * 53) % 200) / 100 - 1) * 2.1;
          pollenBase[i * 3 + 2] = Math.sin(angle) * radius * 0.78;
          pollenPhases[i] = (i * 1.37) % 6.283;
        }
        const pollenGeometry = new THREE.BufferGeometry();
        pollenGeometry.setAttribute(
          "position",
          new THREE.BufferAttribute(pollenPositions, 3),
        );
        const pollenMaterial = new THREE.PointsMaterial({
          map: makeRadialTexture(
            [
              [0, "rgba(255, 242, 220, 1)"],
              [0.3, "rgba(255, 170, 136, 0.8)"],
              [1, "rgba(255, 160, 127, 0)"],
            ],
            96,
          ),
          color: 0xffd7b0,
          size: 0.11,
          sizeAttenuation: true,
          transparent: true,
          opacity: 0.6,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        const pollen = new THREE.Points(pollenGeometry, pollenMaterial);
        flower.add(pollen);

        /* Pointer orbit -------------------------------------------------- */
        let yaw = 0.24;
        let pitch = 0.44;
        let targetYaw = yaw;
        let targetPitch = pitch;
        let dragging = false;
        let lastX = 0;
        let lastY = 0;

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
          targetYaw -= dx * 0.006;
          targetPitch = clamp(targetPitch + dy * 0.004, 0.12, 1.02);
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

        let open = reduced ? progressRef.current : 0.2;

        return {
          update: (elapsed, delta) => {
            const targetOpen = progressRef.current;
            if (reduced) {
              open = targetOpen;
            } else {
              open += (targetOpen - open) * (1 - Math.exp(-delta * 4.6));
            }
            const eased = open * open * (3 - 2 * open);

            for (const petal of petals) {
              const tilt =
                THREE.MathUtils.lerp(
                  petal.ring.closedTilt,
                  petal.ring.openTilt,
                  eased,
                ) +
                petal.wobble * eased +
                Math.sin(elapsed * 0.7 + petal.index * 0.9 + petal.ring.seed * 5) *
                  0.012 *
                  eased;
              petal.mesh.rotation.x = tilt;
              petal.mesh.rotation.z =
                0.085 * Math.sin(petal.index * 2.4 + petal.ring.seed * 6) +
                Math.sin(elapsed * 0.55 + petal.index * 1.3) * 0.022 * eased;
              const scale = (0.58 + 0.42 * eased) * petal.ring.scale;
              petal.mesh.scale.setScalar(scale);
            }

            for (const material of petalMaterials) {
              material.uniforms.uOpen.value = eased;
              material.uniforms.uTime.value = elapsed;
            }

            coreGroup.scale.setScalar(0.74 + eased * 0.26);
            coreHalo.scale.setScalar(
              2.1 + eased * 1.45 + Math.sin(elapsed * 1.1) * 0.08,
            );
            (coreHalo.material as THREE.SpriteMaterial).opacity =
              0.42 + eased * 0.46;
            stamenGroup.scale.setScalar(0.66 + eased * 0.34);
            stamenGroup.rotation.y = elapsed * 0.12;

            (aura.material as THREE.SpriteMaterial).opacity = 0.42 + eased * 0.34;
            aura.scale.setScalar(7.6 + eased * 1.2);

            for (let i = 0; i < pollenCount; i += 1) {
              const phaseValue = pollenPhases[i];
              const drift = 0.55 + eased * 0.45;
              pollenPositions[i * 3] =
                pollenBase[i * 3] +
                Math.cos(elapsed * 0.22 + phaseValue) * 0.14 * drift;
              pollenPositions[i * 3 + 1] =
                pollenBase[i * 3 + 1] * (0.72 + eased * 0.28) +
                Math.sin(elapsed * 0.36 + phaseValue) * 0.2;
              pollenPositions[i * 3 + 2] =
                pollenBase[i * 3 + 2] +
                Math.sin(elapsed * 0.19 + phaseValue) * 0.12 * drift;
            }
            pollenGeometry.attributes.position.needsUpdate = true;
            pollenMaterial.opacity = 0.24 + eased * 0.56;
            pollenMaterial.size = 0.075 + eased * 0.055;

            if (!dragging && !reduced) {
              targetYaw += delta * (0.07 + eased * 0.08);
            }
            const follow = reduced ? 1 : 1 - Math.exp(-delta * 6);
            yaw += (targetYaw - yaw) * follow;
            pitch += (targetPitch - pitch) * follow;
            flower.rotation.y = yaw;
            flower.rotation.x = pitch;
          },
          render: (renderer) => {
            renderer.render(scene, camera);
          },
          resize: (width, height) => {
            const aspect = width / height;
            camera.aspect = aspect;
            const radius = 9.9 / Math.max(0.72, Math.min(aspect, 1.15));
            camera.position.set(0, 0.8, radius);
            camera.lookAt(lookAt);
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
    <div className="afterglow-stage scene-stage" data-status={status}>
      <canvas
        ref={canvasRef}
        className="scene-canvas"
        role="img"
        aria-label={`Interactive 3D authority bloom at week ${week} of 12. Rose and peach petals open wider as the twelve-week model advances. Drag to turn the bloom.`}
      />

      <div className="scene-hud">
        <div className="hud-top">
          <span className="hud-chip">
            <span className="hud-pulse" aria-hidden />
            Authority bloom
          </span>
          <span className="hud-chip hud-chip--quiet">
            {phase.label} · Week {String(week).padStart(2, "0")} / 12
          </span>
        </div>
        <div className="hud-bottom">
          <span className="hud-hint">
            <Hand size={15} strokeWidth={1.8} aria-hidden />
            Drag to turn the bloom
          </span>
          <span className="hud-model-note">Sample 12-week model</span>
        </div>
      </div>

      {status === "loading" ? (
        <div className="scene-loading" role="status">
          <span className="scene-loading-dot" aria-hidden />
          Opening the bloom…
        </div>
      ) : null}

      {status === "error" ? (
        <div className="scene-error">
          <BloomFallback />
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
