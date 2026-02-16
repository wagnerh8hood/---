// ===============================================
// АНКЕТА - ИСПРАВЛЕННАЯ ВЕРСИЯ (РАБОТАЕТ 100%)
// ===============================================

// TELEGRAM_BOT_TOKEN и TELEGRAM_CHAT_ID — из script.js (загружается первым)
const QUESTIONNAIRE_KEY = 'girlfriend_answers';

// ID вопросов
const QUESTION_IDS = [
    'q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'q8', 'q9', 'q10',
    'q11', 'q12', 'q13', 'q14', 'q15', 'q16', 'q17'
];

// Названия для дашборда
const QUESTION_TITLES = {
    q1: '🎨 Цвета в одежде',
    q2: '👗 Стиль одежды',
    q3: '🏷️ Любимые бренды',
    q4: '💄 Косметика',
    q5: '🌸 Парфюм',
    q6: '💍 Украшения',
    q7: '🏠 Декор для дома',
    q8: '📚 Книги',
    q9: '🎵 Музыка',
    q10: '🎬 Кино и сериалы',
    q11: '🎯 Хобби',
    q12: '🍽️ Любимая еда',
    q13: '✈️ Путешествия',
    q14: '🎁 Подарки',
    q15: '💐 Цветы',
    q16: '📏 Размеры',
    q17: '⚠️ Аллергии'
};

let answers = {};

// Загрузка из localStorage
function loadAnswers() {
    const saved = localStorage.getItem(QUESTIONNAIRE_KEY);
    if (saved) {
        try {
            answers = JSON.parse(saved);
        } catch(e) {
            answers = {};
        }
    } else {
        answers = {};
    }
}

// Сохранение в localStorage
function saveAnswers() {
    localStorage.setItem(QUESTIONNAIRE_KEY, JSON.stringify(answers));
}

// Заполнение полей из answers
function populateFields() {
    QUESTION_IDS.forEach(id => {
        const field = document.getElementById(id);
        if (field && answers[id]) {
            field.value = answers[id];
        }
    });
}

// Подсчет отвеченных вопросов
function countAnswered() {
    let count = 0;
    QUESTION_IDS.forEach(id => {
        if (answers[id] && answers[id].trim().length > 0) count++;
    });
    return count;
}

// Обновление прогресс-бара
function updateProgressBar() {
    const total = QUESTION_IDS.length;
    const answered = countAnswered();
    const percent = Math.round((answered / total) * 100);
    
    const fill = document.getElementById('staticProgressFill');
    const text = document.getElementById('staticProgressText');
    
    if (fill) fill.style.width = percent + '%';
    if (text) {
        text.textContent = percent + '%';
        text.style.color = percent < 30 ? '#ff6b6b' : percent < 70 ? '#ffa94d' : '#69db7c';
    }
}

// Сохранение текущих значений из полей
function saveCurrentAnswers() {
    QUESTION_IDS.forEach(id => {
        const field = document.getElementById(id);
        if (field) {
            answers[id] = field.value.trim();
        }
    });
    saveAnswers();
    updateProgressBar();
}

// Показать уведомление
function showNotification(message, type = 'success') {
    const notif = document.getElementById('staticNotification');
    if (!notif) return;
    
    notif.textContent = message;
    notif.style.background = type === 'success' ? '#69db7c' : '#ff6b6b';
    notif.classList.add('show');
    
    setTimeout(() => {
        notif.classList.remove('show');
    }, 3000);
}

// Отправка в Telegram — plain text для надёжности
async function sendToTelegram() {
    if (!TELEGRAM_BOT_TOKEN) return false;

    let message = `📋 АНКЕТА - ОБНОВЛЕНИЕ\n\n`;
    let answeredCount = 0;

    QUESTION_IDS.forEach(id => {
        const answer = answers[id];
        if (answer && answer.trim().length > 0) {
            answeredCount++;
            message += `${QUESTION_TITLES[id]}:\n${answer}\n\n`;
        }
    });

    message += `Заполнено: ${answeredCount}/${QUESTION_IDS.length}\n`;
    message += `Обновлено: ${new Date().toLocaleString('ru-RU')}`;

    try {
        const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: String(TELEGRAM_CHAT_ID),
                text: message
            })
        });
        const data = await res.json().catch(() => ({}));
        if (!data.ok) throw new Error(data.description || 'Ошибка');
        return true;
    } catch (e) {
        return false;
    }
}

// Сброс анкеты
function resetQuestionnaire() {
    if (!confirm('Сбросить все ответы в анкете?')) return;
    
    answers = {};
    saveAnswers();
    
    QUESTION_IDS.forEach(id => {
        const field = document.getElementById(id);
        if (field) field.value = '';
    });
    
    updateProgressBar();
    showNotification('🔄 Анкета очищена');
}

// Показ дашборда
function showDashboard() {
    let answeredCount = 0;
    let categoriesHtml = '';
    let insightsHtml = '';
    
    QUESTION_IDS.forEach(id => {
        const answer = answers[id];
        if (answer && answer.trim().length > 0) {
            answeredCount++;
            
            categoriesHtml += `
                <div class="category-stat">
                    <span>${QUESTION_TITLES[id]}</span>
                    <span style="color: #d6336c;">✓</span>
                </div>
            `;
            
            if (insightsHtml.split('<li>').length < 6) {
                const shortAnswer = (answer.length > 30 ? answer.substring(0, 30) + '...' : answer)
                    .replace(/</g, '&lt;').replace(/>/g, '&gt;');
                insightsHtml += `<li><strong>${QUESTION_TITLES[id]}:</strong> ${shortAnswer}</li>`;
            }
        }
    });
    
    const total = QUESTION_IDS.length;
    const percent = Math.round((answeredCount / total) * 100);
    
    // Удаляем старый дашборд если есть
    const oldModal = document.querySelector('.dashboard-modal');
    if (oldModal) oldModal.remove();
    
    const modal = document.createElement('div');
    modal.className = 'dashboard-modal';
    modal.innerHTML = `
        <div class="dashboard-content">
            <div class="dashboard-header">
                <h2 style="color: #d6336c; margin:0;">📊 Твоя статистика</h2>
                <button class="close-dashboard">&times;</button>
            </div>
            
            <div class="stat-card">
                <div class="stat-value">${answeredCount}/${total}</div>
                <div style="font-size:16px; margin-top:10px;">ответов на вопросы</div>
                <div style="margin-top:15px; height:10px; background:rgba(214,51,108,0.1); border-radius:10px;">
                    <div style="width:${percent}%; height:100%; background:linear-gradient(90deg,#ff6b9c,#d6336c); border-radius:10px;"></div>
                </div>
                <div style="margin-top:10px; font-size:14px; color:#5d3f51;">Заполнено на ${percent}%</div>
            </div>
            
            <h3 style="margin:20px 0 10px; color:#1c7ed6;">📋 Отвеченные вопросы</h3>
            <div style="max-height:200px; overflow-y:auto; padding-right:10px;">
                ${categoriesHtml || '<p class="muted">Пока нет ответов</p>'}
            </div>
            
            <h3 style="margin:20px 0 10px; color:#1c7ed6;">💡 Что я знаю о тебе</h3>
            <ul style="background:#f8f9fa; padding:15px; border-radius:16px; list-style:none;">
                ${insightsHtml || '<li class="muted">Заполни анкету, чтобы я узнал тебя лучше</li>'}
            </ul>
            
            ${answers.q16 ? `
                <div style="margin-top:20px; padding:15px; background:#e6f7ff; border-radius:16px;">
                    <h4 style="color:#1c7ed6; margin-bottom:8px;">📏 Размерная сетка</h4>
                    <p>${String(answers.q16).replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>
                </div>
            ` : ''}
            
            <div style="margin-top:20px; text-align:right; color:#8b6a80; font-size:12px;">
                Обновлено: ${new Date().toLocaleString('ru-RU')}
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Закрытие
    const closeBtn = modal.querySelector('.close-dashboard');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => modal.remove());
    }
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.remove();
    });
}

// Инициализация
document.addEventListener('DOMContentLoaded', function() {
    
    // Загружаем ответы
    loadAnswers();
    
    // Заполняем поля
    populateFields();
    
    // Обновляем прогресс
    updateProgressBar();
    
    const saveBtn = document.getElementById('staticSaveBtn');
    if (saveBtn) {
        saveBtn.type = 'button';
        saveBtn.addEventListener('click', async function(e) {
            e.preventDefault();
            saveCurrentAnswers();
            saveBtn.disabled = true;
            saveBtn.innerHTML = '<span class="btn-icon">⏳</span><span>Отправляю...</span>';
            try {
                const sent = await sendToTelegram();
                if (sent) {
                    showNotification('✅ Сохранено и отправлено мне!');
                } else {
                    showNotification('Сохранено локально, но не удалось отправить', 'error');
                }
            } finally {
                saveBtn.disabled = false;
                saveBtn.innerHTML = '<span class="btn-icon">📤</span><span>Отправить мне</span>';
            }
        });
    }

    const resetBtn = document.getElementById('staticResetBtn');
    if (resetBtn) {
        resetBtn.type = 'button';
        resetBtn.addEventListener('click', function(e) {
            e.preventDefault();
            resetQuestionnaire();
        });
    }

    const dashboardBtn = document.getElementById('staticDashboardBtn');
    if (dashboardBtn) {
        dashboardBtn.type = 'button';
        dashboardBtn.addEventListener('click', function(e) {
            e.preventDefault();
            showDashboard();
        });
    }
    
    // Автосохранение при вводе
    QUESTION_IDS.forEach(id => {
        const field = document.getElementById(id);
        if (field) {
            field.addEventListener('input', function() {
                answers[id] = this.value.trim();
                saveAnswers();
                updateProgressBar();
            });
        }
    });
});