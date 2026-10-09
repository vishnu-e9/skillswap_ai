// ===============================
// SkillSwap AI - Profile
// ===============================

// Load User Details
const user = JSON.parse(localStorage.getItem("user"));

if (user) {

    document.getElementById("fullName").value = user.fullName || "";
    document.getElementById("email").value = user.email || "";

}

// Save Profile
const saveButton = document.getElementById("saveProfile");

if (saveButton) {

    saveButton.addEventListener("click", function () {

        const fullName = document.getElementById("fullName").value.trim();
        const email = document.getElementById("email").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const college = document.getElementById("college").value.trim();
        const branch = document.getElementById("branch").value.trim();

        if (
            fullName === "" ||
            email === "" ||
            phone === "" ||
            college === "" ||
            branch === ""
        ) {

            alert("Please fill all fields.");
            return;

        }

        const updatedUser = {

            fullName,
            email,
            phone,
            college,
            branch

        };

        localStorage.setItem("user", JSON.stringify(updatedUser));

        alert("✅ Profile Updated Successfully!");

    });

}

// Upload Profile Image
const profileImage = document.getElementById("profileImage");
const imageUpload = document.getElementById("imageUpload");

if (imageUpload) {

    imageUpload.addEventListener("change", function () {

        const file = this.files[0];

        if (!file) return;

        const reader = new FileReader();

        reader.onload = function (e) {

            profileImage.src = e.target.result;

            localStorage.setItem("profileImage", e.target.result);

        };

        reader.readAsDataURL(file);

    });

}

// Load Saved Image
const savedImage = localStorage.getItem("profileImage");

if (savedImage && profileImage) {

    profileImage.src = savedImage;

}