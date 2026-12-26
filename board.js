// A tiny board to play with. Lift a bottle, then pour it into another.
const names = { 0: "blue", 1: "orange", 4: "yellow" }, size = 4;
const board = document.querySelector(".board"), spoken = document.querySelector(".spoken");
let tubes, held = null;

function deal() {
  const [a, b, c] = [0, 1, 4].sort(() => Math.random() - .5);
  tubes = [[a, a, a, b], [b, b, b, c], [c, c, c, a], []].sort(() => Math.random() - .5);
  held = null;
  spoken.textContent = "";
  board.replaceChildren(...tubes.map((_, i) => {
    const bottle = document.createElement("button");
    bottle.className = "bottle";
    bottle.innerHTML = '<span class="paint"></span><span class="cork"></span>';
    bottle.onclick = () => tap(i);
    return bottle;
  }));
  draw();
}

const isDone = (t) => t.length === size && t.every((c) => c === t[0]);
const isWon = () => tubes.every((t) => !t.length || isDone(t));

function unit(color, isNew) {
  const el = document.createElement("span");
  el.className = isNew ? "unit none" : "unit";
  el.dataset.color = color;
  el.style.setProperty("--color", `var(--c${color})`);
  // Each dab shows a different patch of the wash.
  el.style.setProperty("--at", `${Math.random() * 150 | 0}px ${Math.random() * 150 | 0}px`);
  el.innerHTML = `<img src="art/glyph-${color}.png" alt="">`;
  return el;
}

function draw(isMoving) {
  tubes.forEach((tube, i) => {
    const bottle = board.children[i], paint = bottle.firstChild;
    const live = [...paint.children].filter((u) => !u.dataset.gone);
    live.slice(tube.length).forEach((u) => { u.dataset.gone = 1; u.classList.add("none"); setTimeout(() => u.remove(), 520); });
    tube.slice(live.length).forEach((color) => {
      const el = unit(color, isMoving);
      paint.append(el);
      if (isMoving) { el.offsetHeight; el.classList.remove("none"); }
    });
    bottle.classList.toggle("up", held === i);
    bottle.classList.toggle("done", isDone(tube));
    bottle.setAttribute("aria-pressed", held === i);
    bottle.setAttribute("aria-label", `Bottle ${i + 1}: ` + (tube.length ? "from the top, " + [...tube].reverse().map((c) => names[c]).join(", ") : "empty") + (isDone(tube) ? ". Done" : ""));
  });
}

function refuse(i) {
  const el = board.children[i];
  el.classList.remove("no"); el.offsetHeight; el.classList.add("no");
}

function tap(i) {
  if (isWon()) return deal();
  if (held === null) {
    if (tubes[i].length && !isDone(tubes[i])) held = i; else refuse(i);
    return draw();
  }
  const from = tubes[held], to = tubes[i], color = from.at(-1);
  if (i !== held) {
    if (to.length === size || (to.length && to.at(-1) !== color)) return refuse(i);
    while (from.at(-1) === color && to.length < size) to.push(from.pop());
  }
  held = null;
  draw(true);
  if (isWon()) spoken.textContent = "All sorted! Tap any bottle to play again.";
}

deal();
