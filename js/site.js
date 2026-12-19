// Google Analytics
window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }
gtag("js", new Date());
gtag("config", "G-7VK5DRYW8C");

// Cards tilt toward the mouse and play their clip on hover.
// Skipped on touch screens and when the visitor prefers less motion.
if (matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) {
	const maxTilt = 8;

	document.querySelectorAll(".card").forEach(card => {
		const video = card.querySelector("video");

		card.addEventListener("pointermove", event => {
			const box = card.getBoundingClientRect();
			const x = (event.clientX - box.left) / box.width - 0.5;
			const y = (event.clientY - box.top) / box.height - 0.5;
			card.style.setProperty("--tilt-x", `${-y * maxTilt}deg`);
			card.style.setProperty("--tilt-y", `${x * maxTilt}deg`);
		});

		card.addEventListener("pointerenter", () => {
			if (video) video.play().then(() => video.classList.add("on")).catch(() => {});
		});

		card.addEventListener("pointerleave", () => {
			card.style.removeProperty("--tilt-x");
			card.style.removeProperty("--tilt-y");
			if (video) {
				video.classList.remove("on");
				video.pause();
			}
		});
	});
}
