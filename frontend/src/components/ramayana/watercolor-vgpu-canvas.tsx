"use client";

import { useEffect, useRef, useState } from "react";
import {
    animate,
    cancelFrame,
    frame,
    hover,
    motionValue,
    springValue,
    transformValue,
} from "motion";
import { vgpuEffect } from "motion/vgpu";
import { effect, frame as gpuFrame, init, sampler, surface, target } from "vgpu";

const SPRING = { stiffness: 62, damping: 17, mass: 1.3 };
const BRUSH_SPRING = { stiffness: 95, damping: 17, mass: 1.15 };

const MASK_WIDTH = 720;
const MASK_HEIGHT = 540;

const GESTURE: ReadonlyArray<readonly [number, number]> = [
    [0.06, -0.1],
    [0.1, 1.1],
    [0.28, 1.1],
    [0.32, -0.1],
    [0.5, -0.1],
    [0.54, 1.1],
    [0.72, 1.1],
    [0.76, -0.1],
    [0.94, -0.1],
    [0.98, 1.1],
];

const TIMES = [0, 0.17, 0.2, 0.37, 0.4, 0.57, 0.6, 0.77, 0.8, 1];

const KUWAHARA = `
@group(0) @binding(0) var sourceImage: texture_2d<f32>;
@group(0) @binding(1) var imageSampler: sampler;
@group(0) @binding(2) var<uniform> strokeRadius: f32;

@fragment fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let centre = textureSampleLevel(sourceImage, imageSampler, uv, 0.0);
  var result = vec3f(0.0);
  var total = 0.0;

  for (var sector = 0; sector < 8; sector++) {
    var sum = centre.rgb * centre.a;
    var squares = centre.rgb * centre.rgb * centre.a;
    var count = centre.a;

    for (var ring = 1; ring <= 6; ring++) {
      for (var spoke = -2; spoke <= 2; spoke++) {
        let angle = f32(sector) * 0.785398 + f32(spoke) * 0.16;
        let offset = vec2f(cos(angle), sin(angle)) * f32(ring) * strokeRadius / vec2f(720.0, 540.0);
        let sampleColour = textureSampleLevel(sourceImage, imageSampler, uv + offset, 0.0);
        sum += sampleColour.rgb * sampleColour.a;
        squares += sampleColour.rgb * sampleColour.rgb * sampleColour.a;
        count += sampleColour.a;
      }
    }

    if (count > 0.001) {
      let mean = sum / count;
      let variance = max(squares / count - mean * mean, vec3f(0.0));
      let weight = 1.0 / pow(1.0 + dot(variance, vec3f(0.299, 0.587, 0.114)) * 600.0, 3.0);
      result += mean * weight;
      total += weight;
    }
  }

  return vec4f(select(centre.rgb, result / max(total, 0.0001), total > 0.0), centre.a);
}
`;

const FRAGMENT = `
struct Params {
  pointer: vec2f,
  texel: vec2f,
  focus: vec3f,
  origin: vec2f,
  scales: vec3f,
  tint: vec4f
}
@group(0) @binding(0) var sourceImage: texture_2d<f32>;
@group(0) @binding(1) var paintedImage: texture_2d<f32>;
@group(0) @binding(2) var coverageTex: texture_2d<f32>;
@group(0) @binding(3) var imageSampler: sampler;
@group(0) @binding(4) var<uniform> params: Params;

fn hash(p: vec2f) -> f32 {
  return fract(sin(dot(p, vec2f(127.1, 311.7))) * 43758.5453);
}

fn noise(p: vec2f) -> f32 {
  let i = floor(p);
  var f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2f(1.0, 0.0)), f.x),
    mix(hash(i + vec2f(0.0, 1.0)), hash(i + vec2f(1.0, 1.0)), f.x),
    f.y
  );
}

fn perimeter(uv: vec2f) -> vec2f {
  let corner = abs((uv - 0.5) * vec2f(1.0, 0.78)) - vec2f(0.435, 0.32);
  let edge = 0.068 - length(max(corner, vec2f(0.0))) - min(max(corner.x, corner.y), 0.0);

  let daubs = noise(uv * vec2f(23.0, 17.0));
  let deposits = noise(uv * vec2f(61.0, 47.0) + daubs * 3.0);
  let grain = noise(uv * vec2f(310.0, 230.0));
  let contour = 0.015 + daubs * 0.019 + deposits * 0.006;
  let distance = edge - contour + (grain - 0.5) * 0.0018;
  let softness = 0.002 + noise(uv * 37.0) * 0.004;
  let body = smoothstep(-softness, softness, distance);
  let wash = smoothstep(-0.014, -0.001, distance) * (1.0 - body) * (0.14 + deposits * 0.32);

  let fringe = 1.0 - smoothstep(0.0, 0.018, distance);
  let pigment = body * fringe * (0.3 + deposits * 0.7);
  let alpha = (body + wash) * (1.0 - fringe * (1.0 - grain) * 0.16);

  return vec2f(alpha * smoothstep(0.002, 0.008, edge), pigment);
}

fn lum(colour: vec3f) -> f32 {
  return dot(colour, vec3f(0.299, 0.587, 0.114));
}

fn layerUv(uv: vec2f, scale: f32, depth: f32) -> vec2f {
  return clamp(params.origin + (uv - params.origin) / scale - params.pointer * depth, vec2f(0.002), vec2f(0.998));
}

@fragment fn fs_main(@location(0) screenUv: vec2f) -> @location(0) vec4f {
  let uv = (screenUv - 0.5) / 1.055 + 0.5;

  // Multi-depth parallax blend: far wash + crisp foreground detail
  let farUv = layerUv(uv, params.scales.x, 0.006);
  let nearUv = layerUv(uv, params.scales.z, 0.018);

  let farWash = textureSampleLevel(paintedImage, imageSampler, farUv, 0.0);
  let crisp = textureSampleLevel(sourceImage, imageSampler, nearUv, 0.0);
  let focusBlend = clamp(params.focus.x, 0.0, 1.0);
  var colour = mix(crisp, farWash, mix(0.26, 0.68, focusBlend));

  // Subtle graphite ink sketch edge that dissolves as watercolor brush paints over
  let level = lum(colour.rgb);
  let edge =
    abs(lum(textureSampleLevel(sourceImage, imageSampler, nearUv + vec2f(params.texel.x, 0.0), 0.0).rgb) -
        lum(textureSampleLevel(sourceImage, imageSampler, nearUv - vec2f(params.texel.x, 0.0), 0.0).rgb)) +
    abs(lum(textureSampleLevel(sourceImage, imageSampler, nearUv + vec2f(0.0, params.texel.y), 0.0).rgb) -
        lum(textureSampleLevel(sourceImage, imageSampler, nearUv - vec2f(0.0, params.texel.y), 0.0).rgb));
  let grain = hash(floor(nearUv / max(params.texel, vec2f(0.0005))));
  let hatch = smoothstep(0.4, 0.9, sin((nearUv.x + nearUv.y * 0.63) * 2800.0));
  let graphite = clamp(edge * 1.35 + pow(1.0 - level, 2.0) * (0.12 + 0.08 * hatch), 0.0, 0.78) * (0.8 + grain * 0.2);

  let brushUv = clamp(uv + vec2f(noise(uv * 41.0), noise(uv * 41.0 + 19.0) - 0.5) * 0.004, vec2f(0.0), vec2f(1.0));
  let coverageAlpha = textureSampleLevel(coverageTex, imageSampler, brushUv, 0.0).a;
  let paint = coverageAlpha * (1.0 - (1.0 - coverageAlpha) * noise(uv * 230.0) * 0.28);
  let wet = paint * (1.0 - paint) * 0.22;

  let inkAlpha = graphite * colour.a * (1.0 - paint);
  let pigmentAlpha = paint * colour.a;
  let baseRgb = vec3f(0.24, 0.21, 0.16) * inkAlpha + colour.rgb * (1.0 - wet) * pigmentAlpha;
  let tintedRgb = mix(baseRgb, baseRgb * params.tint.rgb + params.tint.rgb * 0.06, params.tint.a);

  let edgePaint = perimeter(screenUv);
  let finalAlpha = (inkAlpha + pigmentAlpha) * edgePaint.x;

  return vec4f(tintedRgb * (1.0 - edgePaint.y * 0.16), finalAlpha) * edgePaint.x;
}
`;

function createBrush(reverse = false) {
    const canvas = document.createElement("canvas");
    canvas.width = MASK_WIDTH;
    canvas.height = MASK_HEIGHT;
    const ctx = canvas.getContext("2d");

    const nib = document.createElement("canvas");
    nib.width = nib.height = 128;
    const tip = nib.getContext("2d");
    if (tip) {
        tip.fillStyle = "white";
        tip.beginPath();
        tip.moveTo(24, 19);
        tip.bezierCurveTo(34, 8, 48, 13, 59, 15);
        tip.bezierCurveTo(72, 6, 88, 10, 96, 21);
        tip.bezierCurveTo(114, 20, 120, 34, 115, 49);
        tip.bezierCurveTo(124, 65, 116, 80, 106, 85);
        tip.bezierCurveTo(108, 105, 88, 115, 73, 109);
        tip.bezierCurveTo(57, 122, 39, 112, 35, 104);
        tip.bezierCurveTo(15, 106, 7, 90, 13, 77);
        tip.bezierCurveTo(2, 64, 7, 48, 16, 43);
        tip.bezierCurveTo(9, 32, 15, 22, 24, 19);
        tip.closePath();
        tip.filter = "blur(3px)";
        tip.fill();
    }

    let lastX = reverse ? 1 - GESTURE[0][0] : GESTURE[0][0];
    let lastY = GESTURE[0][1];

    return {
        canvas,
        move(x: number, y: number) {
            if (!ctx) return;
            const dx = (x - lastX) * MASK_WIDTH;
            const dy = (y - lastY) * MASK_HEIGHT;
            const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 3));

            for (let i = 1; i <= steps; i++) {
                const px = lastX + ((x - lastX) * i) / steps;
                const py = lastY + ((y - lastY) * i) / steps;
                const pressure = 1 + 0.06 * Math.sin(px * 9 + py * 4);
                const width = MASK_WIDTH * 0.36 * pressure;
                ctx.drawImage(
                    nib,
                    px * MASK_WIDTH - width / 2,
                    py * MASK_HEIGHT - width / 2,
                    width,
                    width,
                );
            }
            lastX = x;
            lastY = y;
        },
    };
}

function hexToRgba(hex: string, alpha: number): [number, number, number, number] {
    const clean = hex.replace("#", "");
    const r = parseInt(clean.slice(0, 2), 16) / 255 || 0.85;
    const g = parseInt(clean.slice(2, 4), 16) / 255 || 0.7;
    const b = parseInt(clean.slice(4, 6), 16) / 255 || 0.45;
    return [r, g, b, alpha];
}

type Props = {
    src: string;
    alt: string;
    className?: string;
    /** Optional watercolor tint hex (e.g. speaker color) */
    tintHex?: string;
    /** 0..1 watercolor tint blend strength (0 for full-color scene, ~0.45 for atmospheric card wash) */
    tintStrength?: number;
    /** Painterly Kuwahara stroke radius */
    strokeRadius?: number;
    /** Whether to reverse brush gesture direction */
    reverseBrush?: boolean;
    /** Extra zoom scale on hover/focus */
    painterlyFocus?: number;
};

/**
 * WebGPU (`vgpu` + `motion/vgpu`) watercolor mask + Kuwahara painterly wash +
 * spring pointer parallax canvas, with automatic static fallback when WebGPU
 * or motion is unavailable.
 */
export function WatercolorVgpuCanvas({
    src,
    alt,
    className,
    tintHex = "#d4b26e",
    tintStrength = 0,
    strokeRadius = 2.6,
    reverseBrush = false,
    painterlyFocus = 0,
}: Props) {
    const wrapperRef = useRef<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const [mode, setMode] = useState<"loading" | "ready" | "static">("loading");

    useEffect(() => {
        const wrapper = wrapperRef.current;
        const canvas = canvasRef.current;
        if (!wrapper || !canvas) return;

        const prefersReduced =
            typeof window !== "undefined" &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (prefersReduced || typeof navigator === "undefined" || !("gpu" in navigator)) {
            setMode("static");
            return;
        }

        const abort = new AbortController();
        let disposed = false;
        let inView = true;
        let inside = false;
        let maskChanged = true;
        let layerProgress = 0;

        const pointerX = motionValue(0);
        const pointerY = motionValue(0);
        const targetX = motionValue(0);
        const targetY = motionValue(0);
        const x = springValue(targetX, SPRING);
        const y = springValue(targetY, SPRING);

        const paintTarget = motionValue(0);
        const paintProgress = springValue(paintTarget, BRUSH_SPRING);

        const focusSpring = springValue(painterlyFocus, { stiffness: 85, damping: 22 });
        const originX = springValue(0.5, { stiffness: 85, damping: 22 });
        const originY = springValue(0.5, { stiffness: 85, damping: 22 });

        const farScale = transformValue(() => 1 + focusSpring.get() * 0.045);
        const nearScale = transformValue(() => 1 + focusSpring.get() * 0.1);

        const brush = createBrush(reverseBrush);

        const paintTo = (progress: number) => {
            let segment = 0;
            for (let i = 1; i < TIMES.length; i++) {
                if (TIMES[i] > progress) break;
                if (TIMES[i] > layerProgress) {
                    brush.move(reverseBrush ? 1 - GESTURE[i][0] : GESTURE[i][0], GESTURE[i][1]);
                }
                segment = i;
            }
            const next = Math.min(segment + 1, TIMES.length - 1);
            const span = TIMES[next] - TIMES[segment];
            const t = span ? (progress - TIMES[segment]) / span : 1;
            const px = GESTURE[segment][0] + (GESTURE[next][0] - GESTURE[segment][0]) * t;
            const py = GESTURE[segment][1] + (GESTURE[next][1] - GESTURE[segment][1]) * t;
            brush.move(reverseBrush ? 1 - px : px, py);
            layerProgress = progress;
        };

        let rect = wrapper.getBoundingClientRect();
        let stopEffect: (() => void) | undefined;
        let paintControl: ReturnType<typeof animate> | undefined;
        let drawGpu: ((uploadMask: boolean) => void) | undefined;
        let resizeGpu: ((w: number, h: number) => void) | undefined;
        let disposeGpu: (() => void) | undefined;

        const canRun = () => inView && !document.hidden && !disposed;

        const render = () => {
            if (!drawGpu || !canRun()) return;
            if (maskChanged) {
                paintTo(Math.max(0, Math.min(1, paintProgress.get())));
            }
            try {
                drawGpu(maskChanged);
                maskChanged = false;
            } catch {
                setMode("static");
            }
        };

        const invalidate = () => {
            if (canRun()) frame.render(render);
        };

        const onPaintChange = () => {
            maskChanged = true;
            invalidate();
        };

        const measure = () => {
            if (!wrapper) return;
            rect = wrapper.getBoundingClientRect();
            resizeGpu?.(rect.width, rect.height);
            invalidate();
        };
        const scheduleMeasure = () => frame.read(measure);

        const updatePointer = () => {
            if (!inside || !canRun() || rect.width <= 0 || rect.height <= 0) return;
            targetX.set(
                Math.max(-1, Math.min(1, ((pointerX.get() - rect.left) / rect.width) * 2 - 1)),
            );
            targetY.set(
                Math.max(-1, Math.min(1, ((pointerY.get() - rect.top) / rect.height) * 2 - 1)),
            );
        };

        const onPointerMove = (e: PointerEvent) => {
            pointerX.set(e.clientX);
            pointerY.set(e.clientY);
        };

        const stopHover = hover(wrapper, (_el, event) => {
            if (event.pointerType === "mouse") {
                inside = true;
                scheduleMeasure();
            }
            return () => {
                inside = false;
                targetX.set(0);
                targetY.set(0);
            };
        });

        wrapper.addEventListener("pointermove", onPointerMove);

        const unsubs = [
            pointerX.on("change", updatePointer),
            pointerY.on("change", updatePointer),
            x.on("change", invalidate),
            y.on("change", invalidate),
            focusSpring.on("change", invalidate),
            farScale.on("change", invalidate),
            nearScale.on("change", invalidate),
            paintProgress.on("change", onPaintChange),
            paintProgress.on("animationComplete", invalidate),
        ];

        const ro = new ResizeObserver(scheduleMeasure);
        ro.observe(wrapper);

        const io = new IntersectionObserver(([entry]) => {
            inView = entry.isIntersecting;
            if (inView) invalidate();
            else cancelFrame(render);
        });
        io.observe(wrapper);

        const start = async () => {
            const response = await fetch(src, { signal: abort.signal });
            if (!response.ok) throw new Error(`Failed to fetch ${src}`);
            const bitmap = await createImageBitmap(await response.blob(), {
                premultiplyAlpha: "none",
                colorSpaceConversion: "none",
            });

            if (abort.signal.aborted) {
                bitmap.close();
                return;
            }

            const gpu = await init();
            if (abort.signal.aborted) {
                bitmap.close();
                gpu.dispose();
                return;
            }

            try {
                const outSurface = surface(gpu, canvas, {
                    alphaMode: "premultiplied",
                    autoResize: false,
                    clearColor: [0, 0, 0, 0],
                });

                const srcTexture = gpu.device.createTexture({
                    kind: "2d",
                    size: [bitmap.width, bitmap.height],
                    format: "rgba8unorm",
                    usage: ["texture_binding", "copy_dst", "render_attachment"],
                });

                gpu.gpu.queue.copyExternalImageToTexture(
                    { source: bitmap },
                    { texture: srcTexture.gpu, premultipliedAlpha: false },
                    [bitmap.width, bitmap.height],
                );

                const imgSampler = sampler(gpu, { minFilter: "linear", magFilter: "linear" });

                const paintedTarget = target(gpu, { size: [720, 540], format: "rgba8unorm" });
                const kuwahara = effect(
                    gpu,
                    KUWAHARA as unknown as Parameters<typeof effect>[1],
                    {
                        set: {
                            sourceImage: srcTexture,
                            imageSampler: imgSampler,
                            strokeRadius,
                        },
                    },
                );
                await kuwahara.compile(paintedTarget);
                kuwahara.draw(paintedTarget);

                const maskTexture = gpu.device.createTexture({
                    kind: "2d",
                    size: [MASK_WIDTH, MASK_HEIGHT],
                    format: "rgba8unorm",
                    usage: ["texture_binding", "copy_dst", "render_attachment"],
                });

                const painting = effect(
                    gpu,
                    FRAGMENT as unknown as Parameters<typeof effect>[1],
                    {
                    set: {
                        sourceImage: srcTexture,
                        paintedImage: paintedTarget,
                        coverageTex: maskTexture,
                        imageSampler: imgSampler,
                        params: {
                            pointer: [0, 0],
                            texel: [1 / bitmap.width, 1 / bitmap.height],
                            focus: [painterlyFocus, 0, 0],
                            origin: [0.5, 0.5],
                            scales: [1, 1, 1],
                            tint: hexToRgba(tintHex, tintStrength),
                        },
                    },
                });
                await painting.compile({ colors: [outSurface.format] });

                const pointerUniform = transformValue(() => `${x.get()} ${y.get()}`);
                const focusUniform = transformValue(() => `${focusSpring.get()} 0 0`);
                const originUniform = transformValue(() => `${originX.get()} ${originY.get()}`);
                const scalesUniform = transformValue(
                    () => `${farScale.get()} 1 ${nearScale.get()}`,
                );

                const stopVgpuBinding = vgpuEffect(painting, {
                    "params.pointer": pointerUniform,
                    "params.focus": focusUniform,
                    "params.origin": originUniform,
                    "params.scales": scalesUniform,
                });

                stopEffect = () => {
                    stopVgpuBinding();
                    pointerUniform.destroy();
                    focusUniform.destroy();
                    originUniform.destroy();
                    scalesUniform.destroy();
                };

                resizeGpu = (w: number, h: number) => {
                    const dpr = Math.min(window.devicePixelRatio || 1, 2);
                    outSurface.resize([
                        Math.max(1, Math.round(w * dpr)),
                        Math.max(1, Math.round(h * dpr)),
                    ]);
                };

                drawGpu = (uploadMask: boolean) => {
                    if (uploadMask) {
                        gpu.gpu.queue.copyExternalImageToTexture(
                            { source: brush.canvas },
                            { texture: maskTexture.gpu },
                            [MASK_WIDTH, MASK_HEIGHT],
                        );
                    }
                    gpuFrame(gpu, (current) => {
                        current.pass(outSurface, painting);
                    });
                };

                disposeGpu = () => {
                    stopEffect?.();
                    srcTexture.destroy();
                    maskTexture.destroy();
                    gpu.dispose();
                };

                resizeGpu(rect.width, rect.height);
                paintTo(0.18);
                drawGpu(true);
                setMode("ready");

                paintControl = animate(paintTarget, 1, {
                    duration: 1.85,
                    delay: 0.1,
                    ease: "linear",
                });
            } finally {
                bitmap.close();
            }
        };

        start().catch(() => {
            if (!disposed) setMode("static");
        });

        return () => {
            disposed = true;
            abort.abort();
            paintControl?.stop();
            cancelFrame(render);
            cancelFrame(measure);
            stopHover();
            wrapper.removeEventListener("pointermove", onPointerMove);
            ro.disconnect();
            io.disconnect();
            for (const off of unsubs) off();
            disposeGpu?.();
            for (const mv of [
                pointerX,
                pointerY,
                targetX,
                targetY,
                x,
                y,
                paintTarget,
                paintProgress,
                focusSpring,
                originX,
                originY,
                farScale,
                nearScale,
            ]) {
                mv.destroy();
            }
        };
    }, [src, tintHex, tintStrength, strokeRadius, reverseBrush, painterlyFocus]);

    return (
        <div
            ref={wrapperRef}
            className={`vr-vgpu-wrap ${className ?? ""}`}
            data-vgpu-mode={mode}
        >
            <img className="vr-vgpu-fallback" src={src} alt={alt} draggable={false} />
            <canvas ref={canvasRef} className="vr-vgpu-canvas" aria-hidden="true" />
        </div>
    );
}
