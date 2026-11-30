(function () {
  const svg = document.getElementById("wheel");
  const slicesGroup = document.getElementById("slices");
  const spinBtn = document.getElementById("spinBtn");
  const resultText = document.getElementById("resultText");

  const SECTORS = 6;
  const SECTOR_ANGLE = 360 / SECTORS;
  const RADIUS = 90;
  const CENTER = { x: 100, y: 100 };

  let rotationAcc = 0;
  let tapCount = 0;
  let isSpinning = false;

  function polarToCartesian(cx, cy, radius, angleDegFromTop) {
    const radians = ((angleDegFromTop - 90) * Math.PI) / 180;
    return {
      x: cx + radius * Math.cos(radians),
      y: cy + radius * Math.sin(radians),
    };
  }

  function buildWheel() {
    for (let i = 0; i < SECTORS; i++) {
      const startAngle = -SECTOR_ANGLE / 2 + i * SECTOR_ANGLE;
      const endAngle = startAngle + SECTOR_ANGLE;
      const start = polarToCartesian(CENTER.x, CENTER.y, RADIUS, endAngle);
      const end = polarToCartesian(CENTER.x, CENTER.y, RADIUS, startAngle);
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute(
        "d",
        `M ${CENTER.x} ${CENTER.y} L ${start.x} ${start.y} A ${RADIUS} ${RADIUS} 0 0 0 ${end.x} ${end.y} Z`
      );
      path.setAttribute("class", `slice slice-${i + 1}`);
      slicesGroup.appendChild(path);

      const labelPosition = polarToCartesian(
        CENTER.x,
        CENTER.y,
        RADIUS * 0.62,
        i * SECTOR_ANGLE
      );
      const label = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "text"
      );
      label.setAttribute("x", String(labelPosition.x));
      label.setAttribute("y", String(labelPosition.y));
      label.setAttribute("class", `slice-label label-${i + 1}`);
      label.textContent = String(i + 1);
      slicesGroup.appendChild(label);
    }
  }

  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (
      !target ||
      target.closest("button, a, input, select, textarea, [contenteditable='true']") ||
      event.detail === 0 ||
      isSpinning
    ) {
      return;
    }

    tapCount++;
  });

  function showResult(number) {
    resultText.textContent = `Number ${number}`;

    const label = svg.querySelector(`.label-${number}`);
    if (label) {
      label.classList.add("highlight-label");
      window.setTimeout(() => label.classList.remove("highlight-label"), 900);
    }
  }

  function spinToNumber(number) {
    if (isSpinning) return;

    isSpinning = true;
    spinBtn.disabled = true;
    resultText.textContent = "Spinning…";

    const fullSpins = 4 + Math.floor(Math.random() * 3);
    const duration = 1500 + Math.floor(Math.random() * 500);
    const sectorAngle = (number - 1) * SECTOR_ANGLE;
    const targetAngle = (360 - sectorAngle) % 360;
    const currentAngle = ((rotationAcc % 360) + 360) % 360;
    const adjustment = (targetAngle - currentAngle + 360) % 360;
    const finalRotation = rotationAcc + fullSpins * 360 + adjustment;

    svg.style.transition = `transform ${duration}ms cubic-bezier(.12,.74,.2,1)`;
    svg.style.transform = `rotate(${finalRotation}deg)`;

    window.setTimeout(() => {
      rotationAcc = finalRotation % 360;
      isSpinning = false;
      spinBtn.disabled = false;
      spinBtn.querySelector("span").textContent = "Spin again";
      showResult(number);
    }, duration + 30);
  }

  spinBtn.addEventListener("click", () => {
    if (isSpinning) return;

    const number = tapCount
      ? ((tapCount - 1) % SECTORS) + 1
      : 1 + Math.floor(Math.random() * SECTORS);
    tapCount = 0;
    spinToNumber(number);
  });

  buildWheel();
  svg.style.transform = "rotate(0deg)";
})();
