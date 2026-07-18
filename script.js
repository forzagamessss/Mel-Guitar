document.addEventListener("DOMContentLoaded", () => {
    const splashScreen = document.getElementById("splash-screen");
    const startButton = document.getElementById("splash-start-btn");
    const mainApp = document.getElementById("main-app");
    const settingsButton = document.getElementById("settings-btn");
    const settingsDialog = document.getElementById("settings-dialog");
    const closeSettingsButton = document.getElementById("close-settings");
    const volumeSlider = document.getElementById("volume-slider");
    const volumeValue = document.getElementById("volume-value");
    const hapticsSwitch = document.getElementById("haptics-switch");
    const showChordsSwitch = document.getElementById("show-chords-switch");
    const chordSection = document.querySelector(".chord-section");
    const chordLabel = document.getElementById("current-chord-label");
    const neck = document.querySelector(".guitar-neck");

    let masterVolume = 1;
    let vibrationEnabled = true;
    let currentChord = "Open";
    let lastTouched = null;

    const chords = {
        Open: [0, 0, 0, 0, 0, 0],
        C: [0, 3, 2, 0, 1, 0],
        D: [0, 0, 0, 2, 3, 2],
        Dm: [0, 0, 0, 2, 3, 1],
        E: [0, 2, 2, 1, 0, 0],
        Em: [0, 2, 2, 0, 0, 0],
        F: [1, 3, 3, 2, 1, 1],
        G: [3, 2, 0, 0, 0, 3],
        Am: [0, 0, 2, 2, 1, 0],
        H7: [0, 2, 1, 2, 0, 2]
    };

    const chordNames = {
        Open: "Открытый строй", C: "До мажор", D: "Ре мажор", Dm: "Ре минор",
        E: "Ми мажор", Em: "Ми минор", F: "Фа мажор", G: "Соль мажор",
        Am: "Ля минор", H7: "Си септаккорд"
    };

    const sounds = {};
    for (let stringNumber = 1; stringNumber <= 6; stringNumber += 1) {
        sounds[stringNumber] = new Audio(`struns/${stringNumber}.mp3`);
        sounds[stringNumber].preload = "auto";
    }

    function playString(stringNumber, playbackRate) {
        const source = sounds[stringNumber];
        if (!source) return;
        const audio = source.cloneNode();
        audio.volume = masterVolume;
        audio.playbackRate = playbackRate;
        audio.preservesPitch = false;
        if ("mozPreservesPitch" in audio) audio.mozPreservesPitch = false;
        audio.play().catch(() => {});
    }

    function vibrate() {
        if (vibrationEnabled && navigator.vibrate) navigator.vibrate(12);
    }

    function triggerString(container) {
        const stringNumber = Number(container.dataset.string);
        const fret = chords[currentChord][6 - stringNumber];
        const playbackRate = fret ? Math.pow(2, fret / 12) : 1;
        const string = container.querySelector(".string");

        playString(stringNumber, playbackRate);
        vibrate();
        container.classList.remove("active");
        string.classList.remove("vibrating");
        void container.offsetWidth;
        container.classList.add("active");
        string.classList.add("vibrating");
        window.setTimeout(() => container.classList.remove("active"), 430);
        window.setTimeout(() => string.classList.remove("vibrating"), 480);
    }

    function closeSettings() {
        settingsDialog.classList.add("closing");
        window.setTimeout(() => {
            settingsDialog.classList.add("hidden");
            settingsDialog.classList.remove("closing");
        }, 220);
    }

    startButton.addEventListener("click", () => {
        splashScreen.classList.add("leaving");
        window.setTimeout(() => {
            splashScreen.classList.add("hidden");
            mainApp.classList.remove("hidden");
            mainApp.classList.add("entering");
        }, 480);
    });

    settingsButton.addEventListener("click", () => settingsDialog.classList.remove("hidden"));
    closeSettingsButton.addEventListener("click", closeSettings);
    settingsDialog.addEventListener("click", event => {
        if (event.target === settingsDialog) closeSettings();
    });

    volumeSlider.addEventListener("input", event => {
        masterVolume = Number(event.target.value) / 100;
        volumeValue.textContent = `${event.target.value}%`;
    });

    hapticsSwitch.addEventListener("change", event => {
        vibrationEnabled = event.target.checked;
    });

    showChordsSwitch.addEventListener("change", event => {
        chordSection.classList.toggle("collapsed", !event.target.checked);
    });

    document.querySelectorAll(".wood-swatch").forEach(button => {
        button.addEventListener("click", () => {
            const palettes = {
                brown: ["#6f3d23", "#3f2115", "#1d0e09"],
                black: ["#393634", "#23211f", "#0c0b0a"],
                light: ["#c18a51", "#9a6638", "#5c361d"],
                melstroy: ["#6f3d23", "#3f2115", "#1d0e09"]
            };
            const [light, mid, dark] = palettes[button.dataset.color];
            document.documentElement.style.setProperty("--neck-light", light);
            document.documentElement.style.setProperty("--neck-mid", mid);
            document.documentElement.style.setProperty("--neck-dark", dark);
            neck.classList.toggle("melstroy-theme", button.dataset.color === "melstroy");
            document.querySelectorAll(".wood-swatch").forEach(item => item.classList.remove("active"));
            button.classList.add("active");
            vibrate();
        });
    });

    document.querySelectorAll(".md3-chip").forEach(chip => {
        chip.addEventListener("click", () => {
            document.querySelectorAll(".md3-chip").forEach(item => item.classList.remove("active"));
            chip.classList.add("active");
            currentChord = chip.dataset.chord;
            chordLabel.textContent = chordNames[currentChord];
            vibrate();
        });
    });

    document.querySelectorAll(".string-container").forEach(container => {
        container.addEventListener("pointerdown", event => {
            event.preventDefault();
            lastTouched = container;
            triggerString(container);
        });
        container.addEventListener("pointerenter", event => {
            if (event.buttons === 1 && container !== lastTouched) {
                lastTouched = container;
                triggerString(container);
            }
        });
    });

    neck.addEventListener("pointermove", event => {
        if (event.pointerType !== "touch" || !event.buttons) return;
        const target = document.elementFromPoint(event.clientX, event.clientY);
        const container = target?.closest(".string-container");
        if (container && container !== lastTouched) {
            lastTouched = container;
            triggerString(container);
        }
    });
    window.addEventListener("pointerup", () => { lastTouched = null; });
    window.addEventListener("pointercancel", () => { lastTouched = null; });
});
