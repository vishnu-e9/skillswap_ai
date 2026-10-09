// ===============================
// SkillSwap AI - Matches
// ===============================

// Search Function
const searchInput = document.getElementById("searchInput");
const cards = document.querySelectorAll(".match-card");

if (searchInput) {

    searchInput.addEventListener("keyup", function () {

        const value = searchInput.value.toLowerCase();

        cards.forEach(card => {

            const text = card.innerText.toLowerCase();

            if (text.includes(value)) {

                card.style.display = "block";

            } else {

                card.style.display = "none";

            }

        });

    });

}

// Total Matches
const totalMatches = document.getElementById("totalMatches");

if (totalMatches) {

    totalMatches.innerHTML = cards.length;

}

// View Profile
const profileButtons = document.querySelectorAll(".profileBtn");

profileButtons.forEach(button => {

    button.addEventListener("click", function () {

        alert("Profile page will open soon.");

        // Later:
        // window.location.href = "profile.html";

    });

});

// Book Session
const bookingButtons = document.querySelectorAll(".bookBtn");

bookingButtons.forEach(button => {

    button.addEventListener("click", function () {

        alert("Redirecting to Booking Page...");

        window.location.href = "booking.html";

    });

});