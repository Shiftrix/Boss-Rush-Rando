console.log("app.js loaded")

const slots = document.querySelectorAll(".slot");
const games = [...new Set(bosses.map(b => b.game))];
const button = document.getElementById("roll");
const filterToggle = document.getElementById("filter-toggle");
const filterPanel = document.getElementById("filter-panel");

const SPIN_MS = 25;
const FIRST_LAND = 1300;
const LAND_DELAY = 850;

filterToggle.addEventListener("click", () => {
    filterPanel.classList.toggle("hidden");
});

document.getElementById("select-all").addEventListener("click", () => {
    document.querySelectorAll(".game-filter").forEach(cb => cb.checked = true);
});

document.getElementById("deselect-all").addEventListener("click", () => {
    document.querySelectorAll(".game-filter").forEach(cb => cb.checked = false);
});

const filterList = document.getElementById("filter-list");
games.forEach(game => {
    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.value = game;
    checkbox.checked = true;
    checkbox.className = "game-filter";
    label.appendChild(checkbox);
    label.appendChild(document.createTextNode(game));
    filterList.appendChild(label);
});

function renderSlot(slot, boss) {
    slot.innerHTML = `
        <img src="${boss.img}" alt="${boss.name}">
        <p class="boss">${boss.name}</p>
        <p class="game">${boss.game}</p>
    `;
}

function getActiveBosses() {
    const checked = [...document.querySelectorAll(".game-filter")]
        .filter(cb => cb.checked)
        .map(cb => cb.value);
    return bosses.filter(boss => checked.includes(boss.game));
}

function pickFive() {
    const pool = [...getActiveBosses()];
    const picked = [];
    for (let i = 0; i < 5; i++) {
        const idx = Math.floor(Math.random() * pool.length);
        picked.push(pool.splice(idx, 1)[0]);
    }
    return picked;
}



function roll() {
    const active = getActiveBosses();
    if (active.length === 0) return;

    button.disabled = true;
    const picked = pickFive();

    slots.forEach((slot, i) => {
        const spinTimer = setInterval(() => {
            const randomBoss = active[Math.floor(Math.random() * active.length)];
            renderSlot(slot, randomBoss);
        }, SPIN_MS);

        setTimeout(() => {
            clearInterval(spinTimer);
            renderSlot(slot, picked[i]);
            if (i === slots.length - 1) button.disabled = false;
        }, FIRST_LAND + i * LAND_DELAY);
    });
}

button.addEventListener("click", roll);