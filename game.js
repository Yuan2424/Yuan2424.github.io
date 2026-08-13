//  ========= 1) PUZZLES =========

const PUZZLES = [
  {
    id: "p1",
    title: "Clue 1: Decipher the text",
    story: "On the floor near the body, there is a piece of paper with the number \"7\" on it. Decipher this text to discover the weapon of the crime.",
    question: "Decipher this: Apttf dhz rpsslk if lsljayvjbapvu myvt jvwwly dpyl",
    image: "seven.jpg", 
    answer: "Timmy was killed by electrocution from copper wire",
    success: "✅ Correct! The murder weapon is found. Letter for Case Presentation: A"
  },
  {
    id: "p2",
    title: "Clue 2: Decode the message",
    story: "Police offer up some potential methods for the murder, but they don't seem satisfactory. Suddenly you receive a message from a number you have never seen before...",
    question: "Decode: 72, 97, 114, 100, 119, 97, 114, 101, SPACE, 101, 114, 114, 111, 114",
    image: "ascii.png", 
    answer: "Hardware error",
    success: "✅ Correct! Timmy the electrician was killed during a hardware error in which the super computer at a data center unexpectedly turned on during maintenance. Letter for Case Presentation: E"
  },
  {
    id: "p3",
    title: "Clue 3: Decode the message",
    story: "You must find the motive for the murder. You receive a message from an unknown number.",
    question: "Decode: 0x41, 0x49, 0x70, 0x72, 0x6f, 0x74, 0x65, 0x63, 0x74, 0x69, 0x6f, 0x6e",
    image: "hex_explanation.png", 
    answer: "AIprotection",
    success: "✅ Correct! Timmy proposed preventative measures to stop AI from accessing people's personal information. Letter for Case Presentation: B"
  },
  {
    id: "p4",
    title: "Clue 4: Forensics",
    story: "For another piece of evidence, analyze the DNA found at the scene using Short Tandem Repeats.",
    question: "Identify which suspect the DNA matches with and type the number or type \"none.\"",
    image: "DNA_str.png", 
    answer: "none",
    success: "✅ Correct! It seems that the DNA found at the site matches none of the prime suspects. There seems to only be DNA from Timmy. Letter for Case Presentation: D"
  },
  {
    id: "p5",
    title: "Clue 5: Witnesses",
    story: "Let's see what the nearby people have to say.",
    question: "Choose a person to further interrogate (assume there is one liar and find him).",
    image: "logic.png", 
    answer: "Gerald",
    success: "✅ Correct! The liar is Gerald. Upon further interrogation, it seems that Gerald was paid by the murderer to spread misinformation. Letter for Case Presentation: C"
  },
  // >>> CHANGED: entire p6 object replaced (was an empty placeholder with answer: "")
  {
  id: "p6",
  title: "Clue 6: Accomplice",
  story: "Upon interrogation, Gerald reveals that the money from the murderer was transferred directly to his bank account. Police pull the phone records and find an intercepted Diffie-Hellman key exchange, followed by an encrypted message from the murderer to Gerald.",
  question: "Fill in the missing lines of code to derive Gerald's shared key and decrypt the murderer's message. Click \"Run Code\" to execute your Python, then type the decrypted message below exactly as printed to submit your answer.",
  type: "python",
  starterCode:
`# Shift-cipher functions recovered from the messaging app
def encrypt(message, key):
    cipher = ""
    for ch in message:
        cipher += chr(ord(ch) + key)
    return cipher

def decrypt(ciphertext, key):
    message = ""
    for ch in ciphertext:
        message += chr(ord(ch) - key)
    return message

def find_shared_key(private_key, public_key, modulus):
    return public_key ** private_key % modulus

# Public information, recovered from the phone records
public_base = 8
public_modulus = 29

# Gerald's private key (he gave this up during interrogation)
gerald_private_key = 7

# The murderer's public key, pulled from the app's key-exchange log
murderer_public_key = 3

# The intercepted, encrypted message from the murderer to Gerald
ciphertext = "[zq,nuxxu{z,p{xxm~\x7f8,m\x7f,|~{yu\x7fqp:"

# TODO: use find_shared_key() to compute the shared key Gerald derives
# using his own private key and the murderer's public key.
shared_key = None  # <-- replace this

# TODO: use decrypt() with the shared key to reveal the message.
plaintext = None  # <-- replace this

print("Shared key:", shared_key)
print("Decrypted message:", plaintext)
`,
  answer: "One billion dollars, as promised.",
  success: "✅ Correct! The murderer promised one billion dollars to Gerald, a surprisingly large sum from any one person... Letter for Case Presentation: F"
}
  // <<< END CHANGED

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
  title: "Case Presentation",
  story: "Present your evidence and come to a final conclusion about who the murderer is.",
  question: "Enter the code.",
  hint: "Use the letters from the previous clues",
  answer: "AEBDCF",
  success: "✅ Upon presenting your evidence, you come to the realization that the murderer of Timmy was the Super Evil AI at the data center facility Timmy worked at. The AI caused the electrical malfunction, killing Timmy, because of Timmy's proposed preventative acts against AI getting people's personal data.",
  wrong: "❌ Incorrect code. Try again."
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


// >>> ADDED: entire section 9.5 is new (Pyodide loader + Run Code UI + executor)
//  ========= 9.5) PYTHON SANDBOX (PYODIDE) =========
//  Lets players run real Python in the browser for puzzles like Clue 6.
//  The Pyodide runtime (~10MB) is only fetched the first time it's needed.
 
const PYODIDE_CDN = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js";
 
let pyodideInstance = null;
let pyodideLoadingPromise = null;
 
function loadPyodideScriptTag() {
  return new Promise((resolve, reject) => {
    if (window.loadPyodide) { resolve(); return; }
    const script = document.createElement("script");
    script.src = PYODIDE_CDN;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Could not load the Python runtime. Check your internet connection."));
    document.head.appendChild(script);
  });
}
 
function getPyodide() {
  if (pyodideInstance) return Promise.resolve(pyodideInstance);
  if (!pyodideLoadingPromise) {
    pyodideLoadingPromise = (async () => {
      await loadPyodideScriptTag();
      pyodideInstance = await window.loadPyodide();
      return pyodideInstance;
    })();
  }
  return pyodideLoadingPromise;
}
 
//  Builds (once) the code editor + Run button + output panel and inserts
//  them into the existing puzzle screen, just above the answer box.
function ensurePythonUI() {
  if (document.getElementById("pythonBlock")) return;
 
  const answerInput = document.getElementById("pAnswer");
  if (!answerInput) return; // puzzle screen markup not found; nothing to attach to
 
  const block = document.createElement("div");
  block.id = "pythonBlock";
  block.style.display = "none";
  block.innerHTML = `
    <textarea id="pCode" rows="20" spellcheck="false"
      style="width:100%; box-sizing:border-box; font-family: monospace; font-size: 13px;"></textarea>
    <button id="btnRunPython" type="button">&#9654; Run Code</button>
    <pre id="pyOutput"
      style="white-space: pre-wrap; background:#111; color:#0f0; padding:8px; min-height: 2em;"></pre>
  `;
  answerInput.parentNode.insertBefore(block, answerInput);
 
  document.getElementById("btnRunPython").addEventListener("click", runPythonCode);
}
 
async function runPythonCode() {
  const codeEl = document.getElementById("pCode");
  const outputEl = document.getElementById("pyOutput");
  const runBtn = document.getElementById("btnRunPython");
  if (!codeEl || !outputEl || !runBtn) return;
 
  runBtn.disabled = true;
  outputEl.textContent = "⏳ Loading Python environment (first run only)...";
 
  try {
    const pyodide = await getPyodide();
    outputEl.textContent = "";
 
    pyodide.setStdout({ batched: (s) => { outputEl.textContent += s + "\n"; } });
    pyodide.setStderr({ batched: (s) => { outputEl.textContent += "⚠ " + s + "\n"; } });
 
    await pyodide.runPythonAsync(codeEl.value);
  } catch (err) {
    outputEl.textContent += "\n❌ Error: " + err.message;
  } finally {
    runBtn.disabled = false;
  }
}
// <<< END ADDED
 
 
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

  // >>> ADDED: show/hide + populate the Python sandbox for type: "python" puzzles
  ensurePythonUI();
  const pythonBlock = document.getElementById("pythonBlock");
  if (pythonBlock) {
    if (currentPuzzle.type === "python") {
      pythonBlock.style.display = "block";
      document.getElementById("pCode").value = currentPuzzle.starterCode || "";
      document.getElementById("pyOutput").textContent = "";
    } else {
      pythonBlock.style.display = "none";
    }
  }
  // <<< END ADDED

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