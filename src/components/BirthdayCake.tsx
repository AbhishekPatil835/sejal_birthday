"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Mic, MicOff, Music2, Sparkles, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { publicAsset } from "@/config/paths";
import styles from "./BirthdayCake.module.css";

type Candle = {
	number: number;
	x: number;
	surfaceY: number;
};

type Sprinkle = {
	x: number;
	y: number;
	rotation: number;
	color: string;
};

type ConfettiPiece = {
	id: string;
	x: string;
	drift: number;
	rotation: number;
	delay: number;
	tone: "roseConfetti" | "lavenderConfetti" | "champagneConfetti";
};

const candles: Candle[] = [
	{ number: 1, x: 260, surfaceY: 220 },
	{ number: 2, x: 420, surfaceY: 198 },
	{ number: 3, x: 580, surfaceY: 198 },
	{ number: 4, x: 740, surfaceY: 220 },
];

const sprinkles: Sprinkle[] = [
	{ x: 286, y: 251, rotation: -25, color: "#d85278" },
	{ x: 310, y: 270, rotation: 28, color: "#e9b65f" },
	{ x: 332, y: 232, rotation: 62, color: "#8b75b5" },
	{ x: 356, y: 260, rotation: -42, color: "#e46f8a" },
	{ x: 383, y: 278, rotation: 18, color: "#d8a552" },
	{ x: 398, y: 238, rotation: 78, color: "#9d78a9" },
	{ x: 451, y: 274, rotation: -17, color: "#d75478" },
	{ x: 474, y: 228, rotation: 41, color: "#e8b65f" },
	{ x: 493, y: 267, rotation: 16, color: "#8d78ba" },
	{ x: 516, y: 241, rotation: -35, color: "#d85278" },
	{ x: 545, y: 278, rotation: 58, color: "#e9b65f" },
	{ x: 603, y: 242, rotation: -12, color: "#8b75b5" },
	{ x: 624, y: 270, rotation: 36, color: "#e46f8a" },
	{ x: 651, y: 231, rotation: -48, color: "#d8a552" },
	{ x: 680, y: 263, rotation: 24, color: "#9d78a9" },
	{ x: 709, y: 245, rotation: -20, color: "#d85278" },
];

const confettiPieces: ConfettiPiece[] = [
	{ id: "confetti-1", x: "7%", drift: 28, rotation: 170, delay: 0, tone: "roseConfetti" },
	{ id: "confetti-2", x: "14%", drift: -22, rotation: 240, delay: 0.16, tone: "champagneConfetti" },
	{ id: "confetti-3", x: "22%", drift: 35, rotation: 190, delay: 0.3, tone: "lavenderConfetti" },
	{ id: "confetti-4", x: "30%", drift: -30, rotation: 210, delay: 0.08, tone: "roseConfetti" },
	{ id: "confetti-5", x: "38%", drift: 24, rotation: 280, delay: 0.26, tone: "champagneConfetti" },
	{ id: "confetti-6", x: "46%", drift: -18, rotation: 150, delay: 0.42, tone: "lavenderConfetti" },
	{ id: "confetti-7", x: "54%", drift: 32, rotation: 260, delay: 0.12, tone: "roseConfetti" },
	{ id: "confetti-8", x: "62%", drift: -34, rotation: 200, delay: 0.36, tone: "champagneConfetti" },
	{ id: "confetti-9", x: "70%", drift: 20, rotation: 230, delay: 0.22, tone: "lavenderConfetti" },
	{ id: "confetti-10", x: "78%", drift: -26, rotation: 180, delay: 0.48, tone: "roseConfetti" },
	{ id: "confetti-11", x: "86%", drift: 30, rotation: 250, delay: 0.2, tone: "champagneConfetti" },
	{ id: "confetti-12", x: "93%", drift: -24, rotation: 215, delay: 0.4, tone: "lavenderConfetti" },
];

const drips = [
	{ x: 258, height: 118 },
	{ x: 340, height: 104 },
	{ x: 424, height: 126 },
	{ x: 500, height: 114 },
	{ x: 578, height: 124 },
	{ x: 660, height: 102 },
	{ x: 742, height: 116 },
];

type BirthdayCakeProps = {
	onContinue: () => void;
};

export default function BirthdayCake({ onContinue }: BirthdayCakeProps) {
	const [litCandles, setLitCandles] = useState(() => new Set(candles.map((candle) => candle.number)));
	const [wishMade, setWishMade] = useState(false);
	const [microphoneState, setMicrophoneState] = useState<"idle" | "requesting" | "calibrating" | "listening" | "error" | "stopped">("idle");
	const [microphoneMessage, setMicrophoneMessage] = useState("");
	const [sensitivity, setSensitivity] = useState(3);
	const [isBlowing, setIsBlowing] = useState(false);
	const [settingsOpen, setSettingsOpen] = useState(false);
	const [tuneStatus, setTuneStatus] = useState<"idle" | "playing" | "ready" | "blocked" | "error">("idle");
	const settingsButtonRef = useRef<HTMLButtonElement>(null);
	const settingsDockRef = useRef<HTMLDivElement>(null);
	const tuneRef = useRef<HTMLAudioElement>(null);
	const tuneAttemptRef = useRef(0);
	const litCandlesRef = useRef(new Set(candles.map((candle) => candle.number)));
	const sensitivityRef = useRef(3);
	const sessionRef = useRef(0);
	const microphoneActiveRef = useRef(false);
	const streamRef = useRef<MediaStream | null>(null);
	const contextRef = useRef<AudioContext | null>(null);
	const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
	const analyserRef = useRef<AnalyserNode | null>(null);
	const frameRef = useRef<number | null>(null);
	const flickerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
	const completedRef = useRef(false);
	const prefersReducedMotion = useReducedMotion() ?? false;
	const transitionDuration = prefersReducedMotion ? 0.01 : 0.7;
	const celebrationReady = litCandles.size === 0;

	useEffect(() => {
		const audio = tuneRef.current;
		return () => {
			tuneAttemptRef.current += 1;
			audio?.pause();
		};
	}, []);

	useEffect(() => {
		if (settingsOpen) {
			settingsDockRef.current?.scrollIntoView({
				block: "nearest",
				behavior: prefersReducedMotion ? "instant" : "smooth",
			});
		}
	}, [settingsOpen, prefersReducedMotion]);

	const stopMicrophone = () => {
		sessionRef.current += 1;
		microphoneActiveRef.current = false;
		if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
		frameRef.current = null;
		sourceRef.current?.disconnect();
		analyserRef.current?.disconnect();
		sourceRef.current = null;
		analyserRef.current = null;
		streamRef.current?.getTracks().forEach((track) => track.stop());
		streamRef.current = null;
		const context = contextRef.current;
		contextRef.current = null;
		if (context && context.state !== "closed") void context.close().catch(() => {});
	};

	useEffect(() => {
		const handleVisibilityChange = () => {
			if (document.hidden && microphoneActiveRef.current) {
				stopMicrophone();
				setMicrophoneState((state) => state === "requesting" || state === "calibrating" || state === "listening" ? "stopped" : state);
				setMicrophoneMessage("Microphone stopped when the page was hidden. You can enable it again.");
			}
		};

		document.addEventListener("visibilitychange", handleVisibilityChange);
		return () => {
			document.removeEventListener("visibilitychange", handleVisibilityChange);
			stopMicrophone();
			if (flickerTimerRef.current !== null) clearTimeout(flickerTimerRef.current);
		};
	}, []);

	const playBirthdayTune = () => {
		const audio = tuneRef.current;
		if (!audio) return;
		const attempt = ++tuneAttemptRef.current;
		document.querySelector<HTMLAudioElement>("audio[data-personalized-song]")?.pause();
		audio.currentTime = 0;
		void audio.play().then(() => {
			if (attempt === tuneAttemptRef.current) setTuneStatus("playing");
		}).catch((error: unknown) => {
			if (attempt !== tuneAttemptRef.current) return;
			setTuneStatus(error instanceof DOMException && error.name === "NotAllowedError" ? "blocked" : "error");
		});
	};

	const extinguishAllCandles = (withFlicker = false) => {
		if (completedRef.current) return;
		completedRef.current = true;
		stopMicrophone();
		setMicrophoneState("stopped");
		setMicrophoneMessage("Microphone is off.");
		const finish = () => {
			litCandlesRef.current = new Set();
			setLitCandles(new Set());
			setIsBlowing(false);
			flickerTimerRef.current = null;
			playBirthdayTune();
		};
		if (withFlicker && !prefersReducedMotion) {
			setIsBlowing(true);
			flickerTimerRef.current = setTimeout(finish, 200);
		} else {
			finish();
		}
	};

	const extinguishCandle = (candleNumber: number) => {
		if (completedRef.current || !litCandlesRef.current.has(candleNumber)) return;
		const nextCandles = new Set(litCandlesRef.current);
		nextCandles.delete(candleNumber);
		if (nextCandles.size === 0) {
			extinguishAllCandles();
			return;
		}
		litCandlesRef.current = nextCandles;
		setLitCandles(nextCandles);
	};

	const enableMicrophone = async () => {
		if (completedRef.current || microphoneState === "requesting") return;
		if (!window.isSecureContext) {
			setMicrophoneState("error");
			setMicrophoneMessage("Microphone access requires HTTPS or localhost. You can still tap the candles.");
			return;
		}
		const AudioContextClass = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
		if (!navigator.mediaDevices?.getUserMedia || !AudioContextClass) {
			setMicrophoneState("error");
			setMicrophoneMessage("Microphone access is not supported in this browser. You can still tap the candles.");
			return;
		}

		stopMicrophone();
		const session = sessionRef.current;
		microphoneActiveRef.current = true;
		setMicrophoneState("requesting");
		setMicrophoneMessage("Waiting for microphone permission...");
		let stream: MediaStream | null = null;
		let context: AudioContext | null = null;
		try {
			stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }, video: false });
			if (session !== sessionRef.current || document.hidden) {
				stream.getTracks().forEach((track) => track.stop());
				return;
			}
			streamRef.current = stream;
			context = new AudioContextClass();
			contextRef.current = context;
			if (context.state === "suspended") await context.resume();
			if (session !== sessionRef.current || document.hidden) {
				stream.getTracks().forEach((track) => track.stop());
				if (context.state !== "closed") void context.close().catch(() => {});
				return;
			}
			const analyser = context.createAnalyser();
			analyser.fftSize = 2048;
			analyser.smoothingTimeConstant = 0.2;
			const source = context.createMediaStreamSource(stream);
			source.connect(analyser);
			sourceRef.current = source;
			analyserRef.current = analyser;
			const samples = new Float32Array(analyser.fftSize);
			const spectrum = new Float32Array(analyser.frequencyBinCount);
			let startedAt: number | null = null;
			let baselineSum = 0;
			let baselineCount = 0;
			let baseline = 0.01;
			let sustainedSince: number | null = null;
			let lastMatchingFrame: number | null = null;
			let lastTrigger = -Infinity;
			setMicrophoneState("calibrating");
			setMicrophoneMessage("Keep quiet for a moment while the microphone calibrates...");

			const monitor = (now: number) => {
				if (session !== sessionRef.current) return;
				startedAt ??= now;
				analyser.getFloatTimeDomainData(samples);
				let energy = 0;
				for (const sample of samples) energy += sample * sample;
				const rms = Math.sqrt(energy / samples.length);
				if (now - startedAt < 1200) {
					baselineSum += rms;
					baselineCount += 1;
				} else {
					if (baselineCount > 0) {
						baseline = Math.max(0.002, baselineSum / baselineCount);
						baselineCount = 0;
						setMicrophoneState("listening");
						setMicrophoneMessage("Microphone is on. Blow steadily toward your device.");
					}
					const threshold = Math.max(0.025 - sensitivityRef.current * 0.004, baseline * (4.5 - sensitivityRef.current * 0.55));
					analyser.getFloatFrequencyData(spectrum);
					const firstBin = Math.max(1, Math.floor(100 * analyser.fftSize / context!.sampleRate));
					const lastBin = Math.min(spectrum.length, Math.ceil(1600 * analyser.fftSize / context!.sampleRate));
					let logarithmicPower = 0;
					let totalPower = 0;
					for (let index = firstBin; index < lastBin; index += 1) {
						const power = Math.max(1e-12, 10 ** (spectrum[index] / 10));
						logarithmicPower += Math.log(power);
						totalPower += power;
					}
					const binCount = lastBin - firstBin;
					const flatness = binCount > 0 && totalPower > 0 ? Math.exp(logarithmicPower / binCount) / (totalPower / binCount) : 0;
					if (rms > threshold && flatness > 0.025 && now - lastTrigger > 1800) {
						sustainedSince ??= now;
						lastMatchingFrame = now;
						if (now - sustainedSince >= 350) {
							lastTrigger = now;
							extinguishAllCandles(true);
							return;
						}
					} else {
						if (lastMatchingFrame === null || now - lastMatchingFrame > 100) {
							sustainedSince = null;
							lastMatchingFrame = null;
						}
						if (rms < threshold * 0.5) baseline = baseline * 0.995 + rms * 0.005;
					}
				}
				frameRef.current = requestAnimationFrame(monitor);
			};
			frameRef.current = requestAnimationFrame(monitor);
		} catch (error) {
			stream?.getTracks().forEach((track) => track.stop());
			if (context && context.state !== "closed") void context.close().catch(() => {});
			if (session !== sessionRef.current) return;
			stopMicrophone();
			setMicrophoneState("error");
			setMicrophoneMessage(error instanceof DOMException && (error.name === "NotAllowedError" || error.name === "SecurityError")
				? "Microphone permission was denied. You can still tap the candles."
				: "Microphone could not be started. You can still tap the candles.");
		}
	};

	const makeWish = () => {
		if (!wishMade) setWishMade(true);
	};

	const statusMessage = celebrationReady
		? wishMade
			? "May your birthday wish come true, Sejal."
			: "All your candles are out. May your wish come true."
		: wishMade
			? "Your wish is yours to keep."
			: "A wish is yours to make.";

	return (
		<motion.main
			className={`site-atmosphere ${styles.screen}`}
			initial={{ opacity: 0, y: 18 }}
			animate={{ opacity: 1, y: 0 }}
			exit={{ opacity: 0, y: -14, scale: 0.99 }}
			transition={{ duration: transitionDuration, ease: "easeOut" }}
		>
			<audio
				ref={tuneRef}
				src={publicAsset("/music/happy-birthday.mp3")}
				preload="none"
				onEnded={() => setTuneStatus("ready")}
				onError={() => setTuneStatus("error")}
			/>
			<section className={styles.experience} aria-labelledby="cake-title">
				<header className={styles.header}>
					<p className={styles.eyebrow}>For your birthday</p>
					<h1 className={styles.heading} id="cake-title">Make a wish, Sejal</h1>
					<p className={styles.subheading}>Close your eyes, make a wish, and blow out the candles! ❤️</p>
				</header>

				<div className={styles.cakeStage}>
					<svg className={styles.cakeArtwork} viewBox="0 0 1000 645" aria-hidden="true">
						<defs>
							<linearGradient id="cake-body" x1="0" x2="1" y1="0" y2="0">
								<stop offset="0" stopColor="#a84e72" />
								<stop offset="0.45" stopColor="#e998b1" />
								<stop offset="1" stopColor="#b55579" />
							</linearGradient>
							<linearGradient id="cake-highlight" x1="0" x2="1" y1="0" y2="0">
								<stop offset="0" stopColor="#fff0e8" stopOpacity="0.35" />
								<stop offset="0.22" stopColor="#fff0e8" stopOpacity="0.05" />
								<stop offset="0.5" stopColor="#fff" stopOpacity="0.16" />
								<stop offset="1" stopColor="#6a2749" stopOpacity="0.16" />
							</linearGradient>
							<linearGradient id="cream-top" x1="0" x2="1" y1="0" y2="1">
								<stop offset="0" stopColor="#f4d2d3" />
								<stop offset="0.45" stopColor="#fff1e0" />
								<stop offset="1" stopColor="#edc5d0" />
							</linearGradient>
							<linearGradient id="plate-metal" x1="0" x2="0" y1="0" y2="1">
								<stop offset="0" stopColor="#fff0e4" />
								<stop offset="0.52" stopColor="#c5aab5" />
								<stop offset="1" stopColor="#644b68" />
							</linearGradient>
							<linearGradient id="candle-flame" x1="0" x2="0" y1="1" y2="0">
								<stop offset="0" stopColor="#fff8cf" />
								<stop offset="0.42" stopColor="#ffda7c" />
								<stop offset="1" stopColor="#ff8e4c" />
							</linearGradient>
							<pattern id="candle-stripes" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
								<rect width="9" height="18" fill="#fff0d2" />
								<rect x="9" width="9" height="18" fill="#e46f96" />
							</pattern>
							<filter id="flame-glow" x="-150%" y="-100%" width="400%" height="400%">
								<feGaussianBlur stdDeviation="8" result="blur" />
								<feMerge>
									<feMergeNode in="blur" />
									<feMergeNode in="SourceGraphic" />
								</feMerge>
							</filter>
						</defs>

						<ellipse cx="500" cy="548" rx="322" ry="17" fill="#050611" opacity="0.32" />
						<ellipse cx="500" cy="524" rx="360" ry="25" fill="url(#plate-metal)" stroke="#f9ebdf" strokeOpacity="0.56" strokeWidth="2" />
						<rect x="210" y="255" width="580" height="250" rx="34" fill="url(#cake-body)" stroke="#ffdce0" strokeOpacity="0.62" strokeWidth="3" />
						<rect x="212" y="257" width="576" height="246" rx="32" fill="url(#cake-highlight)" />

						<g fill="url(#cream-top)">
							{drips.map((drip, index) => (
								<rect key={`icing-drip-${index}`} x={drip.x - 13} y="240" width="26" height={drip.height} rx="13" />
							))}
						</g>
						<ellipse cx="500" cy="255" rx="300" ry="62" fill="url(#cream-top)" stroke="#fff6eb" strokeOpacity="0.8" strokeWidth="3" />
						<path d="M236 493 C246 477 266 477 276 493 S306 509 316 493 S346 477 356 493 S386 509 396 493 S426 477 436 493 S466 509 476 493 S506 477 516 493 S546 509 556 493 S586 477 596 493 S626 509 636 493 S666 477 676 493 S706 509 716 493 S746 477 756 493" fill="none" stroke="#f7ddd7" strokeWidth="10" strokeLinecap="round" />

						{sprinkles.map((sprinkle, index) => (
							<line
								key={`sprinkle-${index}`}
								x1={sprinkle.x - 5}
								y1={sprinkle.y}
								x2={sprinkle.x + 5}
								y2={sprinkle.y}
								transform={`rotate(${sprinkle.rotation} ${sprinkle.x} ${sprinkle.y})`}
								stroke={sprinkle.color}
								strokeWidth="5"
								strokeLinecap="round"
							/>
						))}

						{candles.map((candle) => {
							const isLit = litCandles.has(candle.number);
							const candleTop = candle.surfaceY - 105;

							return (
								<g key={`candle-art-${candle.number}`}>
									<line x1={candle.x} y1={candleTop - 14} x2={candle.x} y2={candleTop + 1} stroke="#4e3541" strokeWidth="4" strokeLinecap="round" />
									<rect x={candle.x - 11} y={candleTop} width="22" height="105" rx="6" fill="url(#candle-stripes)" stroke="#fff6e8" strokeWidth="2" />
									<g transform={`translate(${candle.x} ${candleTop - 8})`}>
										<AnimatePresence initial={false}>
										{isLit ? (
											<motion.path
												key={`flame-${candle.number}`}
												className={`${styles.flame} ${isBlowing ? styles.blowing : ""}`}
												d="M0 -42 C-9 -31 -16 -18 -14 -8 C-12 3 -6 11 0 12 C8 11 15 1 13 -9 C12 -22 5 -34 0 -42Z"
												fill="url(#candle-flame)"
												filter="url(#flame-glow)"
												initial={{ opacity: 0, scale: 0.65, y: 4 }}
												animate={{ opacity: [0.9, 1, 0.94], scaleX: [1, 0.94, 1.04], scaleY: [1, 1.08, 0.96], rotate: [-2, 2, -1] }}
												exit={{
													opacity: 0,
													scale: 0.3,
													y: -16,
													transition: { duration: prefersReducedMotion ? 0.01 : 0.2, repeat: 0 },
												}}
												transition={{
													duration: prefersReducedMotion ? 0.01 : 1.25,
													repeat: prefersReducedMotion ? 0 : Infinity,
													repeatType: "mirror",
													ease: "easeInOut",
												}}
											/>
										) : (
											<motion.path
												key={`smoke-${candle.number}`}
												className={styles.smoke}
												d="M0 0 C-12 -12 12 -18 0 -30 C-8 -38 8 -42 1 -52"
												fill="none"
												stroke="#d9d0dc"
												strokeWidth="5"
												strokeLinecap="round"
												initial={{ opacity: 0, y: 4 }}
												animate={{ opacity: [0.5, 0], y: -18 }}
												exit={{ opacity: 0 }}
												transition={{ duration: prefersReducedMotion ? 0.01 : 0.75, ease: "easeOut" }}
											/>
										)}
									</AnimatePresence>
									</g>
								</g>
							);
						})}
					</svg>

					<div className={styles.candleControls} role="group" aria-label="Birthday candles">
						{candles.map((candle) => {
							const isLit = litCandles.has(candle.number);
							const candleTop = candle.surfaceY - 105;
							const controlTop = Math.max(0, candleTop - 55);
							return (
								<button
									key={`candle-control-${candle.number}`}
									className={styles.candleControl}
									type="button"
									style={{
										left: `${candle.x / 10}%`,
										top: `${(controlTop / 645) * 100}%`,
										height: `${((candle.surfaceY + 8 - controlTop) / 645) * 100}%`,
									}}
									aria-label={isLit ? `Blow out candle ${candle.number}` : `Candle ${candle.number} extinguished`}
									aria-pressed={isLit}
									aria-disabled={!isLit}
									onClick={() => extinguishCandle(candle.number)}
								/>
							);
						})}
					</div>

					<AnimatePresence initial={false}>
						{celebrationReady && (
							<motion.div
								key="cake-celebration"
								className={styles.celebration}
								aria-hidden="true"
								initial={{ opacity: 0 }}
								animate={{ opacity: 1 }}
								exit={{ opacity: 0 }}
							>
								{confettiPieces.map((piece) => (
									<motion.span
										key={piece.id}
										className={`${styles.confettiPiece} ${styles[piece.tone]}`}
										style={{ left: piece.x, top: "14%" }}
										initial={{ opacity: 0, y: -8, rotate: 0, scale: 0.65 }}
										animate={{ opacity: [0, 1, 0], y: [0, 250], x: [0, piece.drift], rotate: [0, piece.rotation], scale: [0.65, 1, 0.7] }}
										transition={{
											duration: prefersReducedMotion ? 0.01 : 2.2,
											delay: prefersReducedMotion ? 0 : piece.delay,
											ease: "easeOut",
										}}
									/>
								))}
							</motion.div>
						)}
					</AnimatePresence>
				</div>

				<button className={styles.manualButton} type="button" disabled={celebrationReady || isBlowing} onClick={() => extinguishAllCandles()}>
					Tap to blow out candles
				</button>

				<motion.button
					className={styles.wishButton}
					type="button"
					aria-pressed={wishMade}
					aria-disabled={wishMade}
					aria-describedby="wish-status"
					onClick={makeWish}
					whileHover={wishMade ? {} : { y: -2 }}
					whileTap={wishMade ? {} : { scale: 0.98 }}
					transition={{ duration: prefersReducedMotion ? 0.01 : 0.2, ease: "easeOut" }}
				>
					<Sparkles size={17} strokeWidth={1.8} aria-hidden="true" />
					<span>{wishMade ? "Wish made" : "Make a wish"}</span>
				</motion.button>

				<div className={styles.status} id="wish-status" role="status" aria-live="polite" aria-atomic="true">
					<AnimatePresence mode="wait" initial={false}>
						<motion.span
							key={statusMessage}
							initial={{ opacity: 0, y: 5 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -5 }}
							transition={{ duration: transitionDuration, ease: "easeOut" }}
						>
							{statusMessage}
						</motion.span>
					</AnimatePresence>
				</div>

				{celebrationReady && (tuneStatus === "blocked" || tuneStatus === "error") && (
					<div className={styles.tuneControls}>
						<button className={styles.tuneButton} type="button" onClick={playBirthdayTune}>
							<Music2 size={16} aria-hidden="true" />
							<span>Play birthday tune</span>
						</button>
						<p className={styles.tuneStatus} role="status" aria-live="polite">
							{tuneStatus === "blocked" ? "Tap to play the birthday tune." : tuneStatus === "error" ? "The birthday tune could not be played." : ""}
						</p>
					</div>
				)}

				<AnimatePresence>
					{celebrationReady && wishMade && (
						<motion.button
							className={`${styles.wishButton} ${styles.continueButton}`}
							key="continue-to-memories"
							type="button"
							initial={{ opacity: 0, y: 8 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: 6 }}
							transition={{ duration: transitionDuration, ease: "easeOut" }}
							whileHover={prefersReducedMotion ? undefined : { y: -2 }}
							whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
							onClick={() => {
								tuneRef.current?.pause();
								onContinue();
							}}
						>
							<span>Continue to memories</span>
							<ArrowRight size={17} strokeWidth={1.8} aria-hidden="true" />
						</motion.button>
					)}
				</AnimatePresence>

				<div className={styles.settingsDock} ref={settingsDockRef}>
					<AnimatePresence initial={false}>
						{settingsOpen && (
							<motion.div
								id="microphone-settings"
								className={styles.settingsPanel}
								role="region"
								aria-label="Microphone settings"
								initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 6 }}
								animate={{ opacity: 1, scale: 1, y: 0 }}
								exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 6 }}
								transition={{ duration: prefersReducedMotion ? 0.01 : 0.2, ease: "easeOut" }}
								onKeyDown={(event) => {
									if (event.key === "Escape") {
										setSettingsOpen(false);
										settingsButtonRef.current?.focus();
									}
								}}
							>
								<div className={styles.settingsHeader}>
									<h2>Microphone</h2>
									<button className={styles.closeSettings} type="button" aria-label="Close microphone settings" title="Close microphone settings" onClick={() => {
										setSettingsOpen(false);
										settingsButtonRef.current?.focus();
									}}>
										<X size={18} aria-hidden="true" />
									</button>
								</div>
								<p className={styles.privacy}>Enable the microphone to detect your breath. Audio is processed locally, never recorded or uploaded.</p>
								<button className={styles.blowButton} type="button" disabled={celebrationReady || isBlowing || microphoneState === "requesting"} onClick={() => {
									if (microphoneState === "listening" || microphoneState === "calibrating") {
										stopMicrophone();
										setMicrophoneState("stopped");
										setMicrophoneMessage("Microphone is off.");
									} else void enableMicrophone();
								}}>
									{microphoneState === "listening" || microphoneState === "calibrating" ? <MicOff size={17} aria-hidden="true" /> : <Mic size={17} aria-hidden="true" />}
									<span>{microphoneState === "listening" || microphoneState === "calibrating" ? "Disable Microphone" : "Enable Microphone 🎤"}</span>
								</button>
								<label className={styles.sensitivity}>
									<span>Blow sensitivity</span>
									<input type="range" min="1" max="5" step="1" value={sensitivity} disabled={celebrationReady} onChange={(event) => {
										const value = event.currentTarget.valueAsNumber;
										sensitivityRef.current = value;
										setSensitivity(value);
									}} />
								</label>
								<p className={styles.microphoneStatus} role="status" aria-live="polite">{microphoneMessage || "Microphone is off."}</p>
							</motion.div>
						)}
					</AnimatePresence>
					<motion.button
						ref={settingsButtonRef}
						className={styles.settingsButton}
						type="button"
						aria-label="Microphone settings"
						aria-expanded={settingsOpen}
						aria-controls="microphone-settings"
						title="Microphone settings"
						whileHover={prefersReducedMotion ? undefined : { scale: 1.06 }}
						whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
						onClick={() => setSettingsOpen((open) => !open)}
					>
						<Mic size={21} strokeWidth={1.8} aria-hidden="true" />
					</motion.button>
				</div>
			</section>
		</motion.main>
	);
}
