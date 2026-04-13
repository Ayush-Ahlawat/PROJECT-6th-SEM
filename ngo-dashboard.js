const userId = localStorage.getItem("userId");
if (!userId) {
    alert("Please login first");
    window.location.href = "index.html";
}

window.addEventListener('load', () => {
    loadUserData();
    loadFood();
    loadMyRequests();
});

// ✅ FIXED: keys match what register saves (name, email, phone)
function loadUserData() {
    const ngoData = JSON.parse(localStorage.getItem('ngoData') || '{}');

    document.getElementById('userName').textContent  = ngoData.name  || 'NGO';
    document.getElementById('ngoName').textContent   = ngoData.name  || '';
    document.getElementById('ngoPhone').textContent  = ngoData.phone || '';
    document.getElementById('ngoEmail').textContent  = ngoData.email || '';
    document.getElementById('ngoAddress').textContent = ngoData.address || '';
}

// Load available food
async function loadFood() {
    const container = document.querySelector("#available .requests-list");

    try {
        const res = await fetch("http://localhost:5000/api/food/all");
        const foods = await res.json();

        if (!foods.length) {
            container.innerHTML = "<p class='empty-state'>No food available right now</p>";
            return;
        }

        container.innerHTML = foods.map(food => `
            <div class="request-card">
                <div class="request-header">
                    <div class="ngo-info">
                        <h3>${food.restaurant_name}</h3>
                        <p>📍 ${food.location}</p>
                    </div>
                    <span class="status-badge status-available">Available</span>
                </div>
                <div class="request-body">
                    <p><strong>Food:</strong> ${food.food_name}</p>
                    <p><strong>Quantity:</strong> ${food.quantity} kg</p>
                </div>
                <div class="request-actions">
                    <button class="btn btn-success" onclick="requestFood(${food.id}, this)">
                        Request Food
                    </button>
                </div>
            </div>
        `).join('');

    } catch (err) {
        console.error(err);
        container.innerHTML = "<p class='empty-state'>Could not load food</p>";
    }
}

// ✅ FIXED: disable button after request + reload my requests
async function requestFood(foodId, btn) {
    btn.disabled = true;
    btn.textContent = "Requesting...";

    try {
        const res = await fetch("http://localhost:5000/api/request/create", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                food_id: foodId,
                requester_id: userId
            })
        });

        const result = await res.json();

        if (res.ok) {
            btn.textContent = "Requested ✓";
            btn.style.background = "#aaa";
            await loadMyRequests(); // ✅ refresh requests page
        } else {
            alert(result.error || "Failed to request");
            btn.disabled = false;
            btn.textContent = "Request Food";
        }

    } catch (err) {
        console.error(err);
        alert("Server error");
        btn.disabled = false;
        btn.textContent = "Request Food";
    }
}

// ✅ NEW: load my requests on dashboard
async function loadMyRequests() {
    const container = document.querySelector("#requests");
    const statsCards = document.querySelectorAll('.stat-number');

    try {
        const res = await fetch(`http://localhost:5000/api/request/ngo/${userId}`);
        const requests = await res.json();

        // update stats
        if (statsCards[0]) statsCards[0].textContent = requests.length;

        if (!requests.length) {
            container.innerHTML = `
                <div class="page-header"><h1>My Requests</h1></div>
                <p class="empty-state">No requests yet</p>
            `;
            return;
        }

        container.innerHTML = `
            <div class="page-header"><h1>My Requests</h1></div>
            <div class="requests-list">
                ${requests.map(req => `
                    <div class="request-card">
                        <div class="request-header">
                            <h3>${req.restaurant_name || 'Restaurant'}</h3>
                            <span class="status-badge status-${req.status}">${req.status}</span>
                        </div>
                        <div class="request-body">
                            <p><strong>Food:</strong> ${req.food_name}</p>
                            <p><strong>Quantity:</strong> ${req.quantity} kg</p>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;

    } catch (err) {
        console.error(err);
    }
}

// Sidebar
document.querySelectorAll('.menu-item').forEach(item => {
    item.addEventListener('click', function() {
        document.querySelectorAll('.menu-item').forEach(i => i.classList.remove('active'));
        this.classList.add('active');
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.getElementById(this.dataset.page).classList.add('active');

        // ✅ refresh requests when tab is clicked
        if (this.dataset.page === 'requests') loadMyRequests();
    });
});

function logout() {
    localStorage.clear();
    window.location.href = "index.html";
}