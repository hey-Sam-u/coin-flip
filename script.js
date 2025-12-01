// coin-flip script.js — vanilla JS
const flipBtn = document.getElementById('flipBtn');
const coin = document.getElementById('coin');
const resultText = document.getElementById('resultText');
const cheatBadge = document.getElementById('cheatBadge');

let cheat = false; // (old heads cheat flag, preserved)
let lastTap = 0;
const DOUBLE_TAP_DELAY = 420; // ms

let touchMoved = false;
let rotationAcc = 0;
const DURATION = 1000;

// -------------------------------
// NEW CHEAT VARIABLES
// -------------------------------
let tapCount = 0;
let headsCheat = false;
let tailsCheat = false;

// Reset tapCount after timeout window (safety)
let tapTimeout = null;
function registerTap() {
  tapCount++;

  // Clear previous timeout
  if (tapTimeout) clearTimeout(tapTimeout);

  // After 450ms, reset taps (if user stops tapping)
  tapTimeout = setTimeout(() => {
    tapCount = 0;
  }, 450);

  // Priority: 3 taps → Tails
  if (tapCount === 3) {
    tailsCheat = true;
    headsCheat = false;      // override heads
    flashCheatBadge('');
  }
  // 2 taps → Heads
  else if (tapCount === 2 && !tailsCheat) {
    headsCheat = true;
    flashCheatBadge('');
  }
}

// -------------------------------
// DESKTOP DOUBLE CLICK (still forces Heads)
// Also counts as 2 taps
// -------------------------------
document.addEventListener('dblclick', (e) => {
  registerTap(); // counts as tap #1
  registerTap(); // tap #2 → headsCheat
});

// -------------------------------
// MOBILE TAP HANDLING
// -------------------------------
document.addEventListener('touchstart', (e) => { touchMoved = false; }, {passive:true});
document.addEventListener('touchmove', (e) => { touchMoved = true; }, {passive:true});
document.addEventListener('touchend', (e) => {
  if (touchMoved) return;

  const now = Date.now();
  if (now - lastTap < DOUBLE_TAP_DELAY) {
    registerTap(); // treat this as a tap sequence
  } else {
    // first tap of new sequence
    tapCount = 1;
    // reset timeout
    if (tapTimeout) clearTimeout(tapTimeout);
    tapTimeout = setTimeout(() => {
      tapCount = 0;
    }, 450);
  }

  lastTap = now;
}, {passive:true});

// -------------------------------
// KEYBOARD
// -------------------------------
flipBtn.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    flipBtn.click();
  }
});

// -------------------------------
// FLIP CLICK
// -------------------------------
flipBtn.addEventListener('click', () => {
  if (flipBtn.disabled) return;
  flipBtn.disabled = true;
  resultText.textContent = '';
  flipBtn.setAttribute('aria-pressed','true');

  // -----------------------------------
  // DETERMINE RESULT WITH PRIORITY RULE
  // -----------------------------------
  let result;

  if (tailsCheat) {
    result = 'tails';
  }
  else if (headsCheat || cheat) {
    // cheat = original double-tap flag you already had
    result = 'heads';
  }
  else {
    result = Math.random() < 0.5 ? 'heads' : 'tails';
  }

  const finalFaceDeg = result === 'heads' ? 0 : 180;
  rotationAcc += 360 * 3 + finalFaceDeg;

  coin.style.transition = `transform ${DURATION}ms cubic-bezier(.2,.8,.2,1)`;
  coin.style.transform = `rotateY(${rotationAcc}deg)`;
  coin.setAttribute('aria-label', `Coin flipping...`);

  // Cheat badge (whichever applied)
  if (tailsCheat) flashCheatBadge('');
  else if (headsCheat || cheat) flashCheatBadge('');

  // finish animation
  setTimeout(() => {
    coin.setAttribute('aria-label', `Coin showing ${result}`);
    resultText.textContent = result.charAt(0).toUpperCase() + result.slice(1);

    // small note like your original
    if (tailsCheat || headsCheat || cheat) {
      const note = document.createElement('div');
      note.className = 'note';
      note.textContent = '';
      note.style.fontSize = '12px';
      note.style.color = '#5f6368';
      resultText.appendChild(note);
    }

    // RESET ALL FLAGS
    cheat = false;
    headsCheat = false;
    tailsCheat = false;
    tapCount = 0;

    flipBtn.disabled = false;
    flipBtn.textContent = 'Flip again';
    flipBtn.setAttribute('aria-pressed','false');
    coin.style.transition = '';
  }, DURATION + 30);
});

// -------------------------------
// CHEAT BADGE POPUP
// -------------------------------
function flashCheatBadge(text = ''){
  cheatBadge.textContent = text;
  cheatBadge.style.opacity = '1';
  setTimeout(()=>{ cheatBadge.style.opacity = '0'; }, 900);
}

// -------------------------------
// OPTIONAL IMAGE LOADING
// -------------------------------
(function tryLoadImages(){
  const frontUrl = 'coin-front.png';
  const backUrl = 'coin-back.png';

  const img = new Image();
  img.onload = () => {
    const front = coin.querySelector('.face.front');
    front.innerHTML = '';
    const i = document.createElement('img');
    i.src = frontUrl;
    i.alt = 'Heads';
    i.width = 160; i.height = 160; i.style.width = '100%'; i.style.height = '100%'; i.style.borderRadius='50%';
    front.appendChild(i);

    const img2 = new Image();
    img2.onload = () => {
      const back = coin.querySelector('.face.back');
      back.innerHTML = '';
      const j = document.createElement('img');
      j.src = backUrl; j.alt = 'Tails'; j.width=160; j.height=160; j.style.width='100%'; j.style.height='100%'; j.style.borderRadius='50%';
      back.appendChild(j);
    };
    img2.onerror = ()=>{};
    img2.src = backUrl;
  };
  img.onerror = ()=>{};
  img.src = frontUrl;
})();

// accessibility notes