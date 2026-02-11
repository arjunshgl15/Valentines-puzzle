// ===== Customize these 3 puzzles =====
const PUZZLES = {
  // Puzzle 1: a meaningful date (MMDD) - examples: first date, anniversary, etc.
  dateMMDD: "0401",
  dateHint: "Hint: it’s the date that you infamously left your dior bag behind 😏",

  // Puzzle 2: word scramble (answer should be a single word)
  scrambleAnswer: "bubbito",
  scrambleHint: "Hint: our new little nickname for each other!",

  // Puzzle 3: multiple choice
  question: "Where should our Valentine’s date be?",
  choices: [
    { text: "Da Toscano", correct: true },
    { text: "773 52nd Street, Brooklyn, NY", correct: false },
    { text: "A 6am pilates class (no speaking allowed)", correct: false },
    { text: "Paris? JK", correct: false }
  ],
  choiceHint: "Hint: you lowkey planned this sooooo 😌"
};
// =====================================

const screens = ["intro","p1","p2","p3","final","success"];
const badge = document.getElementById("badge");
const bar = document.getElementById("bar");

function getActiveScreenId() {
  return document.querySelector(".screen.active")?.id;
}

let autoRouteTimer = null;

let solved = { p1:false, p2:false, p3:false };

function show(id){
  screens.forEach(s => document.getElementById(s).classList.remove("active"));
  document.getElementById(id).classList.add("active");
  updateUI();
}

function updateUI(){
  const count = Object.values(solved).filter(Boolean).length;
  badge.textContent = `${count} / 3`;
  bar.style.width = `${(count/3)*100}%`;

  // Prevent stacking timers
  if (autoRouteTimer) {
    clearTimeout(autoRouteTimer);
    autoRouteTimer = null;
  }

  const active = getActiveScreenId();

  // Only auto-route to final if you're still in the puzzle flow
  if (count === 3 && active !== "final" && active !== "success") {
    autoRouteTimer = setTimeout(() => show("final"), 350);
  }
}


document.addEventListener("click", (e) => {
  const next = e.target.closest("[data-next]");
  const prev = e.target.closest("[data-prev]");
  if(next) show(next.dataset.next);
  if(prev) show(prev.dataset.prev);
});

// ----- Puzzle 1 -----
const dateInput = document.getElementById("dateInput");
const dateCheck = document.getElementById("dateCheck");
const dateFeedback = document.getElementById("dateFeedback");
const dateHint = document.getElementById("dateHint");
dateHint.textContent = "";

dateCheck.addEventListener("click", () => {
  const val = (dateInput.value || "").replace(/\D/g,"").slice(0,4);
  dateInput.value = val;

  if(val.length < 4){
    dateFeedback.textContent = "Enter 4 digits (MMDD).";
    dateFeedback.style.color = "rgba(255,200,140,0.95)";
    dateHint.textContent = "";
    return;
  }

  if(val === PUZZLES.dateMMDD){
    solved.p1 = true;
    dateFeedback.textContent = "Unlocked ✅";
    dateFeedback.style.color = "rgba(140,255,190,0.95)";
    dateHint.textContent = "";
    setTimeout(() => show("p2"), 450);
  } else {
    dateFeedback.textContent = "Nope 😈 try again.";
    dateFeedback.style.color = "rgba(255,150,170,0.95)";
    dateHint.textContent = PUZZLES.dateHint;
  }
});

// ----- Puzzle 2 -----
const scrambleText = document.getElementById("scrambleText");
const scrambleInput = document.getElementById("scrambleInput");
const scrambleCheck = document.getElementById("scrambleCheck");
const scrambleFeedback = document.getElementById("scrambleFeedback");
const scrambleHint = document.getElementById("scrambleHint");

function shuffleWord(word){
  const arr = word.split("");
  for(let i=arr.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [arr[i],arr[j]]=[arr[j],arr[i]];
  }
  return arr.join("");
}

function setScramble(){
  const answer = PUZZLES.scrambleAnswer.toLowerCase().trim();
  let scrambled = shuffleWord(answer);
  // avoid accidentally showing the same word
  if(scrambled === answer) scrambled = shuffleWord(answer);
  scrambleText.textContent = scrambled.toUpperCase();
}
setScramble();

scrambleCheck.addEventListener("click", () => {
  const guess = (scrambleInput.value || "").toLowerCase().trim();
  const answer = PUZZLES.scrambleAnswer.toLowerCase().trim();

  if(!guess){
    scrambleFeedback.textContent = "Type a guess!";
    scrambleFeedback.style.color = "rgba(255,200,140,0.95)";
    return;
  }

  if(guess === answer){
    solved.p2 = true;
    scrambleFeedback.textContent = "Correct ✅";
    scrambleFeedback.style.color = "rgba(140,255,190,0.95)";
    scrambleHint.textContent = "";
    setTimeout(() => show("p3"), 450);
  } else {
    scrambleFeedback.textContent = "Not quite 👀";
    scrambleFeedback.style.color = "rgba(255,150,170,0.95)";
    scrambleHint.textContent = PUZZLES.scrambleHint;
  }
});

// Allow reshuffle on clicking the scramble
scrambleText.addEventListener("click", () => setScramble());

// ----- Puzzle 3 -----
const choicesEl = document.getElementById("choices");
const choiceFeedback = document.getElementById("choiceFeedback");
const choiceHint = document.getElementById("choiceHint");

document.querySelector("#p3 p").textContent = PUZZLES.question;

function renderChoices(){
  choicesEl.innerHTML = "";
  PUZZLES.choices.forEach((c, idx) => {
    const btn = document.createElement("button");
    btn.className = "choice";
    btn.type = "button";
    btn.textContent = c.text;
    btn.addEventListener("click", () => onChoice(idx, btn));
    choicesEl.appendChild(btn);
  });
}
renderChoices();

function onChoice(idx, btn){
  const picked = PUZZLES.choices[idx];
  const all = Array.from(document.querySelectorAll(".choice"));
  all.forEach(b => b.disabled = true);

  if(picked.correct){
    solved.p3 = true;
    btn.classList.add("correct");
    choiceFeedback.textContent = "Correct ✅";
    choiceFeedback.style.color = "rgba(140,255,190,0.95)";
    choiceHint.textContent = "";
    setTimeout(() => show("final"), 500);
  } else {
    btn.classList.add("wrong");
    choiceFeedback.textContent = "Wrong 😈 try again.";
    choiceFeedback.style.color = "rgba(255,150,170,0.95)";
    choiceHint.textContent = PUZZLES.choiceHint;
    setTimeout(() => {
      all.forEach(b => { b.disabled = false; b.classList.remove("wrong"); });
      choiceFeedback.textContent = "";
    }, 800);
  }
}

// ----- Final screen buttons -----
const noBtn = document.getElementById("noBtn");
const actions = document.getElementById("actions");
const yesBtn = document.getElementById("yesBtn");
const finalNote = document.getElementById("finalNote");
const stamp = document.getElementById("stamp");

finalNote.textContent = "PS: I’m very proud of you for solving all 3 🥹";

noBtn.addEventListener("mouseenter", () => {
  const rect = actions.getBoundingClientRect();
  const btnRect = noBtn.getBoundingClientRect();
  const maxX = rect.width - btnRect.width;
  const maxY = rect.height - btnRect.height;

  const x = Math.random() * Math.max(0, maxX);
  const y = Math.random() * Math.max(0, maxY);

  noBtn.style.position = "absolute";
  noBtn.style.left = `${x}px`;
  noBtn.style.top = `${y}px`;
});

yesBtn.addEventListener("click", () => {
  stamp.textContent = `Officially locked in on ${new Date().toLocaleString()}`;
  show("success");
});

// confetti
document.getElementById("confettiBtn").addEventListener("click", () => {
  for(let i=0;i<90;i++){
    const s = document.createElement("span");
    s.textContent = ["✨","💖","❤️","💫","🌟","🥰"][Math.floor(Math.random()*6)];
    s.style.position = "fixed";
    s.style.left = Math.random()*100 + "vw";
    s.style.top = "-10px";
    s.style.fontSize = (12 + Math.random()*22) + "px";
    s.style.pointerEvents = "none";
    s.style.transition = "transform 1.25s ease, opacity 1.25s ease";
    document.body.appendChild(s);

    requestAnimationFrame(() => {
      s.style.transform = `translateY(${115 + Math.random()*35}vh) rotate(${Math.random()*360}deg)`;
      s.style.opacity = "0";
    });

    setTimeout(()=>s.remove(), 1400);
  }
});

// Restart resets state
document.getElementById("restartBtn").addEventListener("click", () => {
  solved = { p1:false, p2:false, p3:false };
  dateInput.value = "";
  dateFeedback.textContent = "";
  dateHint.textContent = "";
  scrambleInput.value = "";
  scrambleFeedback.textContent = "";
  scrambleHint.textContent = "";
  setScramble();
  choiceFeedback.textContent = "";
  choiceHint.textContent = "";
  renderChoices();
  noBtn.style.position = "static";
  updateUI();
});

// Start
updateUI();
