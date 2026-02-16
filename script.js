// ===============================================
// ОСНОВНОЙ СКРИПТ - КОМПЛИМЕНТЫ, ТАЙМЕР, БУКЕТ, ГАЛЕРЕЯ
// ===============================================

// ----- КОМПЛИМЕНТЫ -----
const compliments = [
    'Ты красивее всех героинь из фильмов, которые я когда-либо видел.',
    'С тобой даже самый обычный день становится особенным.',
    'Твоя улыбка — мой любимый источник света.',
    'Я до сих пор не понимаю, как мне так повезло с тобой.',
    'Твои глаза сияют теплее любого заката.',
    'Твой смех — мой любимый звук на свете.',
    'С тобой хочется делиться даже самыми маленькими радостями.',
    'Ты делаешь меня спокойнее, даже когда вокруг хаос.',
    'Ты умеешь поддержать именно теми словами, которые нужны.',
    'Даже когда ты молчишь, с тобой невероятно уютно.',
    'Твоё лицо — моё любимое уведомление.',
    'Ты выглядишь прекрасно в любом настроении — потому что ты живая и настоящая.',
    'Ты — то редкое сочетание внешней красоты и глубины внутри.',
    'Рядом с тобой хочется верить в хорошее будущее.',
    'Ты та самая девочка, о которой сложно перестать думать.',
    'Мне нравится в тебе всё — даже то, что ты считаешь своими минусами.',
    'В твоём взгляде столько жизни, что им можно зажечь целый город.',
    'Ты очень особенная, и никакой другой такой нет.',
    'Твоё сердце — самое красивое, что есть в тебе.',
    'Ты — лучший подарок, который когда-либо делала мне жизнь.'
];

// ----- ВИДЕО (VK) -----
const vkEmbedSrc = 'https://vk.com/video_ext.php?oid=336438984&id=456249767&autoplay=0';

// ----- DOM ЭЛЕМЕНТЫ -----
const complimentBtn = document.getElementById('complimentBtn');
const complimentResult = document.getElementById('complimentResult');
const clipBtn = document.getElementById('clipBtn');
const clipResult = document.getElementById('clipResult');
const mainGiftBtn = document.getElementById('mainGiftBtn');

// ----- ХЕЛПЕРЫ -----
function randomFrom(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

// ----- КОМПЛИМЕНТЫ -----
function createMiniConfetti() {
    const colors = ['#ff6b9c', '#b388ff', '#69db7c', '#ffd966', '#a5d8ff'];
    for (let i = 0; i < 15; i++) {
        const p = document.createElement('span');
        p.className = 'mini-confetti';
        p.style.cssText = `--x:${(Math.random() - 0.5) * 200}px;--r:${Math.random() * 360}deg;--c:${colors[i % colors.length]}`;
        document.body.appendChild(p);
        setTimeout(() => p.remove(), 1200);
    }
}

if (complimentBtn) {
    complimentBtn.addEventListener('click', () => {
        const compliment = randomFrom(compliments);
        complimentResult.innerHTML = `<p>✨ ${compliment}</p>`;
        complimentResult.classList.add('compliment-flash');
        setTimeout(() => complimentResult.classList.remove('compliment-flash'), 600);
        createMiniConfetti();
    });
}

// ----- ВИДЕО -----
if (clipBtn) {
    clipBtn.addEventListener('click', () => {
        clipResult.innerHTML = `
            <div class="video-wrapper">
                <iframe src="${vkEmbedSrc}" allow="autoplay; encrypted-media; fullscreen" allowfullscreen frameborder="0"></iframe>
            </div>
            <p class="small" style="margin-top:10px;"><strong>Тот самый момент из мультфильма 💕</strong></p>
        `;
    });
}

// ===============================================
// ❤️ ТАЙМЕР ЛЮБВИ (ДАТА ИЗМЕНЕНА НА 08.12.2024 22:30)
// ===============================================
const START_DATE = new Date('2024-12-08T22:30:00');
const MS_PER_DAY = 86400000;

function updateLoveTimer() {
    const now = new Date();
    const diff = now - START_DATE;
    const days = Math.floor(diff / MS_PER_DAY);
    const hours = Math.floor((diff % MS_PER_DAY) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);

    const timerEl = document.getElementById('loveTimer');
    if (timerEl) {
        timerEl.innerHTML = `
            <span class="timer-heart">❤️</span>
            <span class="timer-text">
                <strong>${days}</strong> дн <strong>${hours}</strong> ч 
                <strong>${minutes}</strong> мин <strong>${seconds}</strong> сек
            </span>
        `;
    }
    const daysEl = document.getElementById('daysTogether');
    if (daysEl) daysEl.textContent = days;
}

// ===============================================
// 🌸 ВИРТУАЛЬНЫЙ БУКЕТ
// ===============================================
const TELEGRAM_BOT_TOKEN = '8510178038:AAFecn07UrpqSuCepGZw-HyRnbPKT3GN-uk';
const TELEGRAM_CHAT_ID = '380676479';
const FLOWERS_COUNT = 5;
const WATER_INCREMENT = 20;

let flowerWaterLevel = 0;
let flowerBlooms = 0;
let lastWateredDate = null;

function initFlowerGarden() {
    const saved = localStorage.getItem('flowerGarden');
    if (saved) {
        try {
            const data = JSON.parse(saved);
            flowerWaterLevel = data.water || 0;
            flowerBlooms = data.blooms || 0;
            lastWateredDate = data.lastWatered ? new Date(data.lastWatered) : null;
        } catch(e) {}
    }
    
    updateGardenDisplay();
    updateWaterButtonState();
    displayLastWateredInfo();
    
    const waterBtn = document.getElementById('waterFlowersBtn');
    const resetBtn = document.getElementById('resetGardenBtn');
    
    if (waterBtn) waterBtn.addEventListener('click', waterFlowers);
    if (resetBtn) resetBtn.addEventListener('click', resetGarden);
}

function updateGardenDisplay() {
    const garden = document.getElementById('flowerGarden');
    if (!garden) return;
    
    let html = '';
    for (let i = 0; i < FLOWERS_COUNT; i++) {
        if (i < flowerBlooms) {
            html += '<span class="flower bloomed">🌸</span>';
        } else {
            html += '<span class="flower bud">🌱</span>';
        }
    }
    garden.innerHTML = html;
    
    const waterFill = document.getElementById('waterLevelFill');
    if (waterFill) waterFill.style.width = flowerWaterLevel + '%';
    
    const flowerCount = document.getElementById('flowerCount');
    if (flowerCount) flowerCount.innerText = flowerBlooms + '/' + FLOWERS_COUNT;
    
    saveGardenState();
}

function saveGardenState() {
    localStorage.setItem('flowerGarden', JSON.stringify({
        water: flowerWaterLevel,
        blooms: flowerBlooms,
        lastWatered: lastWateredDate ? lastWateredDate.toISOString() : null
    }));
}

function updateWaterButtonState() {
    const waterBtn = document.getElementById('waterFlowersBtn');
    const statusDiv = document.getElementById('flowerStatus');
    
    if (!waterBtn || !statusDiv) return;
    
    const now = new Date();
    const canWater = !lastWateredDate || !isSameDay(lastWateredDate, now);
    
    if (canWater) {
        waterBtn.disabled = false;
        statusDiv.innerHTML = '<span class="status-icon">🌱</span><span class="status-text">Сегодня ещё можно поливать!</span>';
        statusDiv.style.background = 'rgba(64, 192, 87, 0.15)';
        statusDiv.style.color = '#2f9e44';
    } else {
        waterBtn.disabled = true;
        statusDiv.innerHTML = '<span class="status-icon">💤</span><span class="status-text">Сегодня уже поливала. Возвращайся завтра!</span>';
        statusDiv.style.background = 'rgba(255, 193, 7, 0.15)';
        statusDiv.style.color = '#b85e00';
    }
}

function isSameDay(date1, date2) {
    return date1.getFullYear() === date2.getFullYear() &&
           date1.getMonth() === date2.getMonth() &&
           date1.getDate() === date2.getDate();
}

function displayLastWateredInfo() {
    const infoDiv = document.getElementById('lastWateredInfo');
    if (!infoDiv) return;
    
    if (lastWateredDate) {
        const formatted = lastWateredDate.toLocaleString('ru-RU', {
            day: 'numeric',
            month: 'long',
            hour: '2-digit',
            minute: '2-digit'
        });
        infoDiv.innerHTML = `💧 Последний полив: ${formatted}`;
    } else {
        infoDiv.innerHTML = '🌱 Ещё не поливала';
    }
}

async function waterFlowers() {
    const now = new Date();
    if (lastWateredDate && isSameDay(lastWateredDate, now)) {
        showFlowerMessage('❌ Сегодня уже поливала! Возвращайся завтра ❤️', '#ff6b6b');
        updateWaterButtonState();
        return;
    }
    
    flowerWaterLevel = Math.min(100, flowerWaterLevel + WATER_INCREMENT);
    lastWateredDate = now;
    
    if (flowerWaterLevel >= 100 && flowerBlooms < FLOWERS_COUNT) {
        flowerBlooms++;
        flowerWaterLevel = 0;
        
        if (flowerBlooms < FLOWERS_COUNT) {
            showFlowerMessage(`🌸 Ура! Расцвёл новый цветок! (${flowerBlooms}/${FLOWERS_COUNT})`, '#2f9e44');
        }
    }
    
    if (flowerBlooms === FLOWERS_COUNT) {
        createMiniConfetti();
        createMiniConfetti();
        showFlowerMessage('🎉 ПОЗДРАВЛЯЮ! Ты вырастила целый букет! Я дарю тебе настоящие цветы! 💐❤️', '#d6336c');
        await sendBouquetCompleteTelegram();
    } else {
        showFlowerMessage(`💧 Полив +${WATER_INCREMENT}%! Прогресс: ${flowerWaterLevel}%`, '#4dabf7');
    }
    
    updateGardenDisplay();
    updateWaterButtonState();
    displayLastWateredInfo();
    saveGardenState();
}

async function sendBouquetCompleteTelegram() {
    const message = `🌸 *ВИРТУАЛЬНЫЙ БУКЕТ СОБРАН!*\n\nТвоя девушка вырастила целый букет! Подари ей настоящие цветы! 💐❤️\n\n_Время: ${new Date().toLocaleString('ru-RU')}_`;

    try {
        await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: String(TELEGRAM_CHAT_ID),
                text: message,
                parse_mode: 'Markdown'
            })
        });
    } catch (e) {}
}

function resetGarden() {
    if (!confirm('Пересадить цветы заново? Весь прогресс сбросится.')) return;
    
    flowerWaterLevel = 0;
    flowerBlooms = 0;
    lastWateredDate = null;
    
    updateGardenDisplay();
    updateWaterButtonState();
    displayLastWateredInfo();
    saveGardenState();
    
    showFlowerMessage('🌱 Сад обновлён! Начинай заново', '#4dabf7');
}

function showFlowerMessage(text, bgColor = '#2f9e44') {
    const msg = document.getElementById('flowerMessage');
    if (msg) {
        msg.textContent = text;
        msg.style.opacity = '1';
        msg.style.background = bgColor + '20';
        msg.style.color = bgColor;
        
        setTimeout(() => {
            msg.style.opacity = '0';
        }, 4000);
    }
}

// ===============================================
// 📸 ГАЛЕРЕЯ (ссылки на фото — загрузи на imgur.com и вставь прямые ссылки)
// ===============================================
// Замени url на прямые ссылки с imgur.com (загрузи фото → правый клик по фото → "Копировать адрес изображения")
const GALLERY_IMAGES = [
    { url: 'https://i.yapx.ru/c8NDP.jpg', caption: '🍂 Зимняя прогулка, достаточно редкое явление для нас' },
    { url: 'https://i.yapx.ru/c8NEf.jpg', caption: '⛸️ Первый совместный поход на каток, который ты сделала незабываемым' },
    { url: 'https://i.yapx.ru/c8ND5.jpg', caption: '🎄 Наш первый совместный Новый Год' },
    { url: 'https://i.yapx.ru/c8NFC.jpg', caption: '💕 Тот самый момент, когда я забываю обо всём и хочу просто прижиматься к тебе' }
];

let currentSlide = 0;

function initGallery() {
    const track = document.getElementById('galleryTrack');
    const dotsContainer = document.getElementById('galleryDots');
    const totalSlides = GALLERY_IMAGES.length;

    if (!track || !dotsContainer) return;

    track.innerHTML = '';
    dotsContainer.innerHTML = '';

    GALLERY_IMAGES.forEach((item, i) => {
        const slide = document.createElement('div');
        slide.className = 'gallery-item' + (i === 0 ? ' active' : '');
        slide.innerHTML = `
            <div class="gallery-image">
                <img src="${item.url}" alt="Фото ${i + 1}" loading="lazy">
            </div>
            <p class="gallery-caption">${item.caption}</p>
        `;
        track.appendChild(slide);

        const dot = document.createElement('span');
        dot.className = 'dot' + (i === 0 ? ' active' : '');
        dotsContainer.appendChild(dot);
    });

    const prevBtn = document.getElementById('galleryPrevBtn');
    const nextBtn = document.getElementById('galleryNextBtn');
    const dots = dotsContainer.querySelectorAll('.dot');

    function updateGallery(index) {
        if (index < 0) index = totalSlides - 1;
        if (index >= totalSlides) index = 0;
        currentSlide = index;

        track.style.transform = `translateX(-${currentSlide * 100}%)`;

        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === currentSlide);
        });
    }

    if (prevBtn) prevBtn.addEventListener('click', () => updateGallery(currentSlide - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => updateGallery(currentSlide + 1));

    dots.forEach((dot, i) => {
        dot.addEventListener('click', () => updateGallery(i));
    });
}

// ===============================================
// 🎁 ГЛАВНЫЙ ПОДАРОК
// ===============================================
if (mainGiftBtn) {
    mainGiftBtn.addEventListener('click', async function(e) {
        e.preventDefault();
        
        this.disabled = true;
        this.innerHTML = '⏳ Отправка...';
        
        const message = `🎁 *ГЛАВНЫЙ ПОДАРОК!*\n\nТвоя девушка хочет забрать свой подарок — увеличение губ 💋\n\n_Время: ${new Date().toLocaleString('ru-RU')}_`;
        
        try {
            const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    chat_id: String(TELEGRAM_CHAT_ID),
                    text: message,
                    parse_mode: 'Markdown'
                })
            });
            if (!res.ok) throw new Error('Telegram API error');
            
            Swal.fire({
                title: '🎉 Запрос отправлен!',
                text: 'Я получил уведомление и скоро свяжусь с тобой!',
                icon: 'success',
                confirmButtonColor: '#ff6b9c',
                confirmButtonText: '💖 Хорошо',
                background: 'white',
                backdrop: 'rgba(0,0,0,0.6)'
            });
            
        } catch(error) {
            Swal.fire({
                title: '❌ Ошибка',
                text: 'Не удалось отправить. Напиши мне в Telegram @Iightning95',
                icon: 'error',
                confirmButtonColor: '#ff6b9c'
            });
        } finally {
            this.disabled = false;
            this.innerHTML = '🎁 Забрать подарок';
        }
    });
}

// ===============================================
// ❤️ ПАДАЮЩИЕ СЕРДЕЧКИ
// ===============================================
const HEARTS = ['❤️', '💕', '💗', '💖', '💝', '💘'];
const HEART_COUNT = 12;

function createFloatingHearts() {
    const container = document.getElementById('floatingHearts');
    if (!container) return;

    for (let i = 0; i < HEART_COUNT; i++) {
        const heart = document.createElement('span');
        heart.className = 'heart-particle';
        heart.textContent = HEARTS[i % HEARTS.length];
        heart.style.left = Math.random() * 100 + '%';
        heart.style.animationDuration = (12 + Math.random() * 8) + 's';
        heart.style.animationDelay = Math.random() * 5 + 's';
        container.appendChild(heart);
    }
}

// ===============================================
// ИНИЦИАЛИЗАЦИЯ
// ===============================================
document.addEventListener('DOMContentLoaded', function() {
    updateLoveTimer();
    setInterval(updateLoveTimer, 1000);
    initFlowerGarden();
    initGallery();
    createFloatingHearts();
});