// ==========================================
// SkillSwap AI - Authentication
// ==========================================

// ---------- REGISTER ----------

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", function (e) {

        e.preventDefault();

        const fullName = document.getElementById("fullName").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        const phone = document.getElementById("phone").value.trim();
        const college = document.getElementById("college").value.trim();
        const branch = document.getElementById("branch").value.trim();
        const year = document.getElementById("year").value;
        const teachSkills = document.getElementById("teachSkills").value.trim();
        const learnSkills = document.getElementById("learnSkills").value.trim();
        const bio = document.getElementById("bio").value.trim();

        if (
            fullName === "" ||
            email === "" ||
            password === "" ||
            confirmPassword === ""
        ) {
            alert("Please fill all required fields.");
            return;
        }

        if (password !== confirmPassword) {
            alert("Passwords do not match.");
            return;
        }

        let users = JSON.parse(localStorage.getItem("users")) || [];

        const exists = users.find(user => user.email === email);

        if (exists) {
            alert("Email already registered.");
            return;
        }

        const newUser = {
            fullName,
            email,
            password,
            phone,
            college,
            branch,
            year,
            teachSkills,
            learnSkills,
            bio
        };

        users.push(newUser);

        localStorage.setItem("users", JSON.stringify(users));

        alert("Registration Successful!");

        window.location.href = "login.html";

    });

}

// ---------- LOGIN ----------

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", function (e) {

        e.preventDefault();

        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;

        let users = JSON.parse(localStorage.getItem("users")) || [];

        const loggedInUser = users.find(user =>
            user.email === email &&
            user.password === password
        );

        if (loggedInUser) {

            localStorage.setItem(
                "currentUser",
                JSON.stringify(loggedInUser)
            );

            alert("Login Successful!");

            window.location.href = "dashboard.html";

        } else {

            alert("Invalid Email or Password.");

        }

    });

}

// ---------- LOGOUT ----------

function logout() {

    localStorage.removeItem("currentUser");

    alert("Logged Out Successfully!");

    window.location.href = "login.html";

}