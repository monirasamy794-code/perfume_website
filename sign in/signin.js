var signinForm = document.getElementById("signinForm");
var authError = document.getElementById("authError");
var signinNavigation = performance.getEntriesByType("navigation")[0];
var redirectSigninRefresh = signinNavigation && signinNavigation.type === "reload";

if (redirectSigninRefresh) window.location.replace("../index.html");

signinForm.onsubmit = async function (event) {
    if (redirectSigninRefresh) return;
    event.preventDefault();
    var submitButton = signinForm.querySelector("button[type='submit']");
    var enteredEmail = document.getElementById("signinEmail").value.trim();
    var enteredPassword = document.getElementById("signinPassword").value;

    authError.style.display = "none";
    submitButton.disabled = true;
    submitButton.innerText = "Signing in...";
    try {
        if (enteredEmail.toLowerCase() === "admin@gmail.com") {
            if (enteredPassword !== "admin123456") {
                throw new Error("The password is incorrect.");
            }

            localStorage.removeItem("userId");
            localStorage.setItem("userFirstName", "Admin");
            localStorage.setItem("userLastName", "");
            localStorage.setItem("userEmail", "admin@gmail.com");
            localStorage.setItem("userPhone", "");
            localStorage.setItem("userRole", "admin");
            localStorage.setItem("isLoggedIn", "true");
            window.location.href = "../admin/admin.html";
            return;
        }

        var user = await getUserByEmail(enteredEmail);
        if (!user) throw new Error("No account found with this email. Please sign up first.");
        if (!user.password || user.password !== enteredPassword) throw new Error("The password is incorrect.");
        localStorage.setItem("userId", user.id);
        localStorage.setItem("userFirstName", user["first-name"] || "");
        localStorage.setItem("userLastName", user["last-name"] || "");
        localStorage.setItem("userEmail", user.email || enteredEmail);
        localStorage.setItem("userPhone", user.phone || "");
        localStorage.removeItem("userRole");
        localStorage.removeItem("userPassword");
        localStorage.setItem("isLoggedIn", "true");
        window.location.href = "../account/account.html";
    } catch (error) {
        authError.innerText = error.message || "Could not sign in. Please try again.";
        authError.style.display = "block";
        submitButton.disabled = false;
        submitButton.innerText = "Sign In";
    }
};
