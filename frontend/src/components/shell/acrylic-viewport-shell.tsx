"use client";

import {
    MotionConfig,
    motion,
    useMotionValue,
    useSpring,
    useTransform,
} from "motion/react";

export function AcrylicViewportShell({ children }: { children: React.ReactNode }) {
    const pointerX = useMotionValue(0);
    const pointerY = useMotionValue(0);

    const smoothX = useSpring(pointerX, { stiffness: 120, damping: 24, mass: 0.6 });
    const smoothY = useSpring(pointerY, { stiffness: 120, damping: 24, mass: 0.6 });

    const bgRotateX = useTransform(smoothY, [-0.5, 0.5], [4, -4]);
    const bgRotateY = useTransform(smoothX, [-0.5, 0.5], [-5, 5]);
    const orbOneX = useTransform(smoothX, [-0.5, 0.5], [-28, 28]);
    const orbOneY = useTransform(smoothY, [-0.5, 0.5], [-22, 22]);
    const orbTwoX = useTransform(smoothX, [-0.5, 0.5], [24, -24]);
    const orbTwoY = useTransform(smoothY, [-0.5, 0.5], [18, -18]);

    function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
        const rect = e.currentTarget.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        pointerX.set((e.clientX - rect.left) / rect.width - 0.5);
        pointerY.set((e.clientY - rect.top) / rect.height - 0.5);
    }

    function handlePointerLeave() {
        pointerX.set(0);
        pointerY.set(0);
    }

    return (
        <MotionConfig reducedMotion="user">
            <div
                className="va-acrylic-stage"
                onPointerLeave={handlePointerLeave}
                onPointerMove={handlePointerMove}
            >
                <motion.div
                    aria-hidden="true"
                    className="va-acrylic-backdrop"
                    style={{ rotateX: bgRotateX, rotateY: bgRotateY }}
                >
                    <motion.div
                        className="va-acrylic-orb va-acrylic-orb-gold"
                        style={{ x: orbOneX, y: orbOneY }}
                    />
                    <motion.div
                        className="va-acrylic-orb va-acrylic-orb-indigo"
                        style={{ x: orbTwoX, y: orbTwoY }}
                    />
                    <div className="va-acrylic-grid" />
                </motion.div>

                <motion.div
                    animate={{ opacity: 1, scale: 1 }}
                    className="va-acrylic-pane"
                    initial={{ opacity: 0, scale: 0.99 }}
                    transition={{ type: "spring", bounce: 0.12, visualDuration: 0.36 }}
                >
                    {children}
                </motion.div>
            </div>
        </MotionConfig>
    );
}
