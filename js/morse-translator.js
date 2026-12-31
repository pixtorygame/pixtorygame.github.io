// The Morse code translator of morse-code-translator.html and tr/mors-kodu-cevirici.html.
const TR = {
    'Play Sound': 'Sesi Çal',
    'Stop': 'Durdur',
    'Copied!': 'Kopyalandı!',
    'No Morse code for: {0}': 'Mors karşılığı yok: {0}',
    'Not a Morse letter: {0} (shown as #)': 'Mors alfabesinde yok: {0} (# olarak gösterildi)'
};
const turkish = document.documentElement.lang === 'tr';
const say = (text, ...values) => (turkish && TR[text] || text).replace(/\{(\d)\}/g, (_, i) => values[i]);

const CODES = {
    A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---',
    K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-',
    U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..',
    0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.',
    '.': '.-.-.-', ',': '--..--', '?': '..--..', "'": '.----.', '!': '-.-.--', '/': '-..-.', '(': '-.--.', ')': '-.--.-',
    '&': '.-...', ':': '---...', ';': '-.-.-.', '=': '-...-', '+': '.-.-.', '-': '-....-', '_': '..--.-', '"': '.-..-.', '$': '...-..-', '@': '.--.-.'
};
const LETTERS = Object.fromEntries(Object.entries(CODES).map(([letter, code]) => [code, letter]));

// Letters outside the international alphabet are sent as the plain letter: Ş as S, É as E
function plain(text) {
    return text.replace(/ı/g, 'i').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').replace(/…/g, '...')
        .replace(/æ/gi, 'ae').replace(/œ/gi, 'oe').replace(/ø/gi, 'o').replace(/ł/gi, 'l')
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
}

function textToMorse(text) {
    const unknown = new Set();
    const morse = plain(text).split('\n').map(line => line.split(/\s+/).map(word => [...word].map(c => {
        if (!CODES[c]) unknown.add(c);
        return CODES[c];
    }).filter(Boolean).join(' ')).filter(Boolean).join(' / ')).join('\n');
    return { result: morse, note: unknown.size ? say('No Morse code for: {0}', [...unknown].join(' ')) : '' };
}

function cleanMorse(morse) {
    return morse.replace(/…/g, '...').replace(/[•·∙●*]/g, '.').replace(/[–—−_]/g, '-').replace(/\|/g, '/');
}

function morseToText(morse) {
    const unknown = new Set();
    const text = cleanMorse(morse).split('\n').map(line => line.split(/\/|\s{2,}/).map(word => word.trim().split(/\s+/).filter(Boolean).map(code => {
        if (!LETTERS[code]) unknown.add(code);
        return LETTERS[code] || '#';
    }).join('')).filter(Boolean).join(' ')).join('\n');
    return { result: text, note: unknown.size ? say('Not a Morse letter: {0} (shown as #)', [...unknown].join(' ')) : '' };
}

const $ = id => document.getElementById(id);
const textField = $('textField'), morseField = $('morseField'), playBtn = $('playBtn'), speed = $('speedRange'), tone = $('toneRange');

function update(from) {
    stop();
    const { result, note } = from === textField ? textToMorse(textField.value) : morseToText(morseField.value);
    (from === textField ? morseField : textField).value = result;
    $('textNote').textContent = from === textField ? note : '';
    $('morseNote').textContent = from === morseField ? note : '';
    playBtn.disabled = !/[.-]/.test(cleanMorse(morseField.value));
}

// --- Sound: a dash is 3 dots long, the gap between letters 3 and between words 7 ---
let audio = null, oscillator = null;

function play() {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    const dot = 1.2 / speed.value, ramp = 0.005;
    const gain = audio.createGain();
    gain.gain.value = 0;
    let at = audio.currentTime + 0.1;
    const words = cleanMorse(morseField.value).split(/\/|\n|\s{2,}/).map(w => w.trim()).filter(Boolean);
    words.forEach(word => {
        word.split(/\s+/).forEach(code => {
            for (const mark of code) {
                if (mark !== '.' && mark !== '-') continue;
                const end = at + (mark === '.' ? dot : 3 * dot);
                gain.gain.setValueAtTime(0, at);
                gain.gain.linearRampToValueAtTime(0.5, at + ramp);
                gain.gain.setValueAtTime(0.5, end - ramp);
                gain.gain.linearRampToValueAtTime(0, end);
                at = end + dot;
            }
            at += 2 * dot;
        });
        at += 4 * dot;
    });
    oscillator = audio.createOscillator();
    oscillator.frequency.value = tone.value;
    oscillator.connect(gain).connect(audio.destination);
    oscillator.onended = stop;
    oscillator.start();
    oscillator.stop(at - 6 * dot);
    playBtn.classList.add('playing');
    $('playText').textContent = say('Stop');
}

function stop() {
    if (!oscillator) return;
    oscillator.onended = null;
    oscillator.stop();
    oscillator.disconnect();
    oscillator = null;
    playBtn.classList.remove('playing');
    $('playText').textContent = say('Play Sound');
}

textField.addEventListener('input', () => update(textField));
morseField.addEventListener('input', () => update(morseField));
playBtn.addEventListener('click', () => oscillator ? stop() : play());
speed.addEventListener('input', () => { $('speedVal').textContent = speed.value + ' WPM'; stop(); });
tone.addEventListener('input', () => { $('toneVal').textContent = tone.value + ' Hz'; stop(); });

// Dot, dash and space buttons, for phones where these are hard to type
document.querySelectorAll('[data-key]').forEach(button => button.addEventListener('click', () => {
    const key = button.dataset.key, start = morseField.selectionStart, end = morseField.selectionEnd, value = morseField.value;
    const from = key === 'back' && start === end ? Math.max(0, start - 1) : start;
    const added = key === 'back' ? '' : key;
    morseField.value = value.slice(0, from) + added + value.slice(end);
    morseField.setSelectionRange(from + added.length, from + added.length);
    update(morseField);
}));

document.querySelectorAll('[data-copy]').forEach(button => button.addEventListener('click', async () => {
    const field = $(button.dataset.copy);
    if (!field.value) return;
    try {
        await navigator.clipboard.writeText(field.value);
    } catch (e) {
        field.select();
        document.execCommand('copy');
    }
    const status = $('copyStatus');
    status.textContent = say('Copied!');
    setTimeout(() => status.textContent = '', 1500);
}));

$('clearBtn').addEventListener('click', () => { textField.value = ''; update(textField); textField.focus(); });

update(textField);
