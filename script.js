// Глобальная переменная
let currentUser = null;

// Инициализация данных при первом запуске
function initData() {
    const existingUsers = localStorage.getItem('bank_users');
    if (!existingUsers) {
        const defaultUsers = [
            { nick: 'admin67', pass: 'sixseven', balance: 999999, clicks: 0, isAdmin: true, usedPromos: [] }
        ];
        localStorage.setItem('bank_users', JSON.stringify(defaultUsers));
    }
    
    const existingPromos = localStorage.getItem('bank_promos');
    if (!existingPromos) {
        const defaultPromos = [
            { code: 'челик', amount: 500, usedBy: [] }
        ];
        localStorage.setItem('bank_promos', JSON.stringify(defaultPromos));
    }
}

// Проверка сессии при загрузке
window.onload = () => {
    initData();
    const savedUser = localStorage.getItem('bank_current_user');
    if (savedUser) {
        const users = JSON.parse(localStorage.getItem('bank_users'));
        currentUser = users.find(u => u.nick === savedUser);
        if (currentUser) {
            showApp();
        }
    }
};

// Авторизация / Регистрация
function login() {
    const nick = document.getElementById('auth-nick').value.trim();
    const pass = document.getElementById('auth-pass').value.trim();

    if (!nick || !pass) {
        alert('Введите ник и пароль!');
        return;
    }

    let users = JSON.parse(localStorage.getItem('bank_users'));
    let user = users.find(u => u.nick === nick);

    if (user) {
        if (user.pass === pass) {
            currentUser = user;
            localStorage.setItem('bank_current_user', nick);
            showApp();
        } else {
            alert('Неверный пароль!');
        }
    } else {
        // Регистрация нового пользователя
        const newUser = { nick, pass, balance: 0, clicks: 0, isAdmin: false, usedPromos: [] };
        users.push(newUser);
        localStorage.setItem('bank_users', JSON.stringify(users));
        currentUser = newUser;
        localStorage.setItem('bank_current_user', nick);
        showApp();
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('bank_current_user');
    document.getElementById('auth-screen').classList.add('active');
    document.getElementById('app-screen').classList.remove('active');
    document.getElementById('auth-nick').value = '';
    document.getElementById('auth-pass').value = '';
}

// Отображение приложения
function showApp() {
    document.getElementById('auth-screen').classList.remove('active');
    document.getElementById('app-screen').classList.add('active');
    
    document.getElementById('user-display').textContent = currentUser.nick;
    updateBalance();
    updateClickerUI();

    // Показываем админ-панель только админу
    if (currentUser.isAdmin) {
        document.getElementById('admin-nav-btn').style.display = 'block';
    } else {
        document.getElementById('admin-nav-btn').style.display = 'none';
    }
    
    showSection('dashboard');
}

// Навигация
function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(sec => sec.classList.remove('active'));
    document.getElementById(sectionId).classList.add('active');
    
    // Очистка сообщений
    document.getElementById('promo-message').textContent = '';
    document.getElementById('admin-user-message').textContent = '';
    document.getElementById('admin-promo-message').textContent = '';
}

// Обновление баланса на экране
function updateBalance() {
    document.getElementById('balance-display').textContent = currentUser.balance;
    saveUsers();
}

function saveUsers() {
    let users = JSON.parse(localStorage.getItem('bank_users'));
    const index = users.findIndex(u => u.nick === currentUser.nick);
    users[index] = currentUser;
    localStorage.setItem('bank_users', JSON.stringify(users));
}

// === КЛИКЕР ===
function handleClick() {
    currentUser.clicks++;
    if (currentUser.clicks >= 5000) {
        currentUser.balance += 10;
        currentUser.clicks = 0; // Сброс прогресса
        alert('🎉 Поздравляем! Вы получили 10 монет за 5000 кликов!');
    }
    updateClickerUI();
    updateBalance();
}

function updateClickerUI() {
    document.getElementById('clicks-left').textContent = 5000 - currentUser.clicks;
}

// === ПРОМОКОДЫ ===
function applyPromo() {
    const input = document.getElementById('promo-input').value.trim();
    const msg = document.getElementById('promo-message');
    
    let promos = JSON.parse(localStorage.getItem('bank_promos'));
    const promo = promos.find(p => p.code.toLowerCase() === input.toLowerCase());

    if (!promo) {
        msg.textContent = '❌ Промокод не найден';
        msg.className = 'error';
        return;
    }

    if (currentUser.usedPromos.includes(promo.code)) {
        msg.textContent = '❌ Вы уже использовали этот промокод';
        msg.className = 'error';
        return;
    }

    currentUser.balance += promo.amount;
    currentUser.usedPromos.push(promo.code);
    
    promo.usedBy.push(currentUser.nick);
    localStorage.setItem('bank_promos', JSON.stringify(promos));
    
    updateBalance();
    msg.textContent = `✅ Успешно! Получено ${promo.amount} монет`;
    msg.className = 'success';
    document.getElementById('promo-input').value = '';
}

// === АДМИН ПАНЕЛЬ ===
function adminModifyBalance() {
    const targetNick = document.getElementById('admin-target-nick').value.trim();
    const amount = parseInt(document.getElementById('admin-amount').value);
    const msg = document.getElementById('admin-user-message');

    if (!targetNick || isNaN(amount)) {
        msg.textContent = '❌ Введите корректный ник и сумму';
        msg.className = 'error';
        return;
    }

    let users = JSON.parse(localStorage.getItem('bank_users'));
    const targetUser = users.find(u => u.nick === targetNick);

    if (!targetUser) {
        msg.textContent = '❌ Пользователь не найден';
        msg.className = 'error';
        return;
    }

    targetUser.balance += amount;
    localStorage.setItem('bank_users', JSON.stringify(users));
    
    msg.textContent = `✅ Баланс пользователя ${targetNick} изменен на ${amount}. Новый баланс: ${targetUser.balance}`;
    msg.className = 'success';
    
    if (targetNick === currentUser.nick) {
        currentUser = targetUser;
        updateBalance();
    }
    
    document.getElementById('admin-target-nick').value = '';
    document.getElementById('admin-amount').value = '';
}

function adminCreatePromo() {
    const code = document.getElementById('new-promo-code').value.trim();
    const amount = parseInt(document.getElementById('new-promo-amount').value);
    const msg = document.getElementById('admin-promo-message');

    if (!code || isNaN(amount)) {
        msg.textContent = '❌ Введите код и сумму';
        msg.className = 'error';
        return;
    }

    let promos = JSON.parse(localStorage.getItem('bank_promos'));
    
    if (promos.find(p => p.code.toLowerCase() === code.toLowerCase())) {
        msg.textContent = '❌ Такой промокод уже существует';
        msg.className = 'error';
        return;
    }

    promos.push({ code: code, amount: amount, usedBy: [] });
    localStorage.setItem('bank_promos', JSON.stringify(promos));
    
    msg.textContent = `✅ Промокод "${code}" на ${amount} монет создан!`;
    msg.className = 'success';
    
    document.getElementById('new-promo-code').value = '';
    document.getElementById('new-promo-amount').value = '';
}