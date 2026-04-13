document.addEventListener("DOMContentLoaded", () => {
    console.log("JS READY");

    let currentStep = 1;

    window.nextStep = function(step) {
        if (!validateStep(currentStep)) return;
        document.querySelector(`.form-step[data-step="${currentStep}"]`).classList.remove('active');
        document.querySelector(`.progress-step[data-step="${currentStep}"]`).classList.add('completed');
        currentStep = step;
        document.querySelector(`.form-step[data-step="${step}"]`).classList.add('active');
        document.querySelector(`.progress-step[data-step="${step}"]`).classList.add('active');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.prevStep = function(step) {
        document.querySelector(`.form-step[data-step="${currentStep}"]`).classList.remove('active');
        document.querySelector(`.progress-step[data-step="${currentStep}"]`).classList.remove('active');
        currentStep = step;
        document.querySelector(`.form-step[data-step="${step}"]`).classList.add('active');
        document.querySelector(`.progress-step[data-step="${currentStep}"]`).classList.remove('completed');
    };

    function validateStep(step) {
        const stepEl = document.querySelector(`.form-step[data-step="${step}"]`);
        const inputs = stepEl.querySelectorAll("input, textarea, select");
        let valid = true;

        inputs.forEach(input => {
            if (input.hasAttribute("required") && !input.value.trim()) {
                valid = false;
                input.style.border = "2px solid red";
                setTimeout(() => { input.style.border = ""; }, 2000);
            }
        });

        if (!valid) alert("Please fill all required fields");
        return valid;
    }

    document.getElementById("restaurantForm").addEventListener("submit", async function(e) {
        e.preventDefault();
        console.log("FORM SUBMITTED");

        const terms = document.getElementById("terms");
        if (!terms.checked) {
            alert("Please accept Terms & Conditions");
            return;
        }

        const name  = document.getElementById("restaurantName").value.trim();
        const email = document.getElementById("email").value.trim();
        const phone = document.getElementById("phoneNumber").value.trim();

        console.log("Sending:", { name, email, phone });

        if (!name || !email || !phone) {
            alert("Please fill all required fields");
            return;
        }

        try {
            const res = await fetch("http://localhost:5000/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, phone, password: "1234", role: "restaurant" })
            });

            const result = await res.json();
            console.log("Response:", result);

            if (result.userId) {
                localStorage.setItem("userId", result.userId);
                localStorage.setItem("restaurantData", JSON.stringify({ name, email, phone }));
                alert("Registration successful");
                window.location.href = "restaurant-dashboard.html";
            } else {
                alert(result.error || "Registration failed");
            }
        } catch (err) {
            console.error(err);
            alert("Server error");
        }
    });

    // ✅ Defined inside DOMContentLoaded but assigned to window = globally accessible
    window.triggerSubmit = function() {
        console.log("BUTTON CLICKED");
        const form = document.getElementById("restaurantForm");
        form.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
    };

}); // ← only ONE closing }); now