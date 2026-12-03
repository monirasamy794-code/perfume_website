var DEFAULT_PRODUCTS = [
    {
        name: "Dior Sauvage",
        description: "Fresh and woody fragrance for men",
        size: "100ml",
        price: 11300,
        image: "https://images.pexels.com/photos/12562773/pexels-photo-12562773.jpeg",
        category: "best-seller"
    },
    {
        name: "Dior J'adore",
        description: "Elegant floral fragrance for women",
        size: "100ml",
        price: 8000,
        image: "https://images.pexels.com/photos/17945898/pexels-photo-17945898.jpeg",
        category: "best-seller"
    },
    {
        name: "793 Karats Fire in the Dark",
        description: "Bold woody and spicy fragrance for men",
        size: "100ml",
        price: 7500,
        image: "https://images.pexels.com/photos/15096784/pexels-photo-15096784.jpeg",
        category: "other"
    },
    {
        name: "Dior Miss Dior",
        description: "Romantic and sweet floral fragrance for women",
        size: "100ml",
        price: 7000,
        image: "https://images.pexels.com/photos/32630385/pexels-photo-32630385.jpeg",
        category: "other"
    }
];

var isAdminSession = localStorage.getItem("isLoggedIn") === "true" &&
    localStorage.getItem("userRole") === "admin" &&
    String(localStorage.getItem("userEmail") || "").toLowerCase() === "admin@gmail.com";

if (!isAdminSession) {
    window.location.replace("../sign%20in/signin.html");
} else {

    document.getElementById("adminLogoutLink").onclick = function () {
        localStorage.removeItem("isLoggedIn");
        localStorage.removeItem("userRole");
        localStorage.removeItem("userId");
        localStorage.removeItem("userFirstName");
        localStorage.removeItem("userLastName");
        localStorage.removeItem("userEmail");
        localStorage.removeItem("userPhone");
    };

var allProducts = [];
var allUsers = [];

var alertBanner = document.getElementById("alertBanner");
var productFormCard = document.getElementById("productFormCard");
var productForm = document.getElementById("productForm");
var formTitle = document.getElementById("formTitle");
var openAddBtn = document.getElementById("openAddBtn");
var cancelFormBtn = document.getElementById("cancelFormBtn");
var saveProductBtn = document.getElementById("saveProductBtn");
var searchInput = document.getElementById("searchInput");
var productsBody = document.getElementById("productsBody");
var openAddUserBtn = document.getElementById("openAddUserBtn");
var userFormCard = document.getElementById("userFormCard");
var userForm = document.getElementById("userForm");
var userFormTitle = document.getElementById("userFormTitle");
var cancelUserFormBtn = document.getElementById("cancelUserFormBtn");
var saveUserBtn = document.getElementById("saveUserBtn");
var userSearchInput = document.getElementById("userSearchInput");
var usersBody = document.getElementById("usersBody");

var editUserIdInput = document.getElementById("editUserId");
var userFirstNameInput = document.getElementById("userFirstName");
var userLastNameInput = document.getElementById("userLastName");
var userEmailInput = document.getElementById("userEmail");
var userPasswordInput = document.getElementById("userPassword");
var userPhoneInput = document.getElementById("userPhone");
var userAddressInput = document.getElementById("userAddress");

var productIdInput = document.getElementById("productId");
var productNameInput = document.getElementById("productName");
var productSizeInput = document.getElementById("productSize");
var productPriceInput = document.getElementById("productPrice");
var productCategoryInput = document.getElementById("productCategory");
var productImageInput = document.getElementById("productImage");
var productDescriptionInput = document.getElementById("productDescription");

function showAlert(message) {
    alertBanner.innerText = message;
    alertBanner.style.display = "block";
    setTimeout(function () {
        alertBanner.style.display = "none";
    }, 3000);
}

function showConfirm(message, onConfirm) {
    var overlay = document.getElementById("confirmOverlay");
    var confirmMessage = document.getElementById("confirmMessage");
    var acceptBtn = document.getElementById("acceptConfirmBtn");
    var cancelBtn = document.getElementById("cancelConfirmBtn");

    confirmMessage.innerText = message;
    overlay.classList.remove("hidden");

    function closeModal() {
        overlay.classList.add("hidden");
    }

    cancelBtn.onclick = closeModal;
    acceptBtn.onclick = function () {
        closeModal();
        onConfirm();
    };
}

// Switch between Products and Users tabs
var tabButtons = document.getElementsByClassName("tab-btn");
var adminSections = document.getElementsByClassName("admin-section");

for (var t = 0; t < tabButtons.length; t++) {
    tabButtons[t].onclick = function () {
        for (var j = 0; j < tabButtons.length; j++) {
            tabButtons[j].classList.remove("active");
            adminSections[j].classList.remove("active");
        }
        this.classList.add("active");
        var targetId = this.getAttribute("data-tab");
        document.getElementById(targetId).classList.add("active");

        if (targetId === "usersSection") {
            openAddBtn.style.display = "none";
            openAddUserBtn.style.display = "inline-block";
            loadUsers();
        } else {
            openAddBtn.style.display = "inline-block";
            openAddUserBtn.style.display = "none";
        }
    };
}

function updateStats() {
    var bestCount = 0;
    var otherCount = 0;

    for (var i = 0; i < allProducts.length; i++) {
        if (allProducts[i].category === "best-seller") {
            bestCount++;
        } else {
            otherCount++;
        }
    }

    document.getElementById("totalCount").innerText = allProducts.length;
    document.getElementById("bestSellerCount").innerText = bestCount;
    document.getElementById("otherCount").innerText = otherCount;
}

function renderProducts() {
    var query = searchInput.value.trim().toLowerCase();
    var filtered = [];

    for (var i = 0; i < allProducts.length; i++) {
        var item = allProducts[i];
        var nameMatch = String(item.name || "").toLowerCase().indexOf(query) !== -1;
        var descMatch = String(item.description || "").toLowerCase().indexOf(query) !== -1;
        if (!query || nameMatch || descMatch) {
            filtered.push(item);
        }
    }

    if (filtered.length === 0) {
        productsBody.innerHTML = '<tr><td colspan="5" class="empty-msg">No products found.</td></tr>';
        return;
    }

    var html = "";
    for (var j = 0; j < filtered.length; j++) {
        var p = filtered[j];
        var badgeClass = p.category === "best-seller" ? "best-seller" : "other";
        var badgeLabel = p.category === "best-seller" ? "Best Seller" : "Other";

        html += "<tr>";
        html += '<td><div class="product-cell">';
        html += '<img src="' + p.image + '" alt="' + p.name + '">';
        html += "<div><strong>" + p.name + "</strong><p>" + p.description + "</p></div>";
        html += "</div></td>";
        html += "<td>" + p.size + "</td>";
        html += '<td><span class="category-badge ' + badgeClass + '">' + badgeLabel + "</span></td>";
        html += "<td><b>" + p.price + " EGP</b></td>";
        html += '<td><div class="row-actions">';
        html += '<button type="button" class="btn btn-sm btn-outline" onclick="startEdit(\'' + p.id + '\')">Edit</button>';
        html += '<button type="button" class="btn btn-sm btn-danger" onclick="confirmDelete(\'' + p.id + '\')">Delete</button>';
        html += "</div></td>";
        html += "</tr>";
    }

    productsBody.innerHTML = html;
}

var productCloseTimer;
var userCloseTimer;

function openFormCard(card) {
    if (card === productFormCard) {
        clearTimeout(productCloseTimer);
    } else {
        clearTimeout(userCloseTimer);
    }
    card.classList.remove("hidden");
    card.offsetHeight;
    card.classList.add("is-open");
}

function closeFormCard(card) {
    card.classList.remove("is-open");
    var timer = setTimeout(function () {
        card.classList.add("hidden");
    }, 360);

    if (card === productFormCard) {
        clearTimeout(productCloseTimer);
        productCloseTimer = timer;
    } else {
        clearTimeout(userCloseTimer);
        userCloseTimer = timer;
    }
}

function resetForm() {
    productForm.reset();
    productIdInput.value = "";
    formTitle.innerText = "Add New Product";
    saveProductBtn.innerText = "Save Product";
}

openAddBtn.onclick = function () {
    resetForm();
    openFormCard(productFormCard);
};

cancelFormBtn.onclick = function () {
    closeFormCard(productFormCard);
    resetForm();
};

function startEdit(id) {
    var product = null;
    for (var i = 0; i < allProducts.length; i++) {
        if (String(allProducts[i].id) === String(id)) {
            product = allProducts[i];
            break;
        }
    }
    if (!product) return;

    productIdInput.value = product.id;
    productNameInput.value = product.name || "";
    productSizeInput.value = product.size || "";
    productPriceInput.value = product.price || "";
    productCategoryInput.value = product.category || "other";
    productImageInput.value = product.image || "";
    productDescriptionInput.value = product.description || "";

    formTitle.innerText = "Edit Product";
    saveProductBtn.innerText = "Update Product";
    openFormCard(productFormCard);
}

function confirmDelete(id) {
    var productName = "this product";
    for (var i = 0; i < allProducts.length; i++) {
        if (String(allProducts[i].id) === String(id)) {
            productName = allProducts[i].name;
            break;
        }
    }

    showConfirm('Are you sure you want to delete "' + productName + '"?', async function () {
        try {
            await deleteProduct(id);
            showAlert("Product deleted!");
            await loadProducts();
        } catch (error) {
            showAlert(error.message || "Could not delete product.");
        }
    });
}

productForm.onsubmit = async function (event) {
    event.preventDefault();

    var payload = {
        name: productNameInput.value.trim(),
        size: productSizeInput.value.trim(),
        price: Number(productPriceInput.value),
        category: productCategoryInput.value,
        image: productImageInput.value.trim(),
        description: productDescriptionInput.value.trim()
    };

    var editId = productIdInput.value;
    saveProductBtn.disabled = true;
    saveProductBtn.innerText = "Saving...";

    try {
        if (editId) {
            await updateProduct(editId, payload);
            showAlert("Product updated!");
        } else {
            await createProduct(payload);
            showAlert("Product added!");
        }
        closeFormCard(productFormCard);
        resetForm();
        await loadProducts();
    } catch (error) {
        showAlert(error.message || "Could not save product.");
    }

    saveProductBtn.disabled = false;
};

searchInput.oninput = function () {
    renderProducts();
};

// Users section functions
function getUserFullName(user) {
    var first = user["first-name"] || "";
    var last = user["last-name"] || "";
    var full = (first + " " + last).trim();
    if (full) return full;
    return user.name || "-";
}

function renderUsers() {
    var query = userSearchInput.value.trim().toLowerCase();
    var filtered = [];

    for (var i = 0; i < allUsers.length; i++) {
        var u = allUsers[i];
        var fullName = getUserFullName(u).toLowerCase();
        var email = String(u.email || "").toLowerCase();
        if (!query || fullName.indexOf(query) !== -1 || email.indexOf(query) !== -1) {
            filtered.push(u);
        }
    }

    document.getElementById("usersCount").innerText = allUsers.length;

    if (filtered.length === 0) {
        usersBody.innerHTML = '<tr><td colspan="6" class="empty-msg">No users found.</td></tr>';
        return;
    }

    var html = "";
    for (var j = 0; j < filtered.length; j++) {
        var user = filtered[j];
        html += "<tr>";
        html += "<td>#" + user.id + "</td>";
        html += "<td><strong>" + getUserFullName(user) + "</strong></td>";
        html += "<td>" + (user.email || "-") + "</td>";
        html += "<td>" + (user.phone || "-") + "</td>";
        html += "<td>" + (user.address || "-") + "</td>";
        html += '<td><div class="row-actions">';
        html += '<button type="button" class="btn btn-sm btn-outline" onclick="startEditUser(\'' + user.id + '\')">Edit</button>';
        html += '<button type="button" class="btn btn-sm btn-danger" onclick="confirmDeleteUser(\'' + user.id + '\')">Delete</button>';
        html += "</div></td>";
        html += "</tr>";
    }

    usersBody.innerHTML = html;
}

function resetUserForm() {
    userForm.reset();
    editUserIdInput.value = "";
    userFormTitle.innerText = "Add New User";
    saveUserBtn.innerText = "Save User";
    userPasswordInput.required = true;
}

openAddUserBtn.onclick = function () {
    resetUserForm();
    openFormCard(userFormCard);
};

cancelUserFormBtn.onclick = function () {
    closeFormCard(userFormCard);
    resetUserForm();
};

function startEditUser(id) {
    var user = null;
    for (var i = 0; i < allUsers.length; i++) {
        if (String(allUsers[i].id) === String(id)) {
            user = allUsers[i];
            break;
        }
    }
    if (!user) return;

    editUserIdInput.value = user.id;
    userFirstNameInput.value = user["first-name"] || "";
    userLastNameInput.value = user["last-name"] || "";
    userEmailInput.value = user.email || "";
    userPasswordInput.value = user.password || "";
    userPhoneInput.value = user.phone || "";
    userAddressInput.value = user.address || "";

    userFormTitle.innerText = "Edit User";
    saveUserBtn.innerText = "Update User";
    openFormCard(userFormCard);
}

userForm.onsubmit = async function (event) {
    event.preventDefault();

    var editId = editUserIdInput.value;
    var email = userEmailInput.value.trim();

    for (var i = 0; i < allUsers.length; i++) {
        var existingEmail = String(allUsers[i].email || "").toLowerCase();
        if (existingEmail === email.toLowerCase() && String(allUsers[i].id) !== String(editId)) {
            showAlert("This email is already registered.");
            return;
        }
    }

    var payload = {
        "first-name": userFirstNameInput.value.trim(),
        "last-name": userLastNameInput.value.trim(),
        email: email,
        password: userPasswordInput.value,
        phone: userPhoneInput.value.trim(),
        address: userAddressInput.value.trim()
    };

    saveUserBtn.disabled = true;
    saveUserBtn.innerText = "Saving...";

    try {
        if (editId) {
            await updateAdminUser(editId, payload);
            showAlert("User updated!");
        } else {
            await createAdminUser(payload);
            showAlert("User added!");
        }
        closeFormCard(userFormCard);
        resetUserForm();
        await loadUsers();
    } catch (error) {
        showAlert(error.message || "Could not save user.");
    }

    saveUserBtn.disabled = false;
};

function confirmDeleteUser(id) {
    var userName = "this user";
    for (var i = 0; i < allUsers.length; i++) {
        if (String(allUsers[i].id) === String(id)) {
            userName = getUserFullName(allUsers[i]);
            break;
        }
    }

    showConfirm('Are you sure you want to delete user "' + userName + '"?', async function () {
        try {
            await deleteAdminUser(id);
            showAlert("User deleted!");
            await loadUsers();
        } catch (error) {
            showAlert(error.message || "Could not delete user.");
        }
    });
}

userSearchInput.oninput = function () {
    renderUsers();
};

async function loadUsers() {
    try {
        allUsers = await getAdminUsers();
        renderUsers();
    } catch (error) {
        usersBody.innerHTML = '<tr><td colspan="6" class="empty-msg">Failed to load users from API.</td></tr>';
    }
}

async function loadProducts() {
    try {
        var products = await getProducts();
        if (products.length === 0) {
            for (var i = 0; i < DEFAULT_PRODUCTS.length; i++) {
                await createProduct(DEFAULT_PRODUCTS[i]);
            }
            products = await getProducts();
        }
        allProducts = products;
        updateStats();
        renderProducts();
    } catch (error) {
        productsBody.innerHTML = '<tr><td colspan="5" class="empty-msg">Failed to load products from API.</td></tr>';
    }
}

loadProducts();

}
