"use client";

import { useEffect, useRef, useState } from "react";
import type { TextEffect } from "lettra/three";
import {
  SplitTextReveal,
  useIsMobileOrCoarse,
  usePrefersReducedMotion,
} from "@/components/motion/GsapEngine";

export function OutdoorExperiencesLettraTitle() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const isMobileOrCoarse = useIsMobileOrCoarse();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion || isMobileOrCoarse) return;
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let cancelled = false;
    let rafId = 0;
    let cleanupFn: (() => void) | null = null;

    async function init() {
      if (!container || !canvas) return;

      const [THREE_WEBGPU, TSL, LETTRA] = await Promise.all([
        import("three/webgpu"),
        import("three/tsl"),
        import("lettra/three"),
      ]);

      if (cancelled) return;

      const {
        WebGPURenderer,
        Scene,
        PerspectiveCamera,
        Vector2,
        Vector3,
        Raycaster,
        Plane,
      } = THREE_WEBGPU;
      const { color, mix, positionWorld, uniform } = TSL;
      const {
        createText,
        loadFont,
        loadFontTexture,
        wipe,
        scramble,
        composeEffects,
      } = LETTRA;

      const width = Math.max(container.clientWidth, 320);
      const height = Math.max(container.clientHeight, 96);

      const renderer = new WebGPURenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
      const isCoarseOrMobile = window.matchMedia(
        "(max-width: 767px), (pointer: coarse)"
      ).matches;
      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, isCoarseOrMobile ? 1 : 1.15)
      );
      renderer.setSize(width, height, false);
      renderer.setClearColor(0x000000, 0);

      await renderer.init();
      if (cancelled) {
        renderer.dispose();
        return;
      }

      const scene = new Scene();
      const camera = new PerspectiveCamera(30, width / height, 0.1, 100);
      camera.position.set(0, 0, 10);

      const [font, map] = await Promise.all([
        loadFont("/fonts/barlow-condensed-800.json"),
        loadFontTexture("/fonts/barlow-condensed-800.png"),
      ]);

      if (cancelled) {
        map.dispose();
        renderer.dispose();
        return;
      }

      // Reactive pointer interaction field: warm orange target-reticle tint + tactical scramble
      const pointer = uniform(new Vector2(0, 0));
      const hoverStrength = uniform(0);
      const fieldRadius = uniform(1.45);

      const proximity = positionWorld.xy
        .sub(pointer)
        .length()
        .div(fieldRadius)
        .oneMinus()
        .clamp(0, 1)
        .mul(hoverStrength);

      const orangeTint: TextEffect<Record<never, never>> = {
        uniforms: {},
        stages: {
          color: (previous) =>
            mix(previous, color("#F57C00"), proximity.mul(0.95)),
        },
      };

      const wipeFx = wipe({ band: 0.24 });
      const scrambleFx = scramble({
        font,
        chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
        rate: 16,
        drive: (base) => base.add(proximity.mul(0.58)).clamp(0, 1),
      });

      const text = createText({
        font,
        map,
        text: "OUTDOOR EXPERIENCES",
        layout: { align: "center", letterSpacing: 1.5 },
        geometry: { anchor: "ink-center", scale: 1 / 64 },
        material: {
          fill: "#0B0B0B",
          effect: composeEffects(wipeFx, scrambleFx, orangeTint),
        },
      });

      const fitScale = () => {
        const w = Math.max(container.clientWidth, 320);
        const h = Math.max(container.clientHeight, 96);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);

        const inkWidth = Math.max(
          text.layout.width / (text.layout.metrics.fontSize || 64),
          0.01
        );
        const vFov = (camera.fov * Math.PI) / 180;
        const visibleHeight = 2 * Math.tan(vFov / 2) * camera.position.z;
        const visibleWidth = visibleHeight * camera.aspect;
        const targetWidth = visibleWidth * 0.9;
        const targetHeight = visibleHeight * 0.72;
        const scaleByWidth = targetWidth / inkWidth;
        const inkHeight = Math.max(
          text.layout.height / (text.layout.metrics.fontSize || 64),
          0.01
        );
        const scaleByHeight = targetHeight / inkHeight;
        const s = Math.min(scaleByWidth, scaleByHeight);
        text.mesh.scale.setScalar(s);
        fieldRadius.value = Math.max(inkWidth * s * 0.16, 0.9);
      };

      fitScale();
      scene.add(text.mesh);

      try {
        await text.warmup(renderer, camera, scene);
      } catch (err) {
        text.mesh.removeFromParent();
        text.dispose();
        renderer.dispose();
        throw err;
      }

      if (cancelled) {
        text.mesh.removeFromParent();
        text.dispose();
        renderer.dispose();
        return;
      }

      // Start hidden for wipe reveal
      text.uniforms.wipeIn.value = 0;
      text.uniforms.wipeOut.value = 0;
      text.uniforms.scramble.value = 0.65;

      setReady(true);

      // Animation + pointer state
      let isVisible = false;
      let inViewport = false;
      let revealStartedAt = 0;
      let targetHover = 0;
      let currentHover = 0;
      const targetPointer = new Vector2(0, 0);
      const currentPointer = new Vector2(0, 0);
      const targetTilt = new Vector2(0, 0);
      const currentTilt = new Vector2(0, 0);

      const raycaster = new Raycaster();
      const hitPlane = new Plane(new Vector3(0, 0, 1), 0);
      const hitPoint = new Vector3();
      const ndc = new Vector2();

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            inViewport = entry.isIntersecting;
            if (entry.isIntersecting) {
              if (!isVisible) {
                isVisible = true;
                revealStartedAt = performance.now();
              }
              if (!rafId && !cancelled) {
                lastTime = performance.now();
                rafId = requestAnimationFrame(tick);
              }
            }
          }
        },
        { threshold: 0.1, rootMargin: "100px" }
      );
      observer.observe(container);

      const onPointerMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const rect = container.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        ndc.set(nx, ny);
        raycaster.setFromCamera(ndc, camera);
        if (raycaster.ray.intersectPlane(hitPlane, hitPoint)) {
          targetPointer.set(hitPoint.x, hitPoint.y);
        }
        targetTilt.set(ny * 0.14, nx * 0.12);
        targetHover = 1;
      };

      const onPointerLeave = () => {
        targetHover = 0;
        targetTilt.set(0, 0);
      };

      container.addEventListener("pointermove", onPointerMove, { passive: true });
      container.addEventListener("pointerleave", onPointerLeave, { passive: true });

      const resizeObserver = new ResizeObserver(() => {
        if (!cancelled) fitScale();
      });
      resizeObserver.observe(container);

      let lastTime = performance.now();

      const wake = () => {
        if (!cancelled && inViewport && !document.hidden && !rafId) {
          lastTime = performance.now();
          rafId = requestAnimationFrame(tick);
        }
      };

      let lastRenderTime = 0;

      const tick = (now: number) => {
        rafId = 0;
        if (cancelled || !inViewport || document.hidden) return;
        const isRevealing = isVisible && now - revealStartedAt < 1100;
        const isInteracting = targetHover > 0 || currentHover > 0.02;
        if (!isRevealing && !isInteracting && now - lastRenderTime < 42) {
          rafId = requestAnimationFrame(tick);
          return;
        }
        lastRenderTime = now;
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        if (isVisible) {
          const elapsed = Math.max(0, (now - revealStartedAt) / 1000);
          const wipeProgress = Math.min(elapsed / 0.85, 1);
          const easedWipe = 1 - Math.pow(1 - wipeProgress, 3);
          text.uniforms.wipeIn.value = easedWipe;

          const scrambleDecay = Math.max(0, 1 - elapsed / 0.9);
          text.uniforms.scramble.value = 0.65 * scrambleDecay * scrambleDecay;
        }

        const lerpAlpha = 1 - Math.exp(-10 * dt);
        currentHover += (targetHover - currentHover) * lerpAlpha;
        currentPointer.lerp(targetPointer, lerpAlpha);
        currentTilt.lerp(targetTilt, lerpAlpha);

        hoverStrength.value = currentHover;
        pointer.value.copy(currentPointer);

        // Subtle living 3D perspective tilt + gentle breathing float
        const breath = Math.sin(now * 0.0014) * 0.025;
        text.mesh.rotation.x = currentTilt.x + breath;
        text.mesh.rotation.y = currentTilt.y;

        renderer.render(scene, camera);
        if (!cancelled && inViewport && !document.hidden) {
          rafId = requestAnimationFrame(tick);
        }
      };

      document.addEventListener("visibilitychange", wake);

      // Render one initial frame, then animate while in viewport
      renderer.render(scene, camera);
      if (container.getBoundingClientRect().top < window.innerHeight) {
        inViewport = true;
        isVisible = true;
        revealStartedAt = performance.now();
        wake();
      }

      cleanupFn = () => {
        cancelAnimationFrame(rafId);
        observer.disconnect();
        resizeObserver.disconnect();
        document.removeEventListener("visibilitychange", wake);
        container.removeEventListener("pointermove", onPointerMove);
        container.removeEventListener("pointerleave", onPointerLeave);
        text.mesh.removeFromParent();
        text.dispose();
        renderer.dispose();
      };
    }

    init().catch(() => {
      if (!cancelled) setFallback(true);
    });

    return () => {
      cancelled = true;
      if (cleanupFn) cleanupFn();
    };
  }, [prefersReducedMotion, isMobileOrCoarse]);

  if (prefersReducedMotion || isMobileOrCoarse || fallback) {
    return (
      <SplitTextReveal
        text="Outdoor Experiences"
        as="h2"
        className="display-section font-extrabold text-charcoal"
      />
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative mx-auto h-[58px] w-full max-w-[760px] select-none sm:h-[74px] md:h-[88px]"
    >
      <h2 className="sr-only">Outdoor Experiences</h2>
      {!ready && (
        <div
          aria-hidden="true"
          className="display-section flex h-full w-full items-center justify-center font-extrabold text-charcoal"
        >
          Outdoor Experiences
        </div>
      )}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`h-full w-full transition-opacity duration-300 ${
          ready ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      />
    </div>
  );
}
