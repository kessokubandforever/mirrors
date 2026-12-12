const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* raise the hand demo */
const raiseBtn = document.getElementById("raise-btn");
const handsStage = document.getElementById("hands-stage");
const handsNote = document.getElementById("hands-note");

if (raiseBtn && handsStage && handsNote) {
  raiseBtn.addEventListener("click", () => {
    const up = handsStage.classList.toggle("raised");
    raiseBtn.setAttribute("aria-pressed", String(up));
    raiseBtn.textContent = up ? "put my hand back down" : "lift my right hand";
    handsNote.textContent = up
      ? "The arm on my right went up. In the glass that same arm is the left arm of somebody facing me. That is the whole swap, and it happened in my head."
      : "Both figures are in the same pose. Press the button and watch which arm moves.";
  });
}

/* the word in the glass */
const wordInput = document.getElementById("word");
const wordOut = document.getElementById("word-out");
const wordCard = document.getElementById("wordcard");
const wordNote = document.getElementById("word-note");

const wordNotes = {
  mirror: "The top of every letter stays on top. That is the part nobody argues about.",
  both: "If the glass really turned me over, the tops would be at the bottom. They are not, and they never are."
};

if (wordInput && wordOut && wordCard) {
  const paint = () => {
    const raw = wordInput.value.replace(/\s+/g, " ").trim();
    wordOut.textContent = raw.length ? raw : "left";
  };
  wordInput.addEventListener("input", paint);
  paint();

  document.querySelectorAll(".chip[data-mode]").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.querySelectorAll(".chip[data-mode]").forEach((other) => {
        other.setAttribute("aria-pressed", String(other === chip));
      });
      wordCard.dataset.mode = chip.dataset.mode;
      if (wordNote) wordNote.textContent = wordNotes[chip.dataset.mode] || wordNotes.mirror;
    });
  });
}

/* swinging mirror, top down */
const tiltSvg = document.getElementById("tilt-svg");
const glassLine = document.getElementById("glass-line");
const glassPane = document.getElementById("glass-pane");
const ghost = document.getElementById("ghost");
const walkLine = document.getElementById("walk-line");
const noseArrow = document.getElementById("nose-arrow");
const angleSlider = document.getElementById("glass-angle");
const tiltNote = document.getElementById("tilt-note");
const ghostLabel = document.getElementById("ghost-label");

const PIVOT = { x: 350, y: 250 };
const ME = { x: 170, y: 250 };

function reflectPoint(px, py, ax, ay, ux, uy) {
  const vx = px - ax;
  const vy = py - ay;
  const dot = vx * ux + vy * uy;
  return {
    x: ax + 2 * dot * ux - vx,
    y: ay + 2 * dot * uy - vy
  };
}

function drawTilt() {
  if (!angleSlider) return;
  const deg = Number(angleSlider.value);
  const a = (deg * Math.PI) / 180;
  const ux = Math.cos(a);
  const uy = Math.sin(a);
  const reach = 260;

  const x1 = PIVOT.x - ux * reach;
  const y1 = PIVOT.y - uy * reach;
  const x2 = PIVOT.x + ux * reach;
  const y2 = PIVOT.y + uy * reach;

  if (glassLine) {
    glassLine.setAttribute("x1", x1);
    glassLine.setAttribute("y1", y1);
    glassLine.setAttribute("x2", x2);
    glassLine.setAttribute("y2", y2);
  }
  if (glassPane) {
    glassPane.setAttribute("x1", x1);
    glassPane.setAttribute("y1", y1);
    glassPane.setAttribute("x2", x2);
    glassPane.setAttribute("y2", y2);
  }

  const mirror = reflectPoint(ME.x, ME.y, PIVOT.x, PIVOT.y, ux, uy);

  if (walkLine) {
    walkLine.setAttribute("x1", ME.x);
    walkLine.setAttribute("y1", ME.y);
    walkLine.setAttribute("x2", mirror.x.toFixed(2));
    walkLine.setAttribute("y2", mirror.y.toFixed(2));
  }

  if (ghost) {
    const A = Math.cos(2 * a);
    const B = Math.sin(2 * a);
    const C = Math.sin(2 * a);
    const D = -Math.cos(2 * a);
    const e = PIVOT.x - (A * PIVOT.x + C * PIVOT.y);
    const f = PIVOT.y - (B * PIVOT.x + D * PIVOT.y);
    ghost.setAttribute(
      "transform",
      `matrix(${A.toFixed(4)} ${B.toFixed(4)} ${C.toFixed(4)} ${D.toFixed(4)} ${e.toFixed(2)} ${f.toFixed(2)})`
    );
  }

  if (ghostLabel) {
    ghostLabel.setAttribute("x", mirror.x.toFixed(2));
    ghostLabel.setAttribute("y", (mirror.y + 60).toFixed(2));
  }

  if (noseArrow) {
    const start = reflectPoint(ME.x + 36, ME.y, PIVOT.x, PIVOT.y, ux, uy);
    const end = reflectPoint(ME.x + 110, ME.y, PIVOT.x, PIVOT.y, ux, uy);
    const line = noseArrow.querySelector("line");
    if (line) {
      line.setAttribute("x1", start.x.toFixed(2));
      line.setAttribute("y1", start.y.toFixed(2));
      line.setAttribute("x2", end.x.toFixed(2));
      line.setAttribute("y2", end.y.toFixed(2));
    }
  }

  if (tiltNote) {
    const off = Math.round(deg - 90);
    if (off === 0) {
      tiltNote.textContent = "The glass is square to my face. The reflection sits straight ahead.";
    } else if (off > 0) {
      tiltNote.textContent = `The glass is turned ${off} degrees one way. The reflection slides round with it and the nose arrow still comes straight back.`;
    } else {
      tiltNote.textContent = `The glass is turned ${Math.abs(off)} degrees the other way. Same rule, same arrow, new angle.`;
    }
  }
}

if (angleSlider) {
  angleSlider.addEventListener("input", drawTilt);
  drawTilt();
}

/* spin the little figure two ways */
const spinner = document.getElementById("spinner");
const spinUp = document.getElementById("spin-up");
const spinSide = document.getElementById("spin-side");
const spinNote = document.getElementById("spin-note");
const axisLine = document.getElementById("axis-line");

if (spinner && spinUp && spinSide && spinNote) {
  let turns = 0;

  const setSpin = (axis) => {
    if (axis === "side") {
      turns += 1;
      spinner.style.transform = `translate(130px,130px) rotateX(180deg)`;
      if (axisLine) axisLine.setAttribute("stroke-dasharray", "4 6");
      spinNote.textContent = "The head is on the floor and the shoes are in the air. No mirror has ever done that to me, so this is not the spin I use.";
    } else {
      turns += 1;
      spinner.style.transform = `translate(130px,130px) rotateY(${turns * 180}deg)`;
      if (axisLine) axisLine.setAttribute("stroke-dasharray", "2 4");
      spinNote.textContent = "The feet stay on the floor and the person ends up facing away. Somewhere in that spin, left traded places with right.";
    }
  };

  spinUp.addEventListener("click", () => setSpin("up"));
  spinSide.addEventListener("click", () => setSpin("side"));

  if (reduceMotion) {
    spinner.style.transition = "none";
  }
}

