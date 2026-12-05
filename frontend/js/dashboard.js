// ===============================
// SkillSwap AI - Dashboard
// ===============================

// Auth Guard
const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("currentUser")) || JSON.parse(localStorage.getItem("user"));

if (!token && !user) {
    window.location.href = "login.html";
}

if (user) {
    const welcome = document.getElementById("welcomeUser");
    const displayName = user.fullName || user.name || (user.email ? user.email.split("@")[0] : "Learner");

    if (welcome) {
        welcome.innerHTML = "Welcome back, " + displayName + " 👋";
    }

    // Sidebar user details
    const sidebarName = document.getElementById("sidebarUserName");
    if (sidebarName) {
        sidebarName.innerText = displayName;
    }

    const sidebarAvatar = document.getElementById("sidebarAvatar");
    const savedImg = user.profileImage || localStorage.getItem("profileImage");
    if (sidebarAvatar && savedImg) {
        sidebarAvatar.src = savedImg;
    } else if (sidebarAvatar) {
        sidebarAvatar.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=4F46E5&color=fff`;
    }

    // Dynamic Skill count if present
    const teachCount = Array.isArray(user.skillsToTeach) ? user.skillsToTeach.length : 0;
    const learnCount = Array.isArray(user.skillsToLearn) ? user.skillsToLearn.length : 0;
    const totalSkills = document.getElementById("totalSkills");
    if (totalSkills && (teachCount > 0 || learnCount > 0)) {
        totalSkills.innerHTML = String(teachCount + learnCount);
    }
}

// Load Bookings count and populate in activity if available
const bookings = JSON.parse(localStorage.getItem("bookings")) || [];
const totalBookings = document.getElementById("totalBookings");
if (totalBookings) {
    totalBookings.innerHTML = bookings.length;
}

const activityList = document.getElementById("activityList");
if (activityList && bookings.length > 0) {
    // Prepend recent bookings to activity list
    const latestBookingsHtml = bookings.slice(-2).reverse().map(b => `
        <div class="activity-item">
            <div class="activity-icon" style="background:#ECFDF5; color:#059669;">📅</div>
            <div class="activity-details">
                <div class="activity-title">Session Booked with ${escapeHtml(b.mentor)}</div>
                <div class="activity-meta">Skill: ${escapeHtml(b.skill)} • ${escapeHtml(b.date)} at ${escapeHtml(b.time)} (${escapeHtml(b.mode)})</div>
            </div>
            <span class="activity-tag scheduled">Upcoming</span>
        </div>
    `).join("");
    activityList.innerHTML = latestBookingsHtml + activityList.innerHTML;
}

// Credits
const credits = document.getElementById("credits");
if (credits) {
    credits.innerHTML = "120";
}

// Logout
function logout() {
    localStorage.removeItem("currentUser");
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("selectedPartner");

    alert("Logged Out Successfully!");
    window.location.href = "login.html";
}

function escapeHtml(text) {
    if (!text) return "";
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
