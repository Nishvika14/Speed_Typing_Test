const textEl = document.getElementById("text");
const inputEl = document.getElementById("input");
const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const resetBtnEle = document.getElementById("resetBtn");
const progressBar = document.getElementById("progressBar");
const stats = document.getElementById("stats");
const timeEl = document.getElementById("time");
const wpmEl = document.getElementById("wpm");
const accEl = document.getElementById("accuracy");
const countdownEl = document.getElementById("countdown");
let typingTimeEle = document.getElementById("timer");

let counterVal = 0;
let startTime, timer;
let currentText = "";
let typetimeid;

function startCountdown() {
    let counter = 3;
    countdownEl.textContent = counter;
    const interval = setInterval(() => {
        counter--;
        if (counter > 0) {
            countdownEl.textContent = counter;
        } else {
            clearInterval(interval);
            countdownEl.textContent = "Go!";
            setTimeout(() => (countdownEl.textContent = ""), 1000);
            startGame();
        }
    }, 1000);
}

function startGame() {
    typingTimeEle.textContent = counterVal;
    inputEl.value = "";
    stats.classList.add("d-none");
    restartBtn.classList.add("d-none");
    startBtn.classList.add("d-none");
    resetBtnEle.classList.remove("d-none");
    progressBar.style.width = "0%";
    typetimeid = setInterval(function() {
        counterVal = counterVal + 1;
        typingTimeEle.textContent = counterVal;
    }, 1000);

    let options = {
        method: "GET",
    };
    let url = "https://apis.ccbp.in/random-quote";
    fetch(url, options)
        .then(function(response) {
            return response.json();
        })
        .then(function(jsonData) {
            let displayText = jsonData.content;
            currentText = displayText;
            textEl.innerHTML = currentText.split("").map(ch => `<span>${ch}</span>`).join("");
        })

    inputEl.disabled = false;
    inputEl.focus();

    startTime = null;
    clearInterval(timer);

    inputEl.addEventListener("input", handleTyping);
}

function normalizeChar(ch) {
    if (ch == null) return ch;
    
    ch = String(ch);
    return ch
        .replace(/[\u2018\u2019\u201A\u201B\u2032]/g, "'") 
        .replace(/[\u201C\u201D\u201E\u201F\u2033]/g, '"') 
        .replace(/\u00A0/g, ' ') 
    ;
}

function handleTyping() {
    const typedText = inputEl.value;
    const characters = textEl.querySelectorAll("span");

    if (!startTime) {
        startTime = new Date();
        timer = setInterval(updateTime, 1000);
    }

    let correctChars = 0;
    characters.forEach((ch, i) => {
        const typedCharRaw = typedText[i];
        const spanCharRaw = ch.textContent;

        const typedChar = normalizeChar(typedCharRaw);
        const spanChar = normalizeChar(spanCharRaw);

        if (typedCharRaw == null) {
            ch.classList.remove("correct", "incorrect");
        } else if (typedChar === spanChar) {
            ch.classList.add("correct");
            ch.classList.remove("incorrect");
            correctChars++;
        } else {
            ch.classList.add("incorrect");
            ch.classList.remove("correct");
        }
    });

    const progress = Math.max(0, Math.min(100, (typedText.length / currentText.length) * 100));
    progressBar.style.width = `${progress}%`;

    let accuracy = 0;
    if (typedText.length > 0) {
        accuracy = Math.round((correctChars / typedText.length) * 100);
    }
    accEl.textContent = accuracy;

    if (typedText.length >= currentText.length) {
        let resultContEle = document.getElementById("Results");
        resultContEle.classList.remove("d-none");
        clearInterval(timer);
        clearInterval(typetimeid);
        showResults(correctChars);
        inputEl.disabled = true;
    }
}


function updateTime() {
    let elapsed = Math.floor((new Date() - startTime) / 1000);
    timeEl.textContent = counterVal;
}

function showResults(correctChars) {
    let elapsed = Math.floor((new Date() - startTime) / 1000);
    let words = currentText.split(" ").length;
    let wpm = Math.round((words / elapsed) * 60);

    let accuracy = Math.round((correctChars / currentText.length) * 100);

    timeEl.textContent = counterVal;
    wpmEl.textContent = wpm;
    accEl.textContent = accuracy;

    stats.classList.remove("d-none");
    restartBtn.classList.remove("d-none");
    resetBtnEle.classList.add("d-none");

    document.body.style.background = "linear-gradient(135deg, #111, #222, #000)";
}

resetBtnEle.addEventListener("click", function() {
    counterVal = 0;
    clearInterval(typetimeid);
    startGame();
});
startBtn.addEventListener("click", () => startCountdown());
restartBtn.addEventListener("click", function() {
    counterVal = 0;
    clearInterval(typetimeid);
    startGame();
});