const objects = [
  { name: "oranges", emoji: "🍊" },
  { name: "apples", emoji: "🍎" },
  { name: "bananas", emoji: "🍌" },
  { name: "pineapples", emoji: "🍍" },
  { name: "pigs", emoji: "🐷" },
  { name: "cows", emoji: "🐮" },
  { name: "sheep", emoji: "🐑" },
  { name: "tigers", emoji: "🐯" },
  { name: "frogs", emoji: "🐸" },
  { name: "birds", emoji: "🐦" },
  { name: "baseballs", emoji: "⚾" },
  { name: "basketballs", emoji: "🏀" },
  { name: "tennis balls", emoji: "🎾" }
];

const heroes = [
  { name: "The Fire Hero", file: "assets/ninja-fire.png" },
  { name: "The Ice Hero", file: "assets/ninja-ice.png" },
  { name: "The Rainbow Hero", file: "assets/ninja-rainbow.png" },
  { name: "The Shadow Hero", file: "assets/ninja-shadow.png" },
  { name: "The Storm Hero", file: "assets/ninja-storm.png" },
  { name: "The Forest Hero", file: "assets/ninja-forest.png" },
  { name: "The Ocean Hero", file: "assets/ninja-ocean.png" },
  { name: "The Crystal Hero", file: "assets/ninja-crystal.png" },
  { name: "The Cosmic Hero", file: "assets/ninja-cosmic.png" },
  { name: "The Golden Sun Hero", file: "assets/ninja-sun.png" }
];

const targetScore = 20;
let score = 0;
let answer = 1;
let acceptingAnswers = true;
let previousObject = -1;

const stage = document.querySelector("#objectStage");
const objectName = document.querySelector("#objectName");
const answers = document.querySelector("#answers");
const scoreEl = document.querySelector("#score");
const feedback = document.querySelector("#feedback");
const progressFill = document.querySelector("#progressFill");
const progressText = document.querySelector("#progressText");
const victory = document.querySelector("#victory");

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

function shuffled(values) {
  const copy = [...values];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function makeChoices(correct) {
  const choices = new Set([correct]);
  const nearby = shuffled([correct - 1, correct + 1, correct - 2, correct + 2].filter(n => n >= 1 && n <= 10));
  nearby.forEach(n => { if (choices.size < 4) choices.add(n); });
  while (choices.size < 4) choices.add(randomInt(1, 10));
  return shuffled([...choices]);
}

function newRound() {
  acceptingAnswers = true;
  feedback.textContent = "";
  feedback.className = "feedback";
  answer = randomInt(1, 10);

  let objectIndex;
  do objectIndex = randomInt(0, objects.length - 1); while (objectIndex === previousObject);
  previousObject = objectIndex;
  const object = objects[objectIndex];
  objectName.textContent = object.name;
  stage.setAttribute("aria-label", `${answer} ${object.name}`);
  stage.innerHTML = Array.from({ length: answer }, (_, i) =>
    `<span class="count-object" style="animation-delay:${i * 45}ms" aria-hidden="true">${object.emoji}</span>`
  ).join("");

  answers.innerHTML = "";
  makeChoices(answer).forEach(number => {
    const button = document.createElement("button");
    button.className = "answer-btn";
    button.textContent = number;
    button.setAttribute("aria-label", `${number}`);
    button.addEventListener("click", () => chooseAnswer(number, button));
    answers.appendChild(button);
  });
}

function chooseAnswer(number, button) {
  if (!acceptingAnswers) return;
  if (number === answer) {
    acceptingAnswers = false;
    button.classList.add("correct");
    score += 1;
    scoreEl.textContent = score;
    progressText.textContent = `${score} of ${targetScore}`;
    progressFill.style.width = `${(score / targetScore) * 100}%`;
    feedback.textContent = score === targetScore ? "Amazing counting!" : positiveMessage();
    playChime(true);
    if (score >= targetScore) setTimeout(showVictory, 850);
    else setTimeout(newRound, 850);
  } else {
    button.classList.add("wrong");
    feedback.textContent = "Almost! Count them one more time.";
    feedback.className = "feedback try";
    playChime(false);
  }
}

function positiveMessage() {
  return ["Great counting!", "You got it!", "Super counting!", "Yes! Nice work!", "That’s right!"][randomInt(0, 4)];
}

function playChime(success) {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioContext();
    const notes = success ? [523.25, 659.25, 783.99] : [220, 196];
    notes.forEach((frequency, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = success ? "sine" : "triangle";
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(.0001, ctx.currentTime + i * .09);
      gain.gain.exponentialRampToValueAtTime(.12, ctx.currentTime + i * .09 + .01);
      gain.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + i * .09 + .15);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + i * .09);
      osc.stop(ctx.currentTime + i * .09 + .16);
    });
  } catch (_) { /* The game works quietly if audio is unavailable. */ }
}

function showVictory() {
  const hero = heroes[randomInt(0, heroes.length - 1)];
  document.querySelector("#rewardImage").src = hero.file;
  document.querySelector("#heroName").textContent = hero.name;
  victory.hidden = false;
  makeConfetti();
  playChime(true);
}

function makeConfetti() {
  const holder = document.querySelector("#confetti");
  holder.innerHTML = "";
  const colors = ["#ff4e8f", "#ffd84d", "#62dfbd", "#8758ef", "#56c8ff"];
  for (let i = 0; i < 65; i++) {
    const piece = document.createElement("i");
    piece.className = "confetti-piece";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[i % colors.length];
    piece.style.animationDuration = `${2.7 + Math.random() * 3}s`;
    piece.style.animationDelay = `${Math.random() * -5}s`;
    holder.appendChild(piece);
  }
}

document.querySelector("#playAgain").addEventListener("click", () => {
  score = 0;
  scoreEl.textContent = "0";
  progressText.textContent = "0 of 20";
  progressFill.style.width = "0%";
  victory.hidden = true;
  newRound();
});

newRound();
