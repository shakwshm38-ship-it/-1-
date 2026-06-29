const DISCORD_WEBHOOK_URL = "https://discord.com/api/webhooks/1519809637518676209/tAEqCgJBegZeETzmaRp4luNu30s664zPCORsHKuA9eByXWvln2_Lp-7X6KNO5DZ3T8cJ";

// قواعد البيانات المحلية الكاش
let usersDatabase = JSON.parse(localStorage.getItem('rb_users')) || [];
let playerOffers = JSON.parse(localStorage.getItem('rb_player_offers')) || [];
let adminOffers = JSON.parse(localStorage.getItem('rb_admin_offers')) || [
    { title: "سكربت تبرع الإدارة الرسمي الاحترافي", desc: "نظام حماية كامل ضد قفل الحسابات وربط سيرفرات متطور.", price: "400 Robux", img: "", video: "" }
];
let ordersDatabase = JSON.parse(localStorage.getItem('rb_orders')) || [];

let currentUser = null;

// تشغيل الفحص التلقائي للجلسة المحفوظة
document.addEventListener("DOMContentLoaded", () => {
    const loggedInUser = localStorage.getItem('rb_current_session');
    if (loggedInUser) {
        const foundUser = usersDatabase.find(u => u.name === loggedInUser);
        if (foundUser) {
            currentUser = foundUser;
            enterStore();
        }
    }
});

function switchScreen(screenId) {
    document.getElementById('welcome-screen').classList.add('hidden');
    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('register-screen').classList.add('hidden');
    document.getElementById('main-store-screen').classList.add('hidden');
    document.getElementById(screenId).classList.remove('hidden');
}

// إنشاء الحساب
function registerUser() {
    const name = document.getElementById('reg-name').value.trim();
    const roblox = document.getElementById('reg-roblox').value.trim();
    const age = document.getElementById('reg-age').value.trim();
    const national = document.getElementById('reg-national').value.trim();
    const discord = document.getElementById('reg-discord').value.trim();
    const tiktok = document.getElementById('reg-tiktok').value.trim() || "غير متوفر";
    const pass = document.getElementById('reg-pass').value.trim();
    const error = document.getElementById('reg-error');

    if (!name || !roblox || !age || !national || !discord || !pass) {
        error.innerText = "🚨 الرجاء تعبئة كافة الحقول المطلوبة!";
        return;
    }

    if (usersDatabase.some(u => u.name === name)) {
        error.innerText = "❌ اسم العضوية مسجل ومحفوظ مسبقاً!";
        return;
    }

    const newUser = { name, roblox, age, national, discord, tiktok, pass };
    usersDatabase.push(newUser);
    localStorage.setItem('rb_users', JSON.stringify(usersDatabase));
    localStorage.setItem('rb_current_session', name);

    sendToDiscord("🆕 حساب مستخدم جديد", 65280, [
        { name: "👤 الإسم:", value: name, inline: true },
        { name: "🎮 روبلوكس:", value: roblox, inline: true },
        { name: "🔑 كلمة السر لحسابه:", value: pass, inline: false }
    ]);

    currentUser = newUser;
    enterStore();
}

// تسجيل الدخول
function loginUser() {
    const name = document.getElementById('login-name').value.trim();
    const pass = document.getElementById('login-pass').value.trim();
    const error = document.getElementById('login-error');

    const user = usersDatabase.find(u => u.name === name && u.pass === pass);
    if (!user) {
        error.innerText = "❌ الحساب غير متوفر أو كلمة السر غير مطابقة!";
        return;
    }

    localStorage.setItem('rb_current_session', name);
    currentUser = user;
    enterStore();
}

function enterStore() {
    switchScreen('main-store-screen');
    document.getElementById('user-display-name').innerText = currentUser.name;
    renderStoreItems();
    renderPlayerTracking();
}

// طباعة وعرض المنتجات بالمتجر الرئيسي
function renderStoreItems() {
    // 1. عروض الإدارة الرسمية
    const adminArea = document.getElementById('admin-products-area');
    adminArea.innerHTML = "";
    adminOffers.forEach((item, index) => {
        const imgTag = item.img ? `<img src="${item.img}" class="prod-img" onerror="this.style.display='none'">` : '';
        const videoBtn = item.video ? `<a href="${item.video}" target="_blank" class="btn-media">🎥 الفيديو</a>` : '';
        
        adminArea.innerHTML += `
            <div class="product-card" style="border-color: rgba(0, 229, 255, 0.35);">
                ${imgTag}
                <div class="prod-body">
                    <h4>👑 ${item.title}</h4>
                    <p>${item.desc}</p>
                    <div class="prod-meta">
                        <span class="prod-price">${item.price}</span>
                        <div style="display:flex; gap:4px;">
                            ${videoBtn}
                            <button class="btn-buy" onclick="buyAdminProduct(${index})">🛒 شراء</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });

    // 2. سوق وعروض اللاعبين
    const playerArea = document.getElementById('player-products-area');
    playerArea.innerHTML = "";
    playerOffers.forEach(item => {
        const imgTag = item.img ? `<img src="${item.img}" class="prod-img" onerror="this.style.display='none'">` : '';
        const videoBtn = item.video ? `<a href="${item.video}" target="_blank" class="btn-media">🎥 الفيديو</a>` : '';
        
        playerArea.innerHTML += `
            <div class="product-card">
                ${imgTag}
                <div class="prod-body">
                    <h4>${item.title}</h4>
                    <p>📟 المطور: ${item.publisher}<br>📞 تواصل: ${item.contact}</p>
                    <div class="prod-meta">
                        <span class="prod-price">💰 ${item.price}</span>
                        ${videoBtn}
                    </div>
                </div>
            </div>
        `;
    });
}

// لاعب يقوم بطلب شراء منتج إدارة (مثل أمازون)
function buyAdminProduct(index) {
    const product = adminOffers[index];
    const orderId = "ORD-" + Math.floor(100000 + Math.random() * 900000);
    
    const newOrder = {
        id: orderId,
        buyer: currentUser.name,
        roblox: currentUser.roblox,
        discord: currentUser.discord,
        productTitle: product.title,
        price: product.price,
        status: "قيد المراجعة الإدارية",
        statusCode: "pending", // pending, working, completed, rejected
        timeEstimate: "بإنتظار قبول الإدارة"
    };

    ordersDatabase.push(newOrder);
    localStorage.setItem('rb_orders', JSON.stringify(ordersDatabase));

    // إرسال إشعار فوري للويب هوك بطلب شراء جديد لمنتج إدارة
    sendToDiscord("📥 طلب شراء منتج إداري جديد", 16753920, [
        { name: "🆔 رقم الطلب المتسلسل:", value: orderId, inline: true },
        { name: "👑 السكربت المطلوب:", value: product.title, inline: true },
        { name: "👤 اللاعب المشتري:", value: currentUser.name, inline: true },
        { name: "🎮 حساب المشتري بروبلوكس:", value: currentUser.roblox, inline: true },
        { name: "💬 ديسكورد للتوصيل:", value: currentUser.discord, inline: true },
        { name: "💰 السعر المتفق عليه:", value: product.price, inline: true }
    ]);

    alert(`تم إرسال طلب الشراء إلى الإدارة بنجاح! رقم الطلب: ${orderId}. تابع حالته في أعلى الصفحة.`);
    renderPlayerTracking();
}

// عرض شاشة تتبع الطلبات الخاصة باللاعب الحالي في الواجهة
function renderPlayerTracking() {
    const zone = document.getElementById('player-tracking-zone');
    const area = document.getElementById('tracking-cards-area');
    
    const myOrders = ordersDatabase.filter(o => o.buyer === currentUser.name);
    if (myOrders.length === 0) {
        zone.classList.add('hidden');
        return;
    }

    zone.classList.remove('hidden');
    area.innerHTML = "";
    
    myOrders.forEach(order => {
        area.innerHTML += `
            <div class="track-card animate-fade">
                <div>
                    <strong>📦 منتج: ${order.productTitle}</strong> (رقم: ${order.id})<br>
                    <small style="color:var(--text-muted);">السعر: ${order.price}</small>
                </div>
                <div>
                    <span class="status-badge ${order.statusCode}">${order.status}</span>
                </div>
                <div style="font-size:12px; color:var(--cyan);">
                    ⏳ الوقت والتسليم: <strong>${order.timeEstimate}</strong>
                </div>
            </div>
        `;
    });
}

// إضافة عرض من لاعب عادي
function submitPlayerOffer() {
    const title = document.getElementById('p-title').value.trim();
    const img = document.getElementById('p-img').value.trim();
    const video = document.getElementById('p-video').value.trim();
    const price = document.getElementById('p-price').value.trim();
    const contact = document.getElementById('p-contact').value.trim();

    if (!title || !price || !contact) return alert("اكمل البيانات الأساسية للعرض");

    const newOffer = { title, img, video, price, contact, publisher: currentUser.name };
    playerOffers.push(newOffer);
    localStorage.setItem('rb_player_offers', JSON.stringify(playerOffers));

    closePlayerModal();
    renderStoreItems();
}

// ================= لوحة تحكم الإدارة الشاملة (الباسوورد: 123) =================
function verifyAdminKey() {
    if (document.getElementById('admin-pass-key').value === "123") {
        document.getElementById('admin-auth-zone').classList.add('hidden');
        document.getElementById('admin-control-zone').classList.remove('hidden');
        switchAdminTab('products');
    } else {
        alert("رمز الإدارة خاطئ!");
    }
}

function switchAdminTab(tabName) {
    document.getElementById('admin-tab-products').classList.add('hidden');
    document.getElementById('admin-tab-orders').classList.add('hidden');
    document.getElementById('admin-tab-users').classList.add('hidden');
    
    document.getElementById('tab-btn-products').classList.remove('active');
    document.getElementById('tab-btn-orders').classList.remove('active');
    document.getElementById('tab-btn-users').classList.remove('active');

    if (tabName === 'products') {
        document.getElementById('admin-tab-products').classList.remove('hidden');
        document.getElementById('tab-btn-products').classList.add('active');
        loadAdminProductsManagement();
    } else if (tabName === 'orders') {
        document.getElementById('admin-tab-orders').classList.remove('hidden');
        document.getElementById('tab-btn-orders').classList.add('active');
        loadAdminOrdersManagement();
    } else if (tabName === 'users') {
        document.getElementById('admin-tab-users').classList.remove('hidden');
        document.getElementById('tab-btn-users').classList.add('active');
        renderUsersList(usersDatabase);
    }
}

function loadAdminProductsManagement() {
    const containerOwn = document.getElementById('admin-own-products-list');
    containerOwn.innerHTML = "";
    adminOffers.forEach((item, index) => {
        containerOwn.innerHTML += `
            <div class="adm-del-row"><span>👑 ${item.title}</span>
            <button onclick="adminDeleteOwnProduct(${index})" style="background:var(--red); border:none; color:#fff; padding:3px 7px; border-radius:4px; cursor:pointer;">حذف</button></div>`;
    });

    const containerPlayers = document.getElementById('admin-delete-list');
    containerPlayers.innerHTML = "";
    playerOffers.forEach((item, index) => {
        containerPlayers.innerHTML += `
            <div class="adm-del-row"><span>🛒 ${item.title} (${item.publisher})</span>
            <button onclick="adminDeletePlayerOffer(${index})" style="background:var(--red); border:none; color:#fff; padding:3px 7px; border-radius:4px; cursor:pointer;">حذف</button></div>`;
    });
}

function adminDeleteOwnProduct(index) {
    adminOffers.splice(index, 1);
    localStorage.setItem('rb_admin_offers', JSON.stringify(adminOffers));
    loadAdminProductsManagement();
    renderStoreItems();
}

function adminDeletePlayerOffer(index) {
    playerOffers.splice(index, 1);
    localStorage.setItem('rb_player_offers', JSON.stringify(playerOffers));
    loadAdminProductsManagement();
    renderStoreItems();
}

function submitAdminProduct() {
    const title = document.getElementById('a-title').value.trim();
    const desc = document.getElementById('a-desc').value.trim();
    const img = document.getElementById('a-img').value.trim();
    const video = document.getElementById('a-video').value.trim();
    const price = document.getElementById('a-price').value.trim();

    if (!title || !price) return alert("اكمل البيانات");
    adminOffers.push({ title, desc, img, video, price });
    localStorage.setItem('rb_admin_offers', JSON.stringify(adminOffers));
    
    document.getElementById('a-title').value = "";
    document.getElementById('a-desc').value = "";
    loadAdminProductsManagement();
    renderStoreItems();
}

// عرض وإدارة الطلبات بنظام الأقسام (أمازون الكامل للتحكم)
function loadAdminOrdersManagement() {
    const container = document.getElementById('admin-orders-list');
    container.innerHTML = "";
    if (ordersDatabase.length === 0) {
        container.innerHTML = "<p style='color:var(--text-muted); font-size:12px; padding:10px;'>لا توجد طلبات شراء واردة حتى الآن.</p>";
        return;
    }

    ordersDatabase.forEach((order, index) => {
        let actionContent = "";
        
        if (order.statusCode === "pending") {
            actionContent = `
                <button onclick="updateOrderStatus(${index}, 'مقبول وقيد التجهيز', 'working')" style="background:var(--blue); border:none; padding:5px 12px; border-radius:5px; color:#fff; font-weight:bold; cursor:pointer;">🟢 قبول الطلب</button>
                <button onclick="updateOrderStatus(${index}, 'تم رفض الطلب من الإدارة', 'rejected')" style="background:var(--red); border:none; padding:5px 12px; border-radius:5px; color:#fff; font-weight:bold; cursor:pointer;">🔴 رفض الطلب</button>
            `;
        } else if (order.statusCode === "working") {
            actionContent = `
                <label style="font-size:12px; color:var(--text-muted);">تحديث حالة أمازون للتسليم:</label>
                <select onchange="changeLiveStatus(${index}, this.value)">
                    <option value="تم الاستلام وقيد العمل">تم الاستلام وقيد العمل</option>
                    <option value="جاري فحص وتجهيز السكربت">جاري فحص وتجهيز السكربت</option>
                    <option value="سيتم التوصيل والتسليم فوراً">سيتم التوصيل والتسليم فوراً</option>
                </select>
                <input type="text" placeholder="الوقت المتبقي (مثال: ساعتين)" onchange="updateOrderTime(${index}, this.value)" style="padding:4px; font-size:11px; width:150px; margin-right:5px;">
                <button onclick="updateOrderStatus(${index}, 'تم التسليم بنجاح ✔️', 'completed')" style="background:var(--green); border:none; padding:4px 10px; border-radius:4px; color:#000; font-weight:bold; cursor:pointer; margin-right:5px;">✔️ إنهاء وتوصيل</button>
            `;
        } else {
            actionContent = `<span style="color:var(--text-muted); font-size:12px;">تمت معالجة الطلب وإغلاقه بنجاح.</span>`;
        }

        container.innerHTML += `
            <div class="order-manage-card animate-fade">
                <div style="display:flex; justify-content:space-between; flex-wrap:wrap;">
                    <span>🆔 <strong>رقم الطلب:</strong> ${order.id} | 👑 <strong>المنتج:</strong> ${order.productTitle}</span>
                    <span class="status-badge ${order.statusCode}">${order.status}</span>
                </div>
                <div style="font-size:12px; color:rgba(255,255,255,0.7); margin-top:5px;">
                    👤 <strong>المشتري:</strong> ${order.buyer} | 🎮 <strong>روبلوكس:</strong> ${order.roblox} | 💬 <strong>ديسكورد:</strong> ${order.discord}
                </div>
                <div class="order-actions-zone">
                    ${actionContent}
                </div>
            </div>
        `;
    });
}

function updateOrderStatus(index, textStatus, code) {
    ordersDatabase[index].status = textStatus;
    ordersDatabase[index].statusCode = code;
    if (code === 'working') ordersDatabase[index].timeEstimate = "قيد التجهيز";
    if (code === 'completed') ordersDatabase[index].timeEstimate = "تم التسليم بنجاح";
    if (code === 'rejected') ordersDatabase[index].timeEstimate = "مرفوض";

    localStorage.setItem('rb_orders', JSON.stringify(ordersDatabase));
    
    // إرسال التحديث المباشر للديسكورد ويب هوك لتنبيهك بالسيرفر
    sendToDiscord("⚙️ تحديث حالة طلب الشراء الإداري", 3447003, [
        { name: "🆔 رقم الطلب المعدل:", value: ordersDatabase[index].id },
        { name: "👑 المنتج المستهدف:", value: ordersDatabase[index].productTitle },
        { name: "🚦 الحالة الجديدة المعتمدة:", value: textStatus }
    ]);

    loadAdminOrdersManagement();
    renderPlayerTracking();
}

function changeLiveStatus(index, value) {
    ordersDatabase[index].status = value;
    localStorage.setItem('rb_orders', JSON.stringify(ordersDatabase));
    renderPlayerTracking();
}

function updateOrderTime(index, timeText) {
    ordersDatabase[index].timeEstimate = timeText;
    localStorage.setItem('rb_orders', JSON.stringify(ordersDatabase));
    renderPlayerTracking();
}

// عرض وإدارة المستخدمين وحذفهم نهائياً من قاعدة البيانات
function renderUsersList(usersArray) {
    const container = document.getElementById('admin-all-users-cards');
    container.innerHTML = "";
    if (usersArray.length === 0) return;

    usersArray.forEach(user => {
        container.innerHTML += `
            <div class="user-info-card animate-fade">
                <div class="user-card-header">
                    <span>👤 ${user.name}</span>
                    <button onclick="adminDeleteUser('${user.name}')" style="background:var(--red); border:none; color:#fff; padding:2px 6px; border-radius:4px; font-size:10px; font-weight:bold; cursor:pointer;">حذف العضو نهائياً 🗑️</button>
                </div>
                <div class="user-card-body">
                    <p>🎮 <strong>روبلوكس:</strong> ${user.roblox}</p>
                    <p>💬 <strong>ديسكورد:</strong> ${user.discord}</p>
                    <p>🔑 <strong>باسوورد:</strong> ${user.pass}</p>
                </div>
            </div>
        `;
    });
}

// دالة حذف اللاعب نهائياً من الموقع والنظام
function adminDeleteUser(username) {
    if (!confirm(`هل أنت متأكد من حذف حساب اللاعب [ ${username} ] بالكامل من النظام؟`)) return;

    usersDatabase = usersDatabase.filter(u => u.name !== username);
    localStorage.setItem('rb_users', JSON.stringify(usersDatabase));
    
    // إرسال إشعار فوري بحذف اللاعب للديسكورد ويب هوك
    sendToDiscord("🚨 قامت الإدارة بحذف لاعب بالكامل", 16711680, [
        { name: "👤 اسم اللاعب المطرود:", value: username },
        { name: "👑 الإجراء بواسطة المسؤول:", value: currentUser.name }
    ]);

    // إذا كان اللاعب المحذوف هو نفسه مسجل الدخول حالياً، يطرده برا الموقع
    if (localStorage.getItem('rb_current_session') === username) {
        logoutMain();
    } else {
        renderUsersList(usersDatabase);
    }
}

function filterUsersList() {
    const query = document.getElementById('admin-search-users').value.toLowerCase().trim();
    const filtered = usersDatabase.filter(u => u.name.toLowerCase().includes(query) || u.roblox.toLowerCase().includes(query));
    renderUsersList(filtered);
}

function openPlayerModal() { document.getElementById('player-modal').classList.remove('hidden'); }
function closePlayerModal() { document.getElementById('player-modal').classList.add('hidden'); }
function openAdminModal() { 
    document.getElementById('admin-modal').classList.remove('hidden'); 
    document.getElementById('admin-auth-zone').classList.remove('hidden');
    document.getElementById('admin-control-zone').classList.add('hidden');
}
function closeAdminModal() { document.getElementById('admin-modal').classList.add('hidden'); }

function logoutMain() {
    localStorage.removeItem('rb_current_session');
    currentUser = null;
    switchScreen('welcome-screen');
}

function sendToDiscord(actionTitle, embedColor, fieldsArray) {
    const data = { embeds: [{ title: actionTitle, color: embedColor, fields: fieldsArray, footer: { text: "مرصد تحكم وتتبع ROBLOX-BOT" }, timestamp: new Date() }] };
    fetch(DISCORD_WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).catch(err => console.log(err));
}