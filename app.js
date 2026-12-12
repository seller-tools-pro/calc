let currentMp = 'WB';
let isPro = localStorage.getItem('isPro') === 'true';
let proEmail = localStorage.getItem('proEmail') || '';
let items = JSON.parse(localStorage.getItem('wb_ozon_items') || '[]');

function initAuthUI() {
    const themeBtn = document.getElementById('themeBtn');
    if (themeBtn && !document.getElementById('loginBtn')) {
        const loginBtn = document.createElement('button');
        loginBtn.id = 'loginBtn';
        loginBtn.className = 'theme-btn';
        loginBtn.style.marginLeft = '8px';
        loginBtn.onclick = openModal;
        themeBtn.parentNode.appendChild(loginBtn);
    }
    const keyInput = document.getElementById('proKeyInput');
    if (keyInput && !document.getElementById('proEmailInput')) {
        const emailInput = document.createElement('input');
        emailInput.type = 'email';
        emailInput.id = 'proEmailInput';
        emailInput.placeholder = 'Ваш Email из письма';
        emailInput.style.cssText = 'width:100%;margin-bottom:8px;box-sizing:border-box;';
        keyInput.parentNode.parentNode.insertBefore(emailInput, keyInput.parentNode);
    }
    updateAuthButton();
}

function updateAuthButton() {
    const btn = document.getElementById('loginBtn');
    if (!btn) return;
    if (isPro && proEmail) {
        btn.innerText = '👤 ' + proEmail.split('@')[0] + ' [VIP]';
        btn.style.borderColor = '#10b981';
    } else if (isPro) {
        btn.innerText = '👤 VIP активен';
    } else {
        btn.innerText = '👤 Вход / VIP';
    }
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

    if (vol > 0) {
        const logPrice = currentMp === 'WB' ? (vol <= 1 ? 45 : 45 + Math.ceil(vol - 1) * 14) : (vol <= 1 ? 63 : 63 + Math.ceil(vol - 1) * 12);
        document.getElementById('log').value = logPrice;
    } else {
        document.getElementById('log').value = '';
    }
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
    const defectCost = cost * defectPct;
    const fixedCosts = cost + defectCost + realLog + storage;
    const totalPct = (commPct / 100) + taxAds;

    const profit = price > 0 ? price - fixedCosts - (price * totalPct) : 0;
    const margin = price > 0 ? (profit / price) * 100 : 0;
    const roi = cost > 0 ? (profit / cost) * 100 : 0;
    const zeroPrice = (fixedCosts > 0 && totalPct < 1) ? fixedCosts / (1 - totalPct) : 0;
    const recPrice = ((fixedCosts > 0 || targetProfit > 0) && totalPct < 1) ? (fixedCosts + targetProfit) / (1 - totalPct) : 0;
    const batchCost = cost * batchQty;
    const batchProfit = profit * batchQty;

    return { price, cost, profit, margin, roi, realLog, zeroPrice, recPrice, batchCost, batchProfit };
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
    if (isPro) document.getElementById('proBtn').innerText = '✅ PRO активирован';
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
function closeModal() { document.getElementById('proModal').style.display = 'none'; }
function activatePro() {
    const email = (document.getElementById('proEmailInput')?.value || '').trim();
    const key = document.getElementById('proKeyInput').value.trim().toUpperCase();
    if (!email || !email.includes('@')) return alert('Введите ваш Email, на который придёт чек и ключ!');
    if (key === 'PRO2026') {
        isPro = true;
        proEmail = email;
        localStorage.setItem('isPro', 'true');
        localStorage.setItem('proEmail', email);
        closeModal(); saveAndRender(); checkTrial(); updateAuthButton();
    } else alert('Неверный ключ (для теста: PRO2026)');
}

function toggleTheme() {
    document.body.classList.toggle('dark');
    const isDark = document.body.classList.contains('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    document.getElementById('themeBtn').innerText = isDark ? '☀️ Светлая тема' : '🌙 Тёмная тема';
}
if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark'); document.getElementById('themeBtn').innerText = '☀️ Светлая тема';
}

function startTrial() {
    if (isPro) return alert('У вас уже активирован PRO-доступ!');
    if (localStorage.getItem('trialUsed')) return openModal();
    localStorage.setItem('trialUntil', Date.now() + 3 * 24 * 60 * 60 * 1000);
    localStorage.setItem('trialUsed', 'true');
    checkTrial();
    alert('Пробный период PRO на 3 дня активирован!');
}

function checkTrial() {
    const until = +localStorage.getItem('trialUntil') || 0;
    const btn = document.getElementById('trialBtn');
    if (isPro && !until) { if (btn) btn.style.display = 'none'; return; }
    if (until > Date.now()) {
        isPro = true;
        const daysLeft = Math.ceil((until - Date.now()) / (24 * 60 * 60 * 1000));
        if (btn) { btn.innerText = '⏳ Триал: ' + daysLeft + ' дн.'; btn.style.background = '#059669'; }
        saveAndRender();
    } else if (localStorage.getItem('trialUsed')) {
        if (btn) { btn.innerText = '⌛ Триал завершён'; btn.style.background = '#6b7280'; }
    }
}

initAuthUI(); calc(); saveAndRender(); checkTrial();
