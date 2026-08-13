//  ========= 1) PUZZLES =========

const PUZZLES = [
  {
    id: "p1",
    title: "Clue 1: Decipher the text",
    story: "On the floor near the body, there is a piece of paper with the number \"7\" on it. Decipher this text to discover the weapon of the crime.",
    question: "Decipher this: Apttf dhz rpsslk if lsljayvjbapvu myvt jvwwly dpyl",
    image: "seven.jpg", 
    answer: "Timmy was killed by electrocution from copper wire",
    success: "✅ Correct! The murder weapon is found."
  },
  {
    id: "p2",
    title: "Clue 2: Decode the message",
    story: "Police offer up some potential methods for the murder, but they don't seem satisfactory. Suddenly you receive a message from a number you have never seen before...",
    question: "Decode: 72, 97, 114, 100, 119, 97, 114, 101, SPACE, 101, 114, 114, 111, 114",
    image: "ascii.png", 
    answer: "Hardware error",
    success: "✅ Correct! Timmy the electrician was killed during a hardware error in which the super computer at a data center unexpectedly turned on during maintenance."
  },
  {
    id: "p3",
    title: "Clue 3: Decode the message",
    story: "You must find the motive for the murder. You receive a message from an unknown number.",
    question: "Decode: 0x41, 0x49, 0x70, 0x72, 0x6f, 0x74, 0x65, 0x63, 0x74, 0x69, 0x6f, 0x6e",
    image: "hex_explanation.png", 
    answer: "AIprotection",
    success: "✅ Correct! Timmy proposed preventative measures to stop AI from accessing people's personal information."
  },
  {
    id: "p4",
    title: "Clue 4: Forensics",
    story: "For another piece of evidence, analyze the DNA found at the scene using Short Tandem Repeats.",
    question: "Identify which suspect the DNA matches with and type the number or type \"none.\"",
    image: "DNA_str.png", 
    answer: "none",
    success: "✅ Correct! It seems that the DNA found at the site matches none of the prime suspects. There seems to only be DNA from Timmy."
  },
  {
    id: "p5",
    title: "Clue 5: Witnesses",
    story: "Let's see what the nearby people have to say.",
    question: "Choose a person to further interrogate (find the one that is lying).",
    image: "logic.png", 
    answer: "Gerald",
    success: "✅ Correct! The liar is Gerald. Upon further interrogation, it seems that Gerald was paid by the murderer to spread misinformation."
  },

  // // PUZZLE TEMPLATE (copy/paste to add a new puzzle)
  // {
  //   id: "p2",
  //   title: "Puzzle 2: Your Title",
  //   story: "Story text goes here.",
  //   question: "Question text goes here.",
  //   image: "optional.png",        // optional
  //   answer: "ANSWER",             // what player must type
  //   success: "✅ Success message"
  // },
];

//  ========= 2) FINAL LOCK =========

const FINAL_LOCK = {
  title: "Final Lock",
  story: "You made it to the final lock. One last code to escape!",
  question: "Enter the final code now.",
  hint: "DATA",
  answer: "DATA",
  success: "✅ Final Lock solved! You escaped!",
  wrong: "❌ Incorrect final code. Try again."
};


//  ========= 3) TIMER + STORAGE =========

const TOTAL_SECONDS = 20 * 60;

const LS_STARTED = "ds_escape_started";
const LS_ENDTIME = "ds_escape_end_ms";
const LS_SOLVED  = "ds_escape_solved";


//  ========= 4) HELPERS =========

function loadJSON(key, fallback) {
  const raw = localStorage.getItem(key);
  if (!raw) return fallback;
  try { return JSON.parse(raw); } catch { return fallback; }
}

function saveJSON(key, obj) {
  localStorage.setItem(key, JSON.stringify(obj));
}

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}


//  ========= 5) TIMER FUNCTIONALITY =========

function isGameRunning() {
  if (localStorage.getItem(LS_STARTED) !== "true") return false;

  const endRaw = localStorage.getItem(LS_ENDTIME);
  const endMs = parseInt(endRaw || "", 10);
  return Number.isFinite(endMs) && endMs > 0;
}

function getTimeLeftSeconds() {
  if (!isGameRunning()) return TOTAL_SECONDS;

  const endMs = parseInt(localStorage.getItem(LS_ENDTIME), 10);
  return Math.max(0, Math.floor((endMs - Date.now()) / 1000));
}

function formatTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h}:${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
}

function updateTimerUI() {
  const el = document.getElementById("timer");
  if (!el) return;
  el.textContent = formatTime(getTimeLeftSeconds());
}

function runTimerLoop() {
  updateTimerUI();

  setInterval(() => {
    updateTimerUI();

    if (isGameRunning() && getTimeLeftSeconds() <= 0) {
      const successOn = document.getElementById("screen-success").classList.contains("active");
      if (!successOn) showScreen("screen-fail");
    }
  }, 250);
}


//  ========= 6) GAME START / RESTART =========
//  Start Game ALWAYS resets everything:
//  - timer
//  - solved status

function startNewGame() {
  localStorage.setItem(LS_STARTED, "true");
  localStorage.setItem(LS_ENDTIME, String(Date.now() + TOTAL_SECONDS * 1000));

  const solved = {};
  for (const p of PUZZLES) solved[p.id] = false;
  saveJSON(LS_SOLVED, solved);

  buildMenu();
  showScreen("screen-menu");
}


//  ========= 7) QUIT GAME =========
//  QUIT clears localStorage game data.
//  window.close() may be blocked by browsers, but the save data is still cleared.

function quitGame() {
  localStorage.removeItem(LS_STARTED);
  localStorage.removeItem(LS_ENDTIME);
  localStorage.removeItem(LS_SOLVED);

  window.close();

  showScreen("screen-start");
  updateTimerUI();
}


//  ========= 8) MENU BUILDING =========
//  Menu buttons are generated automatically from PUZZLES.

function buildMenu() {
  const grid = document.getElementById("menuGrid");
  const solved = loadJSON(LS_SOLVED, {});
  grid.innerHTML = "";

  for (const p of PUZZLES) {
    const btn = document.createElement("button");
    btn.className = "menuBtn";

    const status = solved[p.id] ? "✅ Solved" : "🔒 Not Solved";
    btn.innerHTML = `${p.title}<span class="status">${status}</span>`;

    btn.addEventListener("click", () => openPuzzle(p.id));

    grid.appendChild(btn);
  }

  updateFinalLockButton();
}


//  ========= 9) FINAL LOCK BUTTON UNLOCKING =========
//  Final Lock unlocks when ALL puzzles are solved.

function updateFinalLockButton() {
  const solved = loadJSON(LS_SOLVED, {});

  const allSolved = PUZZLES.every(p => solved[p.id] === true);

  const btnFinal = document.getElementById("btnFinalLock");
  const statusFinal = document.getElementById("statusFinal");

  btnFinal.disabled = !allSolved;
  statusFinal.textContent = allSolved ? "✅ Unlocked" : "🔒 Locked";
}


//  ========= 10) PUZZLE SCREEN =========

let currentPuzzle = null;

function openPuzzle(id) {
  currentPuzzle = PUZZLES.find(p => p.id === id);
  if (!currentPuzzle) return;

  document.getElementById("pTitle").textContent = currentPuzzle.title;
  document.getElementById("pStory").textContent = currentPuzzle.story;
  document.getElementById("pQuestion").textContent = currentPuzzle.question;

  // Puzzle Images (optional per puzzle)
  const img = document.getElementById("pImage");
  if (img) {
    if (currentPuzzle.image) {
      img.src = currentPuzzle.image;
      img.style.display = "block";
    } else {
      img.src = "";
      img.style.display = "none";
    }
  }

  document.getElementById("pAnswer").value = "";
  document.getElementById("pMsg").textContent = "";

  showScreen("screen-puzzle");
}

function checkPuzzleAnswer() {
  if (!currentPuzzle) return;

  const user = document.getElementById("pAnswer").value.trim().toUpperCase();
  const correct = String(currentPuzzle.answer).trim().toUpperCase();

  const msg = document.getElementById("pMsg");

  if (user === correct) {
    msg.textContent = currentPuzzle.success;

    const solved = loadJSON(LS_SOLVED, {});
    solved[currentPuzzle.id] = true;
    saveJSON(LS_SOLVED, solved);

    // Rebuild menu + re-check Final Lock unlock conditions
    buildMenu();
    updateFinalLockButton();
  } else {
    msg.textContent = "❌ Not correct. Try again.";
  }
}

//  ========= 11) FINAL LOCK ROOM =========

function openFinalLock() {
  document.getElementById("finalInput").value = "";
  document.getElementById("finalMsg").textContent = `Hint: ${FINAL_LOCK.hint}`;
  showScreen("screen-final");
}

function checkFinalCode() {
  const solved = loadJSON(LS_SOLVED, {});
  const msg = document.getElementById("finalMsg");

  const allSolved = PUZZLES.every(p => solved[p.id] === true);
  if (!allSolved) {
    msg.textContent = "⚠ Solve all puzzles before attempting the Final Lock.";
    return;
  }

  const guess = document.getElementById("finalInput").value.trim().toUpperCase();
  const correct = String(FINAL_LOCK.answer).trim().toUpperCase();

  if (guess === correct) {
    showScreen("screen-success");
  } else {
    msg.textContent = FINAL_LOCK.wrong;
  }
}


//  ========= 12) WIRE BUTTONS =========

function wireUI() {
  document.getElementById("btnStartGame").addEventListener("click", startNewGame);

  document.getElementById("btnFinalLock").addEventListener("click", openFinalLock);
  document.getElementById("btnQuit").addEventListener("click", quitGame);

  document.getElementById("btnCheckAnswer").addEventListener("click", checkPuzzleAnswer);
  document.getElementById("btnBackToMenu").addEventListener("click", () => {
    buildMenu();
    showScreen("screen-menu");
  });

  document.getElementById("btnFinalCheck").addEventListener("click", checkFinalCode);
  document.getElementById("btnFinalBack").addEventListener("click", () => {
    buildMenu();
    showScreen("screen-menu");
  });

  document.getElementById("btnPlayAgain").addEventListener("click", startNewGame);
  document.getElementById("btnTryAgain").addEventListener("click", startNewGame);
}


//  ========= 13) INITIALIZE =========
//
//  Runs once when page loads.
//  Timer will display, but will not count down until Start Game is pressed.

wireUI();
runTimerLoop();
updateTimerUI();
