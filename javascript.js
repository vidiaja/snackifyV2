/* ============================================================
   CONFIG — ganti nomor WA di sini
============================================================ */
var WA_NUMBER = '6282340594093';

/* ============================================================
   DATA PRODUK — tambah / edit produk & rasa di sini
============================================================ */
var PRODUCTS = {
    kentang: {
        name:  'Kentang Goreng',
        emoji: '🍟',
        flavors: [
            { id: 'original', name: 'Original', desc: 'Gurih, ringan, klasik', emoji: '🧂' },
            { id: 'pedas', name: 'Pedas', desc: 'Pedes nampol, nagih!', emoji: '🌶️' }
        ],
        sizes: [
            { gram: '', label: 'Kecil',  price: 12000, icon: '🤏' },
            { gram: '', label: 'Sedang', price: 20000, icon: '👌' },
            { gram: '', label: 'Besar',  price: 35000, icon: '🤜' }
        ]
    },
    jasuke: {
        name:  'Jasuke Lumer',
        emoji: '🌽',
        flavors: [
            { id: 'kejususu', name: 'Keju Susu', desc: 'Manis gurih creamy', emoji: '🧀' },
            { id: 'kejucoklat', name: 'Keju Coklat', desc: 'Lumeran coklat manis', emoji: '🍫' },
            { id: 'mozzarella', name: 'Keju Susu Mozarella', desc: 'Melar lumer di mulut!', emoji: '🍕' }
        ],
        sizes: [
            { gram: '', label: 'Kecil',  price: 12000, icon: '🤏' },
            { gram: '', label: 'Sedang', price: 20000, icon: '👌' },
            { gram: '', label: 'Besar',  price: 35000, icon: '🤜' }
        ]
    },
    risol: {
        name:  'Risol Mayo',
        emoji: '🥙',
        flavors: [
            { id: 'original', name: 'Original', desc: 'Gurih, ringan, klasik', emoji: '🧂' },
            { id: 'pedas', name: 'Pedas', desc: 'Pedes nampol, nagih!', emoji: '🌶️' }
        ],
        sizes: [
            { gram: '', label: 'isi 3',  price: 10000, icon: '🤏' },
            { gram: '', label: 'isi 5', price: 18000, icon: '👌' },
            { gram: '', label: 'isi 7',  price: 30000, icon: '🤜' }
        ]
    },
    basreng: {
        name:  'Basreng',
        emoji: '🍘',
        flavors: [
            { id: 'original', name: 'Original', desc: 'Gurih, ringan, klasik', emoji: '🧂' },
            { id: 'pedas', name: 'Pedas', desc: 'Pedes nampol, nagih!', emoji: '🌶️' }
        ],
        sizes: [
            { gram: '250g', label: 'Kecil',  price: 12000, icon: '🤏' },
            { gram: '450g', label: 'Sedang', price: 20000, icon: '👌' },
            { gram: '550g', label: 'Besar',  price: 35000, icon: '🤜' }
        ]
    }
};

/* ============================================================
   STATE
============================================================ */
var cart = [];

var currentVariant = {
    name: '', emoji: '', sizes: [], flavors: [],
    selectedSize: null, selectedFlavor: null
};

var selectedPOProducts = [];

/* ============================================================
   UTILS
============================================================ */
function rupiah(n) {
    return 'Rp ' + n.toLocaleString('id-ID');
}

function showToast(msg, emoji) {
    emoji = emoji || '✅';
    var container = document.getElementById('toast-container');
    var el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = '<span>' + emoji + '</span> ' + msg;
    container.appendChild(el);
    setTimeout(function() {
        el.style.animation = 'toastOut 0.3s ease forwards';
        setTimeout(function() { el.remove(); }, 300);
    }, 2500);
}

function handleOverlayClick(e, id) {
    if (e.target === document.getElementById(id)) {
        document.getElementById(id).classList.remove('active');
    }
}

/* ============================================================
   VARIANT MODAL
============================================================ */
function openVariant(productId) {
    var p = PRODUCTS[productId];
    if (!p) return;

    currentVariant = {
        name: p.name,
        emoji: p.emoji,
        sizes: p.sizes,
        flavors: p.flavors,
        selectedSize: null,
        selectedFlavor: null
    };

    document.getElementById('v-emoji').textContent = p.emoji;
    document.getElementById('v-name').textContent  = p.name;

    // Render Sizes
    var sizeContainer = document.getElementById('size-options-container');
    sizeContainer.innerHTML = '';
    p.sizes.forEach(function(s, i) {
        var div = document.createElement('div');
        div.className = 'size-option';
        div.id = 'size-opt-' + i;
        div.onclick = function() { selectSize(i); };
        div.innerHTML =
            '<div class="size-left">' +
                '<div class="size-icon">' + s.icon + '</div>' +
                '<div>' +
                    '<div class="size-name">' + s.label + ' – ' + s.gram + '</div>' +
                    '<div class="size-gram">Porsi ' + s.label.toLowerCase() + '</div>' +
                '</div>' +
            '</div>' +
            '<div class="size-price">' + rupiah(s.price) + '</div>';
        sizeContainer.appendChild(div);
    });

    // Render Flavors Dinamis
    var flavorContainer = document.getElementById('flavor-options-container');
    flavorContainer.innerHTML = '';
    p.flavors.forEach(function(f) {
        var div = document.createElement('div');
        div.className = 'flavor-option';
        div.id = 'flavor-' + f.id;
        div.onclick = function() { selectFlavor(f.id, f.name); };
        div.innerHTML =
            '<div class="flavor-emoji">' + f.emoji + '</div>' +
            '<div class="flavor-name">' + f.name + '</div>' +
            '<div class="flavor-desc">' + f.desc + '</div>';
        flavorContainer.appendChild(div);
    });

    updateVariantButton();
    document.getElementById('variantOverlay').classList.add('active');
}

function selectSize(idx) {
    currentVariant.selectedSize = idx;
    document.querySelectorAll('.size-option').forEach(function(el, i) {
        el.classList.toggle('selected', i === idx);
    });
    updateVariantButton();
}

function selectFlavor(flavorId, flavorName) {
    currentVariant.selectedFlavor = flavorName;
    // Hapus class selected dari semua opsi rasa
    document.querySelectorAll('.flavor-option').forEach(function(el) {
        el.classList.remove('selected');
    });
    // Tambahkan class selected ke rasa yang diklik
    document.getElementById('flavor-' + flavorId).classList.add('selected');
    updateVariantButton();
}

function updateVariantButton() {
    var s = currentVariant.selectedSize;
    var f = currentVariant.selectedFlavor;
    var btn = document.getElementById('v-btn-text');

    if (s !== null && f) {
        btn.textContent = 'Tambah ke Keranjang – ' + rupiah(currentVariant.sizes[s].price);
    } else if (s !== null) {
        btn.textContent = 'Pilih varian rasa dulu';
    } else if (f) {
        btn.textContent = 'Pilih ukuran dulu';
    } else {
        btn.textContent = 'Tambah ke Keranjang';
    }
}

function confirmVariant() {
    var s = currentVariant.selectedSize;
    var f = currentVariant.selectedFlavor;

    if (s === null) { showToast('Pilih ukuran dulu ya!', '⚠️'); return; }
    if (!f)         { showToast('Pilih varian rasa dulu ya!', '⚠️'); return; }

    var size     = currentVariant.sizes[s];
    var fullName = currentVariant.name + ' ' + size.gram + ' – ' + f;
    var meta     = size.gram + ' | ' + f;

    addToCart(fullName, size.price, currentVariant.emoji, meta);
    closeVariant();
}

function closeVariant() {
    document.getElementById('variantOverlay').classList.remove('active');
}

/* ============================================================
   CART
============================================================ */
function addToCart(name, price, emoji, meta) {
    var existing = null;
    for (var i = 0; i < cart.length; i++) {
        if (cart[i].name === name) { existing = cart[i]; break; }
    }

    if (existing) {
        existing.qty++;
        showToast(name + ' +1 di keranjang!', emoji);
    } else {
        cart.push({ name: name, price: price, emoji: emoji, meta: meta || '', qty: 1 });
        showToast('Ditambahkan ke keranjang!', emoji);
    }
    updateBadge();
}

function changeQty(idx, delta) {
    if (idx < 0 || idx >= cart.length) return;
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) {
        cart.splice(idx, 1);
        showToast('Item dihapus dari keranjang', '🗑️');
    }
    updateBadge();
    renderCart();
}

function updateBadge() {
    var total = 0;
    for (var i = 0; i < cart.length; i++) total += cart[i].qty;
    var badge = document.getElementById('cart-badge');
    badge.textContent = total;
    badge.style.display = total > 0 ? 'flex' : 'none';
}

function renderCart() {
    var body   = document.getElementById('cart-body');
    var footer = document.getElementById('cart-footer');

    if (cart.length === 0) {
        body.innerHTML = '<div class="cart-empty"><div class="empty-icon">🛒</div><p>Keranjangmu masih kosong!</p></div>';
        footer.style.display = 'none';
        return;
    }

    var html = '';
    var subtotal = 0;

    for (var i = 0; i < cart.length; i++) {
        var item = cart[i];
        var itemTotal = item.price * item.qty;
        subtotal += itemTotal;
        html +=
            '<div class="cart-item">' +
                '<div class="cart-item-emoji">' + item.emoji + '</div>' +
                '<div class="cart-item-info">' +
                    '<div class="cart-item-name">' + item.name + '</div>' +
                    '<div class="cart-item-meta">' + (item.meta ? item.meta + ' · ' : '') + rupiah(item.price) + ' / porsi</div>' +
                '</div>' +
                '<div class="cart-item-right">' +
                    '<div class="cart-item-price">' + rupiah(itemTotal) + '</div>' +
                    '<div class="qty-control">' +
                        '<button class="qty-btn" onclick="changeQty(' + i + ', -1)">−</button>' +
                        '<span class="qty-num">' + item.qty + '</span>' +
                        '<button class="qty-btn" onclick="changeQty(' + i + ', 1)">+</button>' +
                    '</div>' +
                '</div>' +
            '</div>';
    }

    body.innerHTML = html;
    footer.style.display = 'block';
    document.getElementById('cart-subtotal').textContent = rupiah(subtotal);
    document.getElementById('cart-total').textContent    = rupiah(subtotal);
}

function openCart() {
    renderCart();
    document.getElementById('cartOverlay').classList.add('active');
}

function closeCart() {
    document.getElementById('cartOverlay').classList.remove('active');
}

function openPayment() {
    if (cart.length === 0) return;
    var total = 0;
    for (var i = 0; i < cart.length; i++) total += cart[i].price * cart[i].qty;
    document.getElementById('payment-total-display').textContent = rupiah(total);
    closeCart();
    document.getElementById('paymentOverlay').classList.add('active');
}

function closePayment() {
    document.getElementById('paymentOverlay').classList.remove('active');
}

function checkoutWA() {
    if (cart.length === 0) return;
    var msg   = '🍟 *Halo Snackify! Saya mau pesan:*\n\n';
    var total = 0;

    for (var i = 0; i < cart.length; i++) {
        var sub = cart[i].price * cart[i].qty;
        total  += sub;
        msg    += '• ' + cart[i].emoji + ' ' + cart[i].name + ' × ' + cart[i].qty + ' = ' + rupiah(sub) + '\n';
    }

    msg += '\n💰 *Total: ' + rupiah(total) + '*\n\n📸 *Bukti pembayaran terlampir.*\n\nMohon konfirmasi pesanan saya ya! 🙏';

    window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg), '_blank');
    showToast('Membuka WhatsApp...', '💬');
}

function copyNumber(number, btn) {
    navigator.clipboard.writeText(number).then(function() {
        var original = btn.textContent;
        btn.textContent = '✅ Disalin!';
        btn.style.background   = 'var(--green)';
        btn.style.color        = 'white';
        btn.style.borderColor  = 'var(--green)';
        setTimeout(function() {
            btn.textContent = original;
            btn.style.background  = '';
            btn.style.color       = '';
            btn.style.borderColor = '';
        }, 2000);
    });
}

/* ============================================================
   PRE-ORDER
============================================================ */
function openPreorder(productId) {
    selectedPOProducts = [productId];

    var grid = document.getElementById('po-menu-grid');
    grid.innerHTML = '';

    Object.keys(PRODUCTS).forEach(function(key) {
        var p   = PRODUCTS[key];
        var div = document.createElement('div');
        div.className = 'product-select-card' + (key === productId ? ' selected' : '');
        div.id        = 'ps-' + key;
        div.onclick   = function() { togglePOProduct(key); };
        div.innerHTML =
            '<div class="ps-emoji">' + p.emoji + '</div>' +
            '<div class="ps-name">'  + p.name  + '</div>' +
            '<div class="ps-price">Mulai ' + rupiah(p.sizes[0].price) + '</div>';
        grid.appendChild(div);
    });

    document.getElementById('preorderOverlay').classList.add('active');
}

function togglePOProduct(key) {
    var el  = document.getElementById('ps-' + key);
    var idx = selectedPOProducts.indexOf(key);
    if (idx > -1) {
        selectedPOProducts.splice(idx, 1);
        el.classList.remove('selected');
    } else {
        selectedPOProducts.push(key);
        el.classList.add('selected');
    }
}

function closePreorder() {
    document.getElementById('preorderOverlay').classList.remove('active');
}

function submitPreorder() {
    var name  = document.getElementById('po-name').value.trim();
    var phone = document.getElementById('po-phone').value.trim();
    var note  = document.getElementById('po-note').value.trim();

    if (!name)                         { showToast('Isi nama dulu ya!', '⚠️'); return; }
    if (!phone)                        { showToast('Isi nomor WA dulu ya!', '⚠️'); return; }
    if (selectedPOProducts.length === 0) { showToast('Pilih menu dulu!', '⚠️'); return; }

    var menuList = '';
    selectedPOProducts.forEach(function(key) {
        var p = PRODUCTS[key];
        menuList += '• ' + p.emoji + ' ' + p.name + ' (mulai ' + rupiah(p.sizes[0].price) + ')\n';
    });

    var msg = '📅 *PRE-ORDER SNACKIFY*\n\n';
    msg += '👤 Nama: ' + name + '\n';
    msg += '📱 No. WA: ' + phone + '\n';
    msg += '\n🛒 *Menu yang dipesan:*\n' + menuList;
    msg += '\n⏰ *Estimasi waktu akan dikonfirmasi oleh penjual*';
    if (note) msg += '\n📝 Catatan: ' + note;
    msg += '\n\nMohon konfirmasi pre-order saya ya! 🙏';

    window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg), '_blank');
    closePreorder();
    showToast('Pre-order dikirim ke WhatsApp!', '📅');
}