// ==========================================
// SkillSwap AI - Profile Management
// ==========================================

const API_BASE = "http://localhost:5000";

document.addEventListener("DOMContentLoaded", () => {
    // Auth Guard
    const token = localStorage.getItem("token");
    const localUser = JSON.parse(localStorage.getItem("currentUser")) || JSON.parse(localStorage.getItem("user"));

    if (!token && !localUser) {
        window.location.href = "login.html";
        return;
    }

    loadProfile();
    setupProfileImage();
    setupSaveButton();
});

async function loadProfile() {
    const token = localStorage.getItem("token");

    // Try fetching from backend first if token exists
    if (token) {
        try {
            const res = await fetch(`${API_BASE}/api/user/profile`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                }
            });

            if (res.ok) {
                const data = await res.json();
                if (data.success && data.user) {
                    populateFields(data.user);
                    return;
                }
            }
        } catch (err) {
            console.warn("Could not load profile from server, using local data:", err);
        }
    }

    // Fallback to localStorage
    const localUser = JSON.parse(localStorage.getItem("currentUser")) || JSON.parse(localStorage.getItem("user"));
    if (localUser) {
        populateFields(localUser);
    }
}

function populateFields(user) {
    const name = user.name || user.fullName || "";
    setVal("fullName", name);
    setVal("email", user.email || "");
    setVal("phone", user.phone || "");
    setVal("college", user.college || "");
    setVal("branch", user.branch || "");
    setVal("year", user.year !== undefined && user.year !== null ? user.year : "");
    setVal("bio", user.bio || "");

    // Left card labels
    const cardName = document.getElementById("profileCardName");
    if (cardName && name) cardName.innerText = name;

    const cardCollege = document.getElementById("profileCardCollege");
    if (cardCollege && user.college) cardCollege.innerText = user.college + (user.branch ? ` • ${user.branch}` : "");

    // Sidebar user labels
    const sidebarName = document.getElementById("sidebarUserName");
    if (sidebarName && name) sidebarName.innerText = name;

    const teachList = Array.isArray(user.skillsToTeach)
        ? user.skillsToTeach
        : (typeof user.teachSkills === "string" ? user.teachSkills.split(",") : []);
    const learnList = Array.isArray(user.skillsToLearn)
        ? user.skillsToLearn
        : (typeof user.learnSkills === "string" ? user.learnSkills.split(",") : []);

    setVal("teachSkills", teachList.map(s => (typeof s === "string" ? s.trim() : "")).filter(Boolean).join(", "));
    setVal("learnSkills", learnList.map(s => (typeof s === "string" ? s.trim() : "")).filter(Boolean).join(", "));

    const profileImage = document.getElementById("profileImage");
    const sidebarAvatar = document.getElementById("sidebarAvatar");
    const savedImg = user.profileImage || localStorage.getItem("profileImage");
    if (savedImg) {
        if (profileImage) profileImage.src = savedImg;
        if (sidebarAvatar) sidebarAvatar.src = savedImg;
    } else {
        const fallbackUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(name || "User")}&background=4F46E5&color=fff&size=200`;
        if (profileImage) profileImage.src = fallbackUrl;
        if (sidebarAvatar) sidebarAvatar.src = fallbackUrl;
    }
}

function setVal(id, val) {
    const el = document.getElementById(id);
    if (el) el.value = val;
}

function getVal(id) {
    const el = document.getElementById(id);
    return el ? el.value.trim() : "";
}

function setupSaveButton() {
    const saveButton = document.getElementById("saveProfile");

    if (!saveButton) return;

    saveButton.addEventListener("click", async () => {
        const name = getVal("fullName");
        const college = getVal("college");
        const branch = getVal("branch");
        const rawYear = getVal("year");
        const yearInt = parseInt(rawYear, 10);
        const year = !isNaN(yearInt) ? yearInt : undefined;
        const phone = getVal("phone");
        const bio = getVal("bio");
        const teachSkillsRaw = getVal("teachSkills");
        const learnSkillsRaw = getVal("learnSkills");

        if (!name) {
            showStatus("Please enter your name.", false);
            return;
        }

        const skillsToTeach = teachSkillsRaw
            ? teachSkillsRaw.split(",").map(s => s.trim()).filter(Boolean)
            : [];
        const skillsToLearn = learnSkillsRaw
            ? learnSkillsRaw.split(",").map(s => s.trim()).filter(Boolean)
            : [];

        const updates = {
            name,
            phone,
            college,
            branch,
            year,
            bio,
            skillsToTeach,
            skillsToLearn,
            profileImage: localStorage.getItem("profileImage") || undefined
        };

        saveButton.disabled = true;
        saveButton.innerText = "Saving...";

        const token = localStorage.getItem("token");

        if (token) {
            try {
                const res = await fetch(`${API_BASE}/api/user/profile`, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify(updates)
                });

                const data = await res.json();

                if (res.ok && data.success) {
                    const mergedUser = {
                        ...data.user,
                        fullName: data.user.name
                    };
                    localStorage.setItem("currentUser", JSON.stringify(mergedUser));
                    localStorage.setItem("user", JSON.stringify(mergedUser));
                    populateFields(mergedUser);
                    showStatus("✅ Profile & skills updated successfully!", true);
                } else {
                    showStatus("Failed: " + (data.message || "Unknown error"), false);
                }
            } catch (err) {
                console.warn("Server unavailable, saving locally:", err);
                saveLocally(updates);
                showStatus("✅ Saved locally (server offline).", true);
            }
        } else {
            saveLocally(updates);
            showStatus("✅ Profile saved locally.", true);
        }

        saveButton.disabled = false;
        saveButton.innerText = "💾 Save Changes";
    });
}

function saveLocally(updates) {
    let current = JSON.parse(localStorage.getItem("currentUser")) || {};
    current = {
        ...current,
        ...updates,
        fullName: updates.name,
        teachSkills: updates.skillsToTeach.join(", "),
        learnSkills: updates.skillsToLearn.join(", ")
    };
    localStorage.setItem("currentUser", JSON.stringify(current));
    localStorage.setItem("user", JSON.stringify(current));
    populateFields(current);
}

function showStatus(text, isSuccess) {
    const statusMsg = document.getElementById("saveStatus");
    if (!statusMsg) {
        alert(text);
        return;
    }
    statusMsg.innerText = text;
    statusMsg.className = "status-msg " + (isSuccess ? "success" : "error");
    statusMsg.style.display = "inline-block";
    setTimeout(() => {
        statusMsg.style.display = "none";
    }, 4000);
}

function setupProfileImage() {
    const profileImage = document.getElementById("profileImage");
    const sidebarAvatar = document.getElementById("sidebarAvatar");
    const imageUpload = document.getElementById("imageUpload");

    if (imageUpload && profileImage) {
        imageUpload.addEventListener("change", function () {
            const file = this.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = function (e) {
                profileImage.src = e.target.result;
                if (sidebarAvatar) sidebarAvatar.src = e.target.result;
                localStorage.setItem("profileImage", e.target.result);
            };
            reader.readAsDataURL(file);
        });
    }
}
