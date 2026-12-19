(() => {
  const board = document.getElementById("moleBoard");
  if (!board) return;

  const game = document.getElementById("play");
  const cabinet = board.closest(".mole-cabinet");
  const header = document.querySelector(".site-header");
  const scoreEl = document.getElementById("moleScore");
  const timerEl = document.getElementById("moleTimer");
  const streakEl = document.getElementById("moleStreak");
  const progress = document.getElementById("roundProgress");
  const start = document.getElementById("startMoleGame");
  const nickname = document.getElementById("playerName");
  const results = document.getElementById("roundResult");
  const finalScore = document.getElementById("finalScore");
  const leaderboard = document.getElementById("leaderboardList");
  const clear = document.getElementById("clearLeaderboard");
  const storageKey = "galvanicWhackLeaderboard";
  const roundSeconds = 25;
  const active = new Map();
  let scores = loadScores();
  let score = 0;
  let streak = 0;
  let timeLeft = roundSeconds;
  let playing = false;
  let popTimer;
  let roundTimer;
  let deadline;
  let pausedAt = null;

  function loadScores() {
    try {
      const rows = JSON.parse(localStorage.getItem(storageKey));
      if (!Array.isArray(rows)) return [];
      return rows.filter(row => typeof row?.name === "string" && Number.isSafeInteger(row.score))
        .slice(0, 5);
    } catch {
      return [];
    }
  }

  function saveScores() {
    // Private browsing and storage limits can prevent persistence.
    try {
      if (scores.length) localStorage.setItem(storageKey, JSON.stringify(scores));
      else localStorage.removeItem(storageKey);
    } catch {
      // The session leaderboard still works in memory.
    }
    renderScores();
  }

  function renderScores() {
    leaderboard.replaceChildren();
    clear.hidden = scores.length === 0;
    if (!scores.length) {
      const empty = document.createElement("li");
      empty.textContent = "Play a round to set the first score.";
      leaderboard.append(empty);
    }
    for (const { name, score } of scores) {
      const entry = document.createElement("li");
      const player = document.createElement("b");
      player.textContent = name.slice(0, 12);
      entry.append(player, " " + score);
      leaderboard.append(entry);
    }
  }

  function updateStats() {
    scoreEl.textContent = score;
    timerEl.textContent = timeLeft;
    streakEl.textContent = streak;
    progress.style.transform = "scaleX(" + timeLeft / roundSeconds + ")";
  }

  const slots = Array.from({ length: 9 }, (_, index) => {
    const slot = document.createElement("button");
    slot.type = "button";
    slot.className = "mole-hole";
    slot.dataset.key = index + 1;
    slot.setAttribute("aria-label", "Slot " + slot.dataset.key);
    slot.setAttribute("aria-keyshortcuts", slot.dataset.key);
    slot.innerHTML = '<span class="mole">G</span>';
    // A mole can disappear between finger-down and the browser's click.
    slot.addEventListener("pointerdown", event => {
      if (event.button === 0) hit(slot);
    });
    slot.addEventListener("click", event => {
      // Keep keyboard, assistive technology and older browsers working.
      if (event.detail === 0 || !window.PointerEvent) hit(slot);
    });
    board.append(slot);
    return slot;
  });
  board.inert = true;

  function lower(slot) {
    clearTimeout(active.get(slot).timer);
    active.delete(slot);
    slot.className = "mole-hole";
    slot.setAttribute("aria-label", "Slot " + slot.dataset.key);
  }

  function raise(slot, level) {
    const roll = Math.random();
    const type = roll < 0.08 + level * 0.045 ? "decoy" : roll > 0.82 - level * 0.025 ? "bonus" : "normal";
    slot.firstElementChild.textContent = type === "bonus" ? "5" : type === "decoy" ? "!" : "G";
    slot.classList.add("is-up", "is-" + type);
    slot.setAttribute("aria-label", "Slot " + slot.dataset.key + ", " + type);
    const life = Math.max(300, 860 - score * 9 - level * 95 - streak * 8);
    const timer = setTimeout(() => {
      if (type !== "decoy") streak = 0;
      lower(slot);
      updateStats();
    }, life);
    active.set(slot, { type, timer });
  }

  function spawn() {
    const level = score > 70 || timeLeft < 8 ? 4
      : score > 36 || timeLeft < 14 ? 3
      : score > 14 || timeLeft < 20 ? 2 : 1;
    const count = Math.min(5, 1 + level + Number(timeLeft < 12) + Number(Math.random() > 0.66));
    const available = slots.filter(slot => !active.has(slot));
    for (let i = 0; i < count && available.length; i++) {
      const index = Math.floor(Math.random() * available.length);
      raise(available.splice(index, 1)[0], level);
    }
    popTimer = setTimeout(spawn, Math.max(240, 690 - score * 5 - level * 78 - streak * 4));
  }

  function hit(slot) {
    if (!playing || pausedAt !== null || performance.now() >= deadline) return;
    const type = active.get(slot)?.type;
    if (type) lower(slot);
    let points;
    if (!type || type === "decoy") {
      points = type ? -3 : -1;
      streak = 0;
    } else {
      streak++;
      points = (type === "bonus" ? 5 : 1) + (streak % 5 === 0 ? 3 : 0);
    }
    score = Math.max(0, score + points);
    updateStats();
    const burst = document.createElement("span");
    burst.className = points > 0 ? "mole-burst" : "mole-burst is-decoy";
    burst.textContent = (points > 0 ? "+" : "") + points;
    slot.append(burst);
    setTimeout(() => burst.remove(), 450);
  }

  function stopTimers() {
    clearTimeout(popTimer);
    clearTimeout(roundTimer);
    for (const slot of active.keys()) lower(slot);
  }

  function finish() {
    playing = false;
    stopTimers();
    const hasFocus = board.contains(document.activeElement);
    board.inert = true;
    nickname.disabled = start.disabled = false;
    start.textContent = "Play again";
    const name = nickname.value.trim().slice(0, 12) || "Guest";
    scores.push({ name, score, at: Date.now() });
    scores.sort((a, b) => b.score - a.score || a.at - b.at);
    scores = scores.slice(0, 5);
    saveScores();
    finalScore.textContent = "Final score · " + score;
    results.hidden = false;
    if (hasFocus) finalScore.focus({ preventScroll: true });
  }

  function tick() {
    const remaining = deadline - performance.now();
    timeLeft = Math.max(0, Math.ceil(remaining / 1000));
    updateStats();
    if (!timeLeft) return finish();
    roundTimer = setTimeout(tick, remaining - (timeLeft - 1) * 1000);
  }

  function begin() {
    playing = true;
    deadline = performance.now() + roundSeconds * 1000;
    start.textContent = "Round live";
    board.inert = false;
    board.focus({ preventScroll: true });
    spawn();
    tick();
  }

  document.addEventListener("visibilitychange", () => {
    if (!playing) return;
    if (document.hidden && pausedAt === null) {
      pausedAt = performance.now();
      stopTimers();
    } else if (!document.hidden && pausedAt !== null) {
      deadline += performance.now() - pausedAt;
      pausedAt = null;
      tick();
      if (playing) spawn();
    }
  });

  function positionBoard() {
    const bounds = cabinet.getBoundingClientRect();
    if (bounds.top < (header?.offsetHeight || 0) || bounds.bottom > window.innerHeight) {
      cabinet.scrollIntoView({ behavior: "instant", block: "center" });
    }
  }

  // Rotation can move the active board below the fold as the page reflows.
  let viewportWidth = window.innerWidth;
  window.addEventListener("resize", () => {
    if (window.innerWidth !== viewportWidth && start.disabled && board.contains(document.activeElement)) {
      requestAnimationFrame(positionBoard);
    }
    viewportWidth = window.innerWidth;
  });

  document.getElementById("moleForm").addEventListener("submit", event => {
    event.preventDefault();
    if (start.disabled) return;
    nickname.blur();
    nickname.disabled = start.disabled = true;
    start.textContent = "Get ready";
    game.classList.add("has-played");
    results.hidden = true;
    score = streak = 0;
    timeLeft = roundSeconds;
    updateStats();
    // Position the entire board before the first timed target, even after typing.
    positionBoard();
    const visible = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.98) return;
      visible.disconnect();
      begin();
    }, { threshold: 0.98 });
    visible.observe(board);
  });

  board.addEventListener("keydown", event => {
    if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
    if (/^[1-9]$/.test(event.key)) hit(slots[Number(event.key) - 1]);
  });
  clear.addEventListener("click", () => {
    scores = [];
    saveScores();
  });
  renderScores();
})();
