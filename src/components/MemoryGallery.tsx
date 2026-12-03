"use client";

import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Image as ImageIcon, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { publicAsset } from "@/config/paths";
import { memories, type Memory } from "@/data/memories";
import styles from "./MemoryGallery.module.css";

type MemoryGalleryProps = {
	onBack: () => void;
	onContinue: () => void;
};

type MemoryPhotoProps = {
	memory: Memory;
	size: "card" | "lightbox";
};

const cardRotations = [-1.6, 1.4, -0.8, 1.8];

function MemoryPhoto({ memory, size }: MemoryPhotoProps) {
	const [imageFailed, setImageFailed] = useState(false);

	return (
		<span className={`${styles.imageCanvas} ${size === "lightbox" ? styles.lightboxCanvas : ""}`}>
			{imageFailed ? (
				<span className={styles.photoFallback} role="img" aria-label={`No photo added. ${memory.alt}`}>
					<ImageIcon size={size === "lightbox" ? 36 : 28} strokeWidth={1.4} aria-hidden="true" />
					<span>Photo not added</span>
				</span>
			) : (
				<Image
					className={styles.photo}
					src={publicAsset(memory.imagePath)}
					alt={memory.alt}
					fill
					sizes={size === "lightbox" ? "(max-width: 768px) 94vw, 760px" : "(max-width: 640px) 46vw, 25vw"}
					unoptimized
					onError={() => setImageFailed(true)}
				/>
			)}
		</span>
	);
}

export default function MemoryGallery({ onBack, onContinue }: MemoryGalleryProps) {
	const [selectedMemory, setSelectedMemory] = useState<Memory | null>(null);
	const prefersReducedMotion = useReducedMotion() ?? false;
	const closeButtonRef = useRef<HTMLButtonElement>(null);
	const triggerButtonRef = useRef<HTMLButtonElement | null>(null);
	const duration = prefersReducedMotion ? 0.01 : 0.55;

	useEffect(() => {
		if (!selectedMemory) return;

		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		closeButtonRef.current?.focus();

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				setSelectedMemory(null);
				return;
			}

			if (event.key === "Tab") {
				event.preventDefault();
				closeButtonRef.current?.focus();
			}
		};

		document.addEventListener("keydown", handleKeyDown);

		return () => {
			document.body.style.overflow = previousOverflow;
			document.removeEventListener("keydown", handleKeyDown);
			triggerButtonRef.current?.focus();
		};
	}, [selectedMemory]);

	return (
		<motion.main
			className={`site-atmosphere ${styles.screen}`}
			initial={{ opacity: 0, y: 16 }}
			animate={{ opacity: 1, y: 0 }}
			exit={{ opacity: 0, y: -12, scale: 0.99 }}
			transition={{ duration, ease: "easeOut" }}
		>
			<div className={styles.galleryContent} aria-hidden={selectedMemory ? true : undefined}>
				<header className={styles.header}>
					<button
						className={styles.backButton}
						type="button"
						aria-label="Back to cake"
						title="Back to cake"
						onClick={onBack}
					>
						<ArrowLeft size={17} strokeWidth={1.8} aria-hidden="true" />
					</button>
					<div className={styles.headingBlock}>
						<p className={styles.eyebrow}>A few moments, kept close</p>
						<h1 className={styles.heading}>Memory Gallery</h1>
					</div>
				</header>

				<section className={styles.grid} aria-label="Photo memories">
					{memories.map((memory, index) => {
						const rotation = cardRotations[index % cardRotations.length];

						return (
							<motion.article
								className={styles.polaroid}
								key={memory.id}
								initial={prefersReducedMotion ? false : { opacity: 0, y: 18, rotate: rotation }}
								animate={{ opacity: 1, y: 0, rotate: rotation }}
								transition={{ duration, delay: prefersReducedMotion ? 0 : index * 0.08, ease: "easeOut" }}
								whileHover={prefersReducedMotion ? undefined : { y: -7, rotate: 0, scale: 1.025 }}
								whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
							>
								<button
									className={styles.photoButton}
									type="button"
									aria-label={`Enlarge photo ${index + 1}: ${memory.caption}`}
									onClick={(event) => {
										triggerButtonRef.current = event.currentTarget;
										setSelectedMemory(memory);
									}}
								>
									<MemoryPhoto memory={memory} size="card" />
								</button>
								<p className={styles.caption}>{memory.caption}</p>
							</motion.article>
						);
					})}
				</section>

				<motion.button
					className={styles.continueButton}
					type="button"
					whileHover={prefersReducedMotion ? undefined : { y: -2 }}
					whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
					onClick={onContinue}
				>
					<span>Read your birthday letter</span>
					<ArrowRight size={17} strokeWidth={1.8} aria-hidden="true" />
				</motion.button>
			</div>

			<AnimatePresence>
				{selectedMemory && (
					<motion.div
						className={styles.lightboxBackdrop}
						key={selectedMemory.id}
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
						onClick={(event) => {
							if (event.target === event.currentTarget) setSelectedMemory(null);
						}}
					>
						<motion.div
							className={styles.lightbox}
							role="dialog"
							aria-modal="true"
							aria-labelledby="lightbox-caption"
							initial={prefersReducedMotion ? false : { opacity: 0, y: 12, scale: 0.98 }}
							animate={{ opacity: 1, y: 0, scale: 1 }}
							exit={{ opacity: 0, y: 8, scale: 0.98 }}
							transition={{ duration: prefersReducedMotion ? 0.01 : 0.25, ease: "easeOut" }}
						>
							<button
								className={styles.closeButton}
								type="button"
								aria-label="Close enlarged photo"
								ref={closeButtonRef}
								onClick={() => setSelectedMemory(null)}
							>
								<X size={20} strokeWidth={1.8} aria-hidden="true" />
							</button>
							<figure className={styles.lightboxFigure}>
								<MemoryPhoto memory={selectedMemory} size="lightbox" />
								<figcaption className={styles.lightboxCaption} id="lightbox-caption">
									{selectedMemory.caption}
								</figcaption>
							</figure>
						</motion.div>
					</motion.div>
				)}
			</AnimatePresence>
		</motion.main>
	);
}