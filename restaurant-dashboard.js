const userId = localStorage.getItem("userId");

if (!userId) {
    alert("Please login first");
    window.location.href = "index.html";
}

window.addEventListener('load', () => {
    loadUserData();
    loadDonations();
    loadRequests();
});

// ✅ FIXED: keys match what register.js saves ({ name, email, phone })
function loadUserData() {
    const data = JSON.parse(localStorage.getItem('restaurantData') || '{}');

    document.getElementById('userName').textContent        = data.name  || 'Restaurant';
    document.getElementById('restaurantName').textContent  = data.name  || '';
    document.getElementById('restaurantPhone').textContent = data.phone || '';
    document.getElementById('restaurantEmail').textContent = data.email || '';
    document.getElementById('restaurantAddress').textContent = data.address || '';
}

// ✅ NEW: fetch and render donations
async function loadDonations() {
    const grid = document.getElementById("donationsGrid");

    try {
        const res = await fetch(`http://localhost:5000/api/food/list/${userId}`);
        const donations = await res.json();

        // Update stat card
        document.querySelector('.stat-number').textContent = donations.length;

        if (!donations.length) {
            grid.innerHTML = "<p class='empty-state'>No donations yet. Add your first one!</p>";
            return;
        }

        grid.innerHTML = donations.map(d => `
            <div class="donation-card">
                <div class="donation-icon">🍱</div>
                <div class="donation-info">
                    <h3>${d.food_name}</h3>
                    <p><strong>Quantity:</strong> ${d.quantity} kg</p>
                    <p><strong>Location:</strong> ${d.location}</p>
                    <span class="status-badge status-${d.status}">${d.status}</span>
                </div>
            </div>
        `).join('');

    } catch (err) {
        console.error("Failed to load donations:", err);
        grid.innerHTML = "<p class='empty-state'>Could not load donations</p>";
    }
}

// ✅ FIXED: reload donations + close modal after adding
document.getElementById('donationForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const food_name = document.getElementById('foodItem').value.trim();
    const quantity  = document.getElementById('quantity').value.trim();
    const expiry    = document.getElementById('expiryTime').value.trim();
    const notes     = document.getElementById('foodNotes').value.trim();

    if (!food_name || !quantity) {
        alert("Food name and quantity are required");
        return;
    }

    try {
        const res = await fetch("http://localhost:5000/api/food/add", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                user_id: userId,
                food_name,
                quantity,
                location: "Delhi",
                expiry_time: expiry,
                notes
            })
        });

        const result = await res.json();

        if (res.ok) {
            closeDonationModal();
            document.getElementById('donationForm').reset();
            await loadDonations(); // ✅ refresh list after adding
        } else {
            alert(result.error || "Failed to add food");
        }

    } catch (err) {
        console.error(err);
        alert("Server error");
    }
});

// NGO requests
async function loadRequests() {
    const container = document.getElementById("requestsList");

    try {
        const res = await fetch(`http://localhost:5000/api/request/restaurant/${userId}`);
        const requests = await res.json();

        if (!requests.length) {
            container.innerHTML = "<p class='empty-state'>No requests yet</p>";
            return;
        }

        container.innerHTML = requests.map(req => `
            <div class="request-card">
                <div class="request-header">
                    <h3>${req.requester_name}</h3>
                    <span class="status-badge status-${req.status}">${req.status}</span>
                </div>
                <div class="request-body">
                    <p><strong>Food:</strong> ${req.food_name}</p>
                </div>
                <div class="request-actions">
                    <button class="btn btn-success" onclick="acceptRequest(${req.id})">Accept</button>
                </div>
            </div>
        `).join('');

    } catch (err) {
        console.error(err);
        container.innerHTML = "<p class='empty-state'>Could not load requests</p>";
    }
}

async function acceptRequest(requestId) {
    try {
        const res = await fetch(`http://localhost:5000/api/request/accept/${requestId}`, {
            method: "PUT"
        });
        const result = await res.json();
        if (res.ok) {
            loadRequests(); // refresh
        } else {
            alert(result.error || "Failed to accept");
        }
    } catch (err) {
        alert("Server error");
    }
}

// Sidebar
document.querySelectorAll('.menu-item').forEach(item => {
    item.addEventListener('click', function() {
        document.querySelectorAll('.menu-item').forEach(i => i.classList.remove('active'));
        this.classList.add('active');
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.getElementById(this.dataset.page).classList.add('active');
    });
});

function openDonationModal()  { document.getElementById('donationModal').classList.add('active'); }
function closeDonationModal() { document.getElementById('donationModal').classList.remove('active'); }

function logout() {
    localStorage.clear();
    window.location.href = "index.html";
}