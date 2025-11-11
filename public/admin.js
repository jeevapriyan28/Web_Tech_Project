const API_BASE_URL = 'http://localhost:3000/api';

// Initialize admin panel
document.addEventListener('DOMContentLoaded', () => {
    loadFoods();
    loadOrders();
    loadStats();
    
    // Setup event listeners
    document.getElementById('saveFoodBtn').addEventListener('click', saveFood);
    
    // Reload data when switching tabs
    document.querySelectorAll('[data-bs-toggle="tab"]').forEach(tab => {
        tab.addEventListener('shown.bs.tab', (e) => {
            if (e.target.dataset.bsTarget === '#orders') {
                loadOrders();
            } else if (e.target.dataset.bsTarget === '#stats') {
                loadStats();
            } else if (e.target.dataset.bsTarget === '#foods') {
                loadFoods();
            }
        });
    });
});

// Load all foods
async function loadFoods() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/foods`);
        const foods = await response.json();
        displayFoods(foods);
    } catch (error) {
        console.error('Error loading foods:', error);
    }
}

// Display foods in table
function displayFoods(foods) {
    const tbody = document.getElementById('foodsTable');
    if (foods.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No food items found. Add your first item!</td></tr>';
        return;
    }

    tbody.innerHTML = foods.map(food => `
        <tr>
            <td><img src="${food.image}" alt="${food.name}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 5px;"></td>
            <td>${food.name}</td>
            <td>${food.description.substring(0, 50)}${food.description.length > 50 ? '...' : ''}</td>
            <td><span class="badge bg-secondary">${food.category}</span></td>
            <td>$${food.price.toFixed(2)}</td>
            <td>
                <span class="badge ${food.available ? 'bg-success' : 'bg-danger'}">
                    ${food.available ? 'Yes' : 'No'}
                </span>
            </td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="editFood('${food._id}')">
                    <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteFood('${food._id}')">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

// Edit food
async function editFood(foodId) {
    try {
        const response = await fetch(`${API_BASE_URL}/foods/${foodId}`);
        const food = await response.json();
        
        document.getElementById('foodId').value = food._id;
        document.getElementById('foodName').value = food.name;
        document.getElementById('foodDescription').value = food.description;
        document.getElementById('foodPrice').value = food.price;
        document.getElementById('foodCategory').value = food.category;
        document.getElementById('foodImage').value = food.image;
        document.getElementById('foodAvailable').checked = food.available;
        document.getElementById('foodModalTitle').textContent = 'Edit Food Item';
        
        const modal = new bootstrap.Modal(document.getElementById('addFoodModal'));
        modal.show();
    } catch (error) {
        console.error('Error loading food:', error);
        alert('Error loading food item');
    }
}

// Delete food
async function deleteFood(foodId) {
    if (!confirm('Are you sure you want to delete this food item?')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/admin/foods/${foodId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            loadFoods();
            alert('Food item deleted successfully');
        } else {
            alert('Error deleting food item');
        }
    } catch (error) {
        console.error('Error deleting food:', error);
        alert('Error deleting food item');
    }
}

// Save food (create or update)
async function saveFood() {
    const form = document.getElementById('foodForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const foodData = {
        name: document.getElementById('foodName').value,
        description: document.getElementById('foodDescription').value,
        price: parseFloat(document.getElementById('foodPrice').value),
        category: document.getElementById('foodCategory').value,
        image: document.getElementById('foodImage').value || 'https://via.placeholder.com/300x200?text=Food+Item',
        available: document.getElementById('foodAvailable').checked
    };

    const foodId = document.getElementById('foodId').value;
    const url = foodId 
        ? `${API_BASE_URL}/admin/foods/${foodId}`
        : `${API_BASE_URL}/admin/foods`;
    const method = foodId ? 'PUT' : 'POST';

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(foodData)
        });

        if (response.ok) {
            bootstrap.Modal.getInstance(document.getElementById('addFoodModal')).hide();
            form.reset();
            document.getElementById('foodId').value = '';
            document.getElementById('foodModalTitle').textContent = 'Add New Food Item';
            loadFoods();
            alert(foodId ? 'Food item updated successfully' : 'Food item added successfully');
        } else {
            const error = await response.json();
            alert('Error: ' + error.error);
        }
    } catch (error) {
        console.error('Error saving food:', error);
        alert('Error saving food item');
    }
}

// Load orders
async function loadOrders() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/orders`);
        const orders = await response.json();
        displayOrders(orders);
    } catch (error) {
        console.error('Error loading orders:', error);
    }
}

// Display orders
function displayOrders(orders) {
    const ordersList = document.getElementById('ordersList');
    if (orders.length === 0) {
        ordersList.innerHTML = '<div class="alert alert-info">No orders found.</div>';
        return;
    }

    ordersList.innerHTML = orders.map(order => `
        <div class="card mb-3">
            <div class="card-body">
                <div class="d-flex justify-content-between align-items-start mb-3">
                    <div>
                        <h5>Order #${order._id.slice(-6)}</h5>
                        <p class="mb-1"><strong>Customer:</strong> ${order.customerId?.name || 'N/A'}</p>
                        <p class="mb-1"><strong>Email:</strong> ${order.customerId?.email || 'N/A'}</p>
                        <p class="mb-1"><strong>Phone:</strong> ${order.phone}</p>
                        <p class="mb-1"><strong>Date:</strong> ${new Date(order.orderDate).toLocaleString()}</p>
                    </div>
                    <div>
                        <select class="form-select" onchange="updateOrderStatus('${order._id}', this.value)">
                            <option value="Pending" ${order.status === 'Pending' ? 'selected' : ''}>Pending</option>
                            <option value="Confirmed" ${order.status === 'Confirmed' ? 'selected' : ''}>Confirmed</option>
                            <option value="Preparing" ${order.status === 'Preparing' ? 'selected' : ''}>Preparing</option>
                            <option value="Ready" ${order.status === 'Ready' ? 'selected' : ''}>Ready</option>
                            <option value="Out for Delivery" ${order.status === 'Out for Delivery' ? 'selected' : ''}>Out for Delivery</option>
                            <option value="Delivered" ${order.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
                            <option value="Cancelled" ${order.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
                        </select>
                    </div>
                </div>
                <div class="mb-2">
                    <strong>Items:</strong>
                    <ul>
                        ${order.items.map(item => `<li>${item.name} x ${item.quantity} - $${item.price.toFixed(2)}</li>`).join('')}
                    </ul>
                </div>
                <div class="d-flex justify-content-between">
                    <p class="mb-0"><strong>Total:</strong> $${order.totalAmount.toFixed(2)}</p>
                    <p class="mb-0"><strong>Address:</strong> ${order.deliveryAddress}</p>
                </div>
            </div>
        </div>
    `).join('');
}

// Update order status
async function updateOrderStatus(orderId, status) {
    try {
        const response = await fetch(`${API_BASE_URL}/orders/${orderId}/status`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status })
        });

        if (response.ok) {
            loadOrders();
        } else {
            alert('Error updating order status');
        }
    } catch (error) {
        console.error('Error updating order status:', error);
        alert('Error updating order status');
    }
}

// Load statistics
async function loadStats() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/stats`);
        const stats = await response.json();
        displayStats(stats);
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Display statistics
function displayStats(stats) {
    const statsCards = document.getElementById('statsCards');
    
    const statusCounts = {};
    stats.ordersByStatus.forEach(item => {
        statusCounts[item._id] = item.count;
    });

    statsCards.innerHTML = `
        <div class="col-md-4 mb-3">
            <div class="card text-white bg-primary">
                <div class="card-body">
                    <h5 class="card-title">Total Orders</h5>
                    <h2>${stats.totalOrders}</h2>
                </div>
            </div>
        </div>
        <div class="col-md-4 mb-3">
            <div class="card text-white bg-success">
                <div class="card-body">
                    <h5 class="card-title">Total Revenue</h5>
                    <h2>$${stats.totalRevenue.toFixed(2)}</h2>
                </div>
            </div>
        </div>
        <div class="col-md-4 mb-3">
            <div class="card">
                <div class="card-body">
                    <h5 class="card-title">Orders by Status</h5>
                    <ul class="list-unstyled">
                        <li>Pending: ${statusCounts['Pending'] || 0}</li>
                        <li>Confirmed: ${statusCounts['Confirmed'] || 0}</li>
                        <li>Preparing: ${statusCounts['Preparing'] || 0}</li>
                        <li>Ready: ${statusCounts['Ready'] || 0}</li>
                        <li>Out for Delivery: ${statusCounts['Out for Delivery'] || 0}</li>
                        <li>Delivered: ${statusCounts['Delivered'] || 0}</li>
                        <li>Cancelled: ${statusCounts['Cancelled'] || 0}</li>
                    </ul>
                </div>
            </div>
        </div>
    `;
}

