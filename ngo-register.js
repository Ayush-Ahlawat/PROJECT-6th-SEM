// ========================================
// NGO REGISTRATION - WITH BACKEND
// ========================================

let currentStep = 1;

function nextStep(step) {
    if (!validateStep(currentStep)) return;

    document.querySelector(`.form-step[data-step="${currentStep}"]`).classList.remove('active');
    document.querySelector(`.progress-step[data-step="${currentStep}"]`).classList.add('completed');

    currentStep = step;
    document.querySelector(`.form-step[data-step="${step}"]`).classList.add('active');
    document.querySelector(`.progress-step[data-step="${step}"]`).classList.add('active');

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function prevStep(step) {
    document.querySelector(`.form-step[data-step="${currentStep}"]`).classList.remove('active');
    document.querySelector(`.progress-step[data-step="${currentStep}"]`).classList.remove('active');

    currentStep = step;
    document.querySelector(`.form-step[data-step="${step}"]`).classList.add('active');
    document.querySelector(`.progress-step[data-step="${currentStep}"]`).classList.remove('completed');

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function validateStep(step) {
    const currentStepElement = document.querySelector(`.form-step[data-step="${step}"]`);
    const inputs = currentStepElement.querySelectorAll('input[required], select[required], textarea[required]');

    let isValid = true;
    inputs.forEach(input => {
        if (!input.value.trim()) {
            isValid = false;
            input.style.borderColor = 'red';
            setTimeout(() => input.style.borderColor = '', 2000);
        }
    });

    if (!isValid) alert('Please fill all required fields');

    return isValid;
}

// 🔥 UPDATED SUBMIT (BACKEND)
document.getElementById('ngoForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const termsCheckbox = document.getElementById('terms');
    if (!termsCheckbox.checked) {
        alert('Please accept Terms & Conditions');
        return;
    }

    const formData = new FormData(this);
    const data = {};
    formData.forEach((value, key) => data[key] = value);

    try {
        const res = await fetch("http://localhost:5000/api/auth/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: data.ngoName,
                email: data.email,
                phone: data.phoneNumber,
                password: "1234",
                role: "ngo"
            })
        });

        const result = await res.json();

        if (result.userId) {
            localStorage.setItem("userId", result.userId);
            localStorage.setItem("ngoData", JSON.stringify(data));

            alert("Registration successful!");
            window.location.href = "ngo-dashboard.html";
        } else {
            alert(result.error || "Registration failed");
        }

    } catch (err) {
        console.error(err);
        alert("Server error");
    }
});