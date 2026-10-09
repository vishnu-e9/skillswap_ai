// ===============================
// SkillSwap AI - Dashboard
// ===============================

// Load User
const user = JSON.parse(localStorage.getItem("currentUser"));

if (user) {

    const welcome = document.getElementById("welcomeUser");

    if (welcome) {
        welcome.innerHTML = "Welcome, " + user.fullName + " 👋";
    }

}

// Load Bookings
const bookings = JSON.parse(localStorage.getItem("bookings")) || [];

const totalBookings = document.getElementById("totalBookings");

if (totalBookings) {
    totalBookings.innerHTML = bookings.length;
}

// Demo Statistics
const totalSkills = document.getElementById("totalSkills");

if (totalSkills) {
    totalSkills.innerHTML = "6";
}

const credits = document.getElementById("credits");

if (credits) {
    credits.innerHTML = "120";
}

// Logout
function logout() {

    localStorage.removeItem("User");

    alert("Logged Out Successfully!");

    window.location.href = "login.html";

}