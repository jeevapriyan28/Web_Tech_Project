const API_BASE_URL = 'http://localhost:3000/api';

let cart = JSON.parse(localStorage.getItem('cart')) || [];
let allFoods = [];

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    loadMenu();
    updateCartBadge();
    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    // Category filter buttons
    document.querySelectorAll('[data-category]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('[data-category]').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            const category = e.target.dataset.category;
            filterMenu(category);
        });
    });

    // Cart link
    document.getElementById('cartLink').addEventListener('click', (e) => {
        e.preventDefault();
        showCart();
    });

    // Checkout button
    document.getElementById('checkoutBtn').addEventListener('click', () => {
        if (cart.length === 0) {
            alert('Your cart is empty!');
            return;
        }
        const checkoutModal = new bootstrap.Modal(document.getElementById('checkoutModal'));
        checkoutModal.show();
    });

    // Place order button
    document.getElementById('placeOrderBtn').addEventListener('click', placeOrder);

    // Track order button
    document.getElementById('trackBtn').addEventListener('click', trackOrders);
}

// Load menu from API
async function loadMenu() {
    try {
        const response = await fetch(`${API_BASE_URL}/foods`);
        allFoods = await response.json();
        displayMenu(allFoods);
    } catch (error) {
        console.error('Error loading menu:', error);
        document.getElementById('menuGrid').innerHTML = 
            '<div class="col-12"><div class="alert alert-danger">Error loading menu. Please try again later.</div></div>';
    }
}

// Display menu items
function displayMenu(foods) {
    const menuGrid = document.getElementById('menuGrid');
    if (foods.length === 0) {
        menuGrid.innerHTML = '<div class="col-12"><div class="alert alert-info">No food items available.</div></div>';
        return;
    }

    menuGrid.innerHTML = foods.map(food => `
        <div class="col-md-6 col-lg-4 mb-4">
            <div class="card food-card">
                <div class="position-relative">
                    <img src="${food.image}" class="card-img-top" alt="${food.name}">
                    <span class="category-badge">${food.category}</span>
                </div>
                <div class="card-body">
                    <h5 class="card-title">${food.name}</h5>
                    <p class="card-text">${food.description}</p>
                    <div class="d-flex justify-content-between align-items-center mt-auto">
                        <span class="price">$${food.price.toFixed(2)}</span>
                        <button class="btn btn-primary btn-sm" onclick="addToCart('${food._id}')">
                            <i class="bi bi-cart-plus"></i> Add to Cart
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

// Filter menu by category
function filterMenu(category) {
    if (category === 'all') {
        displayMenu(allFoods);
    } else {
        const filtered = allFoods.filter(food => food.category === category);
        displayMenu(filtered);
    }
}

// Add item to cart
function addToCart(foodId) {
    const food = allFoods.find(f => f._id === foodId);
    if (!food) return;

    const existingItem = cart.find(item => item.foodId === foodId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            foodId: foodId,
            name: food.name,
            price: food.price,
            quantity: 1
        });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartBadge();
    
    // Show success message
    const toast = document.createElement('div');
    toast.className = 'alert alert-success position-fixed top-0 end-0 m-3';
    toast.style.zIndex = '9999';
    toast.innerHTML = `<i class="bi bi-check-circle"></i> ${food.name} added to cart!`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
}

// Update cart badge
function updateCartBadge() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartBadge').textContent = totalItems;
}

// Show cart modal
function showCart() {
    const cartItemsDiv = document.getElementById('cartItems');
    if (cart.length === 0) {
        cartItemsDiv.innerHTML = '<p class="text-center text-muted">Your cart is empty.</p>';
        document.getElementById('cartTotal').textContent = '$0.00';
    } else {
        cartItemsDiv.innerHTML = cart.map((item, index) => `
            <div class="cart-item">
                <div class="d-flex justify-content-between align-items-center">
                    <div>
                        <h6>${item.name}</h6>
                        <small class="text-muted">$${item.price.toFixed(2)} x ${item.quantity}</small>
                    </div>
                    <div class="d-flex align-items-center">
                        <button class="btn btn-sm btn-outline-secondary" onclick="updateQuantity(${index}, -1)">-</button>
                        <span class="mx-2">${item.quantity}</span>
                        <button class="btn btn-sm btn-outline-secondary" onclick="updateQuantity(${index}, 1)">+</button>
                        <button class="btn btn-sm btn-danger ms-2" onclick="removeFromCart(${index})">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `).join('');

        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        document.getElementById('cartTotal').textContent = `$${total.toFixed(2)}`;
    }

    const cartModal = new bootstrap.Modal(document.getElementById('cartModal'));
    cartModal.show();
}

// Update item quantity
function updateQuantity(index, change) {
    cart[index].quantity += change;
    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartBadge();
    showCart();
}

// Remove item from cart
function removeFromCart(index) {
    cart.splice(index, 1);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartBadge();
    showCart();
}

// Place order
async function placeOrder() {
    const form = document.getElementById('checkoutForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const customerInfo = {
        name: document.getElementById('customerName').value,
        email: document.getElementById('customerEmail').value,
        phone: document.getElementById('customerPhone').value,
        address: document.getElementById('customerAddress').value
    };

    const orderData = {
        customerInfo,
        items: cart
    };

    try {
        const response = await fetch(`${API_BASE_URL}/orders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(orderData)
        });

        if (response.ok) {
            const order = await response.json();
            cart = [];
            localStorage.setItem('cart', JSON.stringify(cart));
            updateCartBadge();

            // Close modals
            bootstrap.Modal.getInstance(document.getElementById('checkoutModal')).hide();
            bootstrap.Modal.getInstance(document.getElementById('cartModal')).hide();

            // Show success message
            alert(`Order placed successfully! Order ID: ${order._id}\nTotal: $${order.totalAmount.toFixed(2)}`);
            
            // Reset form
            form.reset();
        } else {
            const error = await response.json();
            alert('Error placing order: ' + error.error);
        }
    } catch (error) {
        console.error('Error placing order:', error);
        alert('Error placing order. Please try again.');
    }
}

// Track orders
async function trackOrders() {
    const email = document.getElementById('trackEmail').value;
    if (!email) {
        alert('Please enter your email address');
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/orders/customer/${email}`);
        const orders = await response.json();
        
        const resultsDiv = document.getElementById('trackingResults');
        if (orders.length === 0) {
            resultsDiv.innerHTML = '<div class="alert alert-info">No orders found for this email.</div>';
            return;
        }

        resultsDiv.innerHTML = orders.map(order => `
            <div class="card mb-3">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start mb-2">
                        <h6>Order #${order._id.slice(-6)}</h6>
                        <span class="order-status status-${order.status.toLowerCase().replace(' ', '-')}">${order.status}</span>
                    </div>
                    <p class="mb-1"><strong>Date:</strong> ${new Date(order.orderDate).toLocaleString()}</p>
                    <p class="mb-1"><strong>Total:</strong> $${order.totalAmount.toFixed(2)}</p>
                    <p class="mb-1"><strong>Items:</strong></p>
                    <ul class="mb-2">
                        ${order.items.map(item => `<li>${item.name} x ${item.quantity} - $${item.price.toFixed(2)}</li>`).join('')}
                    </ul>
                    <p class="mb-0"><strong>Address:</strong> ${order.deliveryAddress}</p>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error tracking orders:', error);
        document.getElementById('trackingResults').innerHTML = 
            '<div class="alert alert-danger">Error loading orders. Please try again.</div>';
    }
}

