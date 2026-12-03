"use client";

import { AnimatePresence } from "framer-motion";
import { useState } from "react";
import BirthdayCake from "@/components/BirthdayCake";
import BirthdayLetter from "@/components/BirthdayLetter";
import GrandFinale from "@/components/GrandFinale";
import MemoryGallery from "@/components/MemoryGallery";
import Welcome from "@/components/Welcome";

type ExperienceStage = "welcome" | "cake" | "gallery" | "letter" | "finale";

export default function Home() {
	const [stage, setStage] = useState<ExperienceStage>("welcome");

	return (
		<AnimatePresence mode="wait" initial={false}>
			{stage === "welcome" ? (
				<Welcome key="welcome" onContinue={() => setStage("cake")} />
			) : stage === "cake" ? (
				<BirthdayCake key="birthday-cake" onContinue={() => setStage("gallery")} />
			) : stage === "gallery" ? (
				<MemoryGallery
					key="memory-gallery"
					onBack={() => setStage("cake")}
					onContinue={() => setStage("letter")}
				/>
			) : stage === "letter" ? (
				<BirthdayLetter
					key="birthday-letter"
					onBack={() => setStage("gallery")}
					onContinue={() => setStage("finale")}
				/>
			) : (
				<GrandFinale key="grand-finale" onBack={() => setStage("letter")} />
			)}
		</AnimatePresence>
	);
}
