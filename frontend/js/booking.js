// ===============================
// SkillSwap AI - Booking Form
// ===============================

document.addEventListener("DOMContentLoaded", function () {
    // Auth Guard
    const token = localStorage.getItem("token");
    const currentUser = JSON.parse(localStorage.getItem("currentUser")) || JSON.parse(localStorage.getItem("user"));

    if (!token && !currentUser) {
        alert("Please log in to book a session.");
        window.location.href = "login.html";
        return;
    }

    // Populate sidebar info
    if (currentUser) {
        const displayName = currentUser.fullName || currentUser.name || (currentUser.email ? currentUser.email.split("@")[0] : "Learner");
        const sidebarName = document.getElementById("sidebarUserName");
        if (sidebarName) sidebarName.innerText = displayName;

        const sidebarAvatar = document.getElementById("sidebarAvatar");
        const savedImg = currentUser.profileImage || localStorage.getItem("profileImage");
        if (sidebarAvatar && savedImg) {
            sidebarAvatar.src = savedImg;
        } else if (sidebarAvatar) {
            sidebarAvatar.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=4F46E5&color=fff`;
        }
    }

    // Auto-populate partner name if navigated from matches page
    const selectedPartner = localStorage.getItem("selectedPartner");
    const mentorInput = document.getElementById("mentor");
    if (selectedPartner && mentorInput) {
        mentorInput.value = selectedPartner;
    }

    // Set default date to today or tomorrow
    const dateInput = document.getElementById("date");
    if (dateInput && !dateInput.value) {
        const today = new Date();
        today.setDate(today.getDate() + 1);
        dateInput.value = today.toISOString().split("T")[0];
    }

    const bookingForm = document.getElementById("bookingForm");

    if (bookingForm) {
        bookingForm.addEventListener("submit", function (e) {
            e.preventDefault();

            const mentorEl = document.getElementById("mentor");
            const skillEl = document.getElementById("skill");
            const dateEl = document.getElementById("date");
            const timeEl = document.getElementById("time");
            const modeEl = document.getElementById("mode");
            const durationEl = document.getElementById("duration");
            const notesEl = document.getElementById("notes");

            const mentor = mentorEl ? mentorEl.value.trim() : "";
            const skill = skillEl ? skillEl.value : "";
            const date = dateEl ? dateEl.value : "";
            const time = timeEl ? timeEl.value : "";
            const mode = modeEl ? modeEl.value : "";
            const duration = durationEl ? durationEl.value : "";
            const notes = notesEl ? notesEl.value.trim() : "";

            if (!mentor || !skill || !date || !time || !mode || !duration) {
                alert("Please fill all required fields.");
                return;
            }

            const booking = {
                id: "book_" + Date.now(),
                mentor,
                skill,
                date,
                time,
                mode,
                duration,
                notes,
                bookedBy: currentUser ? currentUser.email : "me",
                createdAt: new Date().toISOString()
            };

            let bookings = JSON.parse(localStorage.getItem("bookings")) || [];
            bookings.push(booking);
            localStorage.setItem("bookings", JSON.stringify(bookings));

            // Clean up partner selection
            localStorage.removeItem("selectedPartner");

            alert(`🎉 Booking Confirmed with ${mentor} for ${skill} on ${date} at ${time}!`);

            bookingForm.reset();

            // Redirect to dashboard
            window.location.href = "dashboard.html";
        });
    }
});
