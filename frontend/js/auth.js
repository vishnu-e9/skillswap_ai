// ==========================================
// SkillSwap AI - Authentication (API + Local Fallback)
// ==========================================

const API_BASE = "http://localhost:5000";

// ---------- REGISTER ----------

const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const fullName = document.getElementById("fullName").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        const phone = document.getElementById("phone") ? document.getElementById("phone").value.trim() : "";
        const college = document.getElementById("college") ? document.getElementById("college").value.trim() : "";
        const branch = document.getElementById("branch") ? document.getElementById("branch").value.trim() : "";

        // Properly parse academic year as number
        const rawYear = document.getElementById("year") ? document.getElementById("year").value : "";
        const yearInt = parseInt(rawYear, 10);
        const year = !isNaN(yearInt) ? yearInt : undefined;

        const teachSkillsRaw = document.getElementById("teachSkills") ? document.getElementById("teachSkills").value.trim() : "";
        const learnSkillsRaw = document.getElementById("learnSkills") ? document.getElementById("learnSkills").value.trim() : "";
        const bio = document.getElementById("bio") ? document.getElementById("bio").value.trim() : "";

        if (fullName === "" || email === "" || password === "" || confirmPassword === "") {
            alert("Please fill all required fields.");
            return;
        }

        if (password !== confirmPassword) {
            alert("Passwords do not match.");
            return;
        }

        const skillsToTeach = teachSkillsRaw
            ? teachSkillsRaw.split(",").map(s => s.trim()).filter(Boolean)
            : [];
        const skillsToLearn = learnSkillsRaw
            ? learnSkillsRaw.split(",").map(s => s.trim()).filter(Boolean)
            : [];

        const payload = {
            name: fullName,
            email,
            password,
            phone,
            college,
            branch,
            year,
            bio,
            skillsToTeach,
            skillsToLearn,
            availability: "Flexible"
        };

        try {
            const res = await fetch(`${API_BASE}/api/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            const data = await res.json();

            if (data.success) {
                // Also save locally as fallback
                let users = JSON.parse(localStorage.getItem("users")) || [];
                users.push({ ...payload, fullName });
                localStorage.setItem("users", JSON.stringify(users));

                alert("🎉 Registration Successful! Please login.");
                window.location.href = "login.html";
            } else {
                alert("Registration Failed: " + (data.message || "Unknown error"));
            }
        } catch (err) {
            console.warn("Backend unavailable, using localStorage fallback:", err);
            // Fallback for offline mode
            let users = JSON.parse(localStorage.getItem("users")) || [];
            if (users.find(u => u.email === email)) {
                alert("Email already registered.");
                return;
            }
            users.push({ ...payload, fullName });
            localStorage.setItem("users", JSON.stringify(users));

            alert("Registration saved locally (offline mode). Please login.");
            window.location.href = "login.html";
        }
    });
}

// ---------- LOGIN ----------

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;

        if (!email || !password) {
            alert("Please enter both email and password.");
            return;
        }

        try {
            const res = await fetch(`${API_BASE}/api/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            });

            const data = await res.json();

            if (data.success && data.token) {
                localStorage.setItem("token", data.token);
                const userWithFullName = {
                    ...data.user,
                    fullName: data.user.name || fullNameFallback(data.user.email)
                };
                localStorage.setItem("currentUser", JSON.stringify(userWithFullName));
                localStorage.setItem("user", JSON.stringify(userWithFullName));

                alert("✅ Login Successful!");
                window.location.href = "dashboard.html";
                return;
            } else {
                alert("Login Failed: " + (data.message || "Invalid credentials"));
            }
        } catch (err) {
            console.warn("Backend unreachable, attempting localStorage login fallback:", err);
            // Fallback to local storage
            let users = JSON.parse(localStorage.getItem("users")) || [];
            const loggedInUser = users.find(u => u.email === email && u.password === password);

            if (loggedInUser) {
                localStorage.setItem("currentUser", JSON.stringify(loggedInUser));
                localStorage.setItem("user", JSON.stringify(loggedInUser));
                alert("Login Successful (offline mode)!");
                window.location.href = "dashboard.html";
            } else {
                alert("Invalid Email or Password (server unavailable).");
            }
        }
    });
}

function fullNameFallback(email) {
    if (!email) return "User";
    const namePart = email.split("@")[0];
    return namePart.charAt(0).toUpperCase() + namePart.slice(1);
}

// ---------- LOGOUT ----------

function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("currentUser");
    localStorage.removeItem("user");

    alert("Logged Out Successfully!");
    window.location.href = "login.html";
}
