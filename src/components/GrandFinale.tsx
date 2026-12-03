"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, RotateCw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { birthdayFinale } from "@/data/birthdayFinale";
import { publicAsset } from "@/config/paths";
import MusicPlayer from "@/components/MusicPlayer";
import styles from "./GrandFinale.module.css";

type GrandFinaleProps = {
	onBack: () => void;
};

type Particle = {
	x: number;
	y: number;
	vx: number;
	vy: number;
	life: number;
	maxLife: number;
	size: number;
	rotation: number;
	color: string;
	shape: "spark" | "heart";
};

const colors = ["#ead9ad", "#e7a0b9", "#c9b8e3", "#fff0d2", "#f3c6d3"];

function drawHeart(
	context: CanvasRenderingContext2D,
	particle: Particle,
	alpha: number,
) {
	context.save();
	context.translate(particle.x, particle.y);
	context.rotate(particle.rotation);
	context.scale(particle.size, particle.size);
	context.globalAlpha = alpha;
	context.fillStyle = particle.color;
	context.beginPath();
	context.moveTo(0, 0.38);
	context.bezierCurveTo(-0.58, -0.02, -0.52, -0.62, 0, -0.34);
	context.bezierCurveTo(0.52, -0.62, 0.58, -0.02, 0, 0.38);
	context.fill();
	context.restore();
}

export default function GrandFinale({ onBack }: GrandFinaleProps) {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const prefersReducedMotion = useReducedMotion() ?? false;
	const [replayCount, setReplayCount] = useState(0);
	const duration = prefersReducedMotion ? 0.01 : 1;

	useEffect(() => {
		const canvas = canvasRef.current;
		const context = canvas?.getContext("2d");
		if (!canvas || !context) return;

		let width = 0;
		let height = 0;
		let frame = 0;
		let burstCount = 0;
		let lastBurst = -1000;
		let particles: Particle[] = [];

		const resizeCanvas = () => {
			const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
			width = canvas.clientWidth;
			height = canvas.clientHeight;
			canvas.width = Math.round(width * pixelRatio);
			canvas.height = Math.round(height * pixelRatio);
			context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
		};

		const addBurst = () => {
			const centerX = width * (0.18 + Math.random() * 0.64);
			const centerY = height * (0.18 + Math.random() * 0.36);
			const scale = Math.max(0.65, Math.min(1.35, Math.min(width, height) / 650));
			const count = 34;

			for (let index = 0; index < count; index += 1) {
				const angle = (Math.PI * 2 * index) / count + Math.random() * 0.12;
				const speed = (0.7 + Math.random() * 2.2) * scale;
				const shape = Math.random() < 0.16 ? "heart" : "spark";
				particles.push({
					x: centerX,
					y: centerY,
					vx: shape === "heart" ? (Math.random() - 0.5) * 1.1 * scale : Math.cos(angle) * speed,
					vy: shape === "heart" ? -(0.6 + Math.random() * 1.4) * scale : Math.sin(angle) * speed,
					life: 70 + Math.random() * 46,
					maxLife: 116,
					size: shape === "heart" ? 5 + Math.random() * 4 : 1.4 + Math.random() * 2.2,
					rotation: Math.random() * Math.PI,
					color: colors[Math.floor(Math.random() * colors.length)],
					shape,
				});
			}
		};

		const drawStaticScene = () => {
			context.clearRect(0, 0, width, height);
			for (let burst = 0; burst < 3; burst += 1) {
				const x = width * (0.25 + burst * 0.25);
				const y = height * (burst === 1 ? 0.24 : 0.34);
				for (let index = 0; index < 18; index += 1) {
					const angle = (Math.PI * 2 * index) / 18;
					const radius = 16 + (index % 4) * 7;
					const particle: Particle = {
						x: x + Math.cos(angle) * radius,
						y: y + Math.sin(angle) * radius,
						vx: 0,
						vy: 0,
						life: 1,
						maxLife: 1,
						size: index % 5 === 0 ? 5 : 2,
						rotation: angle,
						color: colors[(index + burst) % colors.length],
						shape: index % 7 === 0 ? "heart" : "spark",
					};
					if (particle.shape === "heart") drawHeart(context, particle, 0.8);
					else {
						context.beginPath();
						context.globalAlpha = 0.72;
						context.fillStyle = particle.color;
						context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
						context.fill();
					}
				}
			}
		};

		const resizeAndDraw = () => {
			resizeCanvas();
			if (prefersReducedMotion) drawStaticScene();
		};

		const animate = (time: number) => {
			context.clearRect(0, 0, width, height);

			if (burstCount < 4 && time - lastBurst > 850) {
				addBurst();
				burstCount += 1;
				lastBurst = time;
			}

			particles = particles.filter((particle) => particle.life > 0);
			for (const particle of particles) {
				particle.x += particle.vx;
				particle.y += particle.vy;
				particle.vy += particle.shape === "heart" ? -0.002 : 0.018;
				particle.vx *= 0.994;
				particle.life -= 1;
				const alpha = Math.max(0, particle.life / particle.maxLife);

				if (particle.shape === "heart") {
					drawHeart(context, particle, alpha);
				} else {
					context.beginPath();
					context.globalAlpha = alpha;
					context.fillStyle = particle.color;
					context.shadowColor = particle.color;
					context.shadowBlur = 5;
					context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
					context.fill();
					context.shadowBlur = 0;
				}
			}

			context.globalAlpha = 1;
			if (burstCount < 4 || particles.length > 0) frame = requestAnimationFrame(animate);
		};

		resizeAndDraw();
		const observer = new ResizeObserver(resizeAndDraw);
		observer.observe(canvas);

		if (!prefersReducedMotion) {
			frame = requestAnimationFrame(animate);
		}

		return () => {
			cancelAnimationFrame(frame);
			observer.disconnect();
			context.clearRect(0, 0, width, height);
		};
	}, [prefersReducedMotion, replayCount]);

	return (
		<motion.main
			className={`site-atmosphere ${styles.screen}`}
			initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.025 }}
			animate={{ opacity: 1, scale: 1 }}
			exit={{ opacity: 0, y: 12, scale: 0.99 }}
			transition={{ duration, ease: "easeOut" }}
		>
			<canvas className={styles.fireworksCanvas} ref={canvasRef} aria-hidden="true" />

			<button className={styles.backButton} type="button" onClick={onBack}>
				<ArrowLeft size={17} strokeWidth={1.8} aria-hidden="true" />
				<span>Back to your letter</span>
			</button>

			<motion.section
				className={styles.message}
				aria-labelledby="finale-title"
				initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration, delay: prefersReducedMotion ? 0 : 0.3, ease: "easeOut" }}
			>
				<p className={styles.eyebrow}>For you, Sejal</p>
				<h1 className={styles.heading} id="finale-title">{birthdayFinale.title}</h1>
				<p className={styles.copy}>{birthdayFinale.message}</p>
				<p className={styles.closing}>{birthdayFinale.closing}</p>
			</motion.section>

			<div className={styles.musicDock}>
				<MusicPlayer
					source={publicAsset(birthdayFinale.musicPath)}
					artwork={publicAsset(birthdayFinale.musicArtwork)}
					title={birthdayFinale.musicTitle}
					subtitle={birthdayFinale.musicSubtitle}
					lyricsSource={publicAsset(birthdayFinale.lyricsPath)}
				/>
			</div>

			<motion.button
				className={styles.replayButton}
				type="button"
				whileHover={prefersReducedMotion ? undefined : { y: -2 }}
				whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
				onClick={() => setReplayCount((count) => count + 1)}
			>
				<RotateCw size={17} strokeWidth={1.8} aria-hidden="true" />
				<span>Replay celebration</span>
			</motion.button>
			<span className={styles.visuallyHidden} role="status" aria-live="polite">
				{replayCount === 1 ? "Celebration replayed." : replayCount > 1 ? `Celebration replayed ${replayCount} times.` : ""}
			</span>
		</motion.main>
	);
}