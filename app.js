window.ym = window.ym || function(){ (window.ym.a = window.ym.a || []).push(arguments); };
window.ym.l = 1 * new Date();
const s = document.createElement('script'); s.async = 1; s.src = 'https://mc.' + 'yandex.ru/metrika/tag.js'; document.head.appendChild(s);
ym(115035521, 'init', { ssr:true, webvisor:true, clickmap:true, accurateTrackBounce:true, trackLinks:true });

let currentMp = 'WB';
let isPro = localStorage.getItem('isPro') === 'true';
let proEmail = localStorage.getItem('proEmail') || '';
let items = JSON.parse(localStorage.getItem('wb_ozon_items') || '[]');

function initBetaUI() {
    const themeBtn = document.getElementById('themeBtn');
    if (themeBtn && !document.getElementById('loginBtn')) {
        const loginBtn = document.createElement('button');
        loginBtn.id = 'loginBtn';
        loginBtn.className = 'theme-btn';
        loginBtn.style.marginLeft = '8px';
        loginBtn.onclick = openModal;
        themeBtn.parentNode.appendChild(loginBtn);
    }
    const trialBtn = document.getElementById('trialBtn');
    if (trialBtn) trialBtn.innerText = '🎁 Бесплатный PRO на 30 дней';

    const proBtn = document.getElementById('proBtn');
    if (proBtn && !isPro) proBtn.innerText = '🚀 Открытый бета-тест (0 ₽)';

    const modal = document.getElementById('proModal');
    if (modal) {
        const box = modal.querySelector('.modal-content');
        if (box) {
            box.innerHTML = '<h2 style="margin-top:0;">🎁 Бесплатный PRO на 30 дней</h2>' +
                '<p style="font-size:14px;color:var(--muted);">В честь запуска сервиса мы открываем полный доступ ко всем функциям <b>бесплатно на 30 дней</b>.</p>' +
                '<input type="email" id="proEmailInput" placeholder="Ваш Email для активации" style="width:100%;margin-bottom:12px;box-sizing:border-box;">' +
                '<button class="btn btn-primary" style="width:100%;margin-bottom:10px;" onclick="activateFreeBeta()">Активировать на 30 дней (0 ₽)</button>' +
                '<button class="btn-outline" style="width:100%;" onclick="closeModal()">Закрыть</button>';
        }
    }
    updateAuthButton();
}

function updateAuthButton() {
    const btn = document.getElementById('loginBtn');
    if (!btn) return;
    btn.innerText = (isPro && proEmail) ? '👤 ' + proEmail.split('@')[0] + ' [PRO]' : (isPro ? '👤 PRO активен' : '👤 Вход / PRO');
    if (isPro) btn.style.borderColor = '#10b981';
}

function setMp(mp) {
    currentMp = mp === 'wb' ? 'WB' : 'Ozon';
    document.getElementById('tabWb').className = mp === 'wb' ? 'tab active wb' : 'tab';
    document.getElementById('tabOzon').className = mp === 'ozon' ? 'tab active ozon' : 'tab';
    document.getElementById('comm').placeholder = mp === 'wb' ? '23' : '19';
    calcDim();
}

function clearFields() {
    ['dimL','dimW','dimH','log','itemName','price','cost','comm','buyout','tax','ads','storage','retLog','defect','batchQty','targetProfit'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
    document.getElementById('volText').innerText = '0.0';
    calc();
}

function calcDim() {
    const l = +document.getElementById('dimL').value || 0;
    const w = +document.getElementById('dimW').value || 0;
    const h = +document.getElementById('dimH').value || 0;
    const vol = (l * w * h) / 1000;
    document.getElementById('volText').innerText = vol.toFixed(1);
    document.getElementById('log').value = vol > 0 ? (currentMp === 'WB' ? (vol <= 1 ? 45 : 45 + Math.ceil(vol - 1) * 14) : (vol <= 1 ? 63 : 63 + Math.ceil(vol - 1) * 12)) : '';
    calc();
}
function getMetrics() {
    const price = +document.getElementById('price').value || 0;
    const cost = +document.getElementById('cost').value || 0;
    const commPct = +document.getElementById('comm').value || 0;
    const log = +document.getElementById('log').value || 0;
    const storage = +document.getElementById('storage').value || 0;
    const buyoutVal = document.getElementById('buyout').value;
    const buyout = buyoutVal === '' ? 1 : Math.max(1, +buyoutVal) / 100;
    const taxAds = ((+document.getElementById('tax').value || 0) + (+document.getElementById('ads').value || 0)) / 100;
    const retLog = +document.getElementById('retLog').value || 0;
    const defectPct = (+document.getElementById('defect').value || 0) / 100;
    const batchQty = +document.getElementById('batchQty').value || 0;
    const targetProfit = +document.getElementById('targetProfit').value || 0;

    const realLog = log > 0 ? (log + (1 - buyout) * retLog) / buyout : 0;
    const fixedCosts = cost + (cost * defectPct) + realLog + storage;
    const totalPct = (commPct / 100) + taxAds;

    const profit = price > 0 ? price - fixedCosts - (price * totalPct) : 0;
    const margin = price > 0 ? (profit / price) * 100 : 0;
    const roi = cost > 0 ? (profit / cost) * 100 : 0;
    const zeroPrice = (fixedCosts > 0 && totalPct < 1) ? fixedCosts / (1 - totalPct) : 0;
    const recPrice = ((fixedCosts > 0 || targetProfit > 0) && totalPct < 1) ? (fixedCosts + targetProfit) / (1 - totalPct) : 0;
    return { price, cost, profit, margin, roi, realLog, zeroPrice, recPrice, batchCost: cost * batchQty, batchProfit: profit * batchQty };
}

function calc() {
    const m = getMetrics();
    const pEl = document.getElementById('rProfit');
    pEl.innerText = Math.round(m.profit) + ' ₽';
    pEl.className = 'stat-val ' + (m.profit >= 0 ? 'good' : 'bad');
    document.getElementById('rMargin').innerText = m.margin.toFixed(1) + '%';
    document.getElementById('rLog').innerText = Math.round(m.realLog) + ' ₽';
    document.getElementById('rZeroPrice').innerText = Math.round(m.zeroPrice) + ' ₽';
    document.getElementById('rRecPrice').innerText = Math.round(m.recPrice) + ' ₽';
    document.getElementById('rRoi').innerText = Math.round(m.roi) + '%';
    document.getElementById('rBatchCost').innerText = Math.round(m.batchCost).toLocaleString('ru-RU') + ' ₽';
    const bpEl = document.getElementById('rBatchProfit');
    bpEl.innerText = Math.round(m.batchProfit).toLocaleString('ru-RU') + ' ₽';
    bpEl.className = 'stat-val ' + (m.batchProfit >= 0 ? 'good' : 'bad');
}

function addItem() {
    if (!isPro && items.length >= 2) return openModal();
    const m = getMetrics();
    const name = document.getElementById('itemName').value || 'Товар';
    items.push({ mp: currentMp, name, price: m.price, cost: m.cost, profit: Math.round(m.profit), margin: m.margin.toFixed(1) });
    saveAndRender();
}

function removeItem(i) { items.splice(i, 1); saveAndRender(); }

function saveAndRender() {
    if (isPro) localStorage.setItem('wb_ozon_items', JSON.stringify(items));
    document.getElementById('countItems').innerText = items.length;
    document.getElementById('limitText').innerText = isPro ? 'PRO безлимит' : '2 бесплатно';
    if (isPro) document.getElementById('proBtn').innerText = '✅ PRO активирован (30 дн.)';
    const tbody = document.getElementById('itemsTable');
    tbody.innerHTML = '';
    items.forEach((it, i) => {
        const tr = document.createElement('tr');
        tr.innerHTML = '<td><b>' + it.mp + '</b></td><td>' + it.name + '</td><td>' + it.price + ' ₽</td><td>' + it.cost + ' ₽</td><td class="' + (it.profit >= 0 ? 'good' : 'bad') + '"><b>' + it.profit + ' ₽</b></td><td>' + it.margin + '%</td><td><button onclick="removeItem(' + i + ')" style="border:none;background:none;cursor:pointer;">✕</button></td>';
        tbody.appendChild(tr);
    });
}

function exportCSV() {
    if (!isPro) return openModal();
    let csv = '\uFEFFПлощадка;Товар;Цена;Себестоимость;Прибыль;Маржа %\n';
    items.forEach(it => { csv += [it.mp, it.name, it.price, it.cost, it.profit, it.margin].join(';') + '\n'; });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = 'unit_economika.csv';
    a.click();
}

function openModal() { document.getElementById('proModal').style.display = 'flex'; }
function openModal() {
    const box = document.querySelector('#proModal .modal-content');
    if (box) {
        if (isPro) {
            const until = +getSavedVal('trialUntil') || 0;
            const daysLeft = until > Date.now() ? Math.ceil((until - Date.now()) / (24 * 60 * 60 * 1000)) : 30;
            box.innerHTML = '<h2 style="margin-top:0;">👤 Личный кабинет PRO</h2>' +
                '<p style="font-size:14px;color:var(--muted);">Аккаунт: <b>' + (proEmail || 'Бета-участник') + '</b><br>Статус: <span style="color:#10b981;font-weight:700;">Активен (осталось ' + daysLeft + ' дн.)</span></p>' +
                '<button class="btn" style="width:100%;margin-bottom:10px;background:#ef4444;color:#fff;" onclick="logoutUser()">🚪 Выйти из аккаунта</button>' +
                '<button class="btn-outline" style="width:100%;" onclick="closeModal()">Закрыть</button>';
        } else {
            box.innerHTML = '<h2 style="margin-top:0;">🎁 Бесплатный PRO на 30 дней</h2>' +
                '<p style="font-size:14px;color:var(--muted);">В честь запуска сервиса мы открываем полный доступ ко всем функциям <b>бесплатно на 30 дней</b>.</p>' +
                '<input type="email" id="proEmailInput" placeholder="Ваш Email для активации" style="width:100%;margin-bottom:12px;box-sizing:border-box;">' +
                '<button class="btn btn-primary" style="width:100%;margin-bottom:10px;" onclick="activateFreeBeta()">Активировать на 30 дней (0 ₽)</button>' +
                '<button class="btn-outline" style="width:100%;" onclick="closeModal()">Закрыть</button>';
        }
    }
    document.getElementById('proModal').style.display = 'flex';
}

function logoutUser() {
    localStorage.removeItem('isPro');
    localStorage.removeItem('proEmail');
    localStorage.removeItem('trialUntil');
    document.cookie = 'proEmail=; path=/; max-age=0';
    document.cookie = 'trialUntil=; path=/; max-age=0';
    isPro = false;
    proEmail = '';
    const tBtn = document.getElementById('trialBtn');
    if (tBtn) { tBtn.innerText = '🎁 Бесплатный PRO на 30 дней'; tBtn.style.background = '#10b981'; }
    const pBtn = document.getElementById('proBtn');
    if (pBtn) pBtn.innerText = '🚀 Открытый бета-тест (0 ₽)';
    closeModal();
    saveAndRender();
    updateAuthButton();
}

function closeModal() { document.getElementById('proModal').style.display = 'none'; }
function startTrial() { openModal(); }

function activateFreeBeta() {
    const email = (document.getElementById('proEmailInput')?.value || '').trim().toLowerCase();
    if (!email || !email.includes('@')) return alert('Введите корректный Email для входа!');
    const storageKey = 'betaUntil_' + email;
    let until = +localStorage.getItem(storageKey) || 0;
    if (!until) {
        until = Date.now() + 30 * 24 * 60 * 60 * 1000;
        localStorage.setItem(storageKey, until);
    }
    localStorage.setItem('trialUntil', until);
    localStorage.setItem('proEmail', email);
    document.cookie = 'proEmail=' + encodeURIComponent(email) + '; path=/; max-age=2592000';
    document.cookie = 'trialUntil=' + until + '; path=/; max-age=2592000';
    proEmail = email;
    if (typeof ym === 'function') ym(115035521, 'reachGoal', 'beta_pro_activated');
    closeModal(); checkTrial(); updateAuthButton();
    if (until > Date.now()) {
        const daysLeft = Math.ceil((until - Date.now()) / (24 * 60 * 60 * 1000));
        alert('Вы вошли как ' + email + '. Осталось дней PRO: ' + daysLeft);
    } else {
        alert('Срок 30-дневного бета-доступа для ' + email + ' уже истёк.');
    }
}



function getSavedVal(name) {
    const ls = localStorage.getItem(name);
    if (ls) return ls;
    const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
    return match ? decodeURIComponent(match[2]) : '';
}

function checkTrial() {
    const until = +getSavedVal('trialUntil') || 0;
    proEmail = getSavedVal('proEmail') || proEmail;
    const btn = document.getElementById('trialBtn');
    if (until > Date.now()) {
        isPro = true;
        const daysLeft = Math.ceil((until - Date.now()) / (24 * 60 * 60 * 1000));
        if (btn) { btn.innerText = '⏳ PRO бета: ' + daysLeft + ' дн.'; btn.style.background = '#059669'; }
        saveAndRender(); updateAuthButton();
    } else if (until > 0) {
        isPro = false;
        if (btn) { btn.innerText = '⌛ Бета-период завершён'; btn.style.background = '#6b7280'; }
    }
}

function toggleTheme() {
    document.body.classList.toggle('dark');
    const isDark = document.body.classList.contains('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    document.getElementById('themeBtn').innerText = isDark ? '☀️ Светлая тема' : '🌙 Тёмная тема';
}

if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark');
    document.getElementById('themeBtn').innerText = '☀️ Светлая тема';
}

initBetaUI(); checkTrial(); calc(); saveAndRender(); updateAuthButton();
