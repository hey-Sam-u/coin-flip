const flipBtn = document.getElementById("flipBtn");
const coin = document.getElementById("coin");
const resultText = document.getElementById("resultText");

let rotationAcc = 0;
let tapCount = 0;
let lastTapTime = 0;
let tapTimeout = null;
let isFlipping = false;
const DURATION = 1100;
const TAP_WINDOW = 7000;

function resetTapSequence() {
  if (tapTimeout !== null) {
    window.clearTimeout(tapTimeout);
    tapTimeout = null;
  }
  tapCount = 0;
  lastTapTime = 0;
}

document.addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (
    !target ||
    target.closest("button, a, input, select, textarea, [contenteditable='true']") ||
    event.detail === 0 ||
    isFlipping
  ) {
    return;
  }

  const now = Date.now();
  if (tapCount > 0 && now - lastTapTime >= TAP_WINDOW) {
    resetTapSequence();
  }

  tapCount++;
  lastTapTime = now;
  if (tapTimeout !== null) {
    window.clearTimeout(tapTimeout);
  }
  tapTimeout = window.setTimeout(resetTapSequence, TAP_WINDOW);
});

flipBtn.addEventListener("click", () => {
  if (isFlipping) return;

  isFlipping = true;
  flipBtn.disabled = true;
  resultText.textContent = "Flipping…";

  const tapsAreFresh =
    tapCount > 0 && Date.now() - lastTapTime < TAP_WINDOW;
  let result;
  if (tapsAreFresh && tapCount === 2) {
    result = "heads";
  } else if (tapsAreFresh && tapCount === 3) {
    result = "tails";
  } else {
    result = Math.random() < 0.5 ? "heads" : "tails";
  }
  resetTapSequence();

  const targetAngle = result === "heads" ? 0 : 180;
  const currentAngle = ((rotationAcc % 360) + 360) % 360;
  const adjustment = (targetAngle - currentAngle + 360) % 360;
  rotationAcc += 360 * 3 + adjustment;

  coin.style.transition = `transform ${DURATION}ms cubic-bezier(.18,.78,.22,1)`;
  coin.style.transform = `rotateY(${rotationAcc}deg)`;
  coin.setAttribute("aria-label", "Coin flipping");

  window.setTimeout(() => {
    resultText.textContent = result.charAt(0).toUpperCase() + result.slice(1);
    flipBtn.querySelector("span").textContent = "Flip again";
    flipBtn.disabled = false;
    coin.style.transition = "";
    coin.setAttribute("aria-label", `Coin showing ${result}`);
    isFlipping = false;
  }, DURATION + 30);
});
