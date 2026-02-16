// ===============================================
// ВИШЛИСТ - ИСПРАВЛЕННАЯ ВЕРСИЯ (РАБОТАЕТ 100%)
// ===============================================

const WISHLIST_KEY = 'wishlist_items';
// TELEGRAM_BOT_TOKEN и TELEGRAM_CHAT_ID — из script.js (загружается первым)

let wishes = [];

// Категории
const categories = [
    { id: 'clothes', name: '👕 Одежда', emoji: '👕' },
    { id: 'shoes', name: '👠 Обувь', emoji: '👠' },
    { id: 'cosmetics', name: '💄 Косметика', emoji: '💄' },
    { id: 'jewelry', name: '💍 Украшения', emoji: '💍' },
    { id: 'tech', name: '📱 Техника', emoji: '📱' },
    { id: 'other', name: '✨ Другое', emoji: '✨' }
];

// Приоритеты
const priorities = [
    { id: 'high', name: '🔥 Очень хочу', color: '#ff6b6b', emoji: '🔥' },
    { id: 'medium', name: '💖 Хотелось бы', color: '#ffa94d', emoji: '💖' },
    { id: 'low', name: '💭 Было бы круто', color: '#4dabf7', emoji: '💭' }
];

// Загрузка из localStorage
function loadWishes() {
    const stored = localStorage.getItem(WISHLIST_KEY);
    wishes = stored ? JSON.parse(stored) : [];
}

// Сохранение в localStorage
function saveWishes() {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishes));
}

// Экранирование HTML для безопасности
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Валидация: обязательно только название. Ссылка и заметки — необязательно.
function validateWishForm() {
    const titleInput = document.getElementById('wishTitleInput');
    const urlInput = document.getElementById('wishUrlInput');
    if (!titleInput || !urlInput) return { valid: false, error: 'Форма не найдена' };

    const title = titleInput.value.trim();
    const url = urlInput.value.trim();

    if (!title) return { valid: false, error: 'Введи название желания' };
    if (url) {
        try {
            new URL(url);
        } catch (e) {
            return { valid: false, error: 'Ссылка должна начинаться с https://' };
        }
    }
    return { valid: true };
}

// Очистка формы
function clearForm() {
    const urlInput = document.getElementById('wishUrlInput');
    const titleInput = document.getElementById('wishTitleInput');
    const categorySelect = document.getElementById('wishCategorySelect');
    const notesInput = document.getElementById('wishNotesInput');
    const mediumRadio = document.querySelector('input[name="priority"][value="medium"]');
    
    if (urlInput) urlInput.value = '';
    if (titleInput) titleInput.value = '';
    if (categorySelect) categorySelect.value = 'clothes';
    if (notesInput) notesInput.value = '';
    if (mediumRadio) mediumRadio.checked = true;
}

// Показать уведомление
function showNotification(message, type = 'success') {
    const successMsg = document.getElementById('wishSuccessMessage');
    if (!successMsg) return;
    
    successMsg.innerHTML = `<span class="success-icon">${type === 'success' ? '💝' : '❌'}</span><span>${message}</span>`;
    successMsg.style.display = 'flex';
    successMsg.classList.add('show');
    
    setTimeout(() => {
        successMsg.classList.remove('show');
        setTimeout(() => {
            successMsg.style.display = 'none';
        }, 300);
    }, 3000);
}

// Отображение желаний
function displayWishes() {
    const container = document.getElementById('wishListResult');
    const clearBtn = document.getElementById('clearWishesBtn');
    const exportBtn = document.getElementById('exportWishesBtn');
    
    if (!container) return;
    
    loadWishes();
    
    if (wishes.length === 0) {
        container.innerHTML = `
            <div class="empty-wishlist">
                <span class="empty-icon">🎁</span>
                <p>Пока нет желаний</p>
                <p class="small muted">Добавь первое желание выше</p>
            </div>
        `;
        if (clearBtn) clearBtn.style.display = 'none';
        if (exportBtn) exportBtn.style.display = 'none';
        return;
    }
    
    if (clearBtn) clearBtn.style.display = 'inline-flex';
    if (exportBtn) exportBtn.style.display = 'inline-flex';
    
    // Группировка по категориям
    const grouped = {};
    wishes.forEach(wish => {
        if (!grouped[wish.category]) grouped[wish.category] = [];
        grouped[wish.category].push(wish);
    });
    
    let html = '';
    
    categories.forEach(cat => {
        const catWishes = grouped[cat.id] || [];
        if (catWishes.length === 0) return;
        
        html += `<div class="wish-category">`;
        html += `<h3>${cat.emoji} ${cat.name} <span class="category-count">${catWishes.length}</span></h3>`;
        
        catWishes.forEach(wish => {
            const priority = priorities.find(p => p.id === wish.priority) || priorities[1];
            const date = new Date(wish.date).toLocaleDateString('ru-RU', { 
                day: 'numeric', 
                month: 'short' 
            });
            
            const safeTitle = escapeHtml(wish.title || 'Без названия');
            const safeNotes = wish.notes ? escapeHtml(wish.notes) : '';
            const hasUrl = wish.url && wish.url.trim().length > 0;
            const safeUrl = hasUrl ? wish.url.replace(/"/g, '&quot;') : '';
            html += `
                <div class="wish-item" data-id="${escapeHtml(wish.id)}">
                    <div class="wish-item-header">
                        <span class="priority-badge" style="background:${priority.color}">
                            ${priority.emoji} ${priority.name}
                        </span>
                        <span class="wish-date">${date}</span>
                        <button class="delete-wish" data-wish-id="${escapeHtml(wish.id)}" title="Удалить">×</button>
                    </div>
                    ${hasUrl ? `<a href="${safeUrl}" target="_blank" rel="noopener" class="wish-title">${safeTitle}</a>` : `<span class="wish-title">${safeTitle}</span>`}
                    ${safeNotes ? `<p class="wish-notes">💬 ${safeNotes}</p>` : ''}
                    <div class="wish-meta">
                        <span class="category-tag">${cat.emoji} ${cat.name}</span>
                        ${hasUrl ? `<a href="${safeUrl}" target="_blank" rel="noopener" class="wish-link"><span>Перейти</span> →</a>` : ''}
                    </div>
                </div>
            `;
        });
        
        html += `</div>`;
    });
    
    container.innerHTML = html;
}

// Добавление желания
async function addWish(e) {
    if (e) {
        e.preventDefault();
        e.stopPropagation();
    }

    const validation = validateWishForm();
    if (!validation.valid) {
        showNotification(validation.error, 'error');
        return;
    }

    const urlInput = document.getElementById('wishUrlInput');
    const titleInput = document.getElementById('wishTitleInput');
    const categorySelect = document.getElementById('wishCategorySelect');
    const notesInput = document.getElementById('wishNotesInput');
    const priorityRadios = document.querySelectorAll('input[name="priority"]');

    const url = urlInput.value.trim();
    const title = titleInput.value.trim();
    
    let selectedPriority = 'medium';
    priorityRadios.forEach(radio => {
        if (radio.checked) selectedPriority = radio.value;
    });
    
    const wish = {
        id: Date.now().toString(),
        url: url,
        title: title,
        category: categorySelect ? categorySelect.value : 'other',
        notes: notesInput ? notesInput.value.trim() : '',
        priority: selectedPriority,
        date: new Date().toISOString()
    };
    
    // Добавляем в массив
    loadWishes();
    wishes.unshift(wish);
    saveWishes();
    
    // Отправляем в Telegram
    await sendWishToTelegram(wish);
    
    // Показываем сообщение об успехе
    showNotification('💝 Желание добавлено!');
    
    // Очищаем форму и обновляем отображение
    clearForm();
    displayWishes();
}

// Отправка в Telegram — plain text (без Markdown) для надёжности
async function sendToTelegramApi(text) {
    const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            chat_id: String(TELEGRAM_CHAT_ID),
            text: text,
            disable_web_page_preview: true
        })
    });
    const data = await res.json().catch(() => ({}));
    if (!data.ok) {
        throw new Error(data.description || `HTTP ${res.status}`);
    }
}

// Отправка одного желания в Telegram
async function sendWishToTelegram(wish) {
    const category = categories.find(c => c.id === wish.category)?.name || wish.category;
    const priority = priorities.find(p => p.id === wish.priority) || priorities[1];
    let message = `🎁 НОВОЕ ЖЕЛАНИЕ\n\n${wish.title}\n📌 Категория: ${category}\n🔥 Приоритет: ${priority.name}\n`;
    if (wish.notes) message += `📝 Заметки: ${wish.notes}\n`;
    if (wish.url) message += `🔗 ${wish.url}`;

    try {
        await sendToTelegramApi(message);
    } catch (e) {
        showNotification('Желание добавлено, но не удалось отправить в Telegram', 'error');
    }
}

// Удаление желания
function deleteWish(id) {
    if (!confirm('Удалить это желание?')) return;

    loadWishes();
    wishes = wishes.filter(w => w.id !== id);
    saveWishes();
    displayWishes();
    showNotification('🗑️ Желание удалено');
}

// Очистка всех желаний
function clearAllWishes() {
    if (!confirm('Очистить весь вишлист? Это действие нельзя отменить.')) return;
    
    wishes = [];
    saveWishes();
    displayWishes();
    showNotification('🗑️ Вишлист очищен');
}

// Экспорт всех желаний в Telegram
async function exportAllWishes() {
    loadWishes();
    
    if (wishes.length === 0) {
        showNotification('Нет желаний для экспорта', 'error');
        return;
    }
    
    const exportBtn = document.getElementById('exportWishesBtn');
    if (exportBtn) {
        exportBtn.disabled = true;
        exportBtn.innerHTML = '<span class="btn-icon">⏳</span><span>Отправка...</span>';
    }
    
    let message = `📋 ВИШЛИСТ\n\nВсего: ${wishes.length}\n\n`;

    wishes.forEach((wish, index) => {
        const cat = categories.find(c => c.id === wish.category)?.emoji || '✨';
        const priority = priorities.find(p => p.id === wish.priority) || priorities[1];
        message += `${index + 1}. ${cat} ${wish.title}\n`;
        message += `   ${priority.emoji} ${priority.name}\n`;
        if (wish.url) message += `   🔗 ${wish.url}\n`;
        if (wish.notes) message += `   📝 ${wish.notes}\n`;
        message += '\n';
    });

    message += `Отправлено: ${new Date().toLocaleString('ru-RU')}`;

    try {
        await sendToTelegramApi(message);
        showNotification('✅ Все желания отправлены!');
    } catch (e) {
        showNotification('❌ Не удалось отправить в Telegram', 'error');
    } finally {
        if (exportBtn) {
            exportBtn.disabled = false;
            exportBtn.innerHTML = '<span class="btn-icon">📤</span><span>Отправить мне</span>';
        }
    }
}

// ИНИЦИАЛИЗАЦИЯ
document.addEventListener('DOMContentLoaded', function() {
    
    // Загружаем желания
    loadWishes();
    
    // Отображаем
    displayWishes();
    
    // Назначаем обработчики
    const urlInput = document.getElementById('wishUrlInput');
    const titleInput = document.getElementById('wishTitleInput');
    const submitBtn = document.getElementById('wishSubmitBtn');
    const clearBtn = document.getElementById('clearWishesBtn');
    const exportBtn = document.getElementById('exportWishesBtn');
    
    
    if (submitBtn) {
        submitBtn.type = 'button';
        submitBtn.addEventListener('click', addWish);
    }
    
    if (clearBtn) {
        clearBtn.type = 'button';
        clearBtn.addEventListener('click', function(e) {
            e.preventDefault();
            clearAllWishes();
        });
    }

    if (exportBtn) {
        exportBtn.type = 'button';
        exportBtn.addEventListener('click', function(e) {
            e.preventDefault();
            exportAllWishes();
        });
    }

    // Делегирование для кнопок удаления (динамически создаваемые элементы)
    const wishListResult = document.getElementById('wishListResult');
    if (wishListResult) {
        wishListResult.addEventListener('click', function(e) {
            const btn = e.target.closest('.delete-wish');
            if (btn && btn.dataset.wishId) {
                e.preventDefault();
                deleteWish(btn.dataset.wishId);
            }
        });
    }

});