var API_URL = "https://6b0c839d4c1437f1e51585a4.mockapi.io/products";
var params = new URLSearchParams(window.location.search);
var productId = params.get("id");
var productName = params.get("name");
var currentProduct = null;

async function loadProduct() {
    var response;
    if (productId) {
        response = await fetch(API_URL + "/" + encodeURIComponent(productId));
        if (!response.ok) throw new Error("Product not found");
        currentProduct = await response.json();
    } else if (productName) {
        response = await fetch(API_URL);
        if (!response.ok) throw new Error("Products could not be loaded");
        var products = await response.json();
        currentProduct = products.find(function (product) {
            return String(product.name || "").toLowerCase() === productName.toLowerCase();
        });
        if (!currentProduct) throw new Error("Product not found");
    } else {
        throw new Error("Product not found");
    }

    document.getElementById("productImage").src = currentProduct.image;
    document.getElementById("productName").innerText = currentProduct.name;
    document.getElementById("productCategory").innerText = currentProduct.category === "best-seller" ? "Best Seller" : "Other Product";
    document.getElementById("productSize").innerText = currentProduct.size;
    document.getElementById("productDescription").innerText = currentProduct.description;
    document.getElementById("productPrice").innerText = currentProduct.price + " EGP";
}

document.getElementById("addToCartBtn").onclick = function () {
    if (!currentProduct) return;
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

loadProduct().catch(function () {
    document.getElementById("productName").innerText = "Product not found";
    document.getElementById("productDescription").innerText = "Please return to the shop and choose another product.";
    document.getElementById("addToCartBtn").disabled = true;
});
