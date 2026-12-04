var cartItemsBox = document.getElementById("cartItems");
var cartItems = readCart();

function readCart() {
    try {
        var savedCart = JSON.parse(localStorage.getItem("cart") || "[]");
        return Array.isArray(savedCart) ? savedCart : [];
    } catch (error) {
        return [];
    }
}

function formatCartPrice(price) {
    var amount = Number(price) || 0;
    return amount.toLocaleString("en-US") + " EGP";
}

function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cartItems));
}

function updateCartCount() {
    var count = 0;
    for (var i = 0; i < cartItems.length; i++) {
        count += Number(cartItems[i].quantity) || 1;
    }
    document.getElementById("cartCount").innerText = count;
}

function renderCart() {
    updateCartCount();
    var subtotal = 0;
    var placeOrderBtn = document.getElementById("placeOrderBtn");
    placeOrderBtn.disabled = cartItems.length === 0;

    if (cartItems.length === 0) {
        cartItemsBox.innerHTML = '<p class="cart-empty">Your cart is empty. Add a perfume from the shop to get started.</p>';
        document.getElementById("cartSubtotal").innerText = formatCartPrice(0);
        document.getElementById("cartTotal").innerText = formatCartPrice(0);
        return;
    }

    var html = "";
    for (var i = 0; i < cartItems.length; i++) {
        var item = cartItems[i];
        var quantity = Number(item.quantity) || 1;
        var price = Number(item.price) || 0;
        var lineTotal = price * quantity;
        subtotal += lineTotal;

        html += '<article class="cart-item">';
        html += '<img src="' + (item.image || "") + '" alt="' + (item.name || "Perfume") + '">';
        html += '<div class="cart-item-info">';
        html += '<h3>' + (item.name || "Perfume") + '</h3>';
        html += '<div class="cart-item-price">' + formatCartPrice(price) + '</div>';
        html += '<div class="cart-item-actions">';
        html += '<button type="button" class="cart-quantity-btn" data-action="decrease" data-index="' + i + '" aria-label="Decrease quantity">-</button>';
        html += '<span class="cart-quantity">' + quantity + '</span>';
        html += '<button type="button" class="cart-quantity-btn" data-action="increase" data-index="' + i + '" aria-label="Increase quantity">+</button>';
        html += '<button type="button" class="cart-remove" data-action="remove" data-index="' + i + '">Remove</button>';
        html += '</div></div>';
        html += '<div class="cart-line-total">' + formatCartPrice(lineTotal) + '</div>';
        html += '</article>';
    }

    cartItemsBox.innerHTML = html;
    document.getElementById("cartSubtotal").innerText = formatCartPrice(subtotal);
    document.getElementById("cartTotal").innerText = formatCartPrice(subtotal);
}

cartItemsBox.onclick = function (event) {
    var action = event.target.getAttribute("data-action");
    if (!action) return;

    var index = Number(event.target.getAttribute("data-index"));
    if (index < 0 || index >= cartItems.length) return;

    if (action === "increase") {
        cartItems[index].quantity = (Number(cartItems[index].quantity) || 1) + 1;
    } else if (action === "decrease") {
        var currentQuantity = Number(cartItems[index].quantity) || 1;
        if (currentQuantity > 1) {
            cartItems[index].quantity = currentQuantity - 1;
        } else {
            cartItems.splice(index, 1);
        }
    } else if (action === "remove") {
        cartItems.splice(index, 1);
    }

    saveCart();
    renderCart();
};

document.getElementById("placeOrderBtn").onclick = function () {
    if (localStorage.getItem("isLoggedIn") !== "true" || !localStorage.getItem("userEmail")) {
        alert("Please sign in before placing your order.");
        window.location.href = "../index.html";
        return;
    }
    if (cartItems.length === 0) return;

    var email = localStorage.getItem("userEmail");
    var ordersKey = "userOrders_" + email;
    var orders = [];
    try {
        var savedOrders = JSON.parse(localStorage.getItem(ordersKey) || "[]");
        if (Array.isArray(savedOrders)) orders = savedOrders;
    } catch (error) {
        orders = [];
    }

    var total = 0;
    for (var i = 0; i < cartItems.length; i++) {
        total += (Number(cartItems[i].price) || 0) * (Number(cartItems[i].quantity) || 1);
    }

    orders.unshift({
        id: String(Date.now()),
        date: new Date().toISOString(),
        status: "Processing",
        items: cartItems,
        total: total
    });
    localStorage.setItem(ordersKey, JSON.stringify(orders));
    cartItems = [];
    saveCart();
    renderCart();
};

renderCart();
