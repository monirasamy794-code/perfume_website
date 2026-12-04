var signupForm = document.getElementById("signupForm");
var signupError = document.getElementById("signupError");
var signupNavigation = performance.getEntriesByType("navigation")[0];
var redirectSignupRefresh = signupNavigation && signupNavigation.type === "reload";

if (redirectSignupRefresh) window.location.replace("../index.html");

signupForm.onsubmit = async function (event) {
    if (redirectSignupRefresh) return;
    event.preventDefault();
    var submitButton = signupForm.querySelector("button[type='submit']");
    var firstName = document.getElementById("signupFirstName").value.trim();
    var lastName = document.getElementById("signupLastName").value.trim();
    var email = document.getElementById("signupEmail").value.trim();
    var phone = document.getElementById("signupPhone").value.trim();
    var address = document.getElementById("signupAddress").value.trim();
    var password = document.getElementById("signupPassword").value;

    signupError.style.display = "none";
    submitButton.disabled = true;
    submitButton.innerText = "Creating account...";
    try {
        if (await getUserByEmail(email)) throw new Error("An account with this email already exists.");
        var user = await createUser({
            "first-name": firstName,
            "last-name": lastName,
            email: email,
            phone: phone,
            address: address,
            password: password
        });
        localStorage.setItem("userId", user.id);
        localStorage.setItem("userFirstName", user["first-name"] || firstName);
        localStorage.setItem("userLastName", user["last-name"] || lastName);
        localStorage.setItem("userEmail", user.email || email);
        localStorage.setItem("userPhone", user.phone || "");
        localStorage.removeItem("userRole");
        localStorage.removeItem("userPassword");
        localStorage.setItem("isLoggedIn", "true");
        window.location.href = "../index.html";
    } catch (error) {
        signupError.innerText = error.message || "Could not create your account. Please try again.";
        signupError.style.display = "block";
        submitButton.disabled = false;
        submitButton.innerText = "Sign Up";
    }
};
