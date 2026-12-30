"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
const photos = [
	{
		src: "/baner.jpeg",
		alt: "Children and HEMT team members gathered at a community event.",
	},
	{
		src: "/baner4.jpeg",
		alt: "HEMT team members sharing community health and education information at an outreach booth.",
	},
	{
		src: "/baner3.jpeg",
		alt: "Children and HEMT volunteers sharing a meal at a community center.",
	},
	{
		src: "/baner2.jpeg",
		alt: "HEMT's community health and education banner featuring its programs and services.",
	},
];

function subscribeToReducedMotion(onChange: () => void) {
	const mediaQuery = window.matchMedia(reducedMotionQuery);
	mediaQuery.addEventListener("change", onChange);
	return () => mediaQuery.removeEventListener("change", onChange);
}

function getReducedMotionSnapshot() {
	return window.matchMedia(reducedMotionQuery).matches;
}

function getServerReducedMotionSnapshot() {
	return false;
}

export default function HeroSlideshow() {
	const region = useRef<HTMLDivElement>(null);
	const [visible, setVisible] = useState(false);
	const [activeIndex, setActiveIndex] = useState(0);
	const [firstLoaded, setFirstLoaded] = useState(false);
	const [playOverride, setPlayOverride] = useState<boolean | null>(null);
	const prefersReducedMotion = useSyncExternalStore(
		subscribeToReducedMotion,
		getReducedMotionSnapshot,
		getServerReducedMotionSnapshot,
	);
	const isPlaying = playOverride ?? !prefersReducedMotion;

	const autoAdvance = visible && isPlaying && firstLoaded;

	// Pause both the timer and upcoming slide downloads when nobody can see the hero.
	useEffect(() => {
		if (!region.current) return;
		let onScreen = false;
		const update = () => setVisible(onScreen && !document.hidden);
		const observer = new IntersectionObserver(([entry]) => {
			onScreen = entry.isIntersecting;
			update();
		});
		observer.observe(region.current);
		document.addEventListener("visibilitychange", update);
		return () => {
			observer.disconnect();
			document.removeEventListener("visibilitychange", update);
		};
	}, []);

	useEffect(() => {
		if (!autoAdvance) return;

		const interval = window.setInterval(() => {
			setActiveIndex((current) => (current + 1) % photos.length);
		}, 6000);

		return () => window.clearInterval(interval);
	}, [autoAdvance]);

	function showPhoto(index: number) {
		setPlayOverride(false);
		setActiveIndex(index);
	}

	return (
		<div
			ref={region}
			className="hero-visual"
			role="region"
			aria-label="HEMT community photo slideshow"
			aria-roledescription="carousel"
			onFocusCapture={(event) => {
				if (event.target.matches(":focus-visible")) setPlayOverride(false);
			}}
		>
			<div className="hero-slideshow-stage" aria-live={isPlaying ? "off" : "polite"}>
				{photos.map((photo, index) => (
					<div
						className={`hero-slide${index === activeIndex ? " active" : ""}`}
						key={photo.src}
						role="group"
						aria-roledescription="slide"
						aria-label={`${index + 1} of ${photos.length}`}
						aria-hidden={index !== activeIndex}
					>
						{(index === 0 || index === activeIndex || (autoAdvance && index === (activeIndex + 1) % photos.length)) && (
						<Image
							onLoad={index === 0 ? () => setFirstLoaded(true) : undefined}
							onError={index === 0 ? () => setFirstLoaded(true) : undefined}
							src={photo.src}
							alt={photo.alt}
							fill
							sizes="100vw"
							loading={index === 0 ? "eager" : "lazy"}
							fetchPriority={index === 0 ? "high" : "low"}
						/>
						)}
					</div>
				))}
			</div>
			<div className="hero-slide-navigation">
				<div className="hero-slide-controls" role="group" aria-label="Slideshow controls">
					<button
						type="button"
						aria-label="Show previous photo"
						onClick={() => showPhoto((activeIndex - 1 + photos.length) % photos.length)}
					>
						<ChevronLeft size={20} aria-hidden="true" />
					</button>
					<button
						type="button"
						aria-label={isPlaying ? "Pause slideshow" : "Play slideshow"}
						onClick={() => setPlayOverride(!isPlaying)}
					>
						{isPlaying ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
					</button>
					<button
						type="button"
						aria-label="Show next photo"
						onClick={() => showPhoto((activeIndex + 1) % photos.length)}
					>
						<ChevronRight size={20} aria-hidden="true" />
					</button>
				</div>
				<div className="hero-slide-dots" role="group" aria-label="Choose a photo">
					{photos.map((photo, index) => (
						<button
							type="button"
							key={photo.src}
							className={index === activeIndex ? "active" : ""}
							aria-label={`Show photo ${index + 1}: ${photo.alt}`}
							aria-current={index === activeIndex ? "true" : undefined}
							onClick={() => showPhoto(index)}
						/>
					))}
				</div>
			</div>
		</div>
	);
}
