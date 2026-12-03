"use client";

import { ArrowRight } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import styles from "./Welcome.module.css";

type WelcomeProps = {
	onContinue?: () => void;
};

const particles = [
	{ id: "particle-north-west", x: "14%", y: "21%", tone: "champagne", duration: 7.2, delay: 0 },
	{ id: "particle-north-east", x: "83%", y: "18%", tone: "rose", duration: 8.4, delay: 0.6 },
	{ id: "particle-west", x: "9%", y: "64%", tone: "rose", duration: 6.8, delay: 1.2 },
	{ id: "particle-east", x: "91%", y: "68%", tone: "champagne", duration: 7.8, delay: 0.8 },
	{ id: "particle-south", x: "27%", y: "84%", tone: "champagne", duration: 8.6, delay: 1.6 },
] as const;

export default function Welcome({ onContinue }: WelcomeProps) {
	const [isOpening, setIsOpening] = useState(false);
	const prefersReducedMotion = useReducedMotion() ?? false;
	const transitionDuration = prefersReducedMotion ? 0.01 : 0.85;
	const handleOpen = () => {
		if (isOpening) return;
		setIsOpening(true);
	};

	return (
		<motion.main
			className={`site-atmosphere ${styles.screen}`}
			initial={false}
			exit={{ opacity: 0, scale: 0.99 }}
			transition={{ duration: 0.45, ease: "easeInOut" }}
		>
			<div className={styles.particleField} aria-hidden="true">
				{particles.map((particle) => (
					<motion.span
						key={particle.id}
						className={`${styles.particle} ${particle.tone === "rose" ? styles.rose : styles.champagne}`}
						style={{ left: particle.x, top: particle.y }}
						animate={
							{
								opacity: [0.18, 0.7, 0.24],
								scale: [0.8, 1.15, 0.85],
								y: [0, -5, 0],
							}
						}
						transition={{
							duration: prefersReducedMotion ? 0.01 : particle.duration,
							delay: prefersReducedMotion ? 0 : particle.delay,
							repeat: prefersReducedMotion ? 0 : Infinity,
							ease: "easeInOut",
						}}
					/>
				))}
			</div>

			<motion.div
				className={styles.revealWash}
				aria-hidden="true"
				initial={false}
				animate={
					isOpening
						? { opacity: [0, 0.26, 0.12], scale: [0.78, 1.04, 1.22] }
						: { opacity: 0, scale: 0.78 }
				}
				transition={{ duration: transitionDuration, ease: "easeInOut" }}
				onAnimationComplete={() => {
					if (isOpening) onContinue?.();
				}}
			/>

			<motion.section
				className={styles.content}
				aria-labelledby="welcome-title"
				initial={{ opacity: 0, y: 18 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: transitionDuration, delay: prefersReducedMotion ? 0 : 0.12, ease: "easeOut" }}
			>
				<p className={styles.eyebrow}>A birthday wish, just for you</p>
				<h1 className={styles.heading} id="welcome-title">
					<span className={styles.greeting}>Happy Birthday,</span>
					<span>Sejal</span>
				</h1>
				<p className={styles.message}>
					Some people make the universe brighter. You&apos;re one of them, Sejal.
				</p>

				<motion.button
					className={styles.button}
					type="button"
					aria-disabled={isOpening}
					aria-describedby="welcome-status"
					onClick={handleOpen}
					whileHover={isOpening ? {} : { y: -2, scale: 1.02 }}
					whileTap={isOpening ? {} : { scale: 0.98 }}
					transition={{ duration: prefersReducedMotion ? 0.01 : 0.2, ease: "easeOut" }}
				>
					<span>{isOpening ? "Surprise opened" : "Open your surprise"}</span>
					<ArrowRight size={18} strokeWidth={1.8} aria-hidden="true" />
				</motion.button>

				<div className={styles.status} id="welcome-status" role="status" aria-live="polite">
					<AnimatePresence mode="wait">
						{isOpening && (
							<motion.span
								key="surprise-opened"
								initial={{ opacity: 0, y: 5 }}
								animate={{ opacity: 1, y: 0 }}
								exit={{ opacity: 0, y: -5 }}
								transition={{ duration: prefersReducedMotion ? 0.01 : 0.28 }}
							>
								A little magic is on its way.
							</motion.span>
						)}
					</AnimatePresence>
				</div>
			</motion.section>
		</motion.main>
	);
}