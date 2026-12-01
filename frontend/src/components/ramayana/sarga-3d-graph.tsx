"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
    SARGA_2_9_CHARACTERS,
    SARGA_2_9_EDGES,
    type SargaCharacterNode,
} from "@/lib/ramayana-sarga-2-9";

type ProjectedLabel = {
    id: string;
    nameDeva: string;
    nameLatin: string;
    x: number;
    y: number;
    visible: boolean;
};

type Props = {
    activeCharacterIds: string[];
};

/**
 * Interactive 3D Three.js constellation of the characters linked in Sarga 2.9.
 *
 * Each character is rendered as a multi-layered illuminated 3D orb that vibrates
 * harmonically at its dramatic resonance frequency (with Rāma's signature
 * Megha-śyāma rain-filled monsoon cloud bluish glow) and is connected to the
 * other characters by illuminated 3D edges carrying flowing light pulses.
 */
export function Sarga3DCharacterGraph({ activeCharacterIds }: Props) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const [selectedId, setSelectedId] = useState<string>("rama");
    const selectedIdRef = useRef<string>("rama");
    const [labels, setLabels] = useState<ProjectedLabel[]>([]);

    useEffect(() => {
        selectedIdRef.current = selectedId;
    }, [selectedId]);

    useEffect(() => {
        const container = containerRef.current;
        const canvas = canvasRef.current;
        if (!container || !canvas) return;

        const prefersReducedMotion =
            typeof window !== "undefined" &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        const scene = new THREE.Scene();

        const width = Math.max(container.clientWidth, 320);
        const height = Math.max(container.clientHeight, 440);
        const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
        camera.position.set(0, 0.45, 7.2);

        let renderer: THREE.WebGLRenderer;
        try {
            renderer = new THREE.WebGLRenderer({
                canvas,
                antialias: true,
                alpha: true,
                powerPreference: "high-performance",
            });
        } catch {
            return;
        }
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height, false);

        // Lighting
        const ambient = new THREE.AmbientLight(0xf3e5c8, 0.75);
        scene.add(ambient);

        const keyLight = new THREE.PointLight(0xffdfb0, 2.2, 24);
        keyLight.position.set(4, 4, 5);
        scene.add(keyLight);

        const ramaCoolLight = new THREE.PointLight(0x7ca2eb, 1.9, 18);
        ramaCoolLight.position.set(-4, 2, 3);
        scene.add(ramaCoolLight);

        // Root group for smooth orbital rotation
        const constellation = new THREE.Group();
        scene.add(constellation);

        // Subtle golden sacred background rings in 3D space
        const ringMat = new THREE.MeshBasicMaterial({
            color: 0x6f5b35,
            transparent: true,
            opacity: 0.22,
            side: THREE.DoubleSide,
        });
        const outerRing = new THREE.Mesh(new THREE.RingGeometry(3.15, 3.18, 96), ringMat);
        outerRing.rotation.x = Math.PI * 0.36;
        constellation.add(outerRing);

        const innerRing = new THREE.Mesh(new THREE.RingGeometry(1.95, 1.97, 72), ringMat);
        innerRing.rotation.x = Math.PI * 0.36;
        innerRing.rotation.z = 0.4;
        constellation.add(innerRing);

        // Subtle stardust field
        const starCount = 140;
        const starPositions = new Float32Array(starCount * 3);
        for (let i = 0; i < starCount; i++) {
            starPositions[i * 3] = (Math.random() - 0.5) * 14;
            starPositions[i * 3 + 1] = (Math.random() - 0.5) * 9;
            starPositions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 2;
        }
        const starGeo = new THREE.BufferGeometry();
        starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
        const starMat = new THREE.PointsMaterial({
            color: 0xd4b26e,
            size: 0.045,
            transparent: true,
            opacity: 0.5,
        });
        constellation.add(new THREE.Points(starGeo, starMat));

        // Character 3D vibrating illuminated nodes
        type NodeVisual = {
            data: SargaCharacterNode;
            group: THREE.Group;
            core: THREE.Mesh;
            aura: THREE.Mesh;
            haloRing: THREE.Mesh;
            basePos: THREE.Vector3;
            phase: number;
        };

        const nodeMap = new Map<string, NodeVisual>();
        const clickableMeshes: THREE.Mesh[] = [];

        SARGA_2_9_CHARACTERS.forEach((char, idx) => {
            const group = new THREE.Group();
            const basePos = new THREE.Vector3(...char.position);
            group.position.copy(basePos);

            const color = new THREE.Color(char.colorHex);
            const auraColor = new THREE.Color(char.auraHex);

            // Illuminated core sphere
            const coreMat = new THREE.MeshStandardMaterial({
                color,
                emissive: color,
                emissiveIntensity: char.id === "rama" ? 0.95 : 0.72,
                roughness: 0.25,
                metalness: 0.15,
            });
            const core = new THREE.Mesh(new THREE.SphereGeometry(char.radius, 36, 36), coreMat);
            core.userData = { characterId: char.id };
            group.add(core);
            clickableMeshes.push(core);

            // Outer translucent glowing aura shell
            const auraMat = new THREE.MeshBasicMaterial({
                color: auraColor,
                transparent: true,
                opacity: char.id === "rama" ? 0.28 : 0.2,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
            });
            const aura = new THREE.Mesh(
                new THREE.SphereGeometry(char.radius * 1.48, 32, 32),
                auraMat,
            );
            group.add(aura);

            // Luminous orbital halo ring
            const haloMat = new THREE.MeshBasicMaterial({
                color: auraColor,
                transparent: true,
                opacity: 0.55,
                side: THREE.DoubleSide,
            });
            const haloRing = new THREE.Mesh(
                new THREE.RingGeometry(char.radius * 1.24, char.radius * 1.31, 48),
                haloMat,
            );
            haloRing.rotation.x = Math.PI * 0.42;
            group.add(haloRing);

            constellation.add(group);
            nodeMap.set(char.id, {
                data: char,
                group,
                core,
                aura,
                haloRing,
                basePos,
                phase: idx * 1.37,
            });
        });

        // Illuminated 3D edges + flowing energy pulse spheres
        type EdgeVisual = {
            fromId: string;
            toId: string;
            line: THREE.Line;
            positions: Float32Array;
            pulse: THREE.Mesh;
            speed: number;
            offset: number;
        };

        const edgeVisuals: EdgeVisual[] = [];
        SARGA_2_9_EDGES.forEach((edge, idx) => {
            const fromNode = nodeMap.get(edge.from);
            const toNode = nodeMap.get(edge.to);
            if (!fromNode || !toNode) return;

            const positions = new Float32Array(6);
            positions[0] = fromNode.basePos.x;
            positions[1] = fromNode.basePos.y;
            positions[2] = fromNode.basePos.z;
            positions[3] = toNode.basePos.x;
            positions[4] = toNode.basePos.y;
            positions[5] = toNode.basePos.z;

            const geo = new THREE.BufferGeometry();
            geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

            const mat = new THREE.LineBasicMaterial({
                color: new THREE.Color(edge.colorHex),
                transparent: true,
                opacity: 0.55,
            });
            const line = new THREE.Line(geo, mat);
            constellation.add(line);

            // Glowing pulse bead traveling along the edge
            const pulseMat = new THREE.MeshBasicMaterial({
                color: new THREE.Color(edge.colorHex),
                transparent: true,
                opacity: 0.92,
                blending: THREE.AdditiveBlending,
            });
            const pulse = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 16), pulseMat);
            constellation.add(pulse);

            edgeVisuals.push({
                fromId: edge.from,
                toId: edge.to,
                line,
                positions,
                pulse,
                speed: 0.24 + (idx % 3) * 0.07,
                offset: idx * 0.19,
            });
        });

        // Drag-to-orbit + click raycasting
        let isDragging = false;
        let pointerMoved = false;
        let prevX = 0;
        let prevY = 0;
        let targetRotY = 0.12;
        let targetRotX = 0.08;

        const raycaster = new THREE.Raycaster();
        const pointer = new THREE.Vector2();

        const onPointerDown = (e: PointerEvent) => {
            isDragging = true;
            pointerMoved = false;
            prevX = e.clientX;
            prevY = e.clientY;
        };

        const onPointerMove = (e: PointerEvent) => {
            if (!isDragging) return;
            const dx = e.clientX - prevX;
            const dy = e.clientY - prevY;
            if (Math.abs(dx) > 3 || Math.abs(dy) > 3) pointerMoved = true;
            targetRotY += dx * 0.007;
            targetRotX = Math.max(-0.65, Math.min(0.65, targetRotX + dy * 0.005));
            prevX = e.clientX;
            prevY = e.clientY;
        };

        const onPointerUp = (e: PointerEvent) => {
            isDragging = false;
            if (pointerMoved) return;
            const rect = canvas.getBoundingClientRect();
            pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
            raycaster.setFromCamera(pointer, camera);
            const hits = raycaster.intersectObjects(clickableMeshes, false);
            if (hits.length > 0) {
                const hitId = hits[0].object.userData?.characterId;
                if (typeof hitId === "string") {
                    setSelectedId(hitId);
                }
            }
        };

        canvas.addEventListener("pointerdown", onPointerDown);
        window.addEventListener("pointermove", onPointerMove);
        window.addEventListener("pointerup", onPointerUp);

        const resizeObserver = new ResizeObserver(() => {
            const w = Math.max(container.clientWidth, 320);
            const h = Math.max(container.clientHeight, 440);
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h, false);
        });
        resizeObserver.observe(container);

        let rafId = 0;
        const clock = new THREE.Clock();
        const projVec = new THREE.Vector3();
        let frameCount = 0;

        const animate = () => {
            rafId = window.requestAnimationFrame(animate);
            const t = clock.getElapsedTime();
            const currentSelected = selectedIdRef.current;

            if (!isDragging && !prefersReducedMotion) {
                targetRotY += 0.0022;
            }
            constellation.rotation.y += (targetRotY - constellation.rotation.y) * 0.08;
            constellation.rotation.x += (targetRotX - constellation.rotation.x) * 0.08;

            // Update vibrating illuminated character spheres
            nodeMap.forEach((node) => {
                const isSelected = node.data.id === currentSelected;
                const amp = prefersReducedMotion ? 0 : node.data.vibrationAmp * (isSelected ? 1.45 : 1);
                const f = node.data.vibrationFreq;

                node.group.position.set(
                    node.basePos.x + Math.sin(t * f * 2.1 + node.phase) * amp,
                    node.basePos.y + Math.cos(t * f * 1.7 + node.phase) * amp * 1.25,
                    node.basePos.z + Math.sin(t * f * 1.3 + node.phase * 0.7) * amp,
                );

                // Luminous breathing / pulsation
                const pulseScale = prefersReducedMotion
                    ? 1
                    : 1 + Math.sin(t * f * 2.6 + node.phase) * 0.075;
                node.aura.scale.setScalar(pulseScale * (isSelected ? 1.22 : 1));
                node.haloRing.rotation.z = t * 0.45 * (isSelected ? 1.8 : 1);

                const coreMat = node.core.material as THREE.MeshStandardMaterial;
                coreMat.emissiveIntensity = isSelected
                    ? 1.35
                    : node.data.id === "rama"
                      ? 0.98
                      : 0.7;
            });

            // Update illuminated edges & traveling light pulses
            edgeVisuals.forEach((edge) => {
                const fromNode = nodeMap.get(edge.fromId);
                const toNode = nodeMap.get(edge.toId);
                if (!fromNode || !toNode) return;

                edge.positions[0] = fromNode.group.position.x;
                edge.positions[1] = fromNode.group.position.y;
                edge.positions[2] = fromNode.group.position.z;
                edge.positions[3] = toNode.group.position.x;
                edge.positions[4] = toNode.group.position.y;
                edge.positions[5] = toNode.group.position.z;
                edge.line.geometry.attributes.position.needsUpdate = true;

                const isIncident =
                    edge.fromId === currentSelected || edge.toId === currentSelected;
                (edge.line.material as THREE.LineBasicMaterial).opacity = isIncident ? 0.92 : 0.28;

                const u = prefersReducedMotion ? 0.5 : (t * edge.speed + edge.offset) % 1;
                edge.pulse.position.lerpVectors(fromNode.group.position, toNode.group.position, u);
                edge.pulse.visible = isIncident || !prefersReducedMotion;
            });

            renderer.render(scene, camera);

            // Project 3D positions to 2D overlay labels every 2 frames for crisp alignment
            frameCount += 1;
            if (frameCount % 2 === 0) {
                const w = container.clientWidth;
                const h = container.clientHeight;
                const nextLabels: ProjectedLabel[] = [];
                nodeMap.forEach((node) => {
                    node.group.getWorldPosition(projVec);
                    projVec.project(camera);
                    nextLabels.push({
                        id: node.data.id,
                        nameDeva: node.data.nameDeva,
                        nameLatin: node.data.nameLatin,
                        x: (projVec.x * 0.5 + 0.5) * w,
                        y: (-projVec.y * 0.5 + 0.5) * h,
                        visible: projVec.z < 1,
                    });
                });
                setLabels(nextLabels);
            }
        };

        animate();

        return () => {
            window.cancelAnimationFrame(rafId);
            resizeObserver.disconnect();
            canvas.removeEventListener("pointerdown", onPointerDown);
            window.removeEventListener("pointermove", onPointerMove);
            window.removeEventListener("pointerup", onPointerUp);
            renderer.dispose();
        };
    }, []);

    const selectedChar =
        SARGA_2_9_CHARACTERS.find((c) => c.id === selectedId) ?? SARGA_2_9_CHARACTERS[0];
    const incidentEdges = SARGA_2_9_EDGES.filter(
        (e) => e.from === selectedChar.id || e.to === selectedChar.id,
    );

    return (
        <div className="vr-graph-grid">
            <div className="vr-3d-stage" ref={containerRef}>
                <canvas
                    ref={canvasRef}
                    className="vr-3d-canvas"
                    aria-label="Interactive 3D illuminated vibrating character constellation for Vālmīki Rāmāyaṇa Sarga 2.9"
                />
                <div className="vr-3d-labels" aria-hidden="true">
                    {labels.map((lbl) =>
                        lbl.visible ? (
                            <div
                                key={lbl.id}
                                className={`vr-3d-node-label ${lbl.id === selectedId ? "is-selected" : ""}`}
                                style={{ left: `${lbl.x}px`, top: `${lbl.y}px` }}
                            >
                                <span className="vr-3d-node-deva" lang="sa">
                                    {lbl.nameDeva}
                                </span>
                                <span className="vr-3d-node-latin">{lbl.nameLatin}</span>
                            </div>
                        ) : null,
                    )}
                </div>
                <span className="vr-3d-hint">Drag to orbit · Click any glowing character</span>
            </div>

            <aside className="vr-inspector-card" aria-label="Selected character details">
                <div>
                    <div className="vr-char-pills" role="group" aria-label="Characters in Sarga 2.9">
                        {SARGA_2_9_CHARACTERS.map((char) => {
                            const inActiveVerse = activeCharacterIds.includes(char.id);
                            return (
                                <button
                                    key={char.id}
                                    type="button"
                                    className="vr-char-pill"
                                    aria-pressed={char.id === selectedId}
                                    onClick={() => setSelectedId(char.id)}
                                >
                                    <span
                                        className="vr-char-swatch"
                                        style={{
                                            backgroundColor: char.colorHex,
                                            boxShadow: `0 0 8px ${char.auraHex}`,
                                        }}
                                        aria-hidden="true"
                                    />
                                    <span lang="sa">{char.nameDeva}</span>
                                    <span>{char.nameLatin}</span>
                                    {inActiveVerse ? <span aria-label="present in current verse">•</span> : null}
                                </button>
                            );
                        })}
                    </div>

                    <div style={{ marginTop: "1.25rem" }}>
                        <p
                            style={{
                                fontSize: "0.75rem",
                                letterSpacing: "0.12em",
                                textTransform: "uppercase",
                                color: "var(--va-accent-text)",
                            }}
                        >
                            {selectedChar.epithet}
                        </p>
                        <h3
                            style={{
                                marginTop: "0.25rem",
                                fontFamily: "var(--va-font-display)",
                                fontSize: "1.5rem",
                                color: "var(--va-text-primary)",
                            }}
                        >
                            <span
                                style={{
                                    fontFamily: "var(--va-font-deva)",
                                    marginRight: "0.55rem",
                                }}
                                lang="sa"
                            >
                                {selectedChar.nameDeva}
                            </span>
                            {selectedChar.nameLatin}
                        </h3>
                        <p
                            style={{
                                marginTop: "0.6rem",
                                fontSize: "0.9rem",
                                lineHeight: 1.6,
                                color: "var(--va-text-secondary)",
                            }}
                        >
                            {selectedChar.roleInSarga}
                        </p>
                        <p
                            style={{
                                marginTop: "0.5rem",
                                fontSize: "0.8rem",
                                color: "var(--va-accent-text)",
                            }}
                        >
                            {selectedChar.visualNote}
                        </p>
                    </div>
                </div>

                <div>
                    <p
                        style={{
                            fontSize: "0.72rem",
                            letterSpacing: "0.12em",
                            textTransform: "uppercase",
                            color: "var(--va-text-tertiary)",
                            marginBottom: "0.6rem",
                        }}
                    >
                        Illuminated Edges ({incidentEdges.length})
                    </p>
                    <ul className="vr-edge-list">
                        {incidentEdges.map((edge) => {
                            const fromChar = SARGA_2_9_CHARACTERS.find((c) => c.id === edge.from);
                            const toChar = SARGA_2_9_CHARACTERS.find((c) => c.id === edge.to);
                            return (
                                <li key={edge.id} className="vr-edge-item">
                                    <strong>
                                        {fromChar?.nameLatin} → {toChar?.nameLatin}
                                    </strong>{" "}
                                    · <span style={{ color: "var(--va-accent-text)" }}>{edge.label}</span>{" "}
                                    (<span lang="sa">{edge.labelDeva}</span>)
                                    <div style={{ marginTop: "0.2rem" }}>{edge.description}</div>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </aside>
        </div>
    );
}
