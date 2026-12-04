// 1. Highlight active nav link
var navLinks = document.querySelectorAll("nav a");

for (var i = 0; i < navLinks.length; i++) {
    navLinks[i].onclick = function () {
        for (var j = 0; j < navLinks.length; j++) {
            navLinks[j].classList.remove("active");
        }
        this.classList.add("active");
    };
}

// 2. Sign In / Sign Up buttons
var signinBtn = document.querySelector(".signin-btn");
var signupBtn = document.querySelector(".signup-btn");
var authBtns = document.querySelector(".auth-btns");

signinBtn.onclick = function () {
    window.location.href = "sign in/signin.html";
};

signupBtn.onclick = function () {
    window.location.href = "sign up/signup.html";
};

// 3. Hide Sign In / Sign Up buttons if logged in
if (localStorage.getItem("isLoggedIn") === "true") {
    authBtns.style.display = "none";
}

var adminNavLink = document.getElementById("adminNavLink");
if (adminNavLink) {
    var isAdmin = localStorage.getItem("isLoggedIn") === "true" &&
        localStorage.getItem("userRole") === "admin" &&
        String(localStorage.getItem("userEmail") || "").toLowerCase() === "admin@gmail.com";
    adminNavLink.hidden = !isAdmin;
}

function readCartItems() {
    try {
        var items = JSON.parse(localStorage.getItem("cart") || "[]");
        return Array.isArray(items) ? items : [];
    } catch (error) {
        return [];
    }
}

function updateCartCount() {
    var cartCount = document.getElementById("cartCount");
    if (!cartCount) return;
    var items = readCartItems();
    var totalQuantity = 0;
    for (var i = 0; i < items.length; i++) {
        totalQuantity += Number(items[i].quantity) || 1;
    }
    cartCount.innerText = totalQuantity;
}

function addProductToCart(product) {
    var items = readCartItems();
    var existing = null;
    for (var i = 0; i < items.length; i++) {
        if (items[i].name === product.name) {
            existing = items[i];
            break;
        }
    }
    if (existing) {
        existing.quantity = (Number(existing.quantity) || 1) + 1;
    } else {
        items.push({ name: product.name, price: product.price, image: product.image, quantity: 1 });
    }
    localStorage.setItem("cart", JSON.stringify(items));
    updateCartCount();
}

function bindCartButtons() {
    var buttons = document.querySelectorAll(".cart-add");
    for (var i = 0; i < buttons.length; i++) {
        buttons[i].onclick = function () {
            addProductToCart({
                name: this.getAttribute("data-product"),
                price: Number(this.getAttribute("data-price")),
                image: this.getAttribute("data-image")
            });
            this.innerText = "Added to Cart";
            var button = this;
            setTimeout(function () {
                button.innerText = "Add to Cart";
            }, 1200);
        };
    }
}

// 4. Save shop products to the signed-in user's wishlist
function bindWishlistButtons() {
    var wishlistButtons = document.querySelectorAll(".wishlist-add");

    for (var w = 0; w < wishlistButtons.length; w++) {
        wishlistButtons[w].onclick = function () {
            if (localStorage.getItem("isLoggedIn") !== "true") {
                window.location.href = "sign in/signin.html";
                return;
            }

            var email = localStorage.getItem("userEmail") || "guest";
            var key = "userWishlist_" + email;
            var savedItems = JSON.parse(localStorage.getItem(key)) || [];
            var name = this.getAttribute("data-product");

            var exists = false;
            for (var i = 0; i < savedItems.length; i++) {
                if (savedItems[i].name === name) {
                    exists = true;
                    break;
                }
            }

            if (!exists) {
                savedItems.push({
                    id: String(Date.now()),
                    name: name,
                    description: this.getAttribute("data-description"),
                    price: this.getAttribute("data-price"),
                    image: this.getAttribute("data-image")
                });
                localStorage.setItem(key, JSON.stringify(savedItems));
            }

            this.innerText = exists ? "Already Saved" : "Added to Wishlist";
            var button = this;
            setTimeout(function () {
                button.innerText = "Add to Wishlist";
            }, 1800);
        };
    }
}


bindWishlistButtons();
bindCartButtons();
updateCartCount();

// 5. Load products from MockAPI
function buildProductCard(product) {
    var priceText = product.price + " EGP";
    var fullDesc = product.description + " • " + product.size;

    var html = '<div class="product">';
    html += '<img src="' + product.image + '" alt="' + product.name + '">';
    html += "<h3>" + product.name + "</h3>";
    html += "<p>" + product.description + "<br>" + product.size + "</p>";
    html += "<br>";
    html += "<b>" + priceText + "</b>";
    var detailsUrl = product.id
        ? "product/product.html?id=" + encodeURIComponent(product.id)
        : "product/product.html?name=" + encodeURIComponent(product.name);
    html += '<button type="button" class="wishlist-add" data-product="' + product.name + '" data-description="' + fullDesc + '" data-price="' + priceText + '" data-image="' + product.image + '">Add to Wishlist</button>';
    html += '<a class="product-details-link" href="' + detailsUrl + '">View Details</a>';
    html += '<button type="button" class="cart-add" data-product="' + product.name + '" data-price="' + product.price + '" data-image="' + product.image + '">Add to Cart</button>';
    html += "</div>";
    return html;
}

async function loadShopProducts() {
    var bestSellersBox = document.querySelector(".best-sellers");
    var otherProductsBox = document.querySelector(".other-products");
    if (!bestSellersBox || !otherProductsBox) return;

    try {
        var response = await fetch("https://6b0c839d4c1437f1e51585a4.mockapi.io/products");
        if (!response.ok) return;

        var products = await response.json();
        if (products.length === 0) return;

        var bestHtml = "";
        var otherHtml = "";

        for (var k = 0; k < products.length; k++) {
            if (products[k].category === "best-seller") {
                bestHtml += buildProductCard(products[k]);
            } else {
                otherHtml += buildProductCard(products[k]);
            }
        }

        bestSellersBox.innerHTML = bestHtml;
        otherProductsBox.innerHTML = otherHtml;
        bindWishlistButtons();
        bindCartButtons();
    } catch (error) {
        // Keep static HTML products if API is unreachable
    }
}


loadShopProducts();
