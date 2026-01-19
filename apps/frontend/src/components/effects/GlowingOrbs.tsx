/******************************************************************************
 * CitizenFix - Glowing Orbs Background Component
 * Ultra Pro Master floating orbs with blur and glow effects
 *****************************************************************************/

import { memo } from 'react';
import { motion } from 'framer-motion';

interface GlowingOrbsProps {
    variant?: 'default' | 'subtle' | 'intense';
}

const GlowingOrbs = memo(function GlowingOrbs({ variant = 'default' }: GlowingOrbsProps) {
    const opacityMap = {
        default: 0.6,
        subtle: 0.3,
        intense: 0.8
    };

    const opacity = opacityMap[variant];

    return (
        <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
            {/* Primary Blue Orb */}
            <motion.div
                className="absolute w-[500px] h-[500px] rounded-full"
                style={{
                    background: 'radial-gradient(circle, rgba(14, 165, 233, 0.8) 0%, transparent 70%)',
                    filter: 'blur(80px)',
                    opacity,
                    top: '-10%',
                    left: '-5%',
                }}
                animate={{
                    x: [0, 50, -30, 50, 0],
                    y: [0, -30, 50, 30, 0],
                    scale: [1, 1.1, 0.9, 1.05, 1],
                }}
                transition={{
                    duration: 20,
                    repeat: Infinity,
                    ease: 'easeInOut',
                }}
            />

            {/* Purple Orb */}
            <motion.div
                className="absolute w-[400px] h-[400px] rounded-full"
                style={{
                    background: 'radial-gradient(circle, rgba(139, 92, 246, 0.8) 0%, transparent 70%)',
                    filter: 'blur(80px)',
                    opacity,
                    top: '30%',
                    right: '-5%',
                }}
                animate={{
                    x: [0, -40, 30, -20, 0],
                    y: [0, 40, -30, 20, 0],
                    scale: [1, 0.95, 1.1, 0.98, 1],
                }}
                transition={{
                    duration: 18,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: 2,
                }}
            />

            {/* Pink Orb */}
            <motion.div
                className="absolute w-[450px] h-[450px] rounded-full"
                style={{
                    background: 'radial-gradient(circle, rgba(236, 72, 153, 0.6) 0%, transparent 70%)',
                    filter: 'blur(80px)',
                    opacity,
                    bottom: '-10%',
                    left: '25%',
                }}
                animate={{
                    x: [0, 30, -50, 40, 0],
                    y: [0, -40, 30, -20, 0],
                    scale: [1, 1.08, 0.92, 1.03, 1],
                }}
                transition={{
                    duration: 22,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: 4,
                }}
            />

            {/* Cyan/Teal Orb - Accent */}
            <motion.div
                className="absolute w-[300px] h-[300px] rounded-full"
                style={{
                    background: 'radial-gradient(circle, rgba(20, 184, 166, 0.7) 0%, transparent 70%)',
                    filter: 'blur(60px)',
                    opacity: opacity * 0.7,
                    top: '60%',
                    left: '10%',
                }}
                animate={{
                    x: [0, -30, 40, -20, 0],
                    y: [0, 30, -40, 20, 0],
                    scale: [1, 1.15, 0.88, 1.05, 1],
                }}
                transition={{
                    duration: 16,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: 3,
                }}
            />

            {/* Orange/Amber Orb - Warm accent */}
            <motion.div
                className="absolute w-[350px] h-[350px] rounded-full"
                style={{
                    background: 'radial-gradient(circle, rgba(245, 158, 11, 0.5) 0%, transparent 70%)',
                    filter: 'blur(70px)',
                    opacity: opacity * 0.5,
                    top: '10%',
                    right: '20%',
                }}
                animate={{
                    x: [0, 40, -30, 25, 0],
                    y: [0, -20, 35, -15, 0],
                    scale: [1, 0.9, 1.12, 0.95, 1],
                }}
                transition={{
                    duration: 24,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: 5,
                }}
            />
        </div>
    );
});

export default GlowingOrbs;
