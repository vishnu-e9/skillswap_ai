// ==========================================
// SkillSwap AI - Matches (AI Semantic Matching)
// ==========================================

const API_BASE = "http://localhost:5000";

let allMatches = [];
let currentUserProfile = null;

document.addEventListener("DOMContentLoaded", () => {
    initMatchesPage();
});

async function initMatchesPage() {
    const token = localStorage.getItem("token");
    const localUser = JSON.parse(localStorage.getItem("currentUser")) || JSON.parse(localStorage.getItem("user"));

    if (!token && !localUser) {
        showUnauthenticatedState();
        return;
    }

    // Load user profile to display current skills in banner and sidebar
    await loadCurrentUserProfile(token, localUser);

    // Fetch AI matches
    await fetchMatches();

    // Setup search listener
    setupSearch();
}

async function loadCurrentUserProfile(token, fallbackUser) {
    if (token) {
        try {
            const res = await fetch(`${API_BASE}/api/user/profile`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                if (data.success && data.user) {
                    currentUserProfile = data.user;
                }
            }
        } catch (e) {
            console.warn("Could not fetch user profile from API:", e);
        }
    }

    if (!currentUserProfile && fallbackUser) {
        currentUserProfile = fallbackUser;
    }

    if (currentUserProfile) {
        const name = currentUserProfile.fullName || currentUserProfile.name || (currentUserProfile.email ? currentUserProfile.email.split("@")[0] : "Member");
        const sidebarName = document.getElementById("sidebarUserName");
        if (sidebarName) sidebarName.innerText = name;

        const sidebarAvatar = document.getElementById("sidebarAvatar");
        const savedImg = currentUserProfile.profileImage || localStorage.getItem("profileImage");
        if (sidebarAvatar && savedImg) {
            sidebarAvatar.src = savedImg;
        } else if (sidebarAvatar && name) {
            sidebarAvatar.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=4F46E5&color=fff`;
        }
    }

    renderSkillsBanner(currentUserProfile);
}

function renderSkillsBanner(user) {
    const banner = document.getElementById("userSkillsBanner");
    const bannerLearn = document.getElementById("bannerLearnSkills");
    const bannerTeach = document.getElementById("bannerTeachSkills");

    if (!banner || !user) return;

    const learn = Array.isArray(user.skillsToLearn)
        ? user.skillsToLearn
        : (typeof user.learnSkills === "string" ? user.learnSkills.split(",") : []);

    const teach = Array.isArray(user.skillsToTeach)
        ? user.skillsToTeach
        : (typeof user.teachSkills === "string" ? user.teachSkills.split(",") : []);

    const cleanLearn = learn.map(s => (typeof s === "string" ? s.trim() : "")).filter(Boolean);
    const cleanTeach = teach.map(s => (typeof s === "string" ? s.trim() : "")).filter(Boolean);

    bannerLearn.innerHTML = cleanLearn.length > 0
        ? cleanLearn.map(s => `<span class="skill-pill">${escapeHtml(s)}</span>`).join("")
        : '<em style="color:#DC2626; font-size:12px; font-weight:600;">No learning goals listed! Click "Edit in Profile" to add what you want to learn.</em>';

    bannerTeach.innerHTML = cleanTeach.length > 0
        ? cleanTeach.map(s => `<span class="skill-pill">${escapeHtml(s)}</span>`).join("")
        : '<em style="color:#DC2626; font-size:12px; font-weight:600;">No teaching skills listed! Click "Edit in Profile" to add what you can teach.</em>';

    banner.style.display = "flex";
}

async function fetchMatches() {
    const container = document.getElementById("matches-container");
    const token = localStorage.getItem("token");

    container.innerHTML = `
        <div class="state-container">
            <div class="spinner"></div>
            <div class="state-title">Finding your best learning partners...</div>
            <div class="state-desc">AI is comparing your skills and interests against candidates using semantic embeddings.</div>
        </div>
    `;

    if (!token) {
        // Show demo matches if no auth token (offline preview)
        setTimeout(() => {
            renderDemoMatches();
        }, 600);
        return;
    }

    try {
        const res = await fetch(`${API_BASE}/api/user/matches`, {
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await res.json();

        // 1. Handle service offline (503 specifically)
        if (res.status === 503) {
            renderAiOfflineState(data.message || "AI matching service is not reachable.");
            return;
        }

        // 2. Handle empty skills state specifically
        if (data.emptySkills) {
            renderEmptySkillsState();
            return;
        }

        // 3. Handle other API failure
        if (!data.success) {
            renderGeneralErrorState(data.message || "Unable to retrieve matches at this time.");
            return;
        }

        allMatches = data.matches || [];
        renderMatches(allMatches);

    } catch (err) {
        console.error("Error fetching matches:", err);
        renderBackendOfflineState();
    }
}

function renderMatches(matches) {
    const container = document.getElementById("matches-container");
    const countEl = document.getElementById("matchCount");

    if (countEl) countEl.innerText = matches.length;

    if (!matches || matches.length === 0) {
        container.innerHTML = `
            <div class="state-container">
                <div style="font-size:48px; margin-bottom:15px;">🤝</div>
                <div class="state-title">No matches found yet</div>
                <div class="state-desc">
                    We couldn't find matching partners based on your current skills. Try adding more skills or broader topics to your profile!
                </div>
                <a href="profile.html" class="refresh-btn" style="text-decoration:none; background:#4F46E5; color:white; padding:10px 20px;">Update My Skills ✏️</a>
            </div>
        `;
        return;
    }

    container.innerHTML = matches.map(match => createMatchCardHtml(match)).join("");
}

function createMatchCardHtml(match) {
    const scorePct = Math.round((match.match_score || 0) * 100);
    const swapPct = Math.round((match.swap_compatibility || 0) * 100);

    let scoreClass = "high";
    if (scorePct < 50) scoreClass = "moderate";
    else if (scorePct < 75) scoreClass = "medium";

    const avatarUrl = match.profileImage ||
        `https://ui-avatars.com/api/?name=${encodeURIComponent(match.name || "User")}&background=4F46E5&color=fff&size=120`;

    const teachYouHtml = (match.can_teach_you && match.can_teach_you.length > 0)
        ? match.can_teach_you.map(t => `
            <span class="skill-chip teach">
                ${escapeHtml(t.offered)}
                <span class="sim">(${Math.round(t.similarity * 100)}%)</span>
            </span>
          `).join("")
        : '<span style="color:#94A3B8; font-size:12px;">No direct match</span>';

    const learnFromYouHtml = (match.wants_to_learn_from_you && match.wants_to_learn_from_you.length > 0)
        ? match.wants_to_learn_from_you.map(l => `
            <span class="skill-chip learn">
                ${escapeHtml(l.wanted)}
                <span class="sim">(${Math.round(l.similarity * 100)}%)</span>
            </span>
          `).join("")
        : '<span style="color:#94A3B8; font-size:12px;">No direct match</span>';

    return `
        <div class="match-card" data-name="${escapeHtml(match.name || '')}" data-college="${escapeHtml(match.college || '')}">
            <div>
                <div class="card-header">
                    <img src="${avatarUrl}" alt="${escapeHtml(match.name)}" class="card-avatar" onerror="this.src='https://ui-avatars.com/api/?name=User&background=4F46E5&color=fff'">
                    <div class="card-info">
                        <h3>${escapeHtml(match.name)}</h3>
                        <p class="college">🏛️ ${escapeHtml(match.college || "Student Peer")}</p>
                    </div>
                    <div class="score-badge-wrapper">
                        <div class="score-badge ${scoreClass}">${scorePct}%</div>
                        <span class="score-label">AI Match</span>
                    </div>
                </div>

                <div class="compat-bar-wrapper">
                    <span>🔄 Swap Compatibility</span>
                    <span class="compat-val">${swapPct}%</span>
                </div>

                <div class="skills-section">
                    <div class="skill-group">
                        <div class="skill-group-title">
                            <span>🎓 Can Teach You</span>
                        </div>
                        <div class="skill-chips">
                            ${teachYouHtml}
                        </div>
                    </div>

                    <div class="skill-group learn-group">
                        <div class="skill-group-title">
                            <span>📚 Wants to Learn From You</span>
                        </div>
                        <div class="skill-chips">
                            ${learnFromYouHtml}
                        </div>
                    </div>
                </div>
            </div>

            <div class="card-actions">
                <button class="btn-connect" onclick="connectUser('${escapeHtml(match.user_id)}', '${escapeHtml(match.name)}')">
                    🤝 Connect
                </button>
                <button class="btn-view" onclick="bookSession('${escapeHtml(match.name)}')">
                    📅 Book
                </button>
            </div>
        </div>
    `;
}

function setupSearch() {
    const input = document.getElementById("searchInput");
    if (!input) return;

    input.addEventListener("input", (e) => {
        const query = e.target.value.toLowerCase().trim();

        if (!query) {
            renderMatches(allMatches);
            return;
        }

        const filtered = allMatches.filter(m => {
            const name = (m.name || "").toLowerCase();
            const college = (m.college || "").toLowerCase();
            const teaches = (m.can_teach_you || []).map(t => (t.offered || "").toLowerCase()).join(" ");
            const learns = (m.wants_to_learn_from_you || []).map(l => (l.wanted || "").toLowerCase()).join(" ");

            return name.includes(query) || college.includes(query) || teaches.includes(query) || learns.includes(query);
        });

        renderMatches(filtered);
    });
}

function renderEmptySkillsState() {
    const container = document.getElementById("matches-container");
    const countEl = document.getElementById("matchCount");
    if (countEl) countEl.innerText = "0";

    container.innerHTML = `
        <div class="state-container">
            <div style="font-size:48px; margin-bottom:12px;">💡</div>
            <div class="state-title">Add Your Skills to Find Matches!</div>
            <div class="state-desc">
                SkillSwap AI needs to know what you can teach and what you want to learn so our neural model can match you with suitable partners.
            </div>
            <div style="margin-top:20px;">
                <a href="profile.html" class="refresh-btn" style="background:#4F46E5; color:white; text-decoration:none; padding:12px 24px; border-radius:10px;">
                    ✏️ Complete My Skills in Profile
                </a>
            </div>
        </div>
    `;
}

function renderAiOfflineState(message) {
    const container = document.getElementById("matches-container");
    container.innerHTML = `
        <div class="state-container">
            <div style="font-size:42px; margin-bottom:12px;">🤖</div>
            <div class="state-title">AI Matching Service Starting Up</div>
            <div class="state-desc">${escapeHtml(message)}</div>
            <p style="color:#64748B; font-size:13px; margin-bottom:15px;">
                Start the Python AI service in a terminal:
            </p>
            <div class="state-code">
                cd C:\\Users\\Vishn\\Downloads\\SkillSwapAI\\ai-service<br>
                python app.py
            </div>
            <div style="margin-top:25px; display:flex; justify-content:center; gap:12px;">
                <button class="btn-outline" onclick="fetchMatches()">🔄 Try Again</button>
                <button class="btn-primary" onclick="renderDemoMatches()">
                    ✨ View Sample AI Matches
                </button>
            </div>
        </div>
    `;
}

function renderGeneralErrorState(message) {
    const container = document.getElementById("matches-container");
    container.innerHTML = `
        <div class="state-container">
            <div style="font-size:42px; margin-bottom:12px;">⚠️</div>
            <div class="state-title">Notice</div>
            <div class="state-desc">${escapeHtml(message)}</div>
            <div style="margin-top:20px; display:flex; justify-content:center; gap:12px;">
                <button class="btn-outline" onclick="fetchMatches()">🔄 Retry</button>
                <a href="profile.html" class="btn-primary" style="text-decoration:none;">Update Profile</a>
            </div>
        </div>
    `;
}

function renderBackendOfflineState() {
    const container = document.getElementById("matches-container");
    container.innerHTML = `
        <div class="state-container">
            <div style="font-size:42px; margin-bottom:12px;">🔌</div>
            <div class="state-title">Backend Server Offline</div>
            <div class="state-desc">
                Could not connect to the Node.js backend on <code>http://localhost:5000</code>.
            </div>
            <div class="state-code">
                cd C:\\Users\\Vishn\\Downloads\\SkillSwapAI\\backend<br>
                npm start
            </div>
            <div style="margin-top:25px; display:flex; justify-content:center; gap:12px;">
                <button class="btn-outline" onclick="fetchMatches()">🔄 Reconnect</button>
                <button class="btn-primary" onclick="renderDemoMatches()">
                    ✨ View Sample AI Matches
                </button>
            </div>
        </div>
    `;
}

function showUnauthenticatedState() {
    const container = document.getElementById("matches-container");
    container.innerHTML = `
        <div class="state-container">
            <div style="font-size:42px; margin-bottom:12px;">🔒</div>
            <div class="state-title">Please Log In</div>
            <div class="state-desc">You need to be logged in to find skill matches tailored to your profile.</div>
            <div style="margin-top:20px;">
                <a href="login.html" class="btn-primary" style="text-decoration:none;">Log In Now</a>
            </div>
        </div>
    `;
}

function renderDemoMatches() {
    allMatches = [
        {
            user_id: "demo_1",
            name: "Priya Sharma",
            college: "Stanford University",
            profileImage: "",
            match_score: 0.94,
            swap_compatibility: 0.92,
            can_teach_you: [
                { offered: "React.js", wanted: "frontend development", similarity: 0.96 },
                { offered: "Next.js", wanted: "Web Development", similarity: 0.91 }
            ],
            wants_to_learn_from_you: [
                { wanted: "Python", offered: "Python", similarity: 1.0 },
                { wanted: "Data Science", offered: "Machine Learning", similarity: 0.88 }
            ]
        },
        {
            user_id: "demo_2",
            name: "Arjun Mehta",
            college: "MIT",
            profileImage: "",
            match_score: 0.87,
            swap_compatibility: 0.85,
            can_teach_you: [
                { offered: "JavaScript", wanted: "frontend development", similarity: 0.89 },
                { offered: "Tailwind CSS", wanted: "UI Design", similarity: 0.86 }
            ],
            wants_to_learn_from_you: [
                { wanted: "Deep Learning", offered: "Machine Learning", similarity: 0.93 }
            ]
        },
        {
            user_id: "demo_3",
            name: "Ananya Rao",
            college: "UC Berkeley",
            profileImage: "",
            match_score: 0.78,
            swap_compatibility: 0.75,
            can_teach_you: [
                { offered: "TypeScript", wanted: "frontend development", similarity: 0.81 }
            ],
            wants_to_learn_from_you: [
                { wanted: "FastAPI", offered: "Python", similarity: 0.84 }
            ]
        }
    ];

    renderMatches(allMatches);
}

function connectUser(userId, name) {
    alert(`🎉 Connection request sent to ${name}! You can now schedule your skill-swap session.`);
}

function bookSession(name) {
    localStorage.setItem("selectedPartner", name);
    window.location.href = "booking.html";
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
