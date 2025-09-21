// Sweet Shop Management System - Client Application

class SweetShopApp {
    constructor() {
        this.currentUser = null;
        this.sweets = [];
        this.editingSweetId = null;
        
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.initialize();
            });
        } else {
            this.initialize();
        }
    }

    initialize() {
        this.loadInitialData();
        this.bindEvents();
        this.initializeApp();
    }

    initializeApp() {
        // Check if user is already logged in
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            try {
                this.currentUser = JSON.parse(savedUser);
                this.showMainApp();
            } catch (e) {
                localStorage.removeItem('currentUser');
                this.showAuthSection();
            }
        } else {
            this.showAuthSection();
        }
    }

    loadInitialData() {
        // Load sweets from localStorage or create initial data
        const savedSweets = localStorage.getItem('sweets');
        if (savedSweets) {
            try {
                this.sweets = JSON.parse(savedSweets);
            } catch (e) {
                this.createInitialSweets();
            }
        } else {
            this.createInitialSweets();
        }
    }

    createInitialSweets() {
        this.sweets = [
            {
                id: '1',
                name: 'Dark Chocolate Truffles',
                category: 'chocolate',
                price: 12.99,
                quantity: 25
            },
            {
                id: '2',
                name: 'Strawberry Gummy Bears',
                category: 'gummy',
                price: 4.99,
                quantity: 50
            },
            {
                id: '3',
                name: 'Rainbow Lollipops',
                category: 'lollipop',
                price: 2.50,
                quantity: 0
            },
            {
                id: '4',
                name: 'Peppermint Hard Candy',
                category: 'hard-candy',
                price: 6.99,
                quantity: 30
            },
            {
                id: '5',
                name: 'Milk Chocolate Bars',
                category: 'chocolate',
                price: 8.99,
                quantity: 15
            },
            {
                id: '6',
                name: 'Sour Gummy Worms',
                category: 'gummy',
                price: 5.99,
                quantity: 40
            }
        ];
        this.saveSweets();
    }

    bindEvents() {
        // Auth events
        const showRegisterLink = document.getElementById('showRegister');
        const showLoginLink = document.getElementById('showLogin');
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        const logoutBtn = document.getElementById('logoutBtn');

        if (showRegisterLink) {
            showRegisterLink.addEventListener('click', (e) => {
                e.preventDefault();
                this.showRegisterForm();
            });
        }

        if (showLoginLink) {
            showLoginLink.addEventListener('click', (e) => {
                e.preventDefault();
                this.showLoginForm();
            });
        }

        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }

        if (registerForm) {
            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleRegister();
            });
        }

        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                this.handleLogout();
            });
        }

        // Search and filter events
        const searchInput = document.getElementById('searchInput');
        const categoryFilter = document.getElementById('categoryFilter');
        const minPrice = document.getElementById('minPrice');
        const maxPrice = document.getElementById('maxPrice');
        const clearFilters = document.getElementById('clearFilters');

        if (searchInput) {
            searchInput.addEventListener('input', () => this.filterSweets());
        }
        if (categoryFilter) {
            categoryFilter.addEventListener('change', () => this.filterSweets());
        }
        if (minPrice) {
            minPrice.addEventListener('input', () => this.filterSweets());
        }
        if (maxPrice) {
            maxPrice.addEventListener('input', () => this.filterSweets());
        }
        if (clearFilters) {
            clearFilters.addEventListener('click', () => this.clearFilters());
        }

        // Admin events
        const addSweetBtn = document.getElementById('addSweetBtn');
        if (addSweetBtn) {
            addSweetBtn.addEventListener('click', () => this.showAddSweetModal());
        }

        // Modal events
        const closeModal = document.getElementById('closeModal');
        const cancelBtn = document.getElementById('cancelBtn');
        const sweetForm = document.getElementById('sweetForm');
        const sweetModal = document.getElementById('sweetModal');

        if (closeModal) {
            closeModal.addEventListener('click', () => this.hideModal());
        }
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => this.hideModal());
        }
        if (sweetForm) {
            sweetForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleSweetForm();
            });
        }
        if (sweetModal) {
            sweetModal.addEventListener('click', (e) => {
                if (e.target.id === 'sweetModal') {
                    this.hideModal();
                }
            });
        }
    }

    // Authentication Methods
    showAuthSection() {
        const authSection = document.getElementById('auth-section');
        const appSection = document.getElementById('app-section');
        
        if (authSection) authSection.classList.remove('hidden');
        if (appSection) appSection.classList.add('hidden');
    }

    showMainApp() {
        const authSection = document.getElementById('auth-section');
        const appSection = document.getElementById('app-section');
        
        if (authSection) authSection.classList.add('hidden');
        if (appSection) appSection.classList.remove('hidden');
        
        // Update user welcome message
        const userWelcome = document.getElementById('userWelcome');
        if (userWelcome && this.currentUser) {
            userWelcome.textContent = `Welcome, ${this.currentUser.name}!`;
        }
        
        // Show admin actions if user is admin
        const adminActions = document.getElementById('adminActions');
        if (adminActions) {
            if (this.currentUser && this.currentUser.role === 'admin') {
                adminActions.classList.remove('hidden');
            } else {
                adminActions.classList.add('hidden');
            }
        }
        
        this.renderSweets();
    }

    showLoginForm() {
        const loginForm = document.getElementById('login-form');
        const registerForm = document.getElementById('register-form');
        
        if (loginForm) loginForm.classList.remove('hidden');
        if (registerForm) registerForm.classList.add('hidden');
    }

    showRegisterForm() {
        const loginForm = document.getElementById('login-form');
        const registerForm = document.getElementById('register-form');
        
        if (loginForm) loginForm.classList.add('hidden');
        if (registerForm) registerForm.classList.remove('hidden');
    }

    handleLogin() {
        const emailInput = document.getElementById('loginEmail');
        const passwordInput = document.getElementById('loginPassword');
        
        if (!emailInput || !passwordInput) {
            this.showMessage('Form elements not found', 'error');
            return;
        }

        const email = emailInput.value.trim();
        const password = passwordInput.value.trim();

        if (!email || !password) {
            this.showMessage('Please enter both email and password.', 'error');
            return;
        }

        // Get users from localStorage
        let users = [];
        try {
            users = JSON.parse(localStorage.getItem('users') || '[]');
        } catch (e) {
            users = [];
        }

        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            this.currentUser = { ...user };
            delete this.currentUser.password; // Don't store password
            localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
            this.showMessage('Login successful!', 'success');
            
            // Clear form
            emailInput.value = '';
            passwordInput.value = '';
            
            setTimeout(() => {
                this.showMainApp();
            }, 1000);
        } else {
            this.showMessage('Invalid email or password.', 'error');
        }
    }

    handleRegister() {
        const nameInput = document.getElementById('registerName');
        const emailInput = document.getElementById('registerEmail');
        const passwordInput = document.getElementById('registerPassword');
        const roleInput = document.getElementById('registerRole');

        if (!nameInput || !emailInput || !passwordInput || !roleInput) {
            this.showMessage('Form elements not found', 'error');
            return;
        }

        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const password = passwordInput.value.trim();
        const role = roleInput.value;

        if (!name || !email || !password) {
            this.showMessage('Please fill in all fields.', 'error');
            return;
        }

        // Get existing users
        let users = [];
        try {
            users = JSON.parse(localStorage.getItem('users') || '[]');
        } catch (e) {
            users = [];
        }

        if (users.some(u => u.email === email)) {
            this.showMessage('Email already registered.', 'error');
            return;
        }

        // Create new user
        const newUser = {
            id: Date.now().toString(),
            name,
            email,
            password,
            role
        };

        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));

        this.showMessage('Registration successful! Please login.', 'success');
        
        // Clear form
        nameInput.value = '';
        emailInput.value = '';
        passwordInput.value = '';
        roleInput.value = 'user';
        
        setTimeout(() => {
            this.showLoginForm();
        }, 1500);
    }

    handleLogout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        this.showAuthSection();
        this.showMessage('Logged out successfully.', 'success');
    }

    // Sweet Management Methods
    renderSweets(sweetsToRender = null) {
        const sweetsGrid = document.getElementById('sweetsGrid');
        const noResults = document.getElementById('noResults');
        
        if (!sweetsGrid || !noResults) return;
        
        const sweets = sweetsToRender || this.sweets;

        if (sweets.length === 0) {
            sweetsGrid.innerHTML = '';
            noResults.classList.remove('hidden');
            return;
        }

        noResults.classList.add('hidden');
        sweetsGrid.innerHTML = sweets.map(sweet => this.createSweetCard(sweet)).join('');

        // Bind events for sweet cards
        this.bindSweetCardEvents();
    }

    createSweetCard(sweet) {
        const isOutOfStock = sweet.quantity === 0;
        const isAdmin = this.currentUser && this.currentUser.role === 'admin';

        return `
            <div class="sweet-card">
                <div class="sweet-header">
                    <h3 class="sweet-name">${sweet.name}</h3>
                    <span class="sweet-category sweet-category--${sweet.category}">${sweet.category}</span>
                </div>
                <div class="sweet-details">
                    <div class="sweet-price">$${sweet.price.toFixed(2)}</div>
                    <div class="sweet-quantity ${isOutOfStock ? 'out-of-stock' : ''}">
                        ${isOutOfStock ? 'Out of Stock' : `${sweet.quantity} in stock`}
                    </div>
                </div>
                <div class="sweet-actions">
                    <button 
                        class="btn ${isOutOfStock ? 'btn--outline' : 'btn--primary'}" 
                        data-action="purchase" 
                        data-id="${sweet.id}"
                        ${isOutOfStock ? 'disabled' : ''}
                    >
                        ${isOutOfStock ? 'Out of Stock' : 'Purchase'}
                    </button>
                </div>
                ${isAdmin ? `
                    <div class="admin-sweet-actions">
                        <button class="btn btn--outline btn--sm" data-action="edit" data-id="${sweet.id}">Edit</button>
                        <button class="btn btn--outline btn--sm" data-action="restock" data-id="${sweet.id}">Restock</button>
                        <button class="btn btn--outline btn--sm" data-action="delete" data-id="${sweet.id}">Delete</button>
                    </div>
                ` : ''}
            </div>
        `;
    }

    bindSweetCardEvents() {
        document.querySelectorAll('[data-action]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = e.target.dataset.action;
                const sweetId = e.target.dataset.id;
                
                switch(action) {
                    case 'purchase':
                        this.handlePurchase(sweetId);
                        break;
                    case 'edit':
                        this.showEditSweetModal(sweetId);
                        break;
                    case 'restock':
                        this.handleRestock(sweetId);
                        break;
                    case 'delete':
                        this.handleDelete(sweetId);
                        break;
                }
            });
        });
    }

    handlePurchase(sweetId) {
        const sweet = this.sweets.find(s => s.id === sweetId);
        if (!sweet || sweet.quantity === 0) return;

        sweet.quantity -= 1;
        this.saveSweets();
        this.renderSweets();
        this.showMessage(`Purchased ${sweet.name}!`, 'success');
    }

    handleRestock(sweetId) {
        const sweet = this.sweets.find(s => s.id === sweetId);
        if (!sweet) return;

        const quantity = prompt(`Restock ${sweet.name}. Enter quantity to add:`, '10');
        if (quantity && !isNaN(quantity) && parseInt(quantity) > 0) {
            sweet.quantity += parseInt(quantity);
            this.saveSweets();
            this.renderSweets();
            this.showMessage(`Restocked ${sweet.name} with ${quantity} units.`, 'success');
        }
    }

    handleDelete(sweetId) {
        const sweet = this.sweets.find(s => s.id === sweetId);
        if (!sweet) return;

        if (confirm(`Are you sure you want to delete "${sweet.name}"?`)) {
            this.sweets = this.sweets.filter(s => s.id !== sweetId);
            this.saveSweets();
            this.renderSweets();
            this.showMessage(`Deleted ${sweet.name}.`, 'success');
        }
    }

    // Modal Methods
    showAddSweetModal() {
        this.editingSweetId = null;
        const modalTitle = document.getElementById('modalTitle');
        const sweetForm = document.getElementById('sweetForm');
        const sweetModal = document.getElementById('sweetModal');
        
        if (modalTitle) modalTitle.textContent = 'Add New Sweet';
        if (sweetForm) sweetForm.reset();
        if (sweetModal) sweetModal.classList.remove('hidden');
    }

    showEditSweetModal(sweetId) {
        const sweet = this.sweets.find(s => s.id === sweetId);
        if (!sweet) return;

        this.editingSweetId = sweetId;
        const modalTitle = document.getElementById('modalTitle');
        const sweetModal = document.getElementById('sweetModal');
        
        if (modalTitle) modalTitle.textContent = 'Edit Sweet';
        
        // Populate form
        const nameInput = document.getElementById('sweetName');
        const categoryInput = document.getElementById('sweetCategory');
        const priceInput = document.getElementById('sweetPrice');
        const quantityInput = document.getElementById('sweetQuantity');
        
        if (nameInput) nameInput.value = sweet.name;
        if (categoryInput) categoryInput.value = sweet.category;
        if (priceInput) priceInput.value = sweet.price;
        if (quantityInput) quantityInput.value = sweet.quantity;
        
        if (sweetModal) sweetModal.classList.remove('hidden');
    }

    hideModal() {
        const sweetModal = document.getElementById('sweetModal');
        if (sweetModal) sweetModal.classList.add('hidden');
        this.editingSweetId = null;
    }

    handleSweetForm() {
        const nameInput = document.getElementById('sweetName');
        const categoryInput = document.getElementById('sweetCategory');
        const priceInput = document.getElementById('sweetPrice');
        const quantityInput = document.getElementById('sweetQuantity');

        if (!nameInput || !categoryInput || !priceInput || !quantityInput) {
            this.showMessage('Form elements not found', 'error');
            return;
        }

        const name = nameInput.value.trim();
        const category = categoryInput.value;
        const price = parseFloat(priceInput.value);
        const quantity = parseInt(quantityInput.value);

        if (!name || !category || isNaN(price) || isNaN(quantity)) {
            this.showMessage('Please fill in all fields correctly.', 'error');
            return;
        }

        if (this.editingSweetId) {
            // Edit existing sweet
            const sweet = this.sweets.find(s => s.id === this.editingSweetId);
            if (sweet) {
                sweet.name = name;
                sweet.category = category;
                sweet.price = price;
                sweet.quantity = quantity;
                this.showMessage('Sweet updated successfully!', 'success');
            }
        } else {
            // Add new sweet
            const newSweet = {
                id: Date.now().toString(),
                name,
                category,
                price,
                quantity
            };
            this.sweets.push(newSweet);
            this.showMessage('Sweet added successfully!', 'success');
        }

        this.saveSweets();
        this.renderSweets();
        this.hideModal();
    }

    // Search and Filter Methods
    filterSweets() {
        const searchInput = document.getElementById('searchInput');
        const categoryFilter = document.getElementById('categoryFilter');
        const minPriceInput = document.getElementById('minPrice');
        const maxPriceInput = document.getElementById('maxPrice');

        if (!searchInput || !categoryFilter || !minPriceInput || !maxPriceInput) return;

        const searchTerm = searchInput.value.toLowerCase();
        const categoryValue = categoryFilter.value;
        const minPrice = parseFloat(minPriceInput.value) || 0;
        const maxPrice = parseFloat(maxPriceInput.value) || Infinity;

        const filteredSweets = this.sweets.filter(sweet => {
            const matchesSearch = sweet.name.toLowerCase().includes(searchTerm);
            const matchesCategory = !categoryValue || sweet.category === categoryValue;
            const matchesPrice = sweet.price >= minPrice && sweet.price <= maxPrice;
            
            return matchesSearch && matchesCategory && matchesPrice;
        });

        this.renderSweets(filteredSweets);
    }

    clearFilters() {
        const searchInput = document.getElementById('searchInput');
        const categoryFilter = document.getElementById('categoryFilter');
        const minPriceInput = document.getElementById('minPrice');
        const maxPriceInput = document.getElementById('maxPrice');

        if (searchInput) searchInput.value = '';
        if (categoryFilter) categoryFilter.value = '';
        if (minPriceInput) minPriceInput.value = '';
        if (maxPriceInput) maxPriceInput.value = '';
        
        this.renderSweets();
    }

    // Utility Methods
    saveSweets() {
        try {
            localStorage.setItem('sweets', JSON.stringify(this.sweets));
        } catch (e) {
            this.showMessage('Failed to save data', 'error');
        }
    }

    showMessage(message, type = 'info') {
        const messagesContainer = document.getElementById('messages');
        if (!messagesContainer) return;
        
        const messageEl = document.createElement('div');
        messageEl.className = `message message--${type}`;
        messageEl.textContent = message;

        messagesContainer.appendChild(messageEl);

        // Remove message after 3 seconds
        setTimeout(() => {
            if (messageEl && messageEl.parentNode) {
                messageEl.remove();
            }
        }, 3000);
    }
}

// Initialize app
const app = new SweetShopApp();