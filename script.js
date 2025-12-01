// coin-flip script.js — vanilla JS
const flipBtn = document.getElementById("flipBtn");
const coin = document.getElementById("coin");
const resultText = document.getElementById("resultText");
const cheatBadge = document.getElementById("cheatBadge");

let cheat = false;
let lastTap = 0;
const DOUBLE_TAP_DELAY = 420; // ms (within 350-450 requirement)
let touchMoved = false;
let rotationAcc = 0; // accumulated degrees so animation always rotates forward
const DURATION = 1000; // animation duration in ms (between 900-1200)

// double-click desktop
document.addEventListener("dblclick", (e) => {
  cheat = true;
  flashCheatBadge("");
});

// touch handling (mobile double-tap)
document.addEventListener(
  "touchstart",
  (e) => {
    touchMoved = false;
  },
  { passive: true }
);
document.addEventListener(
  "touchmove",
  (e) => {
    touchMoved = true;
  },
  { passive: true }
);
document.addEventListener(
  "touchend",
  (e) => {
    if (touchMoved) return; // it was a scroll/gesture
    const now = Date.now();
    if (now - lastTap < DOUBLE_TAP_DELAY) {
      cheat = true;
      flashCheatBadge("");
    }
    lastTap = now;
  },
  { passive: true }
);

// keyboard: Enter triggers button when focused (button does this by default), but also allow Enter on document to trigger when button has focus
flipBtn.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    flipBtn.click();
  }
});

flipBtn.addEventListener("click", () => {
  if (flipBtn.disabled) return;
  flipBtn.disabled = true;
  resultText.textContent = "";
  flipBtn.setAttribute("aria-pressed", "true");

  // determine result at flip start (allowed by spec: midpoint or end)
  const isCheat = cheat; // snapshot
  const result = isCheat ? "heads" : Math.random() < 0.5 ? "heads" : "tails";

  // compute final rotation: heads -> 0 (face up), tails -> 180 (flipped)
  const finalFaceDeg = result === "heads" ? 0 : 180;
  // add multiple full turns + finalFaceDeg
  rotationAcc += 360 * 3 + finalFaceDeg;

  // trigger transform with transition for smooth decelerating effect
  coin.style.transition = `transform ${DURATION}ms cubic-bezier(.2,.8,.2,1)`;
  // apply 3d transform
  coin.style.transform = `rotateY(${rotationAcc}deg)`;

  // small visual: aria-label update
  coin.setAttribute("aria-label", `Coin flipping...`);

  // show small cheat badge if used
  if (isCheat) flashCheatBadge("");

  // after animation ends
  setTimeout(() => {
    // update faces/aria
    coin.setAttribute("aria-label", `Coin showing ${result}`);
    resultText.textContent = result.charAt(0).toUpperCase() + result.slice(1);
    if (isCheat) {
      const note = document.createElement("div");
      note.className = "note";
      note.textContent = "";
      note.style.fontSize = "12px";
      note.style.color = "#5f6368";
      resultText.appendChild(note);
    }

    // reset
    cheat = false;
    flipBtn.disabled = false;
    flipBtn.textContent = "Flip again";
    flipBtn.setAttribute("aria-pressed", "false");

    // clear transition to allow incremental rotations next time
    coin.style.transition = "";
  }, DURATION + 30);
});

function flashCheatBadge(text = "Heads forced") {
  cheatBadge.textContent = text;
  cheatBadge.style.opacity = "1";
  setTimeout(() => {
    cheatBadge.style.opacity = "0";
  }, 900);
}

// If optional coin images exist (coin-front.png / coin-back.png) — swap faces
// Detect images at runtime and replace face-inner content
(function tryLoadImages() {
  const frontUrl = "coin-front.png";
  const backUrl = "coin-back.png";
  // try to load front image
  const img = new Image();
  img.onload = () => {
    const front = coin.querySelector(".face.front");
    front.innerHTML = "";
    const i = document.createElement("img");
    i.src = frontUrl;
    i.alt = "Heads";
    i.width = 160;
    i.height = 160;
    i.style.width = "100%";
    i.style.height = "100%";
    i.style.borderRadius = "50%";
    front.appendChild(i);

    // load back
    const img2 = new Image();
    img2.onload = () => {
      const back = coin.querySelector(".face.back");
      back.innerHTML = "";
      const j = document.createElement("img");
      j.src = backUrl;
      j.alt = "Tails";
      j.width = 160;
      j.height = 160;
      j.style.width = "100%";
      j.style.height = "100%";
      j.style.borderRadius = "50%";
      back.appendChild(j);
    };
    img2.onerror = () => {};
    img2.src = backUrl;
  };
  img.onerror = () => {};
  img.src = frontUrl;
})();

// Ensure focus visuals accessible for keyboard users
// (No other global listeners needed)
