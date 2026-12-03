var API_URL = "https://6b0c839d4c1437f1e51585a4.mockapi.io/products";
var params = new URLSearchParams(window.location.search);
var productId = params.get("id");
var currentProduct = null;

async function loadProduct() {
    var response = await fetch(API_URL + "/" + productId);
    currentProduct = await response.json();

    document.getElementById("productImage").src = currentProduct.image;
    document.getElementById("productName").innerText = currentProduct.name;
    document.getElementById("productSize").innerText = currentProduct.size;
    document.getElementById("productDescription").innerText = currentProduct.description;
    document.getElementById("productPrice").innerText = currentProduct.price + " EGP";
}

document.getElementById("addToWishlistBtn").onclick = function () {
    var cart = JSON.parse(localStorage.getItem("cart")) || [];

    var existing = cart.find(function (item) {
        return item.name === currentProduct.name;
    });

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            name: currentProduct.name,
            price: Number(currentProduct.price),
            image: currentProduct.image,
            quantity: 1
        });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    alert(currentProduct.name + " added to cart successfully!");
};

loadProduct();