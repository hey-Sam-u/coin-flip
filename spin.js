// spin.js — rebuilt wheel spinner (1..6), mobile-first, no drag.
// Tap-trick: quick taps (each within 450ms) counted; spin lands on tapped number (tapCount % 6, 0->6).
(function () {
  // elements
  const svg = document.getElementById("wheel");
  const slicesGroup = document.getElementById("slices");
  const spinBtn = document.getElementById("spinBtn");
  const resultText = document.getElementById("resultText");
  const tapBadge = document.getElementById("tapBadge");

  // settings
  const SECTORS = 6;
  const SECTOR_ANGLE = 360 / SECTORS; // 60
  const R = 90; // radius in SVG coordinates (viewBox 200x200, center 100,100)
  const CENTER = { x: 100, y: 100 };

  // runtime state
  let rotationAcc = 0; // cumulative rotation applied to wheel (deg)
  let isSpinning = false;

  // tap-trick vars
  let tapCount = 0;
  let lastTap = 0;
  const TAP_WINDOW = 450; // ms (350-450 acceptable)
  let tapTimeout = null;

  // build wheel slices & labels in SVG for precise centering
  function buildWheel() {
    const colors = [
      "slice-1",
      "slice-2",
      "slice-3",
      "slice-4",
      "slice-5",
      "slice-6",
    ];

    for (let i = 0; i < SECTORS; i++) {
      const startDeg = -SECTOR_ANGLE / 2 + i * SECTOR_ANGLE; // centered at top (0deg)
      const endDeg = startDeg + SECTOR_ANGLE;

      // create path for wedge using arc
      const largeArc = SECTOR_ANGLE > 180 ? 1 : 0;
      const start = polarToCartesian(CENTER.x, CENTER.y, R, endDeg);
      const end = polarToCartesian(CENTER.x, CENTER.y, R, startDeg);

      const d = [
        `M ${CENTER.x} ${CENTER.y}`,
        `L ${start.x} ${start.y}`,
        `A ${R} ${R} 0 ${largeArc} 0 ${end.x} ${end.y}`,
        "Z",
      ].join(" ");

      // slice path
      const path = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "path"
      );
      path.setAttribute("d", d);
      path.setAttribute("class", `slice ${colors[i]}`);
      path.setAttribute("data-index", (i + 1).toString());
      path.setAttribute("id", `slice-${i + 1}`);
      slicesGroup.appendChild(path);

      // label positioned at sector center
      const centerAngle = i * SECTOR_ANGLE; // 0,60,120...
      const labelPos = polarToCartesian(
        CENTER.x,
        CENTER.y,
        R * 0.55,
        centerAngle
      );
      const text = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "text"
      );
      text.setAttribute("x", String(labelPos.x));
      text.setAttribute("y", String(labelPos.y));
      text.setAttribute("class", "slice-label label-" + (i + 1));
      text.setAttribute("data-index", (i + 1).toString());
      text.textContent = String(i + 1);
      slicesGroup.appendChild(text);
    }
  }

  // helper polar->cartesian (angle 0 = top; clockwise)
  function polarToCartesian(cx, cy, radius, angleDegFromTop) {
    // convert to standard rad (0 at +x): rad = (angleFromTop - 90) deg in radians, but clockwise->counter invert
    const rad = ((angleDegFromTop - 90) * Math.PI) / 180;
    const x = cx + radius * Math.cos(rad);
    const y = cy + radius * Math.sin(rad);
    return { x, y };
  }

  // tap handling (desktop clicks + mobile taps)
  function handleTapEvent(e) {
    // ignore clicks on spin button itself (user pressing spin shouldn't count as a tap)
    if (e.target === spinBtn) return;

    // for touch events, ensure not a scroll: we handle in touchend with duration/move checks
    // for clicks, accept directly but respect timing window
    const now = Date.now();
    if (now - lastTap <= TAP_WINDOW) {
      tapCount++;
    } else {
      tapCount = 1;
    }
    lastTap = now;

    // show badge small feedback
    showTapBadge(tapCount);

    // reset tap counter if user stops tapping
    if (tapTimeout) clearTimeout(tapTimeout);
    tapTimeout = setTimeout(() => {
      tapCount = 0;
    }, TAP_WINDOW + 200);
  }

  // touch specific: avoid counting scroll/touches with movement
  let touchStartTime = 0;
  let touchMoved = false;
  document.addEventListener(
    "touchstart",
    (e) => {
      touchStartTime = Date.now();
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
      if (touchMoved) return;
      const duration = Date.now() - touchStartTime;
      if (duration > 600) return; // not a quick tap
      // check target
      if (e.target === spinBtn) return;
      handleTapEvent(e);
    },
    { passive: true }
  );

  // click handling for desktop
  document.addEventListener("click", (e) => {
    if (e.target === spinBtn) return;
    // ignore right clicks etc
    if (e.button && e.button !== 0) return;
    handleTapEvent(e);
  });

  // small badge near wheel showing current tap count
  function showTapBadge(count) {
    const display = count > SECTORS ? count % SECTORS || SECTORS : count;
    tapBadge.textContent = ``;
    tapBadge.style.transform = "translateY(0)";
    tapBadge.style.opacity = "1";
    clearTimeout(tapBadge._timeout);
    tapBadge._timeout = setTimeout(() => {
      tapBadge.style.opacity = "0";
      tapBadge.style.transform = "translateY(-6px)";
    }, 700);
  }

  // compute chosen number from tapCount (null if 0)
  function chosenFromTaps() {
    if (!tapCount || tapCount <= 0) return null;
    const eff = tapCount % SECTORS;
    return eff === 0 ? SECTORS : eff;
  }

  // spin logic: rotate wheel so chosen sector centers at top (0deg)
  function spinToNumber(chosenNumber) {
    if (isSpinning) return;
    isSpinning = true;
    spinBtn.disabled = true;
    spinBtn.setAttribute("aria-pressed", "true");
    resultText.textContent = "Spinning…";

    // randomize full spins & duration for natural feel
    const spins = 3 + Math.floor(Math.random() * 4); // 3..6
    const duration = 1200 + Math.floor(Math.random() * 900); // 1200..2100ms

    // sector center angle: 0 for 1, 60 for 2, etc.
    const desiredAngle = (chosenNumber - 1) * SECTOR_ANGLE; // 0..300

    // compute current mod angle from rotationAcc
    const currentMod = ((rotationAcc % 360) + 360) % 360;

    // delta to move from currentMod to desiredAngle clockwise
    let delta = (360 - currentMod + desiredAngle) % 360;
    // pick final rotation
    const finalRotation = rotationAcc + spins * 360 + delta;

    // animate by setting svg transform
    svg.style.transition = `transform ${duration}ms cubic-bezier(.12,.74,.2,1)`;
    // apply transform
    svg.style.transform = `rotate(${finalRotation}deg)`;

    // after animation finishes
    setTimeout(() => {
      rotationAcc = finalRotation % 360;
      isSpinning = false;
      spinBtn.disabled = false;
      spinBtn.textContent = "Spin again";
      spinBtn.setAttribute("aria-pressed", "false");

      // show result
      showResult(chosenNumber);

      // reset tap counter
      tapCount = 0;
      lastTap = 0;
      if (tapTimeout) {
        clearTimeout(tapTimeout);
        tapTimeout = null;
      }
    }, duration + 25);
  }

  // show result highlight and blink
  function showResult(num) {
    resultText.textContent = `${num}`;

    // find the number label in the SVG
    const label = svg.querySelector(`.label-${num}`);
    if (!label) return;

    // add highlight class (blink+pop) on label
    label.classList.add("highlight-label");

    // remove highlight after animation (2.1s)
    setTimeout(() => {
      label.classList.remove("highlight-label");
    }, 2200);

    // small arrow indicator already present at top
    // (optionally flash it)
    flashIndicatorOnce();
  }

  function flashIndicatorOnce() {
    const indicator = document.getElementById("indicator");
    if (!indicator) return;
    indicator.style.transform = "translateY(-6px)";
    indicator.style.opacity = "1";
    setTimeout(() => {
      indicator.style.transform = "translateY(0)";
    }, 300);
  }

  // spin button handler
  spinBtn.addEventListener("click", () => {
    if (isSpinning) return;

    let chosen = chosenFromTaps();
    if (!chosen) {
      chosen = 1 + Math.floor(Math.random() * SECTORS);
    }
    spinToNumber(chosen);
  });

  // allow Enter key on button to trigger spin
  spinBtn.addEventListener("keydown", (e) => {
    if (e.key === "Enter") spinBtn.click();
  });

  // initialize — build slices
  buildWheel();
  // ensure wheel has no initial rotation transform
  svg.style.transform = "rotate(0deg)";

  // finalize: small responsive adjustment (CSS handles sizes)
  // ensure center dot above labels
})();
