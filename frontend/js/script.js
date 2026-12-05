// ===============================
// SkillSwap AI - Home Page
// script.js
// ===============================

// Welcome Message
window.addEventListener("load", function () {
    console.log("Welcome to SkillSwap AI!");
});

// Smooth Scroll
document.querySelectorAll('a[href^="#"]').forEach(link => {

    link.addEventListener("click", function (e) {

        e.preventDefault();

        const target = document.querySelector(this.getAttribute("href"));

        if (target) {
            target.scrollIntoView({
                behavior: "smooth"
            });
        }

    });

});

// Get Started Button
const getStartedBtn = document.getElementById("getStarted");

if (getStartedBtn) {

    getStartedBtn.addEventListener("click", function () {

        window.location.href = "register.html";

    });

}

// Login Button
const loginBtn = document.getElementById("loginBtn");

if (loginBtn) {

    loginBtn.addEventListener("click", function () {

        window.location.href = "login.html";

    });

}

// Feature Cards Animation
const cards = document.querySelectorAll(".feature-card");

cards.forEach(card => {

    card.addEventListener("mouseenter", function () {

        card.style.transform = "translateY(-10px)";
        card.style.transition = "0.3s";

    });

    card.addEventListener("mouseleave", function () {

        card.style.transform = "translateY(0px)";

    });

});

// Newsletter Button (Optional)
const subscribeBtn = document.getElementById("subscribeBtn");

if (subscribeBtn) {

    subscribeBtn.addEventListener("click", function () {

        alert("Thank you for subscribing to SkillSwap AI!");

    });

}

console.log("SkillSwap AI Loaded Successfully!");
