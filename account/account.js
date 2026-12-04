var accountContainer = document.getElementById("accountContainer");
var guestBox = document.getElementById("guestBox");
var alertBanner = document.getElementById("alertBanner");
var accountEmail = localStorage.getItem("userEmail") || "guest";
var addressKey = "userAddresses_" + accountEmail;
var wishlistKey = "userWishlist_" + accountEmail;
var ordersKey = "userOrders_" + accountEmail;
var currentApiUser = null;

// Redirect home if page is refreshed
var pageNavigation = performance.getEntriesByType("navigation")[0];
var redirectHomeAfterRefresh = pageNavigation && pageNavigation.type === "reload";
if (redirectHomeAfterRefresh) {
    window.location.replace("../index.html");
}

// Show guest box if user is not signed in
if (localStorage.getItem("isLoggedIn") !== "true") {
    accountContainer.style.display = "none";
    guestBox.style.display = "block";
}

function readList(key) {
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch (error) {
        return [];
    }
}

function renderOrders() {
    var ordersList = document.getElementById("ordersList");
    var orders = readList(ordersKey);
    if (orders.length === 0) {
        ordersList.innerHTML = '<p class="empty-state">You don\'t have any orders yet.</p>';
        return;
    }

    var html = "";
    for (var i = 0; i < orders.length; i++) {
        var order = orders[i];
        var statusText = order.status || "Processing";
        var statusClass = statusText.toLowerCase() === "cancelled" ? "cancelled" : "processing";
        var orderDate = new Date(order.date);
        var dateText = isNaN(orderDate.getTime()) ? "Date unavailable" : orderDate.toLocaleString();
        var quantity = 0;
        var itemsHtml = "";
        for (var j = 0; j < order.items.length; j++) {
            var item = order.items[j];
            var itemQuantity = Number(item.quantity) || 1;
            quantity += itemQuantity;
            itemsHtml += '<div class="order-item-preview"><img src="' + (item.image || "") + '" alt="' + (item.name || "Perfume") + '"><span>' + (item.name || "Perfume") + ' × ' + itemQuantity + '</span></div>';
        }
        html += '<article class="order-card"><div class="order-top"><div><strong>Order #' + order.id + '</strong><p class="order-date">' + dateText + '</p></div><span class="status ' + statusClass + '">' + statusText + '</span></div>';
        html += '<div class="order-items">' + itemsHtml + '</div>';
        html += '<div class="order-body"><span>' + quantity + ' item(s)</span><strong>' + (Number(order.total) || 0).toLocaleString("en-US") + ' EGP</strong>';
        if (statusText.toLowerCase() === "processing") {
            html += '<button type="button" class="btn btn-sm btn-danger cancel-order-btn" data-order-id="' + order.id + '">Cancel Order</button>';
        }
        html += '</div></article>';
    }
    ordersList.innerHTML = html;
}

document.getElementById("ordersList").onclick = function (event) {
    var button = event.target.closest(".cancel-order-btn");
    if (!button) return;

    var orders = readList(ordersKey);
    for (var i = 0; i < orders.length; i++) {
        if (String(orders[i].id) === button.getAttribute("data-order-id") && orders[i].status === "Processing") {
            orders[i].status = "Cancelled";
            localStorage.setItem(ordersKey, JSON.stringify(orders));
            renderOrders();
            break;
        }
    }
};

function showAlert(message) {
    alertBanner.innerText = message;
    alertBanner.style.display = "block";
    setTimeout(function () {
        alertBanner.style.display = "none";
    }, 3000);
}

function showConfirm(message, onConfirm) {
    var overlay = document.getElementById("confirmOverlay");
    var messageElement = document.getElementById("confirmMessage");
    var acceptButton = document.getElementById("acceptConfirmBtn");
    var cancelButton = document.getElementById("cancelConfirmBtn");

    messageElement.innerText = message;
    overlay.classList.remove("hidden");

    function closeDialog() {
        overlay.classList.add("hidden");
    }

    cancelButton.onclick = closeDialog;
    acceptButton.onclick = function () {
        closeDialog();
        onConfirm();
    };
}

function updateSidebarUser(first, last, email) {
    document.querySelector(".user-card h3").innerText = first + " " + last;
    document.querySelector(".user-card p").innerText = email;
    var firstLetter = first ? first[0].toUpperCase() : "?";
    var lastLetter = last ? last[0].toUpperCase() : "";
    document.querySelector(".user-avatar").innerText = firstLetter + lastLetter;
}

// Fill saved info quickly before API loads
var savedFirstName = localStorage.getItem("userFirstName") || "";
var savedLastName = localStorage.getItem("userLastName") || "";
var savedEmail = localStorage.getItem("userEmail") || "";
var savedPhone = localStorage.getItem("userPhone") || "";

if (savedFirstName && savedLastName && savedEmail) {
    updateSidebarUser(savedFirstName, savedLastName, savedEmail);
    document.getElementById("firstName").value = savedFirstName;
    document.getElementById("lastName").value = savedLastName;
    document.getElementById("email").value = savedEmail;
    document.getElementById("phone").value = savedPhone;
}

// Load user from API
async function loadCurrentUser() {
    if (localStorage.getItem("isLoggedIn") !== "true") return;

    try {
        var userId = localStorage.getItem("userId");
        currentApiUser = userId ? await getUserById(userId) : await getUserByEmail(accountEmail);
        if (!currentApiUser) {
            throw new Error("This account was not found in the API. Please sign up again.");
        }

        localStorage.setItem("userId", currentApiUser.id);
        accountEmail = currentApiUser.email || accountEmail;
        addressKey = "userAddresses_" + accountEmail;
        wishlistKey = "userWishlist_" + accountEmail;
        ordersKey = "userOrders_" + accountEmail;

        var first = currentApiUser["first-name"] || "";
        var last = currentApiUser["last-name"] || "";
        var phone = currentApiUser.phone || "";

        localStorage.setItem("userFirstName", first);
        localStorage.setItem("userLastName", last);
        localStorage.setItem("userEmail", accountEmail);
        localStorage.setItem("userPhone", phone);

        document.getElementById("firstName").value = first;
        document.getElementById("lastName").value = last;
        document.getElementById("email").value = accountEmail;
        document.getElementById("phone").value = phone;
        updateSidebarUser(first, last, accountEmail);

        var savedList = readList(addressKey);
        var savedAddress = null;
        for (var i = 0; i < savedList.length; i++) {
            if (savedList[i].street === currentApiUser.address) {
                savedAddress = savedList[i];
                break;
            }
        }

        if (currentApiUser.address) {
            addresses = [{
                id: "api-address",
                label: savedAddress ? savedAddress.label : "Home",
                phone: savedAddress ? savedAddress.phone : phone,
                street: currentApiUser.address
            }];
        } else {
            addresses = [];
        }

        localStorage.setItem(addressKey, JSON.stringify(addresses));
        renderAddresses();
        renderOrders();
    } catch (error) {
        showAlert(error.message || "Could not load your account from the API.");
    }
}

if (!redirectHomeAfterRefresh) {
    loadCurrentUser();
}

// 1. Switch between sidebar tabs
var buttons = document.getElementsByClassName("menu-btn");
var panels = document.getElementsByClassName("tab-panel");

for (var i = 0; i < buttons.length; i++) {
    if (buttons[i].id === "logoutBtn") continue;

    buttons[i].onclick = function () {
        for (var j = 0; j < buttons.length; j++) {
            buttons[j].classList.remove("active");
        }
        for (var k = 0; k < panels.length; k++) {
            panels[k].classList.remove("active");
        }
        this.classList.add("active");
        document.getElementById(this.getAttribute("data-tab")).classList.add("active");
    };
}

// 2. Save profile details
document.getElementById("profileForm").onsubmit = async function (event) {
    event.preventDefault();

    var first = document.getElementById("firstName").value.trim();
    var last = document.getElementById("lastName").value.trim();
    var email = document.getElementById("email").value.trim();
    var phone = document.getElementById("phone").value.trim();

    if (!currentApiUser) {
        showAlert("Your API profile is not loaded yet. Please try again.");
        return;
    }

    try {
        var duplicate = await getUserByEmail(email);
        if (duplicate && String(duplicate.id) !== String(currentApiUser.id)) {
            showAlert("Another account already uses this email.");
            return;
        }

        currentApiUser["first-name"] = first;
        currentApiUser["last-name"] = last;
        currentApiUser.email = email;
        currentApiUser.phone = phone;

        currentApiUser = await updateUser(currentApiUser.id, currentApiUser);
    } catch (error) {
        showAlert(error.message || "Could not save profile changes to the API.");
        return;
    }

    if (email !== accountEmail) {
        var prefixes = ["userAddresses_", "userWishlist_", "userOrders_"];
        for (var p = 0; p < prefixes.length; p++) {
            var oldKey = prefixes[p] + accountEmail;
            var newKey = prefixes[p] + email;
            var data = localStorage.getItem(oldKey);
            if (data !== null) {
                localStorage.setItem(newKey, data);
                localStorage.removeItem(oldKey);
            }
        }
        accountEmail = email;
        addressKey = "userAddresses_" + email;
        wishlistKey = "userWishlist_" + email;
        ordersKey = "userOrders_" + email;
    }

    localStorage.setItem("userFirstName", first);
    localStorage.setItem("userLastName", last);
    localStorage.setItem("userEmail", email);
    localStorage.setItem("userPhone", phone);
    updateSidebarUser(first, last, email);
    renderOrders();
    showAlert("Profile changes saved!");
};

// 3. Delete account
document.getElementById("deleteAccountBtn").onclick = function () {
    showConfirm("Are you sure you want to permanently delete your account? This cannot be undone.", async function () {
        var deleteButton = document.getElementById("deleteAccountBtn");
        deleteButton.disabled = true;
        deleteButton.innerText = "Deleting...";

        try {
            if (!currentApiUser) {
                throw new Error("Your API profile is not loaded. Please try again.");
            }
            await deleteUser(currentApiUser.id);

            var keysToRemove = ["isLoggedIn", "userId", "userFirstName", "userLastName", "userEmail", "userPhone", "userPassword", addressKey, wishlistKey];
            for (var r = 0; r < keysToRemove.length; r++) {
                localStorage.removeItem(keysToRemove[r]);
            }
            window.location.href = "../index.html";
        } catch (error) {
            showAlert(error.message || "Could not delete the account. Please try again.");
            deleteButton.disabled = false;
            deleteButton.innerText = "Delete My Account";
        }
    });
};

// 4. Addresses CRUD
var addressList = document.getElementById("addressList");
var addressForm = document.getElementById("addressForm");
var addressLabel = document.getElementById("addressLabel");
var addressPhone = document.getElementById("addressPhone");
var addressStreet = document.getElementById("addressStreet");
var editingAddressId = null;
var addressCloseTimer;
var addresses = readList(addressKey);

function saveAddresses() {
    localStorage.setItem(addressKey, JSON.stringify(addresses));
}

async function saveAddressToApi(address) {
    if (!currentApiUser) {
        throw new Error("Your API profile is not loaded yet.");
    }
    currentApiUser.address = address ? address.street : "";
    currentApiUser = await updateUser(currentApiUser.id, currentApiUser);
}

function openAddressForm() {
    clearTimeout(addressCloseTimer);
    addressForm.classList.remove("hidden");
    addressForm.offsetHeight;
    addressForm.classList.add("is-open");
}

function closeAddressForm() {
    addressForm.classList.remove("is-open");
    clearTimeout(addressCloseTimer);
    addressCloseTimer = setTimeout(function () {
        addressForm.classList.add("hidden");
    }, 360);
}

function renderAddresses() {
    document.getElementById("addAddressBtn").style.display = addresses.length ? "none" : "inline-block";

    if (addresses.length === 0) {
        addressList.innerHTML = '<p class="empty-state">You haven\'t saved an address yet.</p>';
        return;
    }

    var html = "";
    for (var i = 0; i < addresses.length; i++) {
        var addr = addresses[i];
        html += '<article class="address-card">';
        html += '<div class="address-header">';
        html += '<span class="address-badge">' + addr.label + "</span>";
        html += '<div class="address-actions">';
        html += '<button type="button" class="btn btn-sm btn-outline" data-address-edit="' + addr.id + '">Edit</button>';
        html += '<button type="button" class="btn btn-sm btn-danger" data-address-delete="' + addr.id + '">Delete</button>';
        html += "</div></div>";
        html += "<p>" + addr.street + "</p>";
        html += "<p>Phone: " + addr.phone + "</p>";
        html += "</article>";
    }
    addressList.innerHTML = html;
}

document.getElementById("addAddressBtn").onclick = function () {
    editingAddressId = null;
    addressForm.reset();
    addressPhone.value = savedPhone;
    openAddressForm();
};

document.getElementById("cancelAddressBtn").onclick = function () {
    closeAddressForm();
    editingAddressId = null;
};

addressList.onclick = function (event) {
    var editId = event.target.getAttribute("data-address-edit");
    var deleteId = event.target.getAttribute("data-address-delete");

    if (editId) {
        var selected = null;
        for (var i = 0; i < addresses.length; i++) {
            if (addresses[i].id === editId) {
                selected = addresses[i];
                break;
            }
        }
        if (!selected) return;

        editingAddressId = editId;
        addressLabel.value = selected.label;
        addressPhone.value = selected.phone;
        addressStreet.value = selected.street;
        openAddressForm();
    }

    if (deleteId) {
        showConfirm("Delete this saved address?", async function () {
            try {
                await saveAddressToApi(null);
                var updated = [];
                for (var i = 0; i < addresses.length; i++) {
                    if (addresses[i].id !== deleteId) {
                        updated.push(addresses[i]);
                    }
                }
                addresses = updated;
                saveAddresses();
                renderAddresses();
                showAlert("Address deleted.");
            } catch (error) {
                showAlert(error.message || "Could not delete the address.");
            }
        });
    }
};

addressForm.onsubmit = async function (event) {
    event.preventDefault();
    var record = {
        id: editingAddressId || String(Date.now()),
        label: addressLabel.value.trim(),
        phone: addressPhone.value.trim(),
        street: addressStreet.value.trim()
    };

    try {
        await saveAddressToApi(record);
    } catch (error) {
        showAlert(error.message || "Could not save the address.");
        return;
    }

    if (editingAddressId) {
        for (var i = 0; i < addresses.length; i++) {
            if (addresses[i].id === editingAddressId) {
                addresses[i] = record;
                break;
            }
        }
    } else {
        addresses.push(record);
    }

    saveAddresses();
    renderAddresses();
    closeAddressForm();
    editingAddressId = null;
    showAlert("Address saved.");
};

renderAddresses();

// 5. Wishlist
var wishlistList = document.getElementById("wishlistList");
var wishlist = readList(wishlistKey);

function renderWishlist() {
    if (wishlist.length === 0) {
        wishlistList.innerHTML = '<p class="empty-state">Your wishlist is empty. Add a fragrance from the shop.</p>';
        return;
    }

    var html = "";
    for (var i = 0; i < wishlist.length; i++) {
        var product = wishlist[i];
        html += '<article class="wishlist-item">';
        html += '<img src="' + product.image + '" alt="' + product.name + '">';
        html += '<div class="wishlist-info"><h4>' + product.name + "</h4><p>" + product.description + " • " + product.price + "</p></div>";
        html += '<a href="../index.html#shop" class="btn btn-sm">View</a>';
        html += '<button type="button" class="btn btn-sm btn-danger" data-wishlist-delete="' + product.id + '">Remove</button>';
        html += "</article>";
    }
    wishlistList.innerHTML = html;
}

wishlistList.onclick = function (event) {
    var deleteId = event.target.getAttribute("data-wishlist-delete");
    if (!deleteId) return;

    var updated = [];
    for (var i = 0; i < wishlist.length; i++) {
        if (wishlist[i].id !== deleteId) {
            updated.push(wishlist[i]);
        }
    }
    wishlist = updated;
    localStorage.setItem(wishlistKey, JSON.stringify(wishlist));
    renderWishlist();
    showAlert("Removed from wishlist.");
};

renderWishlist();
renderOrders();

// 6. Log Out
document.getElementById("logoutBtn").onclick = function () {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userRole");
    window.location.href = "../index.html";
};
