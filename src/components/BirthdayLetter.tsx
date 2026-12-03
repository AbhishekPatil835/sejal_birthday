"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Caveat } from "next/font/google";
import { useEffect, useRef, useState } from "react";
import { birthdayLetter } from "@/data/birthdayLetter";
import styles from "./BirthdayLetter.module.css";

const letterHandwriting = Caveat({
	subsets: ["latin"],
	weight: ["400", "500", "600", "700"],
	variable: "--font-letter-handwriting",
	display: "swap",
});

type BirthdayLetterProps = {
	onBack: () => void;
	onContinue: () => void;
};

export default function BirthdayLetter({ onBack, onContinue }: BirthdayLetterProps) {
	const [isOpening, setIsOpening] = useState(false);
	const [isOpened, setIsOpened] = useState(false);
	const prefersReducedMotion = useReducedMotion() ?? false;
	const letterHeadingRef = useRef<HTMLHeadingElement>(null);
	const duration = prefersReducedMotion ? 0.01 : 0.65;

	useEffect(() => {
		if (isOpened) letterHeadingRef.current?.focus();
	}, [isOpened]);

	const openLetter = () => {
		if (!isOpening) setIsOpening(true);
	};

	return (
		<motion.main
			className={`site-atmosphere ${styles.screen}`}
			initial={{ opacity: 0, y: 16 }}
			animate={{ opacity: 1, y: 0 }}
			exit={{ opacity: 0, y: -12, scale: 0.99 }}
			transition={{ duration, ease: "easeOut" }}
		>
			<section className={styles.experience} aria-labelledby="letter-title">
				<header className={styles.header}>
					<button className={styles.backButton} type="button" onClick={onBack}>
						<ArrowLeft size={17} strokeWidth={1.8} aria-hidden="true" />
						<span>Back to memories</span>
					</button>
					<p className={styles.eyebrow}>A few words, just for you</p>
					<h1 className={styles.heading} id="letter-title">A letter for Sejal</h1>
				</header>

				<div className={styles.contentStage}>
					{!isOpened ? (
						<motion.div
							className={styles.envelopeExperience}
							key="sealed-envelope"
							initial={{ opacity: 0, y: 12 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -14, scale: 0.96 }}
							transition={{ duration, ease: "easeOut" }}
						>
							<div className={styles.envelopeStage} aria-hidden="true">
								<div className={styles.envelopeShadow} />
								<div className={styles.envelopeBack} />
								<motion.div
									className={styles.letterInsert}
									animate={{ y: isOpening ? "-14%" : "4%" }}
									transition={{ duration: prefersReducedMotion ? 0.01 : 0.55, ease: [0.2, 0.7, 0.2, 1] }}
								>
									<span>For Sejal</span>
									<i />
									<i />
								</motion.div>
								<div className={styles.envelopeFront} />
								<motion.div
									className={styles.envelopeFlap}
									initial={false}
									animate={{ rotateX: isOpening ? -178 : 0 }}
									transition={{ duration: prefersReducedMotion ? 0.01 : 0.58, ease: [0.22, 0.7, 0.2, 1] }}
									onAnimationComplete={() => {
										if (isOpening) setIsOpened(true);
									}}
								/>
								<motion.span
									className={styles.seal}
									animate={{ opacity: isOpening ? 0 : 1, scale: isOpening ? 0.7 : 1 }}
									transition={{ duration: prefersReducedMotion ? 0.01 : 0.22 }}
								>
									S
								</motion.span>
							</div>

							<motion.button
								className={styles.openButton}
								type="button"
								aria-disabled={isOpening}
								onClick={openLetter}
								whileHover={prefersReducedMotion || isOpening ? undefined : { y: -2 }}
								whileTap={prefersReducedMotion || isOpening ? undefined : { scale: 0.98 }}
								transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
							>
								{isOpening ? "Opening your letter" : "Open your letter"}
							</motion.button>
						</motion.div>
					) : (
						<motion.article
							className={styles.letterPaper}
							id="birthday-letter"
							key="birthday-letter"
							initial={{ height: 0, opacity: 0, y: 32 }}
							animate={{ height: "auto", opacity: 1, y: 0 }}
							exit={{ height: 0, opacity: 0, y: 16 }}
							transition={{ duration, ease: "easeOut" }}
						>
							<motion.div
								className={`${styles.letterInner} ${letterHandwriting.variable}`}
								initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ duration, delay: prefersReducedMotion ? 0 : 0.2, ease: "easeOut" }}
							>
								<span className={styles.cornerRule} aria-hidden="true" />
								<motion.h2
									className={styles.letterHeading}
									ref={letterHeadingRef}
									tabIndex={-1}
									initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ duration, delay: prefersReducedMotion ? 0 : 0.15, ease: "easeOut" }}
								>
									{birthdayLetter.opening}
								</motion.h2>
								<div className={styles.letterBody}>
									{birthdayLetter.paragraphs.map((paragraph, index) => (
										<motion.p
											key={paragraph}
											initial={prefersReducedMotion ? false : { opacity: 0, y: 7 }}
											animate={{ opacity: 1, y: 0 }}
											transition={{
												duration,
												delay: prefersReducedMotion ? 0 : 0.28 + index * 0.14,
												ease: "easeOut",
											}}
										>
											{paragraph}
										</motion.p>
									))}
								</div>
								<motion.p
									className={styles.closing}
									initial={prefersReducedMotion ? false : { opacity: 0, y: 7 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{
										duration,
										delay: prefersReducedMotion ? 0 : 0.42 + birthdayLetter.paragraphs.length * 0.14,
										ease: "easeOut",
									}}
								>
									{birthdayLetter.closing}
								</motion.p>
								<motion.button
									className={styles.continueButton}
									type="button"
									whileHover={prefersReducedMotion ? undefined : { y: -2 }}
									whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
									onClick={onContinue}
								>
									<span>See your birthday finale</span>
									<ArrowRight size={17} strokeWidth={1.8} aria-hidden="true" />
								</motion.button>
							</motion.div>
						</motion.article>
					)}
				</div>
			</section>
		</motion.main>
	);
}