"use client";

import Image from "next/image";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import styles from "./MusicPlayer.module.css";

type MusicPlayerProps = {
	source: string;
	artwork: string;
	title: string;
	subtitle: string;
	lyricsSource: string;
};

type LyricLine = {
	id: string;
	time: number;
	text: string;
	isSection: boolean;
};

function parseLrc(contents: string): LyricLine[] {
	const timestampPattern = /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]/g;
	const sectionPattern = /^(VERSE|CHORUS|OUTRO|EMOTIONAL BRIDGE)\b/i;

	return contents
		.split(/\r?\n/)
		.flatMap((line, lineIndex) => {
			const timestamps = [...line.matchAll(timestampPattern)];
			const text = line.replace(timestampPattern, "").trim();
			if (timestamps.length === 0 || !text) return [];

			return timestamps.map((timestamp, timestampIndex) => {
				const minutes = Number(timestamp[1]);
				const seconds = Number(timestamp[2]);
				const fraction = Number(`0.${timestamp[3] ?? "0"}`);
				return {
					id: `${lineIndex}-${timestampIndex}`,
					time: minutes * 60 + seconds + fraction,
					text,
					isSection: sectionPattern.test(text),
				};
			});
		})
		.sort((first, second) => first.time - second.time);
}

function formatTime(seconds: number): string {
	if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
	const totalSeconds = Math.floor(seconds);
	const hours = Math.floor(totalSeconds / 3600);
	const minutes = Math.floor((totalSeconds % 3600) / 60);
	const remainder = totalSeconds % 60;
	const formattedMinutes = String(minutes).padStart(2, "0");
	const formattedSeconds = String(remainder).padStart(2, "0");
	return hours > 0
		? `${hours}:${formattedMinutes}:${formattedSeconds}`
		: `${formattedMinutes}:${formattedSeconds}`;
}

export default function MusicPlayer({ source, artwork, title, subtitle, lyricsSource }: MusicPlayerProps) {
	const audioRef = useRef<HTMLAudioElement>(null);
	const lyricsWindowRef = useRef<HTMLDivElement>(null);
	const lyricRefs = useRef<(HTMLParagraphElement | null)[]>([]);
	const [isPlaying, setIsPlaying] = useState(false);
	const [volume, setVolume] = useState(0.55);
	const [isMuted, setIsMuted] = useState(false);
	const [duration, setDuration] = useState(0);
	const [currentTime, setCurrentTime] = useState(0);
	const [bufferedTime, setBufferedTime] = useState(0);
	const [isLoading, setIsLoading] = useState(true);
	const [isBuffering, setIsBuffering] = useState(false);
	const [hasEnded, setHasEnded] = useState(false);
	const [audioError, setAudioError] = useState("");
	const [playbackError, setPlaybackError] = useState("");
	const [lyrics, setLyrics] = useState<LyricLine[]>([]);
	const [lyricsStatus, setLyricsStatus] = useState<"loading" | "ready" | "unavailable">("loading");

	useEffect(() => {
		const audio = audioRef.current;
		if (!audio) return;

		const updateMetadata = () => {
			if (Number.isFinite(audio.duration)) setDuration(audio.duration);
			setIsLoading(false);
			setIsBuffering(false);
		};
		const updateTime = () => setCurrentTime(audio.currentTime || 0);
		const updateBuffered = () => {
			if (audio.buffered.length > 0) {
				setBufferedTime(audio.buffered.end(audio.buffered.length - 1));
			}
		};
		const handlePlay = () => {
			setIsPlaying(true);
			setHasEnded(false);
			setPlaybackError("");
		};
		const handlePause = () => setIsPlaying(false);
		const handleWaiting = () => setIsBuffering(true);
		const handleCanPlay = () => {
			setIsLoading(false);
			setIsBuffering(false);
		};
		const handleEnded = () => {
			setIsPlaying(false);
			setIsBuffering(false);
			setHasEnded(true);
			if (Number.isFinite(audio.duration)) setCurrentTime(audio.duration);
		};
		const handleError = () => {
			setIsLoading(false);
			setIsBuffering(false);
			setIsPlaying(false);
			setAudioError("The song could not be loaded. Check the local MP3 file and try again.");
		};

		const events: [string, EventListener][] = [
			["loadedmetadata", updateMetadata],
			["durationchange", updateMetadata],
			["timeupdate", updateTime],
			["progress", updateBuffered],
			["playing", handlePlay],
			["pause", handlePause],
			["waiting", handleWaiting],
			["stalled", handleWaiting],
			["canplay", handleCanPlay],
			["seeked", updateTime],
			["ended", handleEnded],
			["error", handleError],
		];

		for (const [event, listener] of events) audio.addEventListener(event, listener);
		if (audio.readyState >= HTMLMediaElement.HAVE_METADATA) updateMetadata();

		return () => {
			for (const [event, listener] of events) audio.removeEventListener(event, listener);
			audio.pause();
		};
	}, [source]);

	useEffect(() => {
		const controller = new AbortController();

		fetch(lyricsSource, { signal: controller.signal })
			.then((response) => {
				if (!response.ok) throw new Error("Lyrics request failed");
				return response.text();
			})
			.then((contents) => {
				const parsedLyrics = parseLrc(contents);
				setLyrics(parsedLyrics);
				setLyricsStatus(parsedLyrics.length > 0 ? "ready" : "unavailable");
			})
			.catch((error: unknown) => {
				if (error instanceof Error && error.name === "AbortError") return;
				setLyrics([]);
				setLyricsStatus("unavailable");
			});

		return () => controller.abort();
	}, [lyricsSource]);

	useEffect(() => {
		if (audioRef.current) audioRef.current.volume = volume;
	}, [volume]);

	useEffect(() => {
		if (audioRef.current) audioRef.current.muted = isMuted;
	}, [isMuted]);

	const togglePlayback = async () => {
		const audio = audioRef.current;
		if (!audio || audioError) return;

		if (!audio.paused) {
			audio.pause();
			return;
		}

		try {
			setPlaybackError("");
			await audio.play();
		} catch {
			setPlaybackError("Playback could not start. Please try Play again.");
		}
	};

	const seekTo = (time: number) => {
		const audio = audioRef.current;
		if (!audio || duration <= 0) return;
		const nextTime = Math.max(0, Math.min(time, duration));
		audio.currentTime = nextTime;
		setCurrentTime(nextTime);
		setHasEnded(false);
	};

	const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
	const bufferedPercent = duration > 0 ? Math.min(100, (bufferedTime / duration) * 100) : 0;
	const status = audioError || playbackError || (isBuffering ? "Buffering song…" : isLoading ? "Loading song…" : hasEnded ? "Song finished" : isPlaying ? "Playing" : "Ready to play");
	let activeLyricIndex = -1;
	for (let index = 0; index < lyrics.length && lyrics[index].time <= currentTime; index += 1) {
		activeLyricIndex = index;
	}

	useEffect(() => {
		if (activeLyricIndex < 0) return;
		const container = lyricsWindowRef.current;
		const activeLine = lyricRefs.current[activeLyricIndex];
		if (!container || !activeLine) return;

		const targetTop = activeLine.offsetTop - (container.clientHeight - activeLine.offsetHeight) / 2;
		container.scrollTo({
			top: Math.max(0, targetTop),
			behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
		});
	}, [activeLyricIndex]);

	return (
		<section className={styles.player} aria-label="Birthday music player">
			<audio
				ref={audioRef}
				data-personalized-song
				src={source}
				preload="metadata"
			/>
			<div className={styles.recordStage} aria-label={`Vinyl record for ${title}`}>
				<div className={`${styles.vinylDisc} ${isPlaying ? styles.spinning : ""}`}>
					<span className={styles.grooves} aria-hidden="true" />
					<span className={styles.reflection} aria-hidden="true" />
					<span className={styles.recordLabel}>
						<Image className={styles.artwork} src={artwork} alt="Sejal" fill sizes="(max-width: 640px) 190px, 270px" unoptimized />
					</span>
					<span className={styles.spindle} aria-hidden="true" />
				</div>
			</div>

			<div className={styles.controls}>
				<div className={styles.trackDetails}>
					<h2 className={styles.trackTitle}>{title}</h2>
					<p className={styles.trackSubtitle}>{subtitle}</p>
				</div>

				<div className={styles.timeRow}>
					<span>{formatTime(currentTime)}</span>
					<span>{duration > 0 ? formatTime(duration) : "--:--"}</span>
				</div>
				<div className={styles.progressTrack}>
					<span className={styles.bufferedTrack} style={{ width: `${bufferedPercent}%` }} />
					<span className={styles.playedTrack} style={{ width: `${progressPercent}%` }} />
					<label className={styles.visuallyHidden} htmlFor="birthday-song-progress">Song progress</label>
					<input
						className={styles.progressInput}
						id="birthday-song-progress"
						type="range"
						min="0"
						max={duration || 0}
						step="0.1"
						value={duration > 0 ? Math.min(currentTime, duration) : 0}
						aria-label="Song progress"
						aria-valuetext={`${formatTime(currentTime)} of ${duration > 0 ? formatTime(duration) : "unknown duration"}`}
						disabled={duration <= 0 || Boolean(audioError)}
						onChange={(event) => seekTo(event.currentTarget.valueAsNumber)}
					/>
				</div>

				<div className={styles.controlRow}>
					<button
						className={styles.playButton}
						type="button"
						aria-label={isPlaying ? "Pause song" : "Play song"}
						title={isPlaying ? "Pause song" : "Play song"}
						disabled={Boolean(audioError)}
						onClick={togglePlayback}
					>
						{isPlaying ? <Pause size={20} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}
					</button>
					<label className={styles.volumeControl}>
						<button
							className={styles.muteButton}
							type="button"
							aria-label={isMuted ? "Unmute song" : "Mute song"}
							aria-pressed={isMuted}
							title={isMuted ? "Unmute song" : "Mute song"}
							onClick={() => setIsMuted((muted) => !muted)}
						>
							{isMuted ? <VolumeX size={19} aria-hidden="true" /> : <Volume2 size={19} aria-hidden="true" />}
						</button>
						<span className={styles.visuallyHidden}>Music volume</span>
						<input
							type="range"
							min="0"
							max="1"
							step="0.01"
							value={volume}
							aria-label="Music volume"
							disabled={Boolean(audioError)}
							onChange={(event) => setVolume(event.currentTarget.valueAsNumber)}
						/>
					</label>
				</div>

				<p className={styles.status} role="status" aria-live="polite">
					{status}
				</p>

				<section className={styles.lyricsPanel} aria-label="Synchronized lyrics">
					<div className={styles.lyricsHeader}>
						<h3>Lyrics</h3>
						<span>{lyricsStatus === "loading" ? "Loading…" : lyricsStatus === "unavailable" ? "Lyrics unavailable" : ""}</span>
					</div>
					{lyricsStatus === "ready" ? (
						<div className={styles.lyricsWindow} ref={lyricsWindowRef} role="region" aria-label="Song lyrics">
							{lyrics.map((line, index) => (
								<p
									key={line.id}
									ref={(element) => {
										lyricRefs.current[index] = element;
									}}
									className={`${styles.lyricLine} ${line.isSection ? styles.lyricSection : ""} ${index === activeLyricIndex ? styles.activeLyric : ""}`}
									aria-current={index === activeLyricIndex ? "true" : undefined}
								>
									{line.text}
								</p>
							))}
						</div>
					) : lyricsStatus === "unavailable" ? (
						<p className={styles.lyricsMessage}>Lyrics could not be loaded.</p>
					) : (
						<p className={styles.lyricsMessage}>Lyrics will appear here.</p>
					)}
				</section>
			</div>
		</section>
	);
}