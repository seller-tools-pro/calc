let currentMp = 'WB';
let isPro = localStorage.getItem('isPro') === 'true';
let items = JSON.parse(localStorage.getItem('wb_ozon_items') || '[]');

function setMp(mp) {
    currentMp = mp === 'wb' ? 'WB' : 'Ozon';
    document.getElementById('tabWb').className = mp === 'wb' ? 'tab active wb' : 'tab';
    document.getElementById('tabOzon').className = mp === 'ozon' ? 'tab active ozon' : 'tab';
    document.getElementById('comm').value = mp === 'wb' ? 23 : 19;
    calcDim();
}

function calcDim() {
    const l = +document.getElementById('dimL').value || 0;
    const w = +document.getElementById('dimW').value || 0;
    const h = +document.getElementById('dimH').value || 0;
    const vol = (l * w * h) / 1000;
    document.getElementById('volText').innerText = vol.toFixed(1);

    let logPrice = 0;
    if (currentMp === 'WB') {
        logPrice = vol <= 1 ? 45 : 45 + Math.ceil(vol - 1) * 14;
    } else {
        logPrice = vol <= 1 ? 63 : 63 + Math.ceil(vol - 1) * 12;
    }
    document.getElementById('log').value = logPrice;
    calc();
}

function getMetrics() {
    const price = +document.getElementById('price').value || 0;
    const cost = +document.getElementById('cost').value || 0;
    const commPct = +document.getElementById('comm').value || 0;
    const log = +document.getElementById('log').value || 0;
    const storage = +document.getElementById('storage').value || 0;
    const buyout = Math.max(1, +document.getElementById('buyout').value || 100) / 100;
    const taxAds = ((+document.getElementById('tax').value || 0) + (+document.getElementById('ads').value || 0)) / 100;
    const retLog = +document.getElementById('retLog').value || 0;
    const targetProfit = +document.getElementById('targetProfit').value || 0;

    const realLog = (log + (1 - buyout) * retLog) / buyout;
    const fixedCosts = cost + realLog + storage;
    const totalPct = (commPct / 100) + taxAds;

    const profit = price - fixedCosts - (price * totalPct);
    const margin = price > 0 ? (profit / price) * 100 : 0;
    const zeroPrice = totalPct < 1 ? fixedCosts / (1 - totalPct) : 0;
    const recPrice = totalPct < 1 ? (fixedCosts + targetProfit) / (1 - totalPct) : 0;

    return { price, cost, profit, margin, realLog, zeroPrice, recPrice };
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
}

function addItem() {
    if (!isPro && items.length >= 2) return openModal();
    const m = getMetrics();
    const name = document.getElementById('itemName').value || 'Товар';
    items.push({ mp: currentMp, name, price: m.price, cost: m.cost, profit: Math.round(m.profit), margin: m.margin.toFixed(1) });
    saveAndRender();
}

function removeItem(i) {
    items.splice(i, 1);
    saveAndRender();
}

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
    if (document.getElementById('proKeyInput').value.trim().toUpperCase() === 'PRO2026') {
        isPro = true;
        localStorage.setItem('isPro', 'true');
        closeModal();
        saveAndRender();
    } else alert('Неверный ключ (для теста: PRO2026)');
}

calcDim();
saveAndRender();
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
