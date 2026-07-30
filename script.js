// ===== بيانات الدخول =====
const VALID_USERNAME = 'admin';
const VALID_PASSWORD = 'admin123';

// ===== عناصر الدخول =====
const loginOverlay = document.getElementById('loginOverlay');
const appLayout = document.getElementById('appLayout');
const loginForm = document.getElementById('loginForm');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const loginMsg = document.getElementById('loginMsg');

// ===== المشروبات الافتراضية =====
const defaultDrinks = [
    { id: 1, name: 'شاي', emoji: '☕', price: 10, stock: 20 },
    { id: 2, name: 'كولا', emoji: '🥤', price: 15, stock: 15 },
    { id: 3, name: 'قهوة', emoji: '🍵', price: 20, stock: 10 }
];

// ===== الحالة العامة =====
let drinks = [];
let tables = [];
let debts = [];
let nextDrinkId = 4;
let nextTableId = 1;

// ===== دوال الحفظ والتحميل =====
function saveState() {
    const state = { drinks, tables, debts, nextDrinkId, nextTableId };
    localStorage.setItem('finalAppState', JSON.stringify(state));
}
function loadState() {
    const saved = localStorage.getItem('finalAppState');
    if (saved) {
        try {
            const s = JSON.parse(saved);
            drinks = s.drinks || [];
            tables = s.tables || [];
            debts = s.debts || [];
            nextDrinkId = s.nextDrinkId || 4;
            nextTableId = s.nextTableId || 1;
            tables.forEach(t => { if (!t.orders) t.orders = []; });
            drinks.forEach(d => { if (d.stock === undefined) d.stock = 0; });
            return true;
        } catch (e) {}
    }
    return false;
}
function initState() {
    if (!loadState()) {
        drinks = JSON.parse(JSON.stringify(defaultDrinks));
        tables = [];
        debts = [];
        nextDrinkId = 4;
        nextTableId = 1;
        saveState();
    }
}

// ===== العناصر العامة =====
const tabBtns = document.querySelectorAll('.tab-btn');
const tabDrinks = document.getElementById('tabDrinks');
const tabStock = document.getElementById('tabStock');
const tabDebts = document.getElementById('tabDebts');
const drinksContainer = document.getElementById('drinksContainer');
const stockContainer = document.getElementById('stockContainer');
const debtsContainer = document.getElementById('debtsContainer');
const addDrinkBtn = document.getElementById('addDrinkBtn');
const deleteAllDrinksBtn = document.getElementById('deleteAllDrinksBtn');
const addStockBtn = document.getElementById('addStockBtn');
const addDebtDirectBtn = document.getElementById('addDebtDirectBtn');
const clearAllDebtsBtn = document.getElementById('clearAllDebtsBtn');

const addDrinkModal = document.getElementById('addDrinkModal');
const addDrinkModalClose = document.getElementById('addDrinkModalClose');
const newDrinkName = document.getElementById('newDrinkName');
const newDrinkEmoji = document.getElementById('newDrinkEmoji');
const newDrinkPrice = document.getElementById('newDrinkPrice');
const newDrinkStock = document.getElementById('newDrinkStock');
const confirmAddDrink = document.getElementById('confirmAddDrink');

const addStockModal = document.getElementById('addStockModal');
const addStockModalClose = document.getElementById('addStockModalClose');
const stockDrinkSelect = document.getElementById('stockDrinkSelect');
const stockAmount = document.getElementById('stockAmount');
const confirmAddStock = document.getElementById('confirmAddStock');

const tablesGrid = document.getElementById('tablesGrid');
const addTableBtn = document.getElementById('addTableBtn');
const tableCounter = document.getElementById('tableCounter');

const paymentModal = document.getElementById('paymentModal');
const paymentModalClose = document.getElementById('paymentModalClose');
const paymentTotal = document.getElementById('paymentTotal');
const customerName = document.getElementById('customerName');
const paidAmount = document.getElementById('paidAmount');
const paymentError = document.getElementById('paymentError');
const confirmPayment = document.getElementById('confirmPayment');
let currentTableForPayment = null;

const payDebtModal = document.getElementById('payDebtModal');
const payDebtModalClose = document.getElementById('payDebtModalClose');
const debtCustomerName = document.getElementById('debtCustomerName');
const debtRemaining = document.getElementById('debtRemaining');
const payAmount = document.getElementById('payAmount');
const confirmPayDebt = document.getElementById('confirmPayDebt');
let currentDebtId = null;

const addDebtModal = document.getElementById('addDebtModal');
const addDebtModalClose = document.getElementById('addDebtModalClose');
const debtCustomerNameInput = document.getElementById('debtCustomerNameInput');
const debtTotalAmount = document.getElementById('debtTotalAmount');
const debtPaidAmount = document.getElementById('debtPaidAmount');
const debtError = document.getElementById('debtError');
const confirmAddDebt = document.getElementById('confirmAddDebt');

const invoiceModal = document.getElementById('invoiceModal');
const invoiceClose = document.getElementById('invoiceClose');
const invoiceBody = document.getElementById('invoiceBody');
const invoiceTotal = document.getElementById('invoiceTotal');
const closeInvoice = document.getElementById('closeInvoice');

// ===== دوال مساعدة =====
function genId() {
    return Date.now() + Math.floor(Math.random() * 1000);
}
function calcTotal(table) {
    return table.orders.reduce((a, o) => a + (o.price * o.quantity), 0);
}
function fmtDate(d) {
    return new Date(d).toLocaleDateString('ar-SA', {
        year: 'numeric', month: 'short', day: 'numeric',
        hour: '2-digit', minute: '2-digit'
    });
}

// ===== التبويبات =====
tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const tab = btn.dataset.tab;
        tabDrinks.style.display = tab === 'drinks' ? 'flex' : 'none';
        tabStock.style.display = tab === 'stock' ? 'flex' : 'none';
        tabDebts.style.display = tab === 'debts' ? 'flex' : 'none';
        if (tab === 'stock') renderStock();
        if (tab === 'debts') renderDebts();
    });
});

// ===== عرض المشروبات =====
function renderDrinks() {
    drinksContainer.innerHTML = '';
    drinks.forEach(d => {
        const div = document.createElement('div');
        div.className = 'drink-item';
        div.innerHTML = `
            <span class="emoji">${d.emoji}</span>
            <span class="name">${d.name}</span>
            <span class="price">${d.price} ج</span>
            <button class="delete-drink-btn" data-id="${d.id}">✕</button>
        `;
        drinksContainer.appendChild(div);
    });
    document.querySelectorAll('.delete-drink-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = parseInt(btn.dataset.id);
            if (confirm('حذف هذا المشروب؟')) {
                drinks = drinks.filter(d => d.id !== id);
                tables.forEach(t => { t.orders = t.orders.filter(o => o.drinkId !== id); });
                renderDrinks();
                renderTables();
                renderStock();
                saveState();
            }
        });
    });
}

// ===== عرض المخزن =====
function renderStock() {
    stockContainer.innerHTML = '';
    if (!drinks.length) {
        stockContainer.innerHTML = '<div style="color:#6b7280;text-align:center;padding:1rem;">لا توجد مشروبات</div>';
        return;
    }
    drinks.forEach(d => {
        const low = d.stock <= 3;
        const div = document.createElement('div');
        div.className = 'stock-item';
        div.innerHTML = `
            <span class="emoji">${d.emoji}</span>
            <span class="name">${d.name}</span>
            <div class="qty-controls">
                <span class="stock-qty ${low ? 'stock-low' : 'stock-ok'}">${d.stock}</span>
                <button class="edit-stock-btn" data-id="${d.id}" data-action="minus">−1</button>
                <button class="edit-stock-btn" data-id="${d.id}" data-action="plus">+1</button>
            </div>
        `;
        stockContainer.appendChild(div);
    });
    document.querySelectorAll('.edit-stock-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = parseInt(btn.dataset.id);
            const action = btn.dataset.action;
            const d = drinks.find(x => x.id === id);
            if (!d) return;
            if (action === 'plus') d.stock++;
            else if (action === 'minus' && d.stock > 0) d.stock--;
            renderStock();
            saveState();
        });
    });
}

// ===== عرض الديون =====
function renderDebts() {
    debtsContainer.innerHTML = '';
    if (!debts.length) {
        debtsContainer.innerHTML = '<div class="debts-empty">لا توجد ديون</div>';
        return;
    }
    debts.forEach(d => {
        const div = document.createElement('div');
        div.className = 'debt-item';
        div.innerHTML = `
            <div class="debt-header">
                <span class="customer-name">👤 ${d.customerName || 'عميل'}</span>
                <span class="debt-amount">${d.remaining} ج</span>
            </div>
            <div class="debt-date">📅 ${fmtDate(d.date)}</div>
            <div class="debt-table">
                ${d.tableNumber ? '🪑 طاولة ' + d.tableNumber : ''}
                الإجمالي: ${d.total} ج - دفع: ${d.paid} ج
            </div>
            <button class="pay-debt-btn" data-id="${d.id}">💳 تسديد</button>
        `;
        debtsContainer.appendChild(div);
    });
    document.querySelectorAll('.pay-debt-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = parseInt(btn.dataset.id);
            const debt = debts.find(x => x.id === id);
            if (debt) {
                currentDebtId = id;
                debtCustomerName.textContent = debt.customerName || 'عميل';
                debtRemaining.textContent = debt.remaining;
                payAmount.value = debt.remaining;
                payDebtModal.classList.add('active');
            }
        });
    });
}

// ===== تسديد قسط =====
confirmPayDebt.addEventListener('click', () => {
    const amt = parseFloat(payAmount.value);
    if (isNaN(amt) || amt <= 0) { alert('أدخل مبلغاً صحيحاً'); return; }
    const debt = debts.find(d => d.id === currentDebtId);
    if (!debt) return;
    if (amt > debt.remaining) { alert('المبلغ أكبر من المتبقي'); return; }
    debt.remaining -= amt;
    if (debt.remaining <= 0) debts = debts.filter(d => d.id !== currentDebtId);
    payDebtModal.classList.remove('active');
    renderDebts();
    saveState();
    if (!debts.length) tabBtns[0].click();
});
payDebtModalClose.addEventListener('click', () => payDebtModal.classList.remove('active'));
window.addEventListener('click', e => { if (e.target === payDebtModal) payDebtModal.classList.remove('active'); });

// ===== إضافة مشروب =====
addDrinkBtn.addEventListener('click', () => {
    newDrinkName.value = '';
    newDrinkEmoji.value = '🧃';
    newDrinkPrice.value = 10;
    newDrinkStock.value = 10;
    addDrinkModal.classList.add('active');
});
addDrinkModalClose.addEventListener('click', () => addDrinkModal.classList.remove('active'));
window.addEventListener('click', e => { if (e.target === addDrinkModal) addDrinkModal.classList.remove('active'); });
confirmAddDrink.addEventListener('click', () => {
    const name = newDrinkName.value.trim();
    const emoji = newDrinkEmoji.value.trim();
    const price = parseFloat(newDrinkPrice.value);
    const stock = parseInt(newDrinkStock.value) || 0;
    if (!name || !emoji || isNaN(price) || price < 0) { alert('بيانات غير صحيحة'); return; }
    drinks.push({ id: nextDrinkId++, name, emoji, price, stock });
    addDrinkModal.classList.remove('active');
    renderDrinks();
    renderTables();
    renderStock();
    saveState();
});
deleteAllDrinksBtn.addEventListener('click', () => {
    if (confirm('حذف جميع المشروبات؟')) {
        drinks = [];
        tables.forEach(t => t.orders = []);
        renderDrinks();
        renderTables();
        renderStock();
        saveState();
    }
});

// ===== إضافة مخزون =====
addStockBtn.addEventListener('click', () => {
    stockDrinkSelect.innerHTML = '';
    drinks.forEach(d => {
        const opt = document.createElement('option');
        opt.value = d.id;
        opt.textContent = `${d.emoji} ${d.name} (${d.stock})`;
        stockDrinkSelect.appendChild(opt);
    });
    if (!drinks.length) { alert('لا توجد مشروبات'); return; }
    stockAmount.value = 10;
    addStockModal.classList.add('active');
});
addStockModalClose.addEventListener('click', () => addStockModal.classList.remove('active'));
window.addEventListener('click', e => { if (e.target === addStockModal) addStockModal.classList.remove('active'); });
confirmAddStock.addEventListener('click', () => {
    const id = parseInt(stockDrinkSelect.value);
    const amt = parseInt(stockAmount.value);
    if (isNaN(amt) || amt < 1) { alert('أدخل كمية صحيحة'); return; }
    const d = drinks.find(x => x.id === id);
    if (d) d.stock += amt;
    addStockModal.classList.remove('active');
    renderStock();
    saveState();
});

// ===== إضافة دين يدوي =====
addDebtDirectBtn.addEventListener('click', () => {
    debtCustomerNameInput.value = '';
    debtTotalAmount.value = 0;
    debtPaidAmount.value = 0;
    debtError.textContent = '';
    addDebtModal.classList.add('active');
});
addDebtModalClose.addEventListener('click', () => addDebtModal.classList.remove('active'));
window.addEventListener('click', e => { if (e.target === addDebtModal) addDebtModal.classList.remove('active'); });
confirmAddDebt.addEventListener('click', () => {
    const cust = debtCustomerNameInput.value.trim();
    const total = parseFloat(debtTotalAmount.value);
    const paid = parseFloat(debtPaidAmount.value);
    if (!cust) { debtError.textContent = 'أدخل اسم العميل'; return; }
    if (isNaN(total) || total <= 0) { debtError.textContent = 'أدخل مبلغاً صحيحاً'; return; }
    if (isNaN(paid) || paid < 0) { debtError.textContent = 'أدخل المبلغ المدفوع'; return; }
    if (paid > total) { debtError.textContent = 'المدفوع أكبر من الإجمالي'; return; }
    debts.push({ id: genId(), customerName: cust, total, paid, remaining: total - paid, tableNumber: null, date: new Date().toISOString() });
    addDebtModal.classList.remove('active');
    renderDebts();
    saveState();
});
clearAllDebtsBtn.addEventListener('click', () => {
    if (confirm('تسوية جميع الديون؟')) {
        debts = [];
        renderDebts();
        saveState();
        tabBtns[0].click();
    }
});

// ===== عرض الطاولات =====
function renderTables() {
    tablesGrid.innerHTML = '';
    if (!tables.length) {
        tablesGrid.innerHTML = '<p style="color:#6b7280;text-align:center;">لا توجد طاولات. أضف طاولة جديدة.</p>';
        tableCounter.textContent = 'عدد الطاولات: 0';
        return;
    }
    tableCounter.textContent = `عدد الطاولات: ${tables.length}`;

    tables.forEach(table => {
        const total = calcTotal(table);
        let dHTML = '';
        drinks.forEach(drink => {
            const order = table.orders.find(o => o.drinkId === drink.id);
            const qty = order ? order.quantity : 0;
            const itemTotal = order ? drink.price * qty : 0;
            const out = drink.stock <= 0 && qty === 0;
            dHTML += `
                <div class="drink-row-inline ${out ? 'out-of-stock' : ''}">
                    <div class="drink-info">
                        <span class="emoji">${drink.emoji}</span>
                        <span class="name">${drink.name}</span>
                        ${out ? '<span style="color:#ef4444;font-size:0.7rem;">(نفد)</span>' : ''}
                    </div>
                    <div class="drink-controls">
                        <button class="qty-btn minus" data-tid="${table.id}" data-did="${drink.id}" ${qty === 0 ? 'disabled' : ''}>−</button>
                        <span class="drink-qty">${qty}</span>
                        <button class="qty-btn plus" data-tid="${table.id}" data-did="${drink.id}" ${out ? 'disabled' : ''}>+</button>
                    </div>
                    <span class="drink-item-total">${itemTotal} ج</span>
                </div>
            `;
        });

        const card = document.createElement('div');
        card.className = 'table-card';
        card.dataset.tableId = table.id;
        card.innerHTML = `
            <div class="card-header">
                <span class="title">
                    <span class="icon">🪑</span> طاولة ${table.number}
                </span>
                <div class="card-actions-header">
                    <button class="btn-small invoice" data-tid="${table.id}">🧾</button>
                    <button class="btn-small close" data-tid="${table.id}">✕</button>
                </div>
            </div>
            <hr class="divider" />
            <div class="table-drinks">
                ${dHTML}
            </div>
            <hr class="divider" />
            <div class="total-row">
                <span>الإجمالي</span>
                <span>${total} ج</span>
            </div>
            <button class="btn btn-danger btn-small" style="width:100%;margin-top:0.5rem;" data-action="closeAccount" data-tid="${table.id}">💰 إنهاء الحساب</button>
        `;
        tablesGrid.appendChild(card);
    });

    // أزرار + و -
    document.querySelectorAll('.qty-btn.minus').forEach(btn => {
        btn.addEventListener('click', e => {
            if (btn.disabled) return;
            const tid = parseInt(btn.dataset.tid);
            const did = parseInt(btn.dataset.did);
            const table = tables.find(t => t.id === tid);
            if (!table) return;
            const order = table.orders.find(o => o.drinkId === did);
            if (order && order.quantity > 0) {
                order.quantity--;
                const drink = drinks.find(d => d.id === did);
                if (drink) drink.stock++;
                if (order.quantity === 0) table.orders = table.orders.filter(o => o.drinkId !== did);
                renderTables();
                renderStock();
                saveState();
            }
        });
    });
    document.querySelectorAll('.qty-btn.plus').forEach(btn => {
        btn.addEventListener('click', e => {
            if (btn.disabled) return;
            const tid = parseInt(btn.dataset.tid);
            const did = parseInt(btn.dataset.did);
            const table = tables.find(t => t.id === tid);
            if (!table) return;
            const drink = drinks.find(d => d.id === did);
            if (!drink) return;
            if (drink.stock <= 0) { alert('المشروب غير متوفر في المخزن'); return; }
            const exist = table.orders.find(o => o.drinkId === did);
            if (exist) exist.quantity++;
            else table.orders.push({ drinkId: drink.id, name: drink.name, emoji: drink.emoji, price: drink.price, quantity: 1 });
            drink.stock--;
            renderTables();
            renderStock();
            saveState();
        });
    });

    // فاتورة وحذف الطاولة
    document.querySelectorAll('.btn-small.invoice').forEach(btn => {
        btn.addEventListener('click', e => {
            e.stopPropagation();
            const tid = parseInt(btn.dataset.tid);
            const table = tables.find(t => t.id === tid);
            if (!table) return;
            invoiceBody.innerHTML = '';
            if (!table.orders.length) {
                invoiceBody.innerHTML = '<p style="color:#6b7280;text-align:center;">لا توجد طلبات</p>';
            } else {
                table.orders.forEach(o => {
                    const it = o.price * o.quantity;
                    const row = document.createElement('div');
                    row.className = 'invoice-item';
                    row.innerHTML = `<span>${o.emoji} ${o.name} ×${o.quantity}</span><span class="item-total">${it} ج</span>`;
                    invoiceBody.appendChild(row);
                });
            }
            invoiceTotal.innerHTML = `<span>الإجمالي</span><span>${calcTotal(table)} ج</span>`;
            invoiceModal.classList.add('active');
        });
    });
    document.querySelectorAll('.btn-small.close').forEach(btn => {
        btn.addEventListener('click', e => {
            e.stopPropagation();
            const tid = parseInt(btn.dataset.tid);
            if (confirm('حذف هذه الطاولة؟')) {
                tables = tables.filter(t => t.id !== tid);
                renderTables();
                saveState();
            }
        });
    });

    // إنهاء الحساب (فتح نافذة الدفع)
    document.querySelectorAll('[data-action="closeAccount"]').forEach(btn => {
        btn.addEventListener('click', e => {
            e.stopPropagation();
            const tid = parseInt(btn.dataset.tid);
            const table = tables.find(t => t.id === tid);
            if (!table || !calcTotal(table)) { alert('الطاولة فارغة'); return; }
            currentTableForPayment = tid;
            paymentTotal.textContent = calcTotal(table);
            customerName.value = '';
            paidAmount.value = calcTotal(table);
            paymentError.textContent = '';
            paymentModal.classList.add('active');
        });
    });
}

// ===== إضافة طاولة =====
function addTable() {
    tables.push({ id: genId(), number: nextTableId++, orders: [] });
    renderTables();
    saveState();
}
addTableBtn.addEventListener('click', addTable);

// ===== الدفع (إنهاء الحساب) =====
confirmPayment.addEventListener('click', () => {
    const table = tables.find(t => t.id === currentTableForPayment);
    if (!table) return;
    const total = calcTotal(table);
    const paid = parseFloat(paidAmount.value);
    if (isNaN(paid) || paid < 0) { paymentError.textContent = 'أدخل مبلغاً صحيحاً'; return; }
    if (paid > total) { paymentError.textContent = 'المدفوع أكبر من الإجمالي'; return; }
    const rem = total - paid;
    const name = customerName.value.trim() || 'عميل';
    if (rem > 0) {
        debts.push({
            id: genId(),
            tableNumber: table.number,
            customerName: name,
            total, paid,
            remaining: rem,
            date: new Date().toISOString()
        });
    }
    table.orders = [];
    paymentModal.classList.remove('active');
    renderTables();
    saveState();
    renderDebts();
});
paymentModalClose.addEventListener('click', () => paymentModal.classList.remove('active'));
window.addEventListener('click', e => { if (e.target === paymentModal) paymentModal.classList.remove('active'); });

// ===== إغلاق الفاتورة =====
invoiceClose.addEventListener('click', () => invoiceModal.classList.remove('active'));
closeInvoice.addEventListener('click', () => invoiceModal.classList.remove('active'));
window.addEventListener('click', e => { if (e.target === invoiceModal) invoiceModal.classList.remove('active'); });

// ===== تسجيل الدخول =====
loginForm.addEventListener('submit', e => {
    e.preventDefault();
    if (usernameInput.value.trim() === VALID_USERNAME && passwordInput.value.trim() === VALID_PASSWORD) {
        loginOverlay.style.display = 'none';
        appLayout.style.display = 'flex';
        loginMsg.textContent = '';
        initState();
        renderDrinks();
        renderTables();
        renderStock();
        if (!tables.length) addTable();
        renderDebts();
    } else {
        loginMsg.textContent = '❌ اسم المستخدم أو كلمة المرور غير صحيحة';
    }
});