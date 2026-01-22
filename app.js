// State
let currentFortuneIndex = -1;
let hasFortune = false; // Track if a fortune has been shown
let currentThemeKey = 'classic';
const lastFortuneIndexByTheme = {};
const THEME_STORAGE_KEY = 'lf-theme';

// DOM Elements > 
const cookieDisplay = document.getElementById('cookieDisplay');
const cookieClosed = document.getElementById('cookieClosed');
const cookieStage = document.getElementById('cookieStage');
const fortuneSlip = document.getElementById('fortuneSlip');
const fortuneText = document.getElementById('fortuneText');
const newFortuneBtn = document.getElementById('newFortuneBtn');
const homeBtn = document.getElementById('homeBtn');
const copyFortuneBtn = document.getElementById('copyFortuneBtn');
const saveImageBtn = document.getElementById('saveImageBtn');
const shareFortuneBtn = document.getElementById('shareFortuneBtn');
const themeButtons = document.querySelectorAll('.btn-toggle[data-theme]');
const toast = document.getElementById('toast');
const actions = document.getElementById('actions');
const root = document.documentElement;
const CLOSED_PAUSE = 300;
const HALF_OPEN_DURATION = 900;
const OPEN_SETTLE = 300;
const CANVAS_WIDTH = 1200;
const CANVAS_HEIGHT = 1600; // 3:4 formaat (portret)
const ACCENT_COLOR = '#7c1010';
const IMAGE_SOURCES = {
    leftBottom: 'Cookie bottomlayer 1.png',
    leftTop: 'Cookie toplayer 1.png',
    rightBottom: 'Cookie bottomlayer 2.png',
    rightTop: 'Cookie toplayer 2.png'
};
const imageCache = {};

function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function nextFrame() {
    return new Promise((resolve) => requestAnimationFrame(() => resolve()));
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    // Show closed cookie on initial load
    showClosedCookie();
    root.classList.remove('has-fortune');
    
    // Restore theme choice
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (savedTheme && FORTUNE_SETS[savedTheme]) {
        currentThemeKey = savedTheme;
    }
    root.dataset.theme = currentThemeKey;
    updateThemeButtons();
    themeButtons.forEach((btn) => btn.addEventListener('click', onThemeChange));
    homeBtn.addEventListener('click', goHome);
    
    // Only show "Nieuwe spreuk" button initially
    if (!navigator.share) {
        shareFortuneBtn.style.display = 'none';
    }
    if (!saveImageBtn) {
        // no-op
    }
});

/**
 * Load a new fortune with 3-phase animation
 */
async function loadFortune() {
    // Hide closed cookie, show animated stage
    hideClosedCookie();
    showCookieStage();
    // sync surrounding UI with cookie state; ensure a rendered baseline
    root.dataset.cookieState = 'closed';
    await nextFrame(); // allow a paint frame for baseline
    
    // Get random fortune
    const fortune = getRandomFortune();
    
    // Phase 1: Closed cookie (brief moment)
    cookieStage.setAttribute('data-state', 'closed');
    fortuneText.textContent = ''; // No text yet
    await delay(CLOSED_PAUSE);

    // Phase 2: Half open - slip appears but empty
    cookieStage.setAttribute('data-state', 'half-open');
    root.dataset.cookieState = 'half-open';
    await delay(HALF_OPEN_DURATION);

    // Phase 3: Fully open - slip shows fortune text
    cookieStage.setAttribute('data-state', 'open');
    root.dataset.cookieState = 'open';
    fortuneText.textContent = fortune;
    hasFortune = true;
    root.classList.add('has-fortune'); // keep secondary actions visible on subsequent animations
    
    await delay(OPEN_SETTLE);
}

/**
 * Get a random fortune that's different from the last one
 */
function getRandomFortune() {
    const fortunes = getActiveFortunes();
    const lastIndex = lastFortuneIndexByTheme[currentThemeKey] ?? -1;
    let newIndex;
    
    // Ensure we don't get the same fortune immediately
    do {
        newIndex = Math.floor(Math.random() * fortunes.length);
    } while (newIndex === lastIndex && fortunes.length > 1);
    
    currentFortuneIndex = newIndex;
    lastFortuneIndexByTheme[currentThemeKey] = newIndex;
    
    return fortunes[newIndex];
}

/**
 * Show closed cookie (homepage state)
 */
function showClosedCookie() {
    cookieClosed.style.display = 'block';
    cookieStage.classList.remove('active');
    cookieStage.setAttribute('data-state', 'closed');
    root.dataset.cookieState = 'closed';
}

function getActiveFortunes() {
    return FORTUNE_SETS[currentThemeKey] ?? FORTUNE_SETS.classic;
}

/**
 * Hide closed cookie
 */
function hideClosedCookie() {
    cookieClosed.style.display = 'none';
}

/**
 * Show cookie stage (animated version)
 */
function showCookieStage() {
    cookieClosed.style.display = 'none'; // Hide closed cookie
    cookieStage.classList.add('active');
    // Trigger entry animation only when coming from closed homepage
    if (!hasFortune) {
        cookieStage.classList.remove('animating');
        // Force reflow for animation
        cookieStage.offsetHeight;
        cookieStage.classList.add('animating');
        setTimeout(() => {
            cookieStage.classList.remove('animating');
        }, 600);
    } else {
        cookieStage.classList.remove('animating');
    }
}

/**
 * Get new fortune
 */
async function newFortune() {
    root.classList.add('is-animating');
    // Disable buttons during animation
    newFortuneBtn.disabled = true;
    copyFortuneBtn.disabled = true;
    saveImageBtn.disabled = true;
    shareFortuneBtn.disabled = true;

    // If we already have a fortune, reset to closed cookie first
    if (hasFortune) {
        // Reset to closed state
        cookieStage.setAttribute('data-state', 'closed');
        fortuneText.textContent = '';
        hideClosedCookie();
        showCookieStage();
        root.dataset.cookieState = 'closed';
        await delay(200); // brief pause before replaying animation
    }
    
    await loadFortune();

    // Re-enable buttons after animation completes
    newFortuneBtn.disabled = false;
    if (hasFortune) {
        copyFortuneBtn.disabled = false;
        saveImageBtn.disabled = false;
        shareFortuneBtn.disabled = false;
    }
    root.classList.remove('is-animating');
}

function goHome() {
    hasFortune = false;
    fortuneText.textContent = '';
    root.classList.remove('has-fortune');
    root.classList.remove('is-animating');
    showClosedCookie();
}

function onThemeChange(event) {
    const selected = event.currentTarget.dataset.theme;
    if (!FORTUNE_SETS[selected]) return;
    
    currentThemeKey = selected;
    root.dataset.theme = currentThemeKey;
    localStorage.setItem(THEME_STORAGE_KEY, currentThemeKey);
    updateThemeButtons();
    
    // Reset view so volgende spreuk uit nieuw thema komt
    hasFortune = false;
    fortuneText.textContent = '';
    root.classList.remove('has-fortune');
    cookieStage.classList.remove('active');
    cookieStage.setAttribute('data-state', 'closed');
    root.dataset.cookieState = 'closed';
    showClosedCookie();
}

function updateThemeButtons() {
    themeButtons.forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.theme === currentThemeKey);
    });
}

/**
 * Copy fortune to clipboard
 */
async function copyFortune() {
    if (!hasFortune) return;
    
    const text = fortuneText.textContent;
    
    try {
        await navigator.clipboard.writeText(text);
        showToast('Gekopieerd!');
    } catch (err) {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.select();
        
        try {
            document.execCommand('copy');
            showToast('Gekopieerd!');
        } catch (fallbackErr) {
            showToast('Kon niet kopiëren');
        }
        
        document.body.removeChild(textArea);
    }
}

/**
 * Share fortune using Web Share API
 */
async function shareFortune() {
    if (!hasFortune) return;
    
    const text = fortuneText.textContent;
    shareFortuneBtn.disabled = true;
    try {
        const blob = await createFortuneImage(text);
        const file = new File([blob], 'little-fortune.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
                title: 'Little Fortune',
                text,
                files: [file]
            });
            showToast('Afbeelding gedeeld');
        } else {
            downloadBlob(blob, 'little-fortune.png');
            showToast('Afbeelding gedownload');
        }
    } catch (err) {
        if (err?.name !== 'AbortError') {
            showToast('Delen mislukt');
        }
    } finally {
        shareFortuneBtn.disabled = false;
    }
}

async function saveFortuneImage() {
    if (!hasFortune) return;
    const text = fortuneText.textContent;
    saveImageBtn.disabled = true;
    try {
        const blob = await createFortuneImage(text);
        downloadBlob(blob, 'little-fortune.png');
        showToast('Afbeelding opgeslagen');
    } catch (err) {
        showToast('Opslaan mislukt');
    } finally {
        saveImageBtn.disabled = false;
    }
}

async function createFortuneImage(text) {
    const canvas = document.createElement('canvas');
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;
    const ctx = canvas.getContext('2d');
    
    // Background
    const gradient = ctx.createLinearGradient(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    gradient.addColorStop(0, '#faf8f5');
    gradient.addColorStop(1, '#f4efe9');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // Subtle vignette
    ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
    ctx.beginPath();
    const stageWidth = CANVAS_WIDTH * 0.9;
    const stageHeight = stageWidth * (6 / 16); // match app aspect ratio
    const stageCenterY = CANVAS_HEIGHT * 0.6;
    ctx.ellipse(CANVAS_WIDTH / 2, stageCenterY + stageHeight * 0.05, stageWidth * 0.48, stageHeight * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Load assets
    const [leftBottom, rightBottom, leftTop, rightTop] = await Promise.all([
        loadImage(IMAGE_SOURCES.leftBottom),
        loadImage(IMAGE_SOURCES.rightBottom),
        loadImage(IMAGE_SOURCES.leftTop),
        loadImage(IMAGE_SOURCES.rightTop)
    ]);
    
    const stageLeft = (CANVAS_WIDTH - stageWidth) / 2;
    const cookieWidth = stageWidth * 0.34;
    const cookieHeight = (cookieWidth / leftBottom.width) * leftBottom.height;
    const centerY = stageCenterY;
    const inset = stageWidth * 0.05;
    const leftCenterX = stageLeft + inset + cookieWidth / 2;
    const rightCenterX = stageLeft + stageWidth - inset - cookieWidth / 2;
    const leftX = leftCenterX - cookieWidth / 2;
    const rightX = rightCenterX - cookieWidth / 2;
    
    // Bottom cookie halves
    drawRotatedImage(ctx, leftBottom, leftX, centerY - cookieHeight / 2, cookieWidth, cookieHeight, -10);
    drawRotatedImage(ctx, rightBottom, rightX, centerY - cookieHeight / 2, cookieWidth, cookieHeight, 10);
    
    // Fortune slip between bottom and top layers
    const slipW = stageWidth * 0.42;
    const slipH = stageHeight * 0.42;
    const slipX = (CANVAS_WIDTH - slipW) / 2;
    const slipY = centerY - slipH / 2;
    drawRoundedRect(ctx, slipX, slipY, slipW, slipH, 12, '#ffffff', 'rgba(0,0,0,0.1)');
    
    // Fortune text
    ctx.fillStyle = '#2c2c2c';
    ctx.font = '32px "providence-sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    wrapText(ctx, text, CANVAS_WIDTH / 2, centerY, slipW - 64, 44);

    // Top cookie halves
    drawRotatedImage(ctx, leftTop, leftX, centerY - cookieHeight / 2, cookieWidth, cookieHeight, -10);
    drawRotatedImage(ctx, rightTop, rightX, centerY - cookieHeight / 2, cookieWidth, cookieHeight, 10);
    
    // Footer brand
    ctx.fillStyle = ACCENT_COLOR;
    ctx.font = '24px "instrument-serif", serif';
    ctx.textAlign = 'center';
    ctx.fillText('Little Fortunes', CANVAS_WIDTH / 2, CANVAS_HEIGHT - 80);
    
    return await new Promise((resolve, reject) => {
        canvas.toBlob((blob) => {
            if (blob) resolve(blob);
            else reject(new Error('Kon geen afbeelding maken'));
        }, 'image/png', 0.95);
    });
}

function wrapText(ctx, text, centerX, centerY, maxWidth, lineHeight) {
    const words = text.split(' ');
    const lines = [];
    let currentLine = '';
    words.forEach((word) => {
        const testLine = currentLine ? `${currentLine} ${word}` : word;
        const metrics = ctx.measureText(testLine);
        if (metrics.width > maxWidth && currentLine) {
            lines.push(currentLine);
            currentLine = word;
        } else {
            currentLine = testLine;
        }
    });
    if (currentLine) lines.push(currentLine);
    
    const totalHeight = lines.length * lineHeight;
    let startY = centerY - totalHeight / 2 + lineHeight / 2;
    lines.forEach((line) => {
        ctx.fillText(line, centerX, startY);
        startY += lineHeight;
    });
}

function drawRoundedRect(ctx, x, y, w, h, r, fill, shadow) {
    if (shadow) {
        ctx.shadowColor = shadow;
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 6;
    }
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
}

function drawRotatedImage(ctx, img, x, y, w, h, rotationDeg = 0) {
    const angle = (rotationDeg * Math.PI) / 180;
    const cx = x + w / 2;
    const cy = y + h / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();
}

function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}

function loadImage(src) {
    if (imageCache[src]) return imageCache[src];
    const promise = new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
    });
    imageCache[src] = promise;
    return promise;
}

/**
 * Show toast notification
 */
function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 2000);
}

// Event listeners
newFortuneBtn.addEventListener('click', newFortune);
copyFortuneBtn.addEventListener('click', copyFortune);
shareFortuneBtn.addEventListener('click', shareFortune);
saveImageBtn.addEventListener('click', saveFortuneImage);

// Keyboard support
document.addEventListener('keydown', (e) => {
    // Space or Enter for new fortune
    if (e.key === ' ' || e.key === 'Enter') {
        // Trigger when the page (or cookie area) has focus to avoid conflicts with buttons
        if (document.activeElement === document.body || cookieDisplay.contains(document.activeElement)) {
            e.preventDefault();
            newFortune();
        }
    }
});
