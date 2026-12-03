var USERS_API_URL = "https://6b0c839d4c1437f1e51585a4.mockapi.io/users";

// Get all users
async function getUsers() {
    var response = await fetch(USERS_API_URL);
    if (!response.ok) {
        throw new Error("Could not load users.");
    }
    return await response.json();
}

// Find one user by email
async function getUserByEmail(email) {
    var users = await getUsers();
    var targetEmail = String(email || "").trim().toLowerCase();

    for (var i = 0; i < users.length; i++) {
        var currentEmail = String(users[i].email || "").toLowerCase();
        if (currentEmail === targetEmail) {
            return users[i];
        }
    }
    return null;
}

// Get one user by ID
async function getUserById(id) {
    var response = await fetch(USERS_API_URL + "/" + id);
    if (!response.ok) {
        throw new Error("Could not load user.");
    }
    return await response.json();
}

// Create new user
async function createUser(user) {
    var response = await fetch(USERS_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user)
    });
    if (!response.ok) {
        throw new Error("Could not create user.");
    }
    return await response.json();
}

// Update user by ID
async function updateUser(id, user) {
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
async function deleteUser(id) {
    var response = await fetch(USERS_API_URL + "/" + id, {
        method: "DELETE"
    });
    if (!response.ok) {
        throw new Error("Could not delete user.");
    }
    return await response.json();
}
