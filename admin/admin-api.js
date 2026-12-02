var PRODUCTS_API_URL = "https://6b0c839d4c1437f1e51585a4.mockapi.io/products";
var USERS_API_URL = "https://6b0c839d4c1437f1e51585a4.mockapi.io/users";

// Get all products
async function getProducts() {
    var response = await fetch(PRODUCTS_API_URL);
    if (!response.ok) {
        throw new Error("Could not load products.");
    }
    return await response.json();
}

// Add new product
async function createProduct(product) {
    var response = await fetch(PRODUCTS_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(product)
    });
    if (!response.ok) {
        throw new Error("Could not add product.");
    }
    return await response.json();
}

// Update product by ID
async function updateProduct(id, product) {
    var response = await fetch(PRODUCTS_API_URL + "/" + id, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(product)
    });
    if (!response.ok) {
        throw new Error("Could not update product.");
    }
    return await response.json();
}

// Delete product by ID
async function deleteProduct(id) {
    var response = await fetch(PRODUCTS_API_URL + "/" + id, {
        method: "DELETE"
    });
    if (!response.ok) {
        throw new Error("Could not delete product.");
    }
    return await response.json();
}

// Get all users
async function getAdminUsers() {
    var response = await fetch(USERS_API_URL);
    if (!response.ok) {
        throw new Error("Could not load users.");
    }
    return await response.json();
}

// Add new user
async function createAdminUser(user) {
    var response = await fetch(USERS_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user)
    });
    if (!response.ok) {
        throw new Error("Could not add user.");
    }
    return await response.json();
}

// Update user by ID
async function updateAdminUser(id, user) {
    var response = await fetch(USERS_API_URL + "/" + id, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user)
    });
    if (!response.ok) {
        throw new Error("Could not update user.");
    }
    return await response.json();
}

// Delete user by ID
async function deleteAdminUser(id) {
    var response = await fetch(USERS_API_URL + "/" + id, {
        method: "DELETE"
    });
    if (!response.ok) {
        throw new Error("Could not delete user.");
    }
    return await response.json();
}
