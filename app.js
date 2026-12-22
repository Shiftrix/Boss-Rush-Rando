console.log("app.js loaded")

const slots = document.querySelectorAll(".slot");
const games = [...new Set(bosses.map(b => b.game))];
const button = document.getElementById("roll");
const filterToggle = document.getElementById("filter-toggle");
const filterPanel = document.getElementById("filter-panel");
const onePerGameToggle = document.getElementById("one-per-game");

const SPIN_MS = 25;
const FIRST_LAND = 1300;
const LAND_DELAY = 850;

filterToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    filterPanel.classList.toggle("hidden");
});

slots.forEach(slot => {
    slot.addEventListener("click", () => {
        slot.classList.toggle("done");
    })
})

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

function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

function pickFive() {
    const active = getActiveBosses();
    const onePerGame = document.getElementById("one-per-game").checked;

    if (onePerGame) {
        // Group active bosses by game
        const byGame = new Map();
        active.forEach(boss => {
            if (!byGame.has(boss.game)) byGame.set(boss.game, []);
            byGame.get(boss.game).push(boss);
        });

        const games = shuffle([...byGame.keys()]);
        const picked = [];

        // Pick one boss per game, up to 5 games
        for (const game of games) {
            if (picked.length >= 5) break;
            const pool = byGame.get(game);
            picked.push(pool[Math.floor(Math.random() * pool.length)]);
        }

        // If fewer than 5 games, top up with unique remaining bosses
        while (picked.length < 5) {
            const remaining = active.filter(b => !picked.includes(b));
            if (remaining.length === 0) break;
            picked.push(remaining[Math.floor(Math.random() * remaining.length)]);
        }

        return picked;
    }

    // Normal mode
    const pool = [...active];
    const picked = [];
    const count = Math.min(5, pool.length);
    for (let i = 0; i < count; i++) {
        const idx = Math.floor(Math.random() * pool.length);
        picked.push(pool.splice(idx, 1)[0]);
    }
    return picked;
}


function roll() {
    slots.forEach(slot => slot.classList.remove("done"));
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
            if (picked[i]) {
                renderSlot(slot, picked[i]);
            } else {
                slot.innerHTML = '<p class ="empty">Not enough bosses</p>';
            }
            if (i === slots.length - 1) button.disabled = false;
        }, FIRST_LAND + i * LAND_DELAY);
    });
}



button.addEventListener("click", roll);