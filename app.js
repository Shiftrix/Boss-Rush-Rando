console.log("app.js loaded")

const slots = document.querySelectorAll(".slot");
const button = document.getElementById("roll");

const SPIN_MS = 25;
const FIRST_LAND = 1300;
const LAND_DELAY = 850;

function renderSlot(slot, boss) {
    slot.innerHTML = `
        <img src="${boss.img}" alt="${boss.name}">
        <p class="boss">${boss.name}</p>
        <p class="game">${boss.game}</p>
    `;
}

function pickFive() {
    const pool = [...bosses];
    const picked = [];
    for (let i = 0; i < 5; i++) {
        const idx = Math.floor(Math.random() * pool.length);
        picked.push(pool.splice(idx, 1)[0]);
    }
    return picked;
}

function roll() {
    button.disabled = true;
    const picked = pickFive();
    slots.forEach((slot, i) => {
        const spinTimer = setInterval(() => {
            const randomBoss = bosses[Math.floor(Math.random() * bosses.length)];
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