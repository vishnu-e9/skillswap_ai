// ===============================
// SkillSwap AI - Booking
// ===============================

const bookingForm = document.getElementById("bookingForm");

if (bookingForm) {

    bookingForm.addEventListener("submit", function (e) {

        e.preventDefault();

        const mentor = document.getElementById("mentor").value.trim();
        const skill = document.getElementById("skill").value;
        const date = document.getElementById("date").value;
        const time = document.getElementById("time").value;
        const mode = document.getElementById("mode").value;
        const duration = document.getElementById("duration").value;
        const notes = document.getElementById("notes").value.trim();

        if (
            mentor === "" ||
            skill === "" ||
            date === "" ||
            time === "" ||
            mode === "" ||
            duration === ""
        ) {
            alert("Please fill all required fields.");
            return;
        }

        const booking = {
            mentor,
            skill,
            date,
            time,
            mode,
            duration,
            notes
        };

        let bookings = JSON.parse(localStorage.getItem("bookings")) || [];

        bookings.push(booking);

        localStorage.setItem("bookings", JSON.stringify(bookings));

        alert("🎉 Booking Successful!");

        bookingForm.reset();

    });

}