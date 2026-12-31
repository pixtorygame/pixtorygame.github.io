// The Morse code decoder of morse-code-decoder.html and tr/mors-kodu-cozucu.html.
// Texts are in English here; the Turkish page shows the ones below.
const TR = {
    "Copied!": "Kopyalandı!",
    "Stop Listening": "Dinlemeyi Durdur",
    "Start Listening": "Dinlemeye Başla",
    "Measuring...": "Ölçülüyor...",
    "Status: Ready": "Durum: Hazır",
    "Stop Measuring": "Ölçümü Durdur",
    "Measure Signal": "Sinyali Ölç",
    "Status: No signal found. Move closer to the source and try again.": "Durum: Sinyal bulunamadı. Kaynağa yaklaşıp yeniden dene.",
    "Status: Listening...": "Durum: Dinleniyor...",
    "Status: Analyzing file...": "Durum: Dosya inceleniyor...",
    "Status: File ready. Press Play & Decode.": "Durum: Dosya hazır. Çal ve Çöz düğmesine bas.",
    "No file selected": "Dosya seçilmedi",
    "Status: Could not read the file": "Durum: Dosya okunamadı",
    "Status: Finished": "Durum: Bitti",
    "Status: Playing and decoding...": "Durum: Çalınıyor ve çözülüyor...",
    "Could not use the microphone: ": "Mikrofon kullanılamadı: ",
    "Could not measure the signal: ": "Sinyal ölçülemedi: ",
    "Error loading audio file: ": "Ses dosyası açılamadı: ",
    "Dot: {0}ms | Dash: {1}ms": "Nokta: {0} ms | Çizgi: {1} ms",
    "Dot: {0}ms | Dash: {1}ms (~{2} WPM)": "Nokta: {0} ms | Çizgi: {1} ms (~{2} WPM)",
    "{0} s": "{0} sn",
    "Status: Finding tone and speed ({0}s)...": "Durum: Ton ve hız bulunuyor ({0} sn)...",
    "Status: Listening ({0} Hz, ~{1} WPM)": "Durum: Dinleniyor ({0} Hz, ~{1} WPM)",
    "Status: Play the Morse signal near your mic ({0}s)...": "Durum: Mors sinyalini mikrofonunun yakınında çal ({0} sn)...",
    "Measuring... {0}s": "Ölçülüyor... {0} sn",
    "Status: Signal found: {0} Hz, {1} WPM": "Durum: Sinyal bulundu: {0} Hz, {1} WPM",
    "Status: Tone found ({0} Hz), but not the speed. Try again with a clearer signal.": "Durum: Ton bulundu ({0} Hz) ama hız bulunamadı. Daha net bir sinyalle yeniden dene.",
    "Selected: {0} (Analyzing...)": "Seçilen: {0} (inceleniyor...)",
    "Selected: {0} ({1} Hz, {2} WPM)": "Seçilen: {0} ({1} Hz, {2} WPM)",
    "Listening and waiting for signals...": "Dinleniyor, sinyal bekleniyor...",
    "Stop": "Durdur",
    "Play & Decode": "Çal ve Çöz"
};
const say = (text, ...values) => (document.documentElement.lang === 'tr' && TR[text] || text).replace(/\{(\d)\}/g, (_, i) => values[i]);

const MORSE_MAP = {
    ".-": "A", "-...": "B", "-.-.": "C", "-..": "D", ".": "E",
    "..-.": "F", "--.": "G", "....": "H", "..": "I", ".---": "J",
    "-.-": "K", ".-..": "L", "--": "M", "-.": "N", "---": "O",
    ".--.": "P", "--.-": "Q", ".-.": "R", "...": "S", "-": "T",
    "..-": "U", "...-": "V", ".--": "W", "-..-": "X", "-.--": "Y",
    "--..": "Z", "-----": "0", ".----": "1", "..---": "2", "...--": "3",
    "....-": "4", ".....": "5", "-....": "6", "--...": "7", "---..": "8",
    "----.": "9", ".-.-.-": ".", "--..--": ",", "..--..": "?", ".----.": "'", 
    "-.-.--": "!", "-..-.": "/", ".--.-.": "@"
};

const ALL_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

// --- DOM Referansları ---
const mainTabButtons = document.querySelectorAll('.main-tab-btn');
const mainTabPanes = document.querySelectorAll('.main-tab-pane');

const autoMicBtn = document.getElementById('autoMicBtn');
const autoMicBtnText = document.getElementById('autoMicBtnText');
const autoMicWrapper = document.getElementById('autoMicWrapper');

const freqRange = document.getElementById('freqRange');
const wpmRange = document.getElementById('wpmRange');
const thresholdRange = document.getElementById('thresholdRange');
const adaptiveThresholdCheck = document.getElementById('adaptiveThresholdCheck');

const freqVal = document.getElementById('freqVal');
const wpmVal = document.getElementById('wpmVal');
const thresholdVal = document.getElementById('thresholdVal');

const resetFreqBtn = document.getElementById('resetFreqBtn');
const resetWpmBtn = document.getElementById('resetWpmBtn');
const resetThresholdBtn = document.getElementById('resetThresholdBtn');

const calibDurationRange = document.getElementById('calibDurationRange');
const calibDurationVal = document.getElementById('calibDurationVal');
const calibrateMicBtn = document.getElementById('calibrateMicBtn');
const calibBtnText = document.getElementById('calibBtnText');
const calibWrapper = document.getElementById('calibWrapper');

const micBtn = document.getElementById('micBtn');
const micBtnText = document.getElementById('micBtnText');
const micWrapper = document.getElementById('micWrapper');

const fileBtn = document.getElementById('fileBtn');
const playFileBtn = document.getElementById('playFileBtn');
const wavInput = document.getElementById('wavInput');
const playbackFileInfo = document.getElementById('playbackFileInfo');

const signalDisplay = document.getElementById('signalDisplay');
const liveMorseContainer = document.getElementById('liveMorseContainer');
const textDisplay = document.getElementById('textDisplay');
const statusText = document.getElementById('statusText');
const timingInfo = document.getElementById('timingInfo');

const copyBtn = document.getElementById('copyBtn');
const clearBtn = document.getElementById('clearBtn');

const meterFill = document.getElementById('meterFill');
const levelValue = document.getElementById('levelValue');
const thresholdMarker = document.getElementById('thresholdMarker');

// --- LocalStorage İşlemleri ---
function saveSettings() {
    localStorage.setItem('morse_target_freq', freqRange.value);
    localStorage.setItem('morse_wpm', wpmRange.value);
    localStorage.setItem('morse_threshold', thresholdRange.value);
    localStorage.setItem('morse_adaptive', adaptiveThresholdCheck.checked);
}

function loadSettings() {
    const savedFreq = localStorage.getItem('morse_target_freq');
    const savedWpm = localStorage.getItem('morse_wpm');
    const savedThreshold = localStorage.getItem('morse_threshold');
    const savedAdaptive = localStorage.getItem('morse_adaptive');

    if (savedFreq !== null) {
        freqRange.value = savedFreq;
        freqVal.textContent = `${savedFreq} Hz`;
    }
    if (savedWpm !== null) {
        wpmRange.value = savedWpm;
        wpmVal.textContent = `${savedWpm} WPM`;
    }
    if (savedThreshold !== null) {
        thresholdRange.value = savedThreshold;
        LIVE_THRESHOLD = parseFloat(savedThreshold);
        thresholdVal.textContent = LIVE_THRESHOLD.toFixed(3);
    }

    if (savedAdaptive !== null) {
        adaptiveThresholdCheck.checked = (savedAdaptive === 'true');
    } else {
        adaptiveThresholdCheck.checked = true;
    }
    thresholdRange.disabled = adaptiveThresholdCheck.checked;
}

// --- Ana Sekmeler Arası Geçiş ---
mainTabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        if (isAutoListening) stopAutoListening();
        if (isListening) stopListening();
        if (isPlayingFile) stopFilePlayback();

        mainTabButtons.forEach(b => b.classList.remove('active'));
        mainTabPanes.forEach(p => p.classList.remove('active'));

        btn.classList.add('active');
        document.getElementById(btn.getAttribute('data-main-tab')).classList.add('active');
    });
});

// --- Settings Panel Toggle ---
const calibToggleBtn = document.getElementById('calibToggleBtn');
const calibContent = document.getElementById('calibContent');
const toggleArrow = document.getElementById('toggleArrow');

calibToggleBtn.addEventListener('click', () => {
    const isOpen = calibContent.classList.toggle('open');
    toggleArrow.textContent = isOpen ? '▲' : '▼';
});

let audioCtx = null;
let micStream = null;
let analyserNode = null;
let isListening = false;
let animFrameId = null;

let isAutoListening = false;
let autoAnimFrameId = null;
let autoTargetFreq = 600;
let autoWpm = 15;
let autoDotDuration = 1200 / 15;
let audioBufferQueue = []; 

let loadedAudioBuffer = null;          
let activeFileSource = null;
let isPlayingFile = false;
let fileAnimFrameId = null;

let fileSpecificFreq = 600;
let fileSpecificWpm = 15;

let isCalibrating = false;
let calibrationCanceled = false;

let dotDuration = 1200 / 15;
let isToneActive = false;
let lastStateChangeTime = 0;
let currentSymbolBuffer = "";
let decodedText = "";
let hasReceivedFirstChar = false; 
let placeholderInterval = null;

let LIVE_THRESHOLD = 0.012;
let dynamicPeak = 0.01;

loadSettings();

function updateThresholdVisual() {
    const markerPercent = (Math.min(LIVE_THRESHOLD, 0.1) / 0.1) * 100;
    thresholdMarker.style.left = `${markerPercent}%`;
}
updateThresholdVisual();

function updateTimings() {
    const wpm = parseInt(wpmRange.value, 10);
    dotDuration = 1200 / wpm;
    timingInfo.textContent = say("Dot: {0}ms | Dash: {1}ms", Math.round(dotDuration), Math.round(dotDuration * 3));
}
updateTimings();

freqRange.addEventListener('input', (e) => {
    freqVal.textContent = `${e.target.value} Hz`;
    saveSettings();
});

wpmRange.addEventListener('input', (e) => {
    wpmVal.textContent = `${e.target.value} WPM`;
    updateTimings();
    saveSettings();
});

thresholdRange.addEventListener('input', (e) => {
    LIVE_THRESHOLD = parseFloat(e.target.value);
    thresholdVal.textContent = LIVE_THRESHOLD.toFixed(3);
    updateThresholdVisual();
    saveSettings();
});

adaptiveThresholdCheck.addEventListener('change', () => {
    thresholdRange.disabled = adaptiveThresholdCheck.checked;
    saveSettings();
});

calibDurationRange.addEventListener('input', (e) => {
    calibDurationVal.textContent = say("{0} s", e.target.value);
});

resetFreqBtn.addEventListener('click', () => {
    freqRange.value = 600;
    freqVal.textContent = "600 Hz";
    saveSettings();
});

resetWpmBtn.addEventListener('click', () => {
    wpmRange.value = 15;
    wpmVal.textContent = "15 WPM";
    updateTimings();
    saveSettings();
});

resetThresholdBtn.addEventListener('click', () => {
    thresholdRange.value = 0.012;
    LIVE_THRESHOLD = 0.012;
    thresholdVal.textContent = "0.012";
    updateThresholdVisual();
    saveSettings();
});

copyBtn.addEventListener('click', () => {
    if (!decodedText) return;
    navigator.clipboard.writeText(decodedText).then(() => {
        const originalTitle = copyBtn.title;
        copyBtn.title = say("Copied!");
        setTimeout(() => copyBtn.title = originalTitle, 1500);
    });
});

clearBtn.addEventListener('click', () => {
    decodedText = "";
    currentSymbolBuffer = "";
    stopPlaceholderLoop();
    textDisplay.textContent = "";
    renderSignalDisplay();
});

function renderSignalDisplay() {
    let html = "";
    for (let char of currentSymbolBuffer) {
        if (char === ".") {
            html += '<span class="morse-dot"></span>';
        } else if (char === "-") {
            html += '<span class="morse-dash"></span>';
        }
    }
    signalDisplay.innerHTML = html;
}

function showListeningAnimation() {
    liveMorseContainer.classList.remove('centered');
    const indicatorHtml = `
        <div class="listening-indicator" title="${say("Listening and waiting for signals...")}">
            <svg class="listening-radio-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"></path>
                <path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.4"></path>
                <circle cx="12" cy="12" r="2"></circle>
                <path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.4"></path>
                <path d="M19.1 4.9C23 8.8 23 15.2 19.1 19.1"></path>
            </svg>
            <span class="listening-dots"><span>.</span><span>.</span><span>.</span></span>
        </div>
    `;
    textDisplay.innerHTML = indicatorHtml;
    signalDisplay.innerHTML = indicatorHtml;
}

function startPlaceholderLoop() {
    if (placeholderInterval) return;
    placeholderInterval = setInterval(() => {
        const randomChar = ALL_CHARS[Math.floor(Math.random() * ALL_CHARS.length)];
        textDisplay.innerHTML = decodedText + `<span class="decoding-placeholder">${randomChar}</span>`;
    }, 120);
}

function stopPlaceholderLoop() {
    if (placeholderInterval) {
        clearInterval(placeholderInterval);
        placeholderInterval = null;
    }
}

const decodeCb = {
    sym: s => {
        if (!hasReceivedFirstChar) {
            hasReceivedFirstChar = true;
            liveMorseContainer.classList.add('centered'); 
        }
        currentSymbolBuffer += s; 
        renderSignalDisplay(); 
        startPlaceholderLoop(); 
    },
    letter: () => commitSymbol(),
    word: () => {
        if (decodedText.length > 0 && !decodedText.endsWith(" ")) {
            decodedText += " ";
            textDisplay.textContent = decodedText;
        }
    }
};

function commitSymbol() {
    if (currentSymbolBuffer.length > 0) {
        stopPlaceholderLoop(); 
        const char = MORSE_MAP[currentSymbolBuffer] || "?";
        decodedText += char;
        textDisplay.textContent = decodedText; 
        currentSymbolBuffer = "";
        renderSignalDisplay();
    }
}


// =====================================================================
//  DSP ÇEKİRDEĞİ
// =====================================================================
const clampT = t => Math.max(1200 / 50, Math.min(1200 / 4, t));

function estimateUnit(durs, refT) {
    const s = durs.filter(v => v >= 15 && v <= 900).sort((a, b) => a - b);
    if (s.length < 4) return null;
    let c1 = s[Math.floor(s.length * 0.15)], c2 = s[Math.floor(s.length * 0.9)];
    let n1 = 0, n2 = 0;
    for (let it = 0; it < 20; it++) {
        const mid = (c1 + c2) / 2;
        let a = 0, b = 0; n1 = 0; n2 = 0;
        for (const v of s) { if (v < mid) { a += v; n1++; } else { b += v; n2++; } }
        if (!n1 || !n2) break;
        c1 = a / n1; c2 = b / n2;
    }
    if (n1 && n2 && c2 / c1 >= 2.0 && c2 / c1 <= 4.6) {
        return { T: (n1 * c1 + (n2 * c2) / 3) / (n1 + n2) };
    }
    const med = s[s.length >> 1];
    return { T: (refT && med > 2 * refT) ? med / 3 : med, single: true };
}

class MorseEngine {
    constructor(fs, freq, o = {}) {
        this.fs = fs; this.o = o;
        this.hop = Math.max(16, Math.round(fs * 0.004));
        this.win = this.hop * 3;
        this.hopMs = (this.hop / fs) * 1000;
        this.ring = new Float32Array(this.win);
        this.hann = new Float32Array(this.win);
        let sw = 0;
        for (let i = 0; i < this.win; i++) {
            this.hann[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * (i + 0.5) / this.win);
            sw += this.hann[i];
        }
        this.sw = sw;
        const dt = this.hop / fs, k = tau => 1 - Math.exp(-dt / tau);
        this.kA = k(0.008); this.kPd = k(6); this.kNd = k(0.2); this.kNu = k(3);
        this.w = 0; this.cnt = 0; this.seen = 0; this.frame = 0;
        this.T = o.T || 1200 / (o.wpm || 15);
        this.adapt = o.adapt !== false;
        this.tones = [];
        this.noise = 0.0008; this.peak = 0.0008;
        this.level = 0; this.thr = 0.005;
        this.on = false; this.stateStart = 0; this.pend = 0; this.pendStart = 0;
        this.letterDone = false; this.wordDone = false;
        this.cb = {};
        this.setFreq(freq);
    }
    setFreq(f) { this.freq = f; this.coeff = 2 * Math.cos(2 * Math.PI * f / this.fs); }
    setT(t) { this.T = clampT(t); this.tones = []; }

    push(x) {
        const N = this.win, hop = this.hop;
        for (let i = 0; i < x.length; i++) {
            this.ring[this.w] = x[i];
            if (++this.w === N) this.w = 0;
            this.seen++;
            if (++this.cnt >= hop) {
                this.cnt = 0;
                if (this.seen >= N) this._frame();
            }
        }
    }

    _frame() {
        const N = this.win, c = this.coeff;
        let a = 0, b = 0, p = this.w;
        for (let i = 0; i < N; i++) {
            const s = this.ring[p] * this.hann[i] + c * a - b;
            b = a; a = s;
            if (++p === N) p = 0;
        }
        const lvl = Math.sqrt(Math.max(0, a * a + b * b - c * a * b)) / this.sw;
        this.level = lvl;

        if (lvl > this.peak) this.peak += (lvl - this.peak) * this.kA;
        else this.peak += (this.noise - this.peak) * this.kPd;
        if (lvl < this.noise) this.noise += (lvl - this.noise) * this.kNd;
        else if (!this.on && this.pend === 0 && this.noise < 0.4 * this.peak) this.noise += (lvl - this.noise) * this.kNu;

        const fixed = this.o.fixedThr ? this.o.fixedThr() : null;
        let thOn, thOff;
        if (fixed) { thOn = fixed; thOff = fixed * 0.8; }
        else if (this.peak < Math.max(0.0005, this.noise * 3)) { thOn = thOff = Infinity; }
        else {
            const span = this.peak - this.noise;
            thOn = this.noise + span * 0.5;
            thOff = this.noise + span * 0.38;
        }
        this.thr = isFinite(thOn) ? thOn : 0.005;

        const want = this.on ? (lvl > thOff) : (lvl > thOn);
        if (want !== this.on) {
            if (++this.pend === 1) this.pendStart = this.frame;
            if (this.pend >= 3) this._toggle(this.pendStart);
        } else {
            this.pend = 0;
        }

        if (!this.on) {
            const end = this.pend > 0 ? this.pendStart : this.frame;
            const sil = (end - this.stateStart) * this.hopMs;
            if (!this.letterDone && sil >= 2.1 * this.T) { this.letterDone = true; this.cb.letter && this.cb.letter(); }
            if (!this.wordDone && sil >= 5 * this.T) { this.wordDone = true; this.cb.word && this.cb.word(); }
        }
        this.frame++;
    }

    _toggle(at) {
        const ms = (at - this.stateStart) * this.hopMs;
        if (this.on) this._tone(ms);
        this.on = !this.on;
        this.stateStart = at;
        this.pend = 0;
        if (this.on) { this.letterDone = false; this.wordDone = false; }
    }

    _tone(ms) {
        this.cb.tone && this.cb.tone(ms);
        this.cb.sym && this.cb.sym(ms < 2 * this.T ? '.' : '-');
        this.tones.push(ms);
        if (this.tones.length > 48) this.tones.shift();
        if (this.adapt && this.tones.length >= 6) {
            const e = estimateUnit(this.tones, this.T);
            if (e) {
                const nt = clampT(e.T), g = e.single ? 0.2 : 0.4;
                this.T = this.T * (1 - g) + nt * g;
            }
        }
    }

    flush() {
        if (this.on) this._toggle(this.frame);
        this.cb.letter && this.cb.letter();
    }
}

function concatChunks(ch) {
    let n = 0; for (const c of ch) n += c.length;
    const o = new Float32Array(n); let p = 0;
    for (const c of ch) { o.set(c, p); p += c.length; }
    return o;
}

function estimateFreq(x, fs, lo = 400, hi = 1000) {
    const N = Math.round(fs * 0.04), nf = Math.floor(x.length / N);
    if (nf < 8) return null;
    const en = new Float64Array(nf);
    for (let f = 0; f < nf; f++) { let s = 0; for (let i = f * N, e = i + N; i < e; i++) s += x[i] * x[i]; en[f] = s; }
    const thr = Array.from(en).sort((a, b) => a - b)[Math.floor(nf * 0.75)];
    if (!(thr > 1e-9)) return null;
    const step = 5, K = Math.floor((hi - lo) / step) + 1;
    const co = new Float64Array(K), P = new Float64Array(K);
    for (let k = 0; k < K; k++) co[k] = 2 * Math.cos(2 * Math.PI * (lo + k * step) / fs);
    for (let f = 0; f < nf; f++) {
        if (en[f] < thr) continue;
        const off = f * N;
        for (let k = 0; k < K; k++) {
            const c = co[k]; let a = 0, b = 0;
            for (let i = 0; i < N; i++) { const s = x[off + i] + c * a - b; b = a; a = s; }
            P[k] += a * a + b * b - c * a * b;
        }
    }
    let km = 0; for (let k = 1; k < K; k++) if (P[k] > P[km]) km = k;
    const med = Array.from(P).sort((a, b) => a - b)[K >> 1];
    if (!(P[km] > 6 * med)) return null;
    let d = 0;
    if (km > 0 && km < K - 1) {
        const y0 = P[km - 1], y1 = P[km], y2 = P[km + 1], den = y0 - 2 * y1 + y2;
        if (den < 0) d = Math.max(-1, Math.min(1, 0.5 * (y0 - y2) / den));
    }
    return lo + (km + d) * step;
}

function analyzeSignal(x, fs, freq, refT) {
    const eng = new MorseEngine(fs, freq, { adapt: false });
    const tones = [];
    eng.cb.tone = d => tones.push(d);
    eng.push(x);
    const est = estimateUnit(tones, refT);
    return { T: est ? clampT(est.T) : null, count: tones.length };
}

// Kalibrasyon buffer'ından SABİT eşik hesapla: Goertzel seviyelerini 2-means ile
// sessizlik/ton kümelerine ayır, eşiği ton kümesinin biraz altına koy. Canlı akış
// boyunca sabit kalır → sarı çizgi oynamaz (adaptif eşiğin oynamasını önler).
function calcFixedThreshold(x, fs, freq) {
    const hop = Math.max(16, Math.round(fs * 0.004)), win = hop * 3;
    const hann = new Float32Array(win);
    let sw = 0;
    for (let i = 0; i < win; i++) { hann[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * (i + 0.5) / win); sw += hann[i]; }
    const coeff = 2 * Math.cos(2 * Math.PI * freq / fs);
    const ring = new Float32Array(win);
    const lv = [];
    let w = 0, cnt = 0, seen = 0;
    for (let n = 0; n < x.length; n++) {
        ring[w] = x[n]; if (++w === win) w = 0; seen++;
        if (++cnt >= hop) {
            cnt = 0;
            if (seen >= win) {
                let a = 0, b = 0, p = w;
                for (let i = 0; i < win; i++) { const s = ring[p] * hann[i] + coeff * a - b; b = a; a = s; if (++p === win) p = 0; }
                lv.push(Math.sqrt(Math.max(0, a * a + b * b - coeff * a * b)) / sw);
            }
        }
    }
    const s = lv.filter(v => v > 0).sort((p, q) => p - q);
    if (s.length < 10) return null;
    let lo = s[Math.floor(s.length * 0.1)], hi = s[Math.floor(s.length * 0.9)];
    for (let it = 0; it < 20; it++) {
        const mid = (lo + hi) / 2; let sa = 0, na = 0, sb = 0, nb = 0;
        for (const v of s) { if (v < mid) { sa += v; na++; } else { sb += v; nb++; } }
        if (!na || !nb) break; lo = sa / na; hi = sb / nb;
    }
    if (!(hi > lo * 1.5)) return null;               // ton/sessizlik yeterince ayrışmadıysa sabit eşik kullanma
    return lo + (hi - lo) * 0.45;                    // ton kümesinin biraz altı
}

let capStop = null, autoChunks = [], autoEngine = null, liveEngine = null, calibResolve = null;
let meterEngine = null, meterRaf = 0;

async function openMicSession() {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') await audioCtx.resume();
    micStream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 },
        video: false
    });
}

async function startCapture(ctx, stream, onBlock) {
    const src = ctx.createMediaStreamSource(stream);
    const mute = ctx.createGain(); mute.gain.value = 0; mute.connect(ctx.destination);
    let node;
    try {
        if (!ctx.audioWorklet) throw new Error("no worklet");
        const code = "class P extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(1024);this.n=0;}" +
            "process(i){const c=i[0]&&i[0][0];if(c){for(let k=0;k<c.length;k++){this.b[this.n++]=c[k];" +
            "if(this.n===1024){this.port.postMessage(this.b.slice(0));this.n=0;}}}return true;}}registerProcessor('morse-cap',P);";
        const url = URL.createObjectURL(new Blob([code], { type: 'application/javascript' }));
        await ctx.audioWorklet.addModule(url);
        URL.revokeObjectURL(url);
        node = new AudioWorkletNode(ctx, 'morse-cap', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1] });
        node.port.onmessage = e => onBlock(e.data);
    } catch (e) {
        node = ctx.createScriptProcessor(2048, 1, 1);
        node.onaudioprocess = e => onBlock(e.inputBuffer.getChannelData(0));
    }
    src.connect(node); node.connect(mute);
    return () => {
        try { src.disconnect(); node.disconnect(); } catch (_) {}
        if (node.port) node.port.onmessage = null; else node.onaudioprocess = null;
    };
}

function stopCapture() {
    if (capStop) { capStop(); capStop = null; }
    stopMeter();
    if (micStream) { micStream.getTracks().forEach(t => t.stop()); micStream = null; }
    if (audioCtx && audioCtx.state !== 'closed') audioCtx.close();
}

function meterLoop() {
    const e = meterEngine;
    if (!e) return;
    const th = Math.min(e.thr, 0.1);
    meterFill.style.width = `${Math.min(100, (e.level / 0.1) * 100)}%`;
    thresholdMarker.style.left = `${(th / 0.1) * 100}%`;
    levelValue.textContent = `${Math.min(100, Math.round((e.level / 0.1) * 100))}%`;
    timingInfo.textContent = say("Dot: {0}ms | Dash: {1}ms (~{2} WPM)", Math.round(e.T), Math.round(e.T * 3), Math.round(1200 / e.T));
    if (e.live && adaptiveThresholdCheck.checked) {
        LIVE_THRESHOLD = th;
        thresholdVal.textContent = th.toFixed(3);
    }
    meterRaf = requestAnimationFrame(meterLoop);
}
function startMeter(e) { meterEngine = e; cancelAnimationFrame(meterRaf); meterLoop(); }
function stopMeter() { meterEngine = null; cancelAnimationFrame(meterRaf); }

function resetMeterUI() {
    meterFill.style.width = '0%';
    levelValue.textContent = "0%";
    updateThresholdVisual();
    updateTimings();
}

function blockRms(blk) {
    let s = 0; for (let i = 0; i < blk.length; i++) s += blk[i] * blk[i];
    return Math.sqrt(s / blk.length);
}

// --- 1. FROM MIC (AUTO) ---
autoMicBtn.addEventListener('click', async () => {
    if (!isAutoListening) await startAutoListening();
    else stopAutoListening();
});

async function startAutoListening() {
    try {
        await openMicSession();
        const fs = audioCtx.sampleRate, need = Math.round(fs * 5);
        let got = 0, lastSec = -1;
        autoChunks = []; autoEngine = null;

        isAutoListening = true;
        autoMicWrapper.classList.add('listening');
        autoMicBtnText.textContent = say("Stop Listening");

        decodedText = ""; 
        currentSymbolBuffer = ""; 
        hasReceivedFirstChar = false;
        showListeningAnimation(); 

        capStop = await startCapture(audioCtx, micStream, blk => {
            if (!isAutoListening) return;
            if (autoEngine) { autoEngine.push(blk); return; }
            autoChunks.push(blk); got += blk.length;
            const rms = blockRms(blk);
            meterFill.style.width = `${Math.min(100, (rms / 0.1) * 100)}%`;
            levelValue.textContent = say("Measuring...");
            const left = Math.max(0, Math.ceil((need - got) / fs));
            if (left !== lastSec) { lastSec = left; statusText.textContent = say("Status: Finding tone and speed ({0}s)...", left); }
            if (got >= need) autoEngine = finishAutoCalibration(fs);
        });
    } catch (err) {
        alert(say("Could not use the microphone: ") + err.message);
        stopAutoListening();
    }
}

function finishAutoCalibration(fs) {
    const all = concatChunks(autoChunks);
    const f = estimateFreq(all, fs, 400, 1000);
    autoTargetFreq = f ? Math.round(f) : 600;
    const r = analyzeSignal(all, fs, autoTargetFreq, 1200 / 15);
    const T = r.T || 1200 / 15;
    autoDotDuration = T;
    autoWpm = Math.max(5, Math.min(40, Math.round(1200 / T)));

    // Kalibrasyon buffer'ından sabit eşik hesapla; akış boyunca sabit kalsın.
    const fixedThr = calcFixedThreshold(all, fs, autoTargetFreq);
    const eng = new MorseEngine(fs, autoTargetFreq, {
        T, adapt: false,
        fixedThr: fixedThr ? () => fixedThr : null
    });
    eng.cb = decodeCb;
    for (const c of autoChunks) eng.push(c);
    autoChunks = [];
    startMeter(eng);
    statusText.textContent = say("Status: Listening ({0} Hz, ~{1} WPM)", autoTargetFreq, autoWpm);
    return eng;
}

function stopAutoListening() {
    isAutoListening = false;
    autoChunks = [];
    if (autoEngine) { autoEngine.flush(); autoEngine = null; }
    stopCapture();
    stopPlaceholderLoop();
    autoMicWrapper.classList.remove('listening');
    autoMicBtnText.textContent = say("Start Listening");
    statusText.textContent = say("Status: Ready");
    resetMeterUI();
    commitSymbol();
    if (!hasReceivedFirstChar) {
        liveMorseContainer.classList.remove('centered');
        textDisplay.textContent = "";
        signalDisplay.innerHTML = "";
    }
}

// --- MİKROFONDAN KALİBRASYON (Live sekmesi) ---
calibrateMicBtn.addEventListener('click', async () => {
    if (isAutoListening) stopAutoListening();
    if (isListening) stopListening();
    if (isPlayingFile) stopFilePlayback();

    if (isCalibrating) {
        calibrationCanceled = true;
        if (calibResolve) calibResolve();
        return;
    }
    await runMicrophoneAdvancedCalibration(parseInt(calibDurationRange.value, 10));
});

async function runMicrophoneAdvancedCalibration(durationSec) {
    try {
        isCalibrating = true;
        calibrationCanceled = false;
        calibWrapper.classList.add("calibrating");
        calibBtnText.textContent = say("Stop Measuring");
        statusText.textContent = say("Status: Play the Morse signal near your mic ({0}s)...", durationSec);

        await openMicSession();
        if (calibrationCanceled) { statusText.textContent = say("Status: Ready"); return; }

        const fs = audioCtx.sampleRate, need = Math.round(fs * durationSec);
        let got = 0;
        const chunks = [];
        const finished = new Promise(r => { calibResolve = r; });
        capStop = await startCapture(audioCtx, micStream, blk => {
            if (!isCalibrating || calibrationCanceled || got >= need) return;
            chunks.push(blk); got += blk.length;
            const rms = blockRms(blk);
            meterFill.style.width = `${Math.min(100, (rms / 0.1) * 100)}%`;
            levelValue.textContent = say("Measuring... {0}s", Math.max(0, Math.ceil((need - got) / fs)));
            if (got >= need) calibResolve();
        });
        await finished;
        if (calibrationCanceled) { statusText.textContent = say("Status: Ready"); return; }
        stopCapture();

        const all = concatChunks(chunks);
        const f = estimateFreq(all, fs, 400, 1000);
        if (f) {
            const rf = Math.max(400, Math.min(1000, Math.round(f / 10) * 10));
            freqRange.value = rf;
            freqVal.textContent = `${rf} Hz`;
        }
        const r = analyzeSignal(all, fs, f || parseInt(freqRange.value, 10), 1200 / parseInt(wpmRange.value, 10));
        if (r.T) {
            const wpm = Math.max(5, Math.min(40, Math.round(1200 / r.T)));
            wpmRange.value = wpm;
            wpmVal.textContent = `${wpm} WPM`;
            updateTimings();
            statusText.textContent = say("Status: Signal found: {0} Hz, {1} WPM", freqRange.value, wpm);
        } else {
            statusText.textContent = f
                ? say("Status: Tone found ({0} Hz), but not the speed. Try again with a clearer signal.", freqRange.value)
                : say("Status: No signal found. Move closer to the source and try again.");
        }
        saveSettings();
    } catch (err) {
        alert(say("Could not measure the signal: ") + err.message);
    } finally {
        calibResolve = null;
        stopCapture();
        isCalibrating = false;
        calibWrapper.classList.remove("calibrating");
        calibBtnText.textContent = say("Measure Signal");
        resetMeterUI();
    }
}

// --- 2. MİKROFON CANLI DİNLEME ---
micBtn.addEventListener('click', async () => {
    if (!isListening) await startListening();
    else stopListening();
});

async function startListening() {
    try {
        decodedText = "";
        currentSymbolBuffer = "";
        hasReceivedFirstChar = false;
        showListeningAnimation(); 

        await openMicSession();
        const fs = audioCtx.sampleRate;
        const eng = new MorseEngine(fs, parseInt(freqRange.value, 10), {
            wpm: parseInt(wpmRange.value, 10),
            adapt: false,
            fixedThr: () => adaptiveThresholdCheck.checked ? null : LIVE_THRESHOLD
        });
        eng.cb = decodeCb;
        eng.live = true;
        liveEngine = eng;
        let lf = eng.freq, lw = parseInt(wpmRange.value, 10);

        isListening = true;
        micWrapper.classList.add('listening');
        micBtnText.textContent = say("Stop Listening");
        statusText.textContent = say("Status: Listening...");

        capStop = await startCapture(audioCtx, micStream, blk => {
            if (!isListening) return;
            const f = parseInt(freqRange.value, 10);
            if (f !== lf) { lf = f; eng.setFreq(f); }
            const w = parseInt(wpmRange.value, 10);
            if (w !== lw) { lw = w; eng.setT(1200 / w); }
            eng.push(blk);
        });
        startMeter(eng);
    } catch (err) {
        alert(say("Could not use the microphone: ") + err.message);
        stopListening();
    }
}

function stopListening() {
    isListening = false;
    if (liveEngine) { liveEngine.flush(); liveEngine = null; }
    stopCapture();
    stopPlaceholderLoop();
    micWrapper.classList.remove('listening');
    micBtnText.textContent = say("Start Listening");
    statusText.textContent = say("Status: Ready");
    resetMeterUI();
    commitSymbol();
    if (!hasReceivedFirstChar) {
        liveMorseContainer.classList.remove('centered');
        textDisplay.textContent = "";
        signalDisplay.innerHTML = "";
    }
}

// --- 3. DOSYADAN OYNATMA VE ANALİZ ---
fileBtn.addEventListener('click', () => wavInput.click());

wavInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    playbackFileInfo.textContent = say("Selected: {0} (Analyzing...)", file.name);
    statusText.textContent = say("Status: Analyzing file...");

    if (isAutoListening) stopAutoListening();
    if (isListening) stopListening();
    if (isPlayingFile) stopFilePlayback();

    decodedText = "";
    currentSymbolBuffer = "";
    stopPlaceholderLoop();
    textDisplay.textContent = "";
    renderSignalDisplay();

    try {
        const arrayBuffer = await file.arrayBuffer();
        const tempCtx = new (window.AudioContext || window.webkitAudioContext)();
        loadedAudioBuffer = await tempCtx.decodeAudioData(arrayBuffer);
        tempCtx.close();

        analyzeFileParameters(loadedAudioBuffer);

        playFileBtn.disabled = false;
        playbackFileInfo.textContent = say("Selected: {0} ({1} Hz, {2} WPM)", file.name, fileSpecificFreq, fileSpecificWpm);
        statusText.textContent = say("Status: File ready. Press Play & Decode.");
    } catch (err) {
        alert(say("Error loading audio file: ") + err.message);
        playbackFileInfo.textContent = say("No file selected");
        statusText.textContent = say("Status: Could not read the file");
    }
    wavInput.value = "";
});

let fileSpecificT = 80, fileEngine = null, fileData = null, fileFed = 0, fileT0 = 0;

function analyzeFileParameters(audioBuffer) {
    const fs = audioBuffer.sampleRate;
    const x = audioBuffer.getChannelData(0);
    const f = estimateFreq(x, fs, 300, 1500);
    fileSpecificFreq = f ? Math.round(f) : 600;
    const r = analyzeSignal(x, fs, fileSpecificFreq, 1200 / 15);
    fileSpecificT = r.T || 1200 / 15;
    fileSpecificWpm = Math.max(5, Math.min(40, Math.round(1200 / fileSpecificT)));
}

playFileBtn.addEventListener('click', () => {
    if (!loadedAudioBuffer) return;
    if (!isPlayingFile) startFilePlayback();
    else stopFilePlayback();
});

function startFilePlayback() {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    fileData = loadedAudioBuffer.getChannelData(0);
    fileFed = 0;
    fileEngine = new MorseEngine(loadedAudioBuffer.sampleRate, fileSpecificFreq, { T: fileSpecificT, adapt: false });
    fileEngine.cb = decodeCb;

    activeFileSource = audioCtx.createBufferSource();
    activeFileSource.buffer = loadedAudioBuffer;
    activeFileSource.connect(audioCtx.destination);
    activeFileSource.onended = () => {
        if (!isPlayingFile) return;
        if (fileEngine) {
            fileEngine.push(fileData.subarray(fileFed));
            fileFed = fileData.length;
            fileEngine.flush();
        }
        stopFilePlayback();
        statusText.textContent = say("Status: Finished");
    };

    fileT0 = audioCtx.currentTime + 0.05;
    activeFileSource.start(fileT0);
    isPlayingFile = true;
    playFileBtn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg> ${say("Stop")}`;
    statusText.textContent = say("Status: Playing and decoding...");

    decodedText = "";
    currentSymbolBuffer = "";
    hasReceivedFirstChar = false;
    showListeningAnimation(); 

    startMeter(fileEngine);
    filePump();
}

function filePump() {
    if (!isPlayingFile) return;
    const fs = loadedAudioBuffer.sampleRate;
    let pos = Math.floor((audioCtx.currentTime - fileT0 - (audioCtx.outputLatency || 0)) * fs);
    pos = Math.max(0, Math.min(fileData.length, pos));
    if (pos > fileFed && fileEngine) {
        fileEngine.push(fileData.subarray(fileFed, pos));
        fileFed = pos;
    }
    fileAnimFrameId = requestAnimationFrame(filePump);
}

function stopFilePlayback() {
    if (!isPlayingFile) return;
    isPlayingFile = false;
    if (fileAnimFrameId) cancelAnimationFrame(fileAnimFrameId);
    stopMeter();
    fileEngine = null;
    if (activeFileSource) {
        activeFileSource.onended = null;
        try { activeFileSource.stop(); } catch (e) {}
        activeFileSource.disconnect();
        activeFileSource = null;
    }
    if (audioCtx && audioCtx.state !== 'closed') audioCtx.close();

    playFileBtn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg> ${say("Play & Decode")}`;
    statusText.textContent = say("Status: Ready");
    resetMeterUI();
    stopPlaceholderLoop();
    commitSymbol();
    if (!hasReceivedFirstChar) {
        liveMorseContainer.classList.remove('centered');
        textDisplay.textContent = "";
        signalDisplay.innerHTML = "";
    }
}
