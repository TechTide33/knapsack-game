let items = [];
let backpack = [];
let capacity = 0;
let usedCapacity = 0;
let lastAction = null;
let level = "";

/* Navigation */
function goToLevels() {
  document.getElementById("rulesScreen").classList.remove("active");
  document.getElementById("levelScreen").classList.add("active");
}

function startGame(selectedLevel) {
  level = selectedLevel;
  document.getElementById("levelScreen").classList.remove("active");
  const gameScreen = document.getElementById("gameScreen");
  gameScreen.classList.add("active");
  gameScreen.className = "screen active " + level;
  document.getElementById("levelTitle").innerText =
    level === "forest" ? "🌳 Forest Expedition" :
    level === "cave" ? "🕳️ Cave Expedition" :
    "🌋 Volcano Expedition";
  setupLevel(level);
}

/* Setup items */
function setupLevel(level) {
  if (level === "forest") {
    capacity = 15;
    items = [
      { name: "Golden Idol", value: 10, weight: 5 },
      { name: "Emerald Leaf", value: 7, weight: 3 },
      { name: "Ancient Coin", value: 5, weight: 2 },
      { name: "Crystal Fruit", value: 8, weight: 4 },
      { name: "Sacred Stone", value: 6, weight: 3 },
      { name: "Wooden Totem", value: 4, weight: 2 }
    ];
  } else if (level === "cave") {
    capacity = 20;
    items = [
      { name: "Diamond Skull", value: 15, weight: 6 },
      { name: "Ruby Shard", value: 9, weight: 4 },
      { name: "Silver Dagger", value: 8, weight: 3 },
      { name: "Mystic Lamp", value: 12, weight: 7 },
      { name: "Ancient Scroll", value: 7, weight: 2 },
      { name: "Bronze Shield", value: 10, weight: 5 },
      { name: "Jeweled Crown", value: 11, weight: 5 },
      { name: "Moonstone Amulet", value: 13, weight: 6 }
    ];
  } else {
    capacity = 25;
    items = [
      { name: "Lava Gem", value: 18, weight: 9 },
      { name: "Phoenix Feather", value: 20, weight: 8 },
      { name: "Molten Crown", value: 15, weight: 6 },
      { name: "Obsidian Orb", value: 10, weight: 5 },
      { name: "Fire Crystal", value: 12, weight: 7 },
      { name: "Dragon Scale", value: 14, weight: 6 },
      { name: "Burning Sword", value: 16, weight: 7 },
      { name: "Volcanic Relic", value: 19, weight: 8 },
      { name: "Ashen Ring", value: 9, weight: 3 },
      { name: "Inferno Gem", value: 17, weight: 7 }
    ];
  }
  backpack = [];
  usedCapacity = 0;
  lastAction = null;
  renderItems();
  updateCapacityInfo();
  document.getElementById("backpack").innerHTML = "";
}

/* Render */
function renderItems() {
  const container = document.getElementById("itemsContainer");
  container.innerHTML = "";
  items.forEach((item, index) => {
    const div = document.createElement("div");
    div.className = "item";
    div.innerText = `${item.name}\n💰 ${item.value} | ⚖️ ${item.weight}`;
    div.onclick = () => addItem(index);
    container.appendChild(div);
  });
}

/* Add item */
function addItem(index) {
  const item = items[index];
  if (backpack.includes(item)) {
    alert("You already picked this item!");
    return;
  }
  if (usedCapacity + item.weight <= capacity) {
    backpack.push(item);
    usedCapacity += item.weight;
    lastAction = { type: "add", item: item };
    animateItem(item);
    updateCapacityInfo();
  } else {
    alert("Backpack too heavy!");
  }
}

/* Animate */
function animateItem(item) {
  const bp = document.getElementById("backpack");
  const div = document.createElement("div");
  div.className = "item";
  div.innerText = `${item.name}`;
  bp.appendChild(div);
}

/* Info */
function updateCapacityInfo() {
  document.getElementById("capacityInfo").innerText =
    `Capacity Used: ${usedCapacity} / ${capacity}`;
}

/* Undo */
function undoLast() {
  if (lastAction && lastAction.type === "add") {
    const item = lastAction.item;
    backpack = backpack.filter(i => i !== item);
    usedCapacity -= item.weight;
    lastAction = null;
    const bp = document.getElementById("backpack");
    bp.removeChild(bp.lastChild);
    updateCapacityInfo();
  }
}

/* Restart */
function restartGame() {
  setupLevel(level);
}

/* Finish */
function finishGame() {
  document.getElementById("gameScreen").classList.remove("active");
  document.getElementById("resultScreen").classList.add("active");

  const playerValue = backpack.reduce((sum, i) => sum + i.value, 0);
  const playerWeight = backpack.reduce((sum, i) => sum + i.weight, 0);

  const { maxValue, chosenItems } = knapsack(items, capacity);
  const optWeight = chosenItems.reduce((sum, i) => sum + i.weight, 0);

  document.getElementById("playerResult").innerHTML =
    `<div style="background:rgba(255,255,255,0.1);padding:10px;border-radius:8px;margin:10px;">
      <h3>Your Picks 🎒</h3>
      <p><b>Items:</b> ${backpack.map(i => i.name).join(", ") || "None"}</p>
      <p><b>Total Value:</b> ${playerValue} | <b>Total Weight:</b> ${playerWeight}</p>
    </div>`;

  document.getElementById("optimalResult").innerHTML =
    `<div style="background:rgba(255,255,255,0.1);padding:10px;border-radius:8px;margin:10px;">
      <h3>Optimal Solution 🏆</h3>
      <p><b>Items:</b> ${chosenItems.map(i => i.name).join(", ")}</p>
      <p><b>Total Value:</b> ${maxValue} | <b>Total Weight:</b> ${optWeight}</p>
    </div>`;
}

/* Restart All */
function restartAll() {
  document.getElementById("resultScreen").classList.remove("active");
  document.getElementById("rulesScreen").classList.add("active");
}

/* DP Algorithm with reconstruction */
function knapsack(items, capacity) {
  const n = items.length;
  const dp = Array(n+1).fill(null).map(() => Array(capacity+1).fill(0));

  for (let i=1;i<=n;i++) {
    for (let w=1;w<=capacity;w++) {
      if (items[i-1].weight <= w) {
        dp[i][w] = Math.max(
          items[i-1].value + dp[i-1][w-items[i-1].weight],
          dp[i-1][w]
        );
      } else {
        dp[i][w] = dp[i-1][w];
      }
    }
  }

  // Reconstruct chosen items
  let w = capacity;
  let chosenItems = [];
  for (let i=n;i>0;i--) {
    if (dp[i][w] !== dp[i-1][w]) {
      chosenItems.push(items[i-1]);
      w -= items[i-1].weight;
    }
  }

  return { maxValue: dp[n][capacity], chosenItems };
}
