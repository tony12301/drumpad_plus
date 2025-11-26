const drumPads = document.querySelectorAll('.drum-pad');
let currentSound = null;

// --- Web Audio API 初始化 ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

// 音量節點
const gainNode = audioCtx.createGain();
gainNode.gain.value = 0.8;

// EQ 節點（低、中、高頻）
const bassEQ = audioCtx.createBiquadFilter();
bassEQ.type = 'lowshelf';
bassEQ.frequency.value = 100;

const midEQ = audioCtx.createBiquadFilter();
midEQ.type = 'peaking';
midEQ.frequency.value = 1000;

const trebleEQ = audioCtx.createBiquadFilter();
trebleEQ.type = 'highshelf';
trebleEQ.frequency.value = 3000;

// 連接節點 (音源 → EQs → Volume → Speaker)
bassEQ.connect(midEQ);
midEQ.connect(trebleEQ);
trebleEQ.connect(gainNode);
gainNode.connect(audioCtx.destination);

// 預設音效
const defaultEffects = {
    '1': 'soundeffect/vouge.mp3',
    '2': 'soundeffect/AmongUs.mp3',
    '3': 'soundeffect/china.mp3',
    '4': 'soundeffect/MarioH.mp3',
    '5': 'soundeffect/ThePriceisRight.mp3',
    '6': 'soundeffect/PartyHorn.mp3',
    '7': 'soundeffect/wsagihuh.mp3',
    '8': 'soundeffect/talkaboutwhat.mp3',
    '9': 'soundeffect/whyusoundsobig.mp3',
    '0': 'soundeffect/whyusoundsobigT.mp3',
    'q': 'soundeffect/blow.mp3',
    'w': 'soundeffect/gay.mp3',
};

// 當前音效（可被覆蓋）
let currentEffects = { ...defaultEffects };

// 使用者選擇上傳音效
document.querySelectorAll(".upload-effect").forEach(input => {
    input.addEventListener("change", (e) => {
        const key = e.target.closest(".effect-row").dataset.key;
        const file = e.target.files[0];
        if (!file) return;

        // 建立 blob URL
        const blobURL = URL.createObjectURL(file);

        // 覆蓋音效
        currentEffects[key] = blobURL;

        console.log(`Pad ${key} 使用自訂音效: ${file.name}`);
    });
});
const sounds = currentEffects;

// 播放音效
function playSound(key) {
    const url = sounds[key];
    if (!url) return;

    if (currentSound) {
        currentSound.stop();
    }

    // 建立音源
    const sound = audioCtx.createBufferSource();

    fetch(url)
        .then(res => res.arrayBuffer())
        .then(buffer => audioCtx.decodeAudioData(buffer))
        .then(decoded => {
            sound.buffer = decoded;
            sound.connect(bassEQ);
            sound.start(0);
            currentSound = sound;
        });
}

// --- 點擊事件 ---
drumPads.forEach(pad => {
    pad.addEventListener('click', () => {
        const key = pad.getAttribute('data-key');
        playSound(key);

        pad.classList.add('active');
        setTimeout(() => pad.classList.remove('active'), 500);
    });
});

// --- 鍵盤事件 ---
document.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    const pad = document.querySelector(`[data-key="${key}"]`);
    if (pad && !e.repeat) pad.click();
});

document.addEventListener('keyup', (e) => {
    const pad = document.querySelector(`[data-key="${e.key.toLowerCase()}"]`);
    if (pad) pad.classList.remove('active');
});

// --- 音量控制 ---
document.getElementById('volume').addEventListener('input', (e) => {
    gainNode.gain.value = e.target.value;
});

// --- EQ 控制 ---
document.getElementById('bass').addEventListener('input', (e) => {
    bassEQ.gain.value = e.target.value;
});

document.getElementById('mid').addEventListener('input', (e) => {
    midEQ.gain.value = e.target.value;
});

document.getElementById('treble').addEventListener('input', (e) => {
    trebleEQ.gain.value = e.target.value;
});



//   匯入音樂的音軌系統

let trackABuffer = null;
let trackBBuffer = null;

let trackASource = null;
let trackBSource = null;

// 播放軌道 A
function playTrackA() {
    if (trackABuffer) {
        if (trackASource) trackASource.stop();

        trackASource = audioCtx.createBufferSource();
        trackASource.buffer = trackABuffer;

        trackASource.playbackRate.value = document.getElementById("speedA").value;
        
        trackASource.connect(analyserA);
        trackASource.connect(bassEQ);
        trackASource.start(0);
    }
}

// 播放軌道 B
function playTrackB() {
    if (trackBBuffer) {
        if (trackBSource) trackBSource.stop();

        trackBSource = audioCtx.createBufferSource();
        trackBSource.buffer = trackBBuffer;

        trackBSource.playbackRate.value = document.getElementById("speedB").value;

        trackBSource.connect(analyserB);
        trackBSource.connect(bassEQ);
        trackBSource.start(0);
    }
}

// 暫停（其實是 stop）
function pauseTrackA() {
    if (trackASource) trackASource.stop();
}

function pauseTrackB() {
    if (trackBSource) trackBSource.stop();
}

// 匯入檔案並 decode
function loadTrack(file, callback) {
    const reader = new FileReader();
    reader.onload = function (e) {
        audioCtx.decodeAudioData(e.target.result, decoded => {
            callback(decoded);
        });
    };
    reader.readAsArrayBuffer(file);
}

// 監聽匯入
document.getElementById("trackAFile").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) loadTrack(file, (decoded) => trackABuffer = decoded);
});

document.getElementById("trackBFile").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) loadTrack(file, (decoded) => trackBBuffer = decoded);
});

// 播放 / 暫停按鈕
document.getElementById("playA").addEventListener("click", playTrackA);
document.getElementById("pauseA").addEventListener("click", pauseTrackA);

document.getElementById("playB").addEventListener("click", playTrackB);
document.getElementById("pauseB").addEventListener("click", pauseTrackB);

// 速度調整
document.getElementById("speedA").addEventListener("input", (e) => {
    if (trackASource) trackASource.playbackRate.value = e.target.value;
});

document.getElementById("speedB").addEventListener("input", (e) => {
    if (trackBSource) trackBSource.playbackRate.value = e.target.value;
});
// == 視覺化解析器 ==
const analyserA = audioCtx.createAnalyser();
const analyserB = audioCtx.createAnalyser();

analyserA.fftSize = 2048;
analyserB.fftSize = 2048;

const bufferA = new Uint8Array(analyserA.fftSize);
const bufferB = new Uint8Array(analyserB.fftSize);

// == Canvas ==
const canvasA = document.getElementById("waveA");
const ctxA = canvasA.getContext("2d");

const canvasB = document.getElementById("waveB");
const ctxB = canvasB.getContext("2d");

// == 把音軌接到 Analyser ==
function connectTrackToAnalyser(source, analyser) {
    source.connect(analyser);
    analyser.connect(bassEQ); // 最終仍進你的 EQ → 音量 → speaker
}

function drawWaveform() {
    requestAnimationFrame(drawWaveform);

    // --- Deck A ---
    analyserA.getByteTimeDomainData(bufferA);
    ctxA.fillStyle = "#111";
    ctxA.fillRect(0, 0, canvasA.width, canvasA.height);
    ctxA.lineWidth = 2;
    ctxA.strokeStyle = "#00eaff";

    ctxA.beginPath();
    for (let i = 0; i < bufferA.length; i++) {
        let x = (i / bufferA.length) * canvasA.width;
        let y = (bufferA[i] / 255) * canvasA.height;
        i === 0 ? ctxA.moveTo(x, y) : ctxA.lineTo(x, y);
    }
    ctxA.stroke();

    // --- Deck B ---
    analyserB.getByteTimeDomainData(bufferB);
    ctxB.fillStyle = "#111";
    ctxB.fillRect(0, 0, canvasB.width, canvasB.height);
    ctxB.lineWidth = 2;
    ctxB.strokeStyle = "#ff0099";

    ctxB.beginPath();
    for (let i = 0; i < bufferB.length; i++) {
        let x = (i / bufferB.length) * canvasB.width;
        let y = (bufferB[i] / 255) * canvasB.height;
        i === 0 ? ctxB.moveTo(x, y) : ctxB.lineTo(x, y);
    }
    ctxB.stroke();
}

drawWaveform();
