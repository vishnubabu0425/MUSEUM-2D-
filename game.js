const CATALOG = {
  // Paintings
  painting: { name: "Renaissance Art", icon: "🖼️", cost: 350, appeal: 16, category: "exhibit", subType: "painting", label: "Painting", fact: "Oil on canvas from the 15th-century Florentine school." },
  abstract: { name: "Modern Abstract", icon: "🎨", cost: 280, appeal: 13, category: "exhibit", subType: "painting", label: "Painting", fact: "Bold geometric brushwork celebrating 20th-century expressionism." },
  // Sculptures
  statue: { name: "Marble Statue", icon: "🗿", cost: 400, appeal: 18, category: "exhibit", subType: "sculpture", label: "Sculpture", fact: "Hand-carved classical marble figure on a limestone plinth." },
  bust: { name: "Bronze Bust", icon: "🏛️", cost: 320, appeal: 15, category: "exhibit", subType: "sculpture", label: "Sculpture", fact: "Cast bronze portrait of an ancient civic philosopher." },
  // Historical Objects
  fossil: { name: "Dino Fossil", icon: "🦴", cost: 300, appeal: 14, category: "exhibit", subType: "historical", label: "Historical Object", fact: "68-million-year-old Tyrannosaurid femur specimen." },
  rocket: { name: "Space Capsule", icon: "🚀", cost: 600, appeal: 26, category: "exhibit", subType: "historical", label: "Historical Object", fact: "Orbital re-entry module from the early spaceflight era." },
  // Ancient Artifacts
  vase: { name: "Ancient Vase", icon: "🏺", cost: 200, appeal: 10, category: "exhibit", subType: "artifact", label: "Ancient Artifact", fact: "Terracotta amphora featuring red-figure mythological scenes." },
  sarcophagus: { name: "Sarcophagus", icon: "⚱️", cost: 450, appeal: 20, category: "exhibit", subType: "artifact", label: "Ancient Artifact", fact: "Gilded cedar funerary vessel inscribed with hieroglyphs." },
  // Amenities
  bench: { name: "Bench", icon: "🪑", cost: 100, appeal: 4, category: "amenity" },
  restroom: { name: "Restroom", icon: "🚻", cost: 220, appeal: 6, category: "amenity" },
  kiosk: { name: "Info Kiosk", icon: "ℹ️", cost: 180, appeal: 7, category: "amenity" },
  giftshop: { name: "Gift Shop", icon: "🛍️", cost: 350, appeal: 5, category: "amenity" },
  // Staff
  janitor: { name: "Janitor", icon: "🧹", cost: 250, appeal: 4, category: "staff" },
  guard: { name: "Security", icon: "🛡️", cost: 300, appeal: 5, category: "staff" },
  guide: { name: "Tour Guide", icon: "🎓", cost: 320, appeal: 10, category: "staff" },
};

const LEVELS = [
  {
    id: 1,
    title: "Level 1: Museum Training Wing",
    cols: 10,
    rows: 7,
    budget: 1500,
    targetSatisfaction: 75,
    targetVisitors: 10,
    duration: null,
    spawnRate: 0.5,
    litterRate: 0.08,
    obstacles: [
      { r: 2, c: 2, dr: 0, dc: 1, minC: 2, maxC: 7 },
    ],
    // W = Wall, E = Entrance, D = Display Area, . = Floor
    layout: [
      "WWWWWWWWWW",
      "W..D..D..W",
      "W........W",
      "E..W..W..W",
      "W........W",
      "W..D..D..W",
      "WWWWWWWWWW",
    ],
  },
  {
    id: 2,
    title: "Level 2: The Grand National Museum",
    cols: 12,
    rows: 8,
    budget: 2400,
    targetSatisfaction: 85,
    targetVisitors: 30,
    duration: 110,
    spawnRate: 0.72,
    litterRate: 0.24,
    obstacles: [
      { r: 2, c: 2, dr: 0, dc: 1, minC: 2, maxC: 6 },
      { r: 5, c: 6, dr: 0, dc: -1, minC: 2, maxC: 6 },
    ],
    layout: [
      "WWWWWWWWWWWW",
      "W.D..D.W.D.W",
      "W......W...W",
      "E..WW....D.W",
      "W..WW....D.W",
      "W......W...W",
      "W.D..D.W.D.W",
      "WWWWWWWWWWWW",
    ],
  },
];

const VISITOR_ICONS = ["🧑", "👩", "👨", "👧", "👴", "👩‍🎨", "🧑‍🎓"];

let currentLevelIndex = 0;
let state = {};
let selectedTool = "fossil";
let movingItem = null;
let tickTimer = null;

function initLevel(index) {
  currentLevelIndex = index;
  const lvl = LEVELS[index];
  let entrance = { r: Math.floor(lvl.rows / 2), c: 0 };
  const grid = Array.from({ length: lvl.rows }, (_, r) =>
    Array.from({ length: lvl.cols }, (_, c) => {
      const ch = lvl.layout[r][c];
      let type = "floor";
      if (ch === "W") type = "wall";
      else if (ch === "D") type = "display";
      else if (ch === "E") {
        type = "entrance";
        entrance = { r, c };
      }
      return { type, item: null, litter: false, visitors: 0 };
    })
  );

  state = {
    budget: lvl.budget,
    satisfaction: 70,
    score: 0,
    visitorsServed: 0,
    timeLeft: lvl.duration,
    ticketPrice: 15,
    paused: false,
    grid,
    visitors: [],
    entrance,
    manager: { r: entrance.r, c: entrance.c + 1, walking: false },
    obstacles: (lvl.obstacles || []).map((o) => ({ ...o })),
    bonusesEarned: { variety: false, themed: false, hospitality: false },
  };

  document.getElementById("level-title").textContent = lvl.title;
  document.getElementById("goal-banner").innerHTML =
    `Goal: Reach <strong>${lvl.targetSatisfaction}% Satisfaction</strong> &amp; serve <strong>${lvl.targetVisitors} Visitors</strong>`;
  document.getElementById("ticket-slider").value = state.ticketPrice;
  document.getElementById("ticket-value").textContent = `$${state.ticketPrice}`;
  document.getElementById("event-log").innerHTML = "";
  document.getElementById("modal").classList.add("hidden");

  if (lvl.duration === null) {
    logEvent("Training Mode: No time limit! Place exhibits on spotlighted Display Areas to reach 75% Satisfaction.");
  } else {
    logEvent(`Timed Challenge (${lvl.duration}s): Manage 8 Display Areas, high visitor traffic, and litter to reach ${lvl.targetSatisfaction}% Satisfaction!`);
  }
  renderGrid();
  updateHUD();

  if (tickTimer) clearInterval(tickTimer);
  tickTimer = setInterval(gameTick, 1000);
}

function buildToolButtons() {
  const containers = {
    exhibit: document.getElementById("exhibit-tools"),
    amenity: document.getElementById("amenity-tools"),
    staff: document.getElementById("staff-tools"),
  };

  Object.entries(CATALOG).forEach(([key, item]) => {
    const btn = document.createElement("button");
    btn.className = "tool-btn" + (key === selectedTool ? " active" : "");
    btn.dataset.tool = key;
    btn.innerHTML = `<span>${item.icon} ${item.name}</span><span>$${item.cost}</span>`;
    btn.addEventListener("click", () => selectTool(key));
    containers[item.category].appendChild(btn);
  });

  document.querySelector('[data-tool="move"]').addEventListener("click", () => selectTool("move"));
  document.querySelector('[data-tool="demolish"]').addEventListener("click", () => selectTool("demolish"));
}

function selectTool(toolKey) {
  selectedTool = toolKey;
  movingItem = null;
  document.querySelectorAll(".tool-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.tool === toolKey);
  });

  const iconEl = document.querySelector(".selected-icon");
  const nameEl = document.getElementById("selected-name");
  const metaEl = document.getElementById("selected-meta");
  if (toolKey === "move") {
    iconEl.textContent = "✋";
    nameEl.textContent = "Move Item";
    metaEl.textContent = "Click an item, then click an empty tile";
  } else if (toolKey === "demolish") {
    iconEl.textContent = "🗑️";
    nameEl.textContent = "Remove Item";
    metaEl.textContent = "Refunds 50% of item cost";
  } else if (CATALOG[toolKey]) {
    const item = CATALOG[toolKey];
    iconEl.textContent = item.icon;
    nameEl.textContent = item.name;
    const typeLabel = item.label || item.category.toUpperCase();
    metaEl.textContent = `${typeLabel} · $${item.cost} · +${item.appeal} Appeal`;
  }
}

function renderGrid() {
  const lvl = LEVELS[currentLevelIndex];
  const gridEl = document.getElementById("museum-grid");
  gridEl.style.gridTemplateColumns = `repeat(${lvl.cols}, 56px)`;
  gridEl.innerHTML = "";

  for (let r = 0; r < lvl.rows; r++) {
    for (let c = 0; c < lvl.cols; c++) {
      const cell = state.grid[r][c];
      const tile = document.createElement("div");
      tile.className = `tile ${cell.type}`;
      if (cell.type === "entrance") {
        tile.textContent = "🚪";
      } else if (cell.type === "display" && !cell.item) {
        tile.title = "Display Area (+25% Exhibit Appeal)";
      }
      if (cell.item) {
        const itemData = CATALOG[cell.item];
        tile.textContent = itemData.icon;
        if (cell.justPlaced) tile.classList.add("just-placed");
        if (itemData.subType) {
          tile.classList.add(`exhibit-${itemData.subType}`);
          tile.title = `${itemData.name} (${itemData.label}) — Click to inspect`;
        }
      }

      if (cell.litter) {
        const l = document.createElement("span");
        l.className = "litter-badge";
        l.textContent = "🧹";
        tile.appendChild(l);
      }

      if (cell.visitors > 0) {
        const v = document.createElement("span");
        v.className = "visitors-badge";
        const icon = cell.visitorIcon || "🧑";
        v.textContent = `${icon}${cell.visitors > 1 ? cell.visitors : ""}`;
        tile.appendChild(v);
      }

      if (state.manager && state.manager.r === r && state.manager.c === c) {
        const m = document.createElement("span");
        m.className = "manager-avatar" + (state.manager.walking ? " walking" : "");
        m.textContent = "🧑‍💼";
        tile.appendChild(m);
      }

      if (state.obstacles && state.obstacles.some((o) => o.r === r && o.c === c)) {
        const obs = document.createElement("span");
        obs.className = "obstacle-badge";
        obs.textContent = "🚧";
        obs.title = "Moving Maintenance Cart — Blocks placement while passing";
        tile.appendChild(obs);
      }

      if (movingItem && movingItem.r === r && movingItem.c === c) {
        tile.classList.add("moving-source");
      }

      tile.addEventListener("click", () => handleTileClick(r, c));
      gridEl.appendChild(tile);
    }
  }
}

function handleTileClick(r, c) {
  const cell = state.grid[r][c];
  if (cell.type === "wall" || cell.type === "entrance") return;
  if (state.obstacles && state.obstacles.some((o) => o.r === r && o.c === c)) {
    logEvent("🚧 Maintenance Cart is passing through—wait a moment to place here!");
    return;
  }

  if (cell.litter) {
    cell.litter = false;
    logEvent("Cleaned up litter.");
    renderGrid();
    return;
  }

  if (selectedTool === "move") {
    if (!movingItem) {
      if (cell.item) {
        movingItem = { key: cell.item, r, c };
        document.getElementById("selected-name").textContent = `Moving: ${CATALOG[cell.item].name}`;
        document.getElementById("selected-meta").textContent = "Click any empty floor or Display Area";
        renderGrid();
      }
    } else {
      if (cell.item) {
        logEvent("Cannot place here: tile is already occupied.");
        return;
      }
      state.grid[movingItem.r][movingItem.c].item = null;
      cell.item = movingItem.key;
      logEvent(`Moved ${CATALOG[movingItem.key].name}.`);
      movingItem = null;
      selectTool("move");
      renderGrid();
    }
    return;
  }

  if (selectedTool === "demolish") {
    if (cell.item) {
      const refund = Math.floor(CATALOG[cell.item].cost * 0.5);
      state.budget += refund;
      logEvent(`Removed ${CATALOG[cell.item].name} (+$${refund}).`);
      cell.item = null;
      renderGrid();
      updateHUD();
    }
    return;
  }

  const item = CATALOG[selectedTool];
  if (cell.item) {
    const placed = CATALOG[cell.item];
    if (placed.category === "exhibit") {
      state.satisfaction = Math.min(100, state.satisfaction + 1);
      logEvent(`🔍 [${placed.label}] ${placed.name}: ${placed.fact} (+1% Satisfaction)`);
      updateHUD();
    }
    return;
  }
  if (!item) return;

  if (state.budget < item.cost) {
    logEvent(`Not enough budget for ${item.name} ($${item.cost}).`);
    return;
  }

  state.budget -= item.cost;
  cell.item = selectedTool;
  cell.justPlaced = true;
  playPlaceSFX();
  setTimeout(() => { cell.justPlaced = false; }, 380);
  if (item.category === "exhibit") {
    const pts = cell.type === "display" ? 50 : 25;
    state.score += pts;
    logEvent(`Placed ${item.name} (-$${item.cost}, +${pts} pts).`);
  } else {
    logEvent(`Placed ${item.name} (-$${item.cost}).`);
  }
  evaluateArrangements();
  renderGrid();
  updateHUD();
}

function evaluateArrangements() {
  const lvl = LEVELS[currentLevelIndex];
  const subTypeCounts = {};
  let hospitalityFound = false;

  for (let r = 0; r < lvl.rows; r++) {
    for (let c = 0; c < lvl.cols; c++) {
      const key = state.grid[r][c].item;
      if (!key) continue;
      const item = CATALOG[key];
      if (item.category === "exhibit" && item.subType) {
        subTypeCounts[item.subType] = (subTypeCounts[item.subType] || 0) + 1;
        [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(([dr, dc]) => {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < lvl.rows && nc >= 0 && nc < lvl.cols) {
            const adj = state.grid[nr][nc].item;
            if (adj === "bench" || adj === "kiosk") hospitalityFound = true;
          }
        });
      }
    }
  }

  if (!state.bonusesEarned.themed && Object.values(subTypeCounts).some((n) => n >= 2)) {
    state.bonusesEarned.themed = true;
    state.budget += 150;
    state.score += 150;
    state.satisfaction = Math.min(100, state.satisfaction + 4);
    logEvent("🏆 Arrangement Bonus [Themed Gallery]: +$150, +150 pts & +4% Satisfaction!");
  }

  if (!state.bonusesEarned.variety && Object.keys(subTypeCounts).length >= 3) {
    state.bonusesEarned.variety = true;
    state.budget += 200;
    state.score += 200;
    state.satisfaction = Math.min(100, state.satisfaction + 5);
    logEvent("🏆 Arrangement Bonus [Curator's Variety]: +$200, +200 pts & +5% Satisfaction!");
  }

  if (!state.bonusesEarned.hospitality && hospitalityFound) {
    state.bonusesEarned.hospitality = true;
    state.budget += 100;
    state.score += 100;
    state.satisfaction = Math.min(100, state.satisfaction + 3);
    logEvent("🏆 Arrangement Bonus [Visitor Hospitality]: +$100, +100 pts & +3% Satisfaction!");
  }
}

function gameTick() {
  if (state.paused) return;
  const lvl = LEVELS[currentLevelIndex];
  if (lvl.duration !== null) {
    state.timeLeft--;
  }

  // Move patrolling obstacles continuously
  if (state.obstacles) {
    state.obstacles.forEach((o) => {
      const nc = o.c + o.dc;
      if (nc < o.minC || nc > o.maxC) {
        o.dc *= -1;
      }
      o.c += o.dc;
    });
  }

  // Spawn visitors with diverse characters
  if (Math.random() < lvl.spawnRate) {
    const icon = VISITOR_ICONS[Math.floor(Math.random() * VISITOR_ICONS.length)];
    state.visitors.push({
      r: state.entrance.r,
      c: state.entrance.c,
      icon,
      stepsLeft: 8 + Math.floor(Math.random() * 6),
    });
    state.budget += state.ticketPrice;
  }

  // Clear visitor counts on grid
  for (let r = 0; r < lvl.rows; r++) {
    for (let c = 0; c < lvl.cols; c++) {
      state.grid[r][c].visitors = 0;
      state.grid[r][c].visitorIcon = null;
    }
  }

  // Move visitors across exhibition areas (avoiding walls)
  const exhibitSpots = [];
  for (let r = 0; r < lvl.rows; r++) {
    for (let c = 0; c < lvl.cols; c++) {
      const itemKey = state.grid[r][c].item;
      if (itemKey && CATALOG[itemKey].category === "exhibit") {
        exhibitSpots.push({ r, c });
      }
    }
  }

  for (let i = state.visitors.length - 1; i >= 0; i--) {
    const v = state.visitors[i];
    if (!v.target && exhibitSpots.length > 0) {
      v.target = exhibitSpots[Math.floor(Math.random() * exhibitSpots.length)];
    }

    let dr = 0;
    let dc = 0;
    if (v.target) {
      dr = Math.sign(v.target.r - v.r);
      dc = Math.sign(v.target.c - v.c);
      if (v.r === v.target.r && v.c === v.target.c) {
        v.target = exhibitSpots.length > 0 ? exhibitSpots[Math.floor(Math.random() * exhibitSpots.length)] : null;
      }
    } else {
      dr = Math.floor(Math.random() * 3) - 1;
      dc = Math.floor(Math.random() * 3) - 1;
    }

    const nr = Math.max(0, Math.min(lvl.rows - 1, v.r + dr));
    const nc = Math.max(0, Math.min(lvl.cols - 1, v.c + dc));
    if (state.grid[nr][nc].type !== "wall") {
      v.r = nr;
      v.c = nc;
    } else {
      v.target = null;
    }
    v.stepsLeft--;

    const cell = state.grid[v.r][v.c];
    if (cell.item === "giftshop") {
      state.budget += 10;
    }
    if (cell.litter && Math.random() < 0.15) {
      logEvent("😟 Visitor: \"Ugh, there's litter on the floor!\"");
    } else if (cell.item && cell.type === "display" && CATALOG[cell.item].category === "exhibit" && Math.random() < 0.12) {
      logEvent(`😊 Visitor: "Loved the spotlighted ${CATALOG[cell.item].name}!"`);
    }

    if (v.stepsLeft <= 0) {
      state.visitors.splice(i, 1);
      state.visitorsServed++;
      state.score += 10;
    } else {
      cell.visitors++;
      cell.visitorIcon = v.icon;
    }
  }

  // Litter & Janitor logic
  let janitorCount = 0;
  let exhibitCount = 0;
  let totalAppeal = 0;
  let litterCount = 0;

  for (let r = 0; r < lvl.rows; r++) {
    for (let c = 0; c < lvl.cols; c++) {
      const cell = state.grid[r][c];
      if (cell.item === "janitor") janitorCount++;
      if (cell.item) {
        const bonus = cell.type === "display" && CATALOG[cell.item].category === "exhibit" ? 1.25 : 1;
        totalAppeal += CATALOG[cell.item].appeal * bonus;
        if (CATALOG[cell.item].category === "exhibit") exhibitCount++;
      }
      if (cell.litter) litterCount++;
    }
  }

  if (state.visitors.length > 0 && Math.random() < lvl.litterRate) {
    const rr = Math.floor(Math.random() * lvl.rows);
    const cc = Math.floor(Math.random() * lvl.cols);
    if (!(rr === state.entrance.r && cc === state.entrance.c)) {
      state.grid[rr][cc].litter = true;
    }
  }

  if (janitorCount > 0 && litterCount > 0) {
    for (let r = 0; r < lvl.rows && janitorCount > 0; r++) {
      for (let c = 0; c < lvl.cols && janitorCount > 0; c++) {
        if (state.grid[r][c].litter) {
          state.grid[r][c].litter = false;
          janitorCount--;
        }
      }
    }
  }

  // Calculate satisfaction based on arrangement, variety, cleanliness, and price
  let displayBonusCount = 0;
  let crowdedCount = 0;
  for (let r = 0; r < lvl.rows; r++) {
    for (let c = 0; c < lvl.cols; c++) {
      const cell = state.grid[r][c];
      if (cell.item && CATALOG[cell.item].category === "exhibit") {
        if (cell.type === "display") displayBonusCount++;
        // Check if exhibit is crowded (2+ adjacent exhibits)
        let adjExhibits = 0;
        [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(([dr, dc]) => {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < lvl.rows && nc >= 0 && nc < lvl.cols) {
            const adj = state.grid[nr][nc].item;
            if (adj && CATALOG[adj].category === "exhibit") adjExhibits++;
          }
        });
        if (adjExhibits >= 2) crowdedCount++;
      }
    }
  }

  const pricePenalty = Math.max(0, state.ticketPrice - 15) * 1.2;
  const priceBonus = state.ticketPrice <= 10 ? 5 : 0;
  const litterPenalty = litterCount * 4;
  const arrangementBonus = displayBonusCount * 3;
  const crowdPenalty = crowdedCount * 4;

  const targetSat = Math.max(
    10,
    Math.min(
      100,
      45 + totalAppeal * 0.6 + exhibitCount * 2 + arrangementBonus + priceBonus - pricePenalty - litterPenalty - crowdPenalty
    )
  );
  state.satisfaction = Math.round(state.satisfaction * 0.7 + targetSat * 0.3);

  // Update live Visitor Feedback
  const feedbackEl = document.querySelector("#visitor-feedback span");
  if (feedbackEl) {
    if (litterCount >= 3) {
      feedbackEl.textContent = '"Too much litter on the floor! Please hire a Janitor."';
    } else if (crowdedCount > 0) {
      feedbackEl.textContent = '"Some exhibits are crammed together—give them space!"';
    } else if (pricePenalty > 8) {
      feedbackEl.textContent = '"Tickets feel a bit pricey for this gallery."';
    } else if (displayBonusCount >= 2) {
      feedbackEl.textContent = '"The spotlighted Display Areas look amazing!"';
    } else if (exhibitCount === 0) {
      feedbackEl.textContent = '"We need more exhibits to see!"';
    } else {
      feedbackEl.textContent = '"Lovely museum layout—enjoying the tour!"';
    }
  }

  renderGrid();
  updateHUD();

  if (lvl.duration === null) {
    if (state.satisfaction >= lvl.targetSatisfaction && state.visitorsServed >= lvl.targetVisitors) {
      endLevel();
    }
  } else if (state.timeLeft <= 0) {
    endLevel();
  }
}

function updateHUD() {
  const lvl = LEVELS[currentLevelIndex];
  document.getElementById("hud-budget").textContent = `$${state.budget.toLocaleString()}`;
  document.getElementById("hud-satisfaction").textContent = `${state.satisfaction}%`;
  document.getElementById("hud-score").textContent = state.score.toLocaleString();
  document.getElementById("hud-visitors").textContent = `${state.visitorsServed} / ${lvl.targetVisitors}`;
  document.getElementById("hud-time").textContent = lvl.duration === null ? "No Limit" : `${state.timeLeft}s`;
}

function endLevel() {
  clearInterval(tickTimer);
  const lvl = LEVELS[currentLevelIndex];
  const won = state.satisfaction >= lvl.targetSatisfaction && state.visitorsServed >= lvl.targetVisitors;
  const satBonus = state.satisfaction >= 90 ? 500 : state.satisfaction >= 80 ? 250 : 0;
  const finalScore = state.score + satBonus;

  const modal = document.getElementById("modal");
  document.getElementById("modal-title").textContent = won ? "🎉 Level Complete!" : "⏳ Day Ended";
  document.getElementById("modal-body").textContent = won
    ? `Great job! Satisfaction: ${state.satisfaction}% · Visitors: ${state.visitorsServed} · Final Score: ${finalScore.toLocaleString()} pts${satBonus ? ` (includes +${satBonus} Satisfaction Bonus!)` : ""}`
    : `Satisfaction: ${state.satisfaction}% (goal: ${lvl.targetSatisfaction}%) · Visitors: ${state.visitorsServed} (goal: ${lvl.targetVisitors}) · Final Score: ${finalScore.toLocaleString()} pts`;

  const nextBtn = document.getElementById("modal-next");
  nextBtn.style.display = won && currentLevelIndex < LEVELS.length - 1 ? "inline-block" : "none";
  modal.classList.remove("hidden");
}

function logEvent(msg) {
  const ul = document.getElementById("event-log");
  const li = document.createElement("li");
  li.textContent = msg;
  ul.prepend(li);
  if (ul.children.length > 25) ul.removeChild(ul.lastChild);
}

document.getElementById("ticket-slider").addEventListener("input", (e) => {
  state.ticketPrice = Number(e.target.value);
  document.getElementById("ticket-value").textContent = `$${state.ticketPrice}`;
});

document.getElementById("btn-pause").addEventListener("click", () => {
  state.paused = !state.paused;
  document.getElementById("btn-pause").textContent = state.paused ? "▶ Resume" : "⏸ Pause";
});

document.getElementById("btn-restart").addEventListener("click", () => initLevel(currentLevelIndex));
document.getElementById("modal-retry").addEventListener("click", () => initLevel(currentLevelIndex));
document.getElementById("modal-next").addEventListener("click", () => initLevel(currentLevelIndex + 1));

// Main Menu Navigation
const mainMenu = document.getElementById("main-menu");
const menuHome = document.getElementById("menu-home");
const menuLevelSelect = document.getElementById("menu-level-select");
const menuInstructions = document.getElementById("menu-instructions-panel");
const menuExit = document.getElementById("menu-exit-panel");

function showMenuPanel(panel) {
  [menuHome, menuLevelSelect, menuInstructions, menuExit].forEach((p) => p.classList.add("hidden"));
  panel.classList.remove("hidden");
}

function startGameAtLevel(index) {
  mainMenu.classList.add("hidden");
  initLevel(index);
}

document.getElementById("menu-play").addEventListener("click", () => startGameAtLevel(0));
document.getElementById("menu-levels").addEventListener("click", () => showMenuPanel(menuLevelSelect));
document.getElementById("menu-instructions").addEventListener("click", () => showMenuPanel(menuInstructions));
document.getElementById("menu-exit").addEventListener("click", () => showMenuPanel(menuExit));

document.querySelectorAll("[data-level]").forEach((btn) => {
  btn.addEventListener("click", () => startGameAtLevel(Number(btn.dataset.level)));
});

document.querySelectorAll(".back-to-menu").forEach((btn) => {
  btn.addEventListener("click", () => showMenuPanel(menuHome));
});

document.getElementById("btn-menu").addEventListener("click", () => {
  if (tickTimer) clearInterval(tickTimer);
  showMenuPanel(menuHome);
  mainMenu.classList.remove("hidden");
});

function moveManager(dr, dc) {
  if (!state.manager || state.paused || !mainMenu.classList.contains("hidden")) return;
  const lvl = LEVELS[currentLevelIndex];
  const nr = state.manager.r + dr;
  const nc = state.manager.c + dc;
  if (nr < 0 || nr >= lvl.rows || nc < 0 || nc >= lvl.cols) return;
  if (state.grid[nr][nc].type === "wall") return;

  state.manager.r = nr;
  state.manager.c = nc;
  state.manager.walking = true;

  if (state.grid[nr][nc].litter) {
    state.grid[nr][nc].litter = false;
    logEvent("Manager cleaned up litter!");
  }

  renderGrid();
  setTimeout(() => {
    if (state.manager) state.manager.walking = false;
  }, 260);
}

document.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  if (key === "arrowup" || key === "w") {
    e.preventDefault();
    moveManager(-1, 0);
  } else if (key === "arrowdown" || key === "s") {
    e.preventDefault();
    moveManager(1, 0);
  } else if (key === "arrowleft" || key === "a") {
    e.preventDefault();
    moveManager(0, -1);
  } else if (key === "arrowright" || key === "d") {
    e.preventDefault();
    moveManager(0, 1);
  } else if (key === " " || key === "e") {
    if (!mainMenu.classList.contains("hidden")) return;
    e.preventDefault();
    if (state.manager) handleTileClick(state.manager.r, state.manager.c);
  }
});

document.querySelectorAll("[data-move]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const [dr, dc] = btn.dataset.move.split(",").map(Number);
    moveManager(dr, dc);
  });
});

document.getElementById("btn-manager-place").addEventListener("click", () => {
  if (state.manager) handleTileClick(state.manager.r, state.manager.c);
});

// Web Audio API Sound Effects & Ambient Background Music
let audioCtx = null;
let musicEnabled = true;
let musicInterval = null;

function ensureAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") audioCtx.resume();
}

function playTone(freq, duration = 0.1, type = "sine", vol = 0.08) {
  if (!musicEnabled) return;
  ensureAudio();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(vol, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

function playClickSFX() {
  playTone(520, 0.06, "triangle", 0.06);
}

function playPlaceSFX() {
  playTone(440, 0.09, "sine", 0.09);
  setTimeout(() => playTone(660, 0.14, "sine", 0.08), 60);
}

function startBackgroundMusic() {
  if (musicInterval) return;
  const notes = [261.63, 329.63, 392.0, 493.88, 392.0, 329.63];
  let step = 0;
  musicInterval = setInterval(() => {
    if (musicEnabled && mainMenu.classList.contains("hidden") && !state.paused) {
      playTone(notes[step % notes.length], 0.45, "sine", 0.025);
      step++;
    }
  }, 650);
}

document.getElementById("btn-music").addEventListener("click", (e) => {
  musicEnabled = !musicEnabled;
  e.target.textContent = musicEnabled ? "🔊 Music: On" : "🔇 Music: Off";
  if (musicEnabled) playClickSFX();
});

document.addEventListener("click", (e) => {
  if (e.target.closest("button") && e.target.id !== "btn-music") {
    playClickSFX();
  }
});

buildToolButtons();
selectTool(selectedTool);
startBackgroundMusic();
