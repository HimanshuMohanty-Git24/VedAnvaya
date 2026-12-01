"use client";

import { useEffect, useRef, useState } from "react";
import { animate, frame, motionValue, press } from "motion";
import { vgpuEffect } from "motion/vgpu";
import {
    draw,
    effect,
    frame as vgpuFrame,
    init,
    sampler,
    surface,
    target,
    uniforms,
} from "vgpu";
import { SPEAKER_THEMES, type RamayanaVerse } from "@/lib/ramayana-sarga-2-9";

const COLUMNS = 140;

const PARTICLE_SHADER = `
struct Params {
  time: f32,
  globe: f32,
  imageAspect: f32,
  spinOffset: f32,
  resolution: vec2f,
  grid: vec2f,
}

@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var photo: texture_2d<f32>;
@group(0) @binding(2) var photoSampler: sampler;

fn hash11(value: f32) -> f32 {
  return fract(sin(value * 12.9898) * 43758.5453);
}

struct VertexOut {
  @builtin(position) position: vec4f,
  @location(0) colour: vec3f,
  @location(1) light: f32,
}

@vertex
fn vs_main(
  @builtin(vertex_index) vertexIndex: u32,
  @builtin(instance_index) instanceIndex: u32
) -> VertexOut {
  let corners = array<vec2f, 6>(
    vec2f(-1.0, -1.0),
    vec2f(1.0, -1.0),
    vec2f(-1.0, 1.0),
    vec2f(-1.0, 1.0),
    vec2f(1.0, -1.0),
    vec2f(1.0, 1.0)
  );

  let id = f32(instanceIndex);
  let count = params.grid.x * params.grid.y;
  let column = f32(instanceIndex % u32(params.grid.x));
  let row = floor(id / params.grid.x);
  let imageUv = (vec2f(column, row) + vec2f(0.5)) / params.grid;
  let y = 1.0 - (id / max(count - 1.0, 1.0)) * 2.0;
  let ringRadius = sqrt(max(0.0, 1.0 - y * y));
  let angle = id * 2.39996323;
  let sphere = vec3f(
    cos(angle) * ringRadius,
    y,
    sin(angle) * ringRadius
  );

  let randomA = hash11(id + 7.0);
  let randomB = hash11(id + 41.0);
  let localSpeed = 0.52 + (randomA - 0.5) * 0.22;
  let spin = params.time * localSpeed + params.spinOffset + (randomB - 0.5) * 0.22;
  let spun = vec3f(
    sphere.x * cos(spin) + sphere.z * sin(spin),
    sphere.y,
    -sphere.x * sin(spin) + sphere.z * cos(spin)
  );
  let reference = select(
    vec3f(0.0, 1.0, 0.0),
    vec3f(1.0, 0.0, 0.0),
    abs(spun.y) > 0.9
  );
  let tangent = normalize(cross(reference, spun));
  let bitangent = normalize(cross(spun, tangent));
  let turbulence =
    tangent * sin(params.time * (1.1 + randomA * 0.7) + randomB * 6.283185) * 0.075 +
    bitangent * cos(params.time * (0.8 + randomB * 0.6) + randomA * 6.283185) * 0.05;
  let turbulent = normalize(spun + turbulence);
  let tilt = -0.26;
  let rotated = vec3f(
    turbulent.x,
    turbulent.y * cos(tilt) - turbulent.z * sin(tilt),
    turbulent.y * sin(tilt) + turbulent.z * cos(tilt)
  );

  let aspect = params.resolution.x / max(params.resolution.y, 1.0);
  let imageHalfHeight = min(0.76, 0.88 * aspect / max(params.imageAspect, 0.1));
  let imageHalfWidth = imageHalfHeight * params.imageAspect / max(aspect, 0.1);
  let imageCenter = vec2f(
    (imageUv.x - 0.5) * imageHalfWidth * 2.0,
    (0.5 - imageUv.y) * imageHalfHeight * 2.0
  );
  let globeRadius = 0.64;
  let globeCenter = vec2f(
    rotated.x * globeRadius / max(aspect, 0.1),
    rotated.y * globeRadius
  );
  let curvedTrajectory =
    sin(params.globe * 3.14159265) *
    vec2f((randomA - 0.5) / max(aspect, 0.1), randomB - 0.5) *
    0.13;
  let center = mix(imageCenter, globeCenter, params.globe) + curvedTrajectory;
  let globeDepth = clamp(0.5 - rotated.z * 0.24, 0.02, 0.98);
  let particleHalfSize = vec2f(
    imageHalfWidth / max(params.grid.x, 1.0),
    imageHalfHeight / max(params.grid.y, 1.0)
  );
  let corner = corners[vertexIndex];
  let depth = mix(0.5, globeDepth, params.globe);
  let near = clamp(0.5 + rotated.z * 0.5, 0.0, 1.0);
  let sampled = textureSampleLevel(photo, photoSampler, imageUv, 0.0).rgb;

  var out: VertexOut;
  out.position = vec4f(center + corner * particleHalfSize * 1.12, depth, 1.0);
  out.colour = sampled;
  out.light = mix(1.0, mix(0.52, 1.48, near), params.globe);
  return out;
}

@fragment
fn fs_main(@location(0) colour: vec3f, @location(1) light: f32) -> @location(0) vec4f {
  return vec4f(colour * light, 1.0);
}
`;

const PRESENT_SHADER = `
struct Params {
  time: f32,
  globe: f32,
  imageAspect: f32,
  spinOffset: f32,
  resolution: vec2f,
  grid: vec2f,
}

@group(0) @binding(0) var scene: texture_2d<f32>;
@group(0) @binding(1) var sceneSampler: sampler;
@group(0) @binding(2) var<uniform> params: Params;
@group(0) @binding(3) var photo: texture_2d<f32>;
@group(0) @binding(4) var photoSampler: sampler;

@fragment
fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  var colour = textureSampleLevel(scene, sceneSampler, uv, 0.0);
  let aspect = params.resolution.x / max(params.resolution.y, 1.0);
  let imageHalfHeight = min(0.76, 0.88 * aspect / max(params.imageAspect, 0.1));
  let imageHalfWidth = imageHalfHeight * params.imageAspect / max(aspect, 0.1);
  let ndc = vec2f(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0);
  let imageUv = vec2f(
    ndc.x / max(imageHalfWidth * 2.0, 0.001) + 0.5,
    0.5 - ndc.y / max(imageHalfHeight * 2.0, 0.001)
  );
  let inside = imageUv.x >= 0.0 && imageUv.x <= 1.0 && imageUv.y >= 0.0 && imageUv.y <= 1.0;

  if (inside) {
    let highResolution = textureSampleLevel(photo, photoSampler, imageUv, 0.0);
    let highResolutionMix = 1.0 - smoothstep(0.005, 0.035, max(params.globe, 0.0));
    colour = mix(colour, highResolution, highResolutionMix);
  }

  return vec4f(pow(max(colour.rgb, vec3f(0.0)), vec3f(1.0 / 2.2)), colour.a);
}
`;

type Props = {
    verses: RamayanaVerse[];
    activeVerse: RamayanaVerse;
    onStep: (delta: number) => void;
    onSelectVerse: (verse: RamayanaVerse) => void;
};

/**
 * WebGPU (`vgpu` + `motion/vgpu`) movable particle-sphere śloka navigator.
 *
 * - Press & hold swirls the artwork's particles into a luminous 3D Fibonacci globe.
 * - Drag left/right on the sphere rotates the globe and steps through ślokas continuously.
 * - ArrowLeft / ArrowRight when focused steps ślokas with keyboard accessibility.
 */
export function VgpuSphereNavigator({ verses, activeVerse, onStep, onSelectVerse }: Props) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const [status, setStatus] = useState<"ready" | "fallback">("fallback");
    const [isHolding, setIsHolding] = useState(false);

    const speaker = SPEAKER_THEMES[activeVerse.speakerId];
    const activeIdx = verses.findIndex((v) => v.id === activeVerse.id);
    const prevVerse = activeIdx > 0 ? verses[activeIdx - 1] : null;
    const nextVerse = activeIdx >= 0 && activeIdx < verses.length - 1 ? verses[activeIdx + 1] : null;

    const onStepRef = useRef(onStep);
    useEffect(() => {
        onStepRef.current = onStep;
    }, [onStep]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const prefersReduced =
            typeof window !== "undefined" &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (prefersReduced || typeof navigator === "undefined" || !("gpu" in navigator)) {
            setStatus("fallback");
            return;
        }

        const abort = new AbortController();
        let disposed = false;
        let stopRender: (() => void) | undefined;
        let stopPress: (() => void) | undefined;
        let stopVgpu: (() => void) | undefined;
        let disposeGpu: (() => void) | undefined;

        const globe = motionValue(0.88);
        const spinOffset = motionValue(0);

        let dragActive = false;
        let dragStartX = 0;
        let dragAccum = 0;

        const onPointerDown = (e: PointerEvent) => {
            dragActive = true;
            dragStartX = e.clientX;
            dragAccum = 0;
            setIsHolding(true);
            animate(globe, 1, { type: "spring", stiffness: 120, damping: 18, mass: 0.9 });
        };

        const onPointerMove = (e: PointerEvent) => {
            if (!dragActive) return;
            const dx = e.clientX - dragStartX;
            dragStartX = e.clientX;
            dragAccum += dx;
            spinOffset.set(spinOffset.get() + dx * 0.014);

            if (Math.abs(dragAccum) >= 58) {
                const step = dragAccum < 0 ? 1 : -1;
                dragAccum = 0;
                onStepRef.current(step);
            }
        };

        const onPointerUp = () => {
            if (!dragActive) return;
            dragActive = false;
            setIsHolding(false);
            animate(globe, 0.72, { type: "spring", stiffness: 70, damping: 16, mass: 1 });
        };

        canvas.addEventListener("pointerdown", onPointerDown);
        window.addEventListener("pointermove", onPointerMove);
        window.addEventListener("pointerup", onPointerUp);

        const start = async () => {
            const response = await fetch(speaker.portraitSrc, { signal: abort.signal });
            if (!response.ok) throw new Error("Could not load sphere texture");
            const bitmap = await createImageBitmap(await response.blob());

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
                const canvasSurface = surface(gpu, canvas, { dpr: [1, 2] });
                const sceneTarget = target(gpu, {
                    size: canvasSurface.size,
                    depth: true,
                });

                const texture = gpu.device.createTexture({
                    kind: "2d",
                    size: [bitmap.width, bitmap.height],
                    format: "rgba8unorm-srgb",
                    usage: ["texture_binding", "copy_dst", "render_attachment"],
                });

                gpu.gpu.queue.copyExternalImageToTexture(
                    { source: bitmap },
                    { texture: texture.gpu },
                    [bitmap.width, bitmap.height],
                );
                const imageAspect = bitmap.width / bitmap.height;
                bitmap.close();

                const rows = Math.max(24, Math.round(COLUMNS / imageAspect));
                const params = uniforms(gpu, {
                    time: 0,
                    globe: 0.88,
                    imageAspect,
                    spinOffset: 0,
                    resolution: canvasSurface.size,
                    grid: [COLUMNS, rows],
                });

                const imageSampler = sampler(gpu, { minFilter: "linear", magFilter: "linear" });

                const particles = draw(gpu, {
                    shader: PARTICLE_SHADER as unknown as Parameters<typeof draw>[1]["shader"],
                    instances: COLUMNS * rows,
                    vertices: 6,
                    depth: { write: true, compare: "less" },
                    set: {
                        params,
                        photo: texture,
                        photoSampler: imageSampler,
                    },
                });

                const present = effect(
                    gpu,
                    PRESENT_SHADER as unknown as Parameters<typeof effect>[1],
                    {
                        set: {
                            scene: sceneTarget,
                            sceneSampler: sampler(gpu, { minFilter: "linear", magFilter: "linear" }),
                            params,
                            photo: texture,
                            photoSampler: imageSampler,
                        },
                    },
                );

                stopVgpu = vgpuEffect(params, { globe, spinOffset });

                animate(globe, 0.72, {
                    type: "spring",
                    stiffness: 55,
                    damping: 16,
                    mass: 1,
                    delay: 0.25,
                });

                stopPress = press(canvas, () => {
                    animate(globe, 1, { type: "spring", stiffness: 120, damping: 18, mass: 0.9 });
                    return () => {
                        animate(globe, 0.72, {
                            type: "spring",
                            stiffness: 70,
                            damping: 16,
                            mass: 1,
                        });
                    };
                });

                canvasSurface.onResize(({ width, height }) => {
                    sceneTarget.resize([width, height]);
                    params.set({ resolution: [width, height] });
                });

                let elapsed = 0;
                const render = ({ delta }: { delta: number }) => {
                    if (disposed) return;
                    elapsed += Math.min(delta, 40) / 1000;
                    params.set({ time: elapsed });

                    vgpuFrame(gpu, (currentFrame) => {
                        currentFrame.pass(
                            {
                                target: sceneTarget,
                                clear: [0.043, 0.039, 0.031, 1],
                                clearDepth: 1,
                            },
                            (pass) => pass.draw(particles),
                        );
                        currentFrame.pass(canvasSurface, present);
                    });
                };

                const frameTask = frame.render(render, true);
                stopRender = () => {
                    frame.render(render, false);
                    void frameTask;
                };

                disposeGpu = () => {
                    stopRender?.();
                    stopPress?.();
                    stopVgpu?.();
                    texture.destroy();
                    gpu.dispose();
                };

                setStatus("ready");
            } catch {
                gpu.dispose();
                setStatus("fallback");
            }
        };

        start().catch(() => {
            if (!disposed) setStatus("fallback");
        });

        return () => {
            disposed = true;
            abort.abort();
            canvas.removeEventListener("pointerdown", onPointerDown);
            window.removeEventListener("pointermove", onPointerMove);
            window.removeEventListener("pointerup", onPointerUp);
            disposeGpu?.();
            globe.destroy();
            spinOffset.destroy();
        };
    }, [speaker.portraitSrc]);

    return (
        <section className="vr-sphere-nav-card" aria-label="WebGPU particle sphere śloka navigator">
            <div className="vr-sphere-stage">
                <canvas
                    ref={canvasRef}
                    className="vr-sphere-canvas"
                    role="button"
                    tabIndex={0}
                    aria-label={`Movable WebGPU sphere śloka navigator on ${activeVerse.number}. Drag left or right, or press Left and Right arrow keys to navigate ślokas.`}
                    onKeyDown={(e) => {
                        if (e.key === "ArrowRight") {
                            e.preventDefault();
                            onStep(1);
                        } else if (e.key === "ArrowLeft") {
                            e.preventDefault();
                            onStep(-1);
                        }
                    }}
                />
                {status === "fallback" ? (
                    <div className="vr-sphere-fallback" aria-hidden="true">
                        <img src={speaker.portraitSrc} alt="" />
                    </div>
                ) : null}

                <div className="vr-sphere-hud">
                    <span className="vr-sphere-badge">
                        <span
                            className="vr-tether-speaker-dot"
                            style={{ backgroundColor: speaker.colorHex }}
                            aria-hidden="true"
                        />
                        <span>
                            {isHolding ? "Swirling Globe · Drag ← →" : "vgpu Sphere Navigator"}
                        </span>
                    </span>
                    <span className="vr-sphere-current">
                        {activeVerse.number} · <span lang="sa">{speaker.uvacaDeva}</span>
                    </span>
                </div>
            </div>

            <div className="vr-sphere-controls">
                <button
                    type="button"
                    className="vr-action-btn"
                    disabled={!prevVerse}
                    onClick={() => prevVerse && onSelectVerse(prevVerse)}
                >
                    ← {prevVerse ? prevVerse.number : "Start"}
                </button>
                <span className="vr-sphere-instruction">
                    Hold &amp; drag sphere left/right to rotate ślokas ({activeIdx + 1} /{" "}
                    {verses.length})
                </span>
                <button
                    type="button"
                    className="vr-action-btn"
                    disabled={!nextVerse}
                    onClick={() => nextVerse && onSelectVerse(nextVerse)}
                >
                    {nextVerse ? nextVerse.number : "End"} →
                </button>
            </div>
        </section>
    );
}
