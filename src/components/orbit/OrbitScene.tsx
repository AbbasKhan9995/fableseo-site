"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Hand, RotateCw } from "lucide-react";
import { mountStage, type MountedStage } from "@/lib/three-stage";
import {
  createGlowSprite,
  createLabelSprite,
  makeRadialTexture,
} from "@/lib/three-helpers";
import { orbit } from "@/lib/preview-fixtures";

export type OrbitMode = "all" | "ranks" | "crawl" | "velocity";

type OrbitSceneProps = {
  mode: OrbitMode;
  onModeChange: (mode: OrbitMode) => void;
};

type SceneStatus = "loading" | "ready" | "error";

const MODES: { id: OrbitMode; label: string }[] = [
  { id: "all", label: "All signals" },
  ...orbit.signals.map((signal) => ({ id: signal.id, label: signal.tab })),
];

const glowStops: [number, string][] = [
  [0, "rgba(93, 226, 166, 0.95)"],
  [0.28, "rgba(93, 226, 166, 0.38)"],
  [0.62, "rgba(74, 140, 255, 0.12)"],
  [1, "rgba(0, 0, 0, 0)"],
];

const particleStops: [number, string][] = [
  [0, "rgba(235, 255, 247, 1)"],
  [0.32, "rgba(93, 226, 166, 0.75)"],
  [1, "rgba(93, 226, 166, 0)"],
];

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function OrbitFallback() {
  return (
    <div className="scene-fallback" role="img" aria-label="Static orbital diagram: keyword clusters around a ranking core, an 86 percent crawl-health ring and a content trail.">
      <svg viewBox="0 0 420 420" fill="none" aria-hidden>
        <defs>
          <radialGradient id="orbit-core" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#5DE2A6" stopOpacity="0.55" />
            <stop offset="45%" stopColor="#0E3A2B" />
            <stop offset="100%" stopColor="#06120D" />
          </radialGradient>
        </defs>
        <ellipse cx="210" cy="210" rx="176" ry="66" stroke="#EDF1F7" strokeOpacity="0.24" transform="rotate(-18 210 210)" />
        <ellipse cx="210" cy="210" rx="142" ry="52" stroke="#5DE2A6" strokeOpacity="0.58" transform="rotate(24 210 210)" />
        <ellipse cx="210" cy="210" rx="112" ry="98" stroke="#5DE2A6" strokeOpacity="0.8" strokeWidth="5" strokeDasharray="510 100" transform="rotate(128 210 210)" strokeLinecap="round" />
        <circle cx="210" cy="210" r="54" fill="url(#orbit-core)" stroke="#5DE2A6" strokeOpacity="0.7" />
        {[
          [80, 142, 7],
          [320, 134, 5],
          [349, 267, 6],
          [120, 303, 5],
          [245, 67, 4],
          [167, 348, 4],
        ].map(([cx, cy, r]) => (
          <g key={`${cx}-${cy}`}>
            <circle cx={cx} cy={cy} r={r * 2.6} fill="#5DE2A6" fillOpacity="0.14" />
            <circle cx={cx} cy={cy} r={r} fill="#5DE2A6" />
          </g>
        ))}
        <path d="M210 156C256 104 332 112 368 168C398 216 372 286 312 314" stroke="#D7FFEE" strokeOpacity="0.72" strokeWidth="2.5" strokeDasharray="2 9" strokeLinecap="round" />
      </svg>
      <p>3D view needs WebGL. This is the same model as a still diagram.</p>
    </div>
  );
}

export default function OrbitScene({ mode, onModeChange }: OrbitSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<MountedStage | null>(null);
  const modeRef = useRef<OrbitMode>(mode);
  const [status, setStatus] = useState<SceneStatus>("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    modeRef.current = mode;
    stageRef.current?.invalidate();
  }, [mode]);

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
        const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 120);
        camera.position.set(0, 1.35, 13.2);
        camera.lookAt(0, 0, 0);

        const world = new THREE.Group();
        world.rotation.x = 0.12;
        scene.add(world);

        /* Ranking core -------------------------------------------------- */
        const coreUniforms = {
          uTime: { value: 0 },
          uBase: { value: new THREE.Color("#06131A") },
          uGlowColor: { value: new THREE.Color("#5DE2A6") },
          uGlow: { value: 0.8 },
        };
        const coreMaterial = new THREE.ShaderMaterial({
          uniforms: coreUniforms,
          transparent: true,
          vertexShader: `
            varying vec3 vNormal;
            varying vec3 vView;
            void main() {
              vNormal = normalize(normalMatrix * normal);
              vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
              vView = normalize(-mvPosition.xyz);
              gl_Position = projectionMatrix * mvPosition;
            }
          `,
          fragmentShader: `
            uniform float uTime;
            uniform vec3 uBase;
            uniform vec3 uGlowColor;
            uniform float uGlow;
            varying vec3 vNormal;
            varying vec3 vView;
            void main() {
              float fresnel = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), 2.3);
              float pulse = 0.5 + 0.5 * sin(uTime * 0.85);
              float bands = smoothstep(0.42, 0.52, fract(vNormal.y * 5.0 + uTime * 0.04));
              vec3 colour = mix(uBase, uGlowColor, clamp(fresnel * 1.35 + bands * 0.05, 0.0, 1.0));
              colour += uGlowColor * (0.08 + 0.1 * pulse) * fresnel * uGlow;
              gl_FragColor = vec4(colour, 0.96);
              #include <colorspace_fragment>
            }
          `,
        });
        const coreGeometry = new THREE.IcosahedronGeometry(1.06, 4);
        const core = new THREE.Mesh(coreGeometry, coreMaterial);
        world.add(core);

        const halo = createGlowSprite(glowStops, 5.6, 0.82);
        world.add(halo);

        const makeLattice = (radius: number, detail: number, opacity: number) => {
          const source = new THREE.IcosahedronGeometry(radius, detail);
          const edges = new THREE.EdgesGeometry(source, 1);
          source.dispose();
          const material = new THREE.LineBasicMaterial({
            color: 0x5de2a6,
            transparent: true,
            opacity,
            depthWrite: false,
          });
          return new THREE.LineSegments(edges, material);
        };
        const latticeA = makeLattice(1.26, 1, 0.42);
        const latticeB = makeLattice(1.5, 0, 0.2);
        world.add(latticeA, latticeB);

        /* Keyword orbits ----------------------------------------------- */
        const orbitSpecs = [
          {
            radius: 2.2,
            tiltX: 0.46,
            tiltZ: 0.3,
            speed: 0.38,
            phase: 0.4,
            items: [
              { angle: 0.25, label: "ai search" },
              { angle: 1.75, label: null },
              { angle: 3.1, label: "pricing pages" },
              { angle: 4.72, label: null },
            ],
          },
          {
            radius: 2.86,
            tiltX: -0.24,
            tiltZ: 0.58,
            speed: -0.27,
            phase: 1.5,
            items: [
              { angle: 0.65, label: null },
              { angle: 1.95, label: "comparison" },
              { angle: 3.2, label: null },
              { angle: 4.48, label: "local intent" },
              { angle: 5.62, label: null },
            ],
          },
          {
            radius: 3.45,
            tiltX: 0.75,
            tiltZ: -0.34,
            speed: 0.19,
            phase: 2.8,
            items: [
              { angle: 0.1, label: null },
              { angle: 1.46, label: "how-to guides" },
              { angle: 2.86, label: null },
              { angle: 4.1, label: null },
              { angle: 5.36, label: null },
            ],
          },
        ];

        const orbitSystems = orbitSpecs.map((spec) => {
          const plane = new THREE.Group();
          plane.rotation.set(spec.tiltX, 0, spec.tiltZ);
          world.add(plane);

          const rotor = new THREE.Group();
          plane.add(rotor);

          const pathPoints: THREE.Vector3[] = [];
          for (let i = 0; i <= 140; i += 1) {
            const angle = (i / 140) * Math.PI * 2;
            pathPoints.push(
              new THREE.Vector3(
                Math.cos(angle) * spec.radius,
                0,
                Math.sin(angle) * spec.radius,
              ),
            );
          }
          const pathGeometry = new THREE.BufferGeometry().setFromPoints(pathPoints);
          const pathMaterial = new THREE.LineBasicMaterial({
            color: 0x8fbdb0,
            transparent: true,
            opacity: 0.34,
            depthWrite: false,
          });
          rotor.add(new THREE.LineLoop(pathGeometry, pathMaterial));

          const anchors: THREE.Group[] = [];
          spec.items.forEach((item, index) => {
            const anchor = new THREE.Group();
            anchor.position.set(
              Math.cos(item.angle) * spec.radius,
              0,
              Math.sin(item.angle) * spec.radius,
            );
            const orb = new THREE.Mesh(
              new THREE.SphereGeometry(index % 2 === 0 ? 0.075 : 0.055, 18, 18),
              new THREE.MeshBasicMaterial({
                color: index === 0 ? 0xf4fff9 : 0x5de2a6,
              }),
            );
            anchor.add(orb);

            const orbGlow = createGlowSprite(glowStops, index % 2 === 0 ? 0.62 : 0.46, 0.9);
            anchor.add(orbGlow);

            if (item.label) {
              const label = createLabelSprite(item.label, {
                height: 0.3,
                theme: "dark",
              });
              label.position.set(0.34, 0.3, 0);
              anchor.add(label);
            }
            rotor.add(anchor);
            anchors.push(anchor);
          });

          return {
            rotor,
            pathMaterial,
            speed: spec.speed,
            phase: spec.phase,
            radius: spec.radius,
          };
        });

        /* Crawl-health ring -------------------------------------------- */
        const ringGroup = new THREE.Group();
        ringGroup.rotation.set(1.22, 0.05, -0.3);
        world.add(ringGroup);

        const ringBaseMaterial = new THREE.MeshBasicMaterial({
          color: 0x95bfc9,
          transparent: true,
          opacity: 0.3,
        });
        const ringBase = new THREE.Mesh(
          new THREE.TorusGeometry(2.48, 0.012, 6, 220),
          ringBaseMaterial,
        );
        ringGroup.add(ringBase);

        const ringArcMaterial = new THREE.MeshBasicMaterial({
          color: 0x5de2a6,
          transparent: true,
          opacity: 0.95,
        });
        const arcLength = Math.PI * 2 * 0.86;
        const ringArc = new THREE.Mesh(
          new THREE.TorusGeometry(2.48, 0.032, 8, 220, arcLength),
          ringArcMaterial,
        );
        ringArc.rotation.z = Math.PI * 0.5;
        ringGroup.add(ringArc);

        const arcEndAngle = Math.PI * 0.5 + arcLength;
        const ringDotMaterial = new THREE.MeshBasicMaterial({ color: 0xe9fff5 });
        const ringDot = new THREE.Mesh(
          new THREE.SphereGeometry(0.075, 18, 18),
          ringDotMaterial,
        );
        ringDot.position.set(
          Math.cos(arcEndAngle) * 2.48,
          Math.sin(arcEndAngle) * 2.48,
          0,
        );
        ringGroup.add(ringDot);

        const tickPositions: number[] = [];
        for (let i = 0; i < 48; i += 1) {
          const angle = (i / 48) * Math.PI * 2;
          const inner = i % 4 === 0 ? 2.6 : 2.67;
          const outer = 2.82;
          tickPositions.push(
            Math.cos(angle) * inner,
            Math.sin(angle) * inner,
            0,
            Math.cos(angle) * outer,
            Math.sin(angle) * outer,
            0,
          );
        }
        const tickGeometry = new THREE.BufferGeometry();
        tickGeometry.setAttribute(
          "position",
          new THREE.Float32BufferAttribute(tickPositions, 3),
        );
        const tickMaterial = new THREE.LineBasicMaterial({
          color: 0xa3bac8,
          transparent: true,
          opacity: 0.2,
        });
        const ticks = new THREE.LineSegments(tickGeometry, tickMaterial);
        ringGroup.add(ticks);

        /* Content-velocity trail --------------------------------------- */
        const trailPoints: THREE.Vector3[] = [];
        for (let i = 0; i <= 16; i += 1) {
          const t = i / 16;
          const angle = -0.55 + t * Math.PI * 2.35;
          const radius = 1.42 + t * 2.3;
          trailPoints.push(
            new THREE.Vector3(
              Math.cos(angle) * radius,
              -0.62 + Math.sin(t * Math.PI * 2.1) * 0.52 + t * 0.72,
              Math.sin(angle) * radius,
            ),
          );
        }
        const trailCurve = new THREE.CatmullRomCurve3(trailPoints);
        const trailGeometry = new THREE.TubeGeometry(trailCurve, 260, 0.018, 6, false);
        const trailMaterial = new THREE.MeshBasicMaterial({
          color: 0xc9f9e4,
          transparent: true,
          opacity: 0.55,
          depthWrite: false,
        });
        const trail = new THREE.Mesh(trailGeometry, trailMaterial);
        world.add(trail);

        const particleCount = 70;
        const particlePositions = new Float32Array(particleCount * 3);
        const particleOffsets = new Float32Array(particleCount);
        const particleGeometry = new THREE.BufferGeometry();
        particleGeometry.setAttribute(
          "position",
          new THREE.BufferAttribute(particlePositions, 3),
        );
        const particleMaterial = new THREE.PointsMaterial({
          map: makeRadialTexture(particleStops, 96),
          color: 0xe2fff2,
          size: 0.23,
          sizeAttenuation: true,
          transparent: true,
          opacity: 0.95,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        const trailParticles = new THREE.Points(particleGeometry, particleMaterial);
        world.add(trailParticles);

        for (let i = 0; i < particleCount; i += 1) {
          particleOffsets[i] = (i / particleCount + ((i * 37) % 11) * 0.0027) % 1;
        }

        /* Stage dust ---------------------------------------------------- */
        const starCount = 620;
        const starPositions = new Float32Array(starCount * 3);
        for (let i = 0; i < starCount; i += 1) {
          const radius = 5.4 + ((i * 73) % 100) * 0.075;
          const theta = i * 2.399963;
          const y = (((i * 53) % 200) / 100 - 1) * 4.8;
          starPositions[i * 3] = Math.cos(theta) * radius;
          starPositions[i * 3 + 1] = y;
          starPositions[i * 3 + 2] = Math.sin(theta) * radius;
        }
        const starGeometry = new THREE.BufferGeometry();
        starGeometry.setAttribute(
          "position",
          new THREE.BufferAttribute(starPositions, 3),
        );
        const starMaterial = new THREE.PointsMaterial({
          color: 0xb7c8dc,
          size: 0.034,
          sizeAttenuation: true,
          transparent: true,
          opacity: 0.62,
          depthWrite: false,
        });
        const stars = new THREE.Points(starGeometry, starMaterial);
        scene.add(stars);

        /* Pointer orbit ------------------------------------------------- */
        let targetYaw = 0.35;
        let targetPitch = 0.08;
        let currentYaw = targetYaw;
        let currentPitch = targetPitch;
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
          targetPitch = clamp(targetPitch + dy * 0.004, -0.42, 0.7);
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

        const emphasis = { ranks: 0.62, crawl: 0.62, velocity: 0.62 };
        const tempVector = new THREE.Vector3();
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        return {
          update: (elapsed, delta) => {
            const active = modeRef.current;
            const targets = {
              ranks: active === "all" ? 0.62 : active === "ranks" ? 1 : 0.12,
              crawl: active === "all" ? 0.62 : active === "crawl" ? 1 : 0.12,
              velocity: active === "all" ? 0.62 : active === "velocity" ? 1 : 0.12,
            };
            const ease = 1 - Math.exp(-delta * 4.2);
            emphasis.ranks += (targets.ranks - emphasis.ranks) * ease;
            emphasis.crawl += (targets.crawl - emphasis.crawl) * ease;
            emphasis.velocity += (targets.velocity - emphasis.velocity) * ease;

            if (!dragging && !reducedMotion) {
              targetYaw += delta * (0.075 + 0.055 * emphasis.ranks);
            }
            const follow = 1 - Math.exp(-delta * 6);
            currentYaw += (targetYaw - currentYaw) * follow;
            currentPitch += (targetPitch - currentPitch) * follow;
            world.rotation.y = currentYaw;
            world.rotation.x = 0.12 + currentPitch;

            coreUniforms.uTime.value = elapsed;
            coreUniforms.uGlow.value = 0.72 + emphasis.ranks * 0.5;
            const coreScale = 1 + Math.sin(elapsed * 1.5) * 0.012 + emphasis.ranks * 0.03;
            core.scale.setScalar(coreScale);
            halo.scale.setScalar(5.5 + Math.sin(elapsed * 0.9) * 0.22 + emphasis.ranks * 0.55);
            (halo.material as THREE.SpriteMaterial).opacity = 0.64 + emphasis.ranks * 0.24;

            latticeA.rotation.y = elapsed * 0.11;
            latticeA.rotation.x = elapsed * 0.065;
            latticeB.rotation.y = -elapsed * 0.08;
            latticeB.rotation.z = elapsed * 0.045;
            (latticeA.material as THREE.LineBasicMaterial).opacity =
              0.26 + emphasis.ranks * 0.22;
            (latticeB.material as THREE.LineBasicMaterial).opacity =
              0.12 + emphasis.ranks * 0.14;

            const orbitSpeed = 0.42 + emphasis.ranks * 0.92;
            for (const system of orbitSystems) {
              system.rotor.rotation.y =
                elapsed * system.speed * orbitSpeed + system.phase;
              system.pathMaterial.opacity = 0.12 + emphasis.ranks * 0.2;
            }

            ringGroup.rotation.z = -0.3 + elapsed * (0.035 + emphasis.crawl * 0.07);
            ringArcMaterial.opacity = 0.38 + emphasis.crawl * 0.62;
            ringBaseMaterial.opacity = 0.16 + emphasis.crawl * 0.26;
            tickMaterial.opacity = 0.1 + emphasis.crawl * 0.24;
            ringDotMaterial.color.setHex(emphasis.crawl > 0.6 ? 0xffffff : 0x9de9c7);
            const ringPulse = 1 + Math.sin(elapsed * (1.1 + emphasis.crawl * 1.4)) * 0.008;
            ringGroup.scale.setScalar(1 + emphasis.crawl * 0.035 + (ringPulse - 1));

            trailMaterial.opacity = 0.2 + emphasis.velocity * 0.62;
            particleMaterial.opacity = 0.35 + emphasis.velocity * 0.62;
            const particleSpeed = 0.018 + emphasis.velocity * 0.075;
            for (let i = 0; i < particleCount; i += 1) {
              const t = (particleOffsets[i] + elapsed * particleSpeed) % 1;
              trailCurve.getPointAt(t, tempVector);
              particlePositions[i * 3] = tempVector.x;
              particlePositions[i * 3 + 1] = tempVector.y;
              particlePositions[i * 3 + 2] = tempVector.z;
            }
            particleGeometry.attributes.position.needsUpdate = true;

            stars.rotation.y = elapsed * 0.008;
          },
          render: (renderer) => {
            renderer.render(scene, camera);
          },
          resize: (width, height) => {
            const aspect = width / height;
            camera.aspect = aspect;
            camera.position.y = aspect < 0.9 ? 1.75 : 1.3;
            camera.position.z = 12.6 / Math.max(0.62, Math.min(aspect, 1));
            camera.lookAt(0, 0, 0);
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
              const material = (mesh as THREE.Mesh & { material?: THREE.Material | THREE.Material[] })
                .material;
              const materials = Array.isArray(material) ? material : material ? [material] : [];
              for (const item of materials) {
                const mapped = item as THREE.Material & { map?: THREE.Texture | null };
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
    <div className="orbit-stage scene-stage" data-status={status}>
      <canvas
        ref={canvasRef}
        className="scene-canvas"
        role="img"
        aria-label="Interactive 3D model of FableSEO search growth: keyword clusters orbit a glowing ranking core, a crawl-health ring tightens around it and a content-velocity trail curls outward. Drag to orbit the model."
      />

      <div className="scene-hud">
        <div className="hud-top">
          <span className="hud-chip">
            <span className="hud-pulse" aria-hidden />
            Demo model
          </span>
          <span className="hud-chip hud-chip--quiet">12-week projection</span>
        </div>
        <div className="hud-bottom">
          <span className="hud-hint">
            <Hand size={15} strokeWidth={1.8} aria-hidden />
            Drag to orbit
          </span>
          <div className="stage-tabs" role="group" aria-label="Signal focus">
            {MODES.map((item) => (
              <button
                key={item.id}
                type="button"
                className="stage-tab"
                aria-pressed={mode === item.id}
                onClick={() => onModeChange(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {status === "loading" ? (
        <div className="scene-loading" role="status">
          <span className="scene-loading-dot" aria-hidden />
          Rendering orbit…
        </div>
      ) : null}

      {status === "error" ? (
        <div className="scene-error">
          <OrbitFallback />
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
