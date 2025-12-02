// coin-flip script.js — fully working cheat + animation
const flipBtn = document.getElementById("flipBtn");
const coin = document.getElementById("coin");
const resultText = document.getElementById("resultText");
const cheatBadge = document.getElementById("cheatBadge");

let rotationAcc = 0;
const DURATION = 1000;

// -------------------------------------------------------
// TAP CHEAT SYSTEM
// -------------------------------------------------------
let tapCount = 0;
let lastTapTime = 0;
const TAP_GAP = 400; // ms

// Register a tap (desktop or mobile)
function registerTap() {
  const now = Date.now();
  if (now - lastTapTime <= TAP_GAP) {
    tapCount++;
  } else {
    tapCount = 1;
  }
  lastTapTime = now;

  // Optional cheat badge feedback
  if (tapCount === 2) flashCheatBadge("");
  else if (tapCount === 3) flashCheatBadge("");
}

// Reset cheat after flip
function resetCheat() {
  tapCount = 0;
  lastTapTime = 0;
}

// -------------------------------------------------------
// TAP HANDLERS
// -------------------------------------------------------

// Mobile touch
let touchMoved = false;
document.addEventListener(
  "touchstart",
  () => {
    touchMoved = false;
  },
  { passive: true }
);
document.addEventListener(
  "touchmove",
  () => {
    touchMoved = true;
  },
  { passive: true }
);
document.addEventListener(
  "touchend",
  () => {
    if (!touchMoved) registerTap();
  },
  { passive: true }
);

// Desktop single click (ignore Flip button)
document.addEventListener("click", (e) => {
  if (e.target !== flipBtn) registerTap();
});

// Desktop double-click → counts as 2 taps
document.addEventListener("dblclick", () => {
  registerTap();
  registerTap();
});

// -------------------------------------------------------
// FLIP BUTTON
// -------------------------------------------------------
flipBtn.addEventListener("click", () => {
  if (flipBtn.disabled) return;
  flipBtn.disabled = true;
  resultText.textContent = "";

  // -----------------------------
  // DETERMINE RESULT BASED ON TAP COUNT
  // -----------------------------
  let result;
  if (tapCount === 2) result = "heads";
  else if (tapCount === 3) result = "tails";
  else result = Math.random() < 0.5 ? "heads" : "tails";

  // -----------------------------
  // ROTATION ANIMATION
  // -----------------------------
  const finalDeg = result === "heads" ? 0 : 180;
  rotationAcc += 360 * 3 + finalDeg;

  coin.style.transition = `transform ${DURATION}ms cubic-bezier(.2,.8,.2,1)`;
  coin.style.transform = `rotateY(${rotationAcc}deg)`;
  coin.setAttribute("aria-label", `Coin flipping...`);

  // -----------------------------
  // FINISH ANIMATION
  // -----------------------------
  setTimeout(() => {
    resultText.textContent = result.charAt(0).toUpperCase() + result.slice(1);

    // Reset cheat
    resetCheat();

    flipBtn.disabled = false;
    flipBtn.textContent = "Flip again";
    coin.style.transition = "";
    coin.setAttribute("aria-label", `Coin showing ${result}`);
  }, DURATION + 20);
});

// -------------------------------------------------------
// CHEAT BADGE DISPLAY
// -------------------------------------------------------
function flashCheatBadge(text = "") {
  cheatBadge.textContent = text;
  cheatBadge.style.opacity = "1";
  setTimeout(() => {
    cheatBadge.style.opacity = "0";
  }, 900);
}

// -------------------------------------------------------
// OPTIONAL IMAGE LOADING
// -------------------------------------------------------
(function loadCoinImages() {
  const frontUrl = "coin-front.png";
  const backUrl = "coin-back.png";

  const img = new Image();
  img.onload = () => {
    const front = coin.querySelector(".face.front");
    front.innerHTML = "";
    const i = document.createElement("img");
    i.src = frontUrl;
    i.alt = "Heads";
    i.style.width = "100%";
    i.style.height = "100%";
    i.style.borderRadius = "50%";
    front.appendChild(i);

    const img2 = new Image();
    img2.onload = () => {
      const back = coin.querySelector(".face.back");
      back.innerHTML = "";
      const j = document.createElement("img");
      j.src = backUrl;
      j.alt = "Tails";
      j.style.width = "100%";
      j.style.height = "100%";
      j.style.borderRadius = "50%";
      back.appendChild(j);
    };
    img2.src = backUrl;
  };
  img.src = frontUrl;
})();
