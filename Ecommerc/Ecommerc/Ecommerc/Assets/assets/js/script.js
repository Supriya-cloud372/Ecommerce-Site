// Cart management
class Cart {
    constructor() {
        this.items = JSON.parse(localStorage.getItem('cart')) || [];
        this.updateCartCount();
    }

    addItem(product, quantity = 1) {
        const existingItem = this.items.find(item => item.id === product.id);
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.items.push({ ...product, quantity });
        }
        this.saveCart();
        this.updateCartCount();
    }

    removeItem(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.saveCart();
        this.updateCartCount();
    }

    updateCartCount() {
        // Update all cart-count and badge elements
        const count = this.items.reduce((sum, item) => sum + item.quantity, 0);
        document.querySelectorAll('.cart-count, .badge-primary').forEach(el => {
            el.textContent = count;
        });
    }

    saveCart() {
        localStorage.setItem('cart', JSON.stringify(this.items));
    }

    getTotal() {
        return this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    }
}

// Search functionality
class Search {
    constructor() {
        this.searchInput = document.querySelector('.search-input') || document.querySelector('input[type="text"].form-control');
        this.searchResults = document.querySelector('.search-results');
        this.tableBody = document.querySelector('tbody.border-bottom');
        this.setupEventListeners();
    }

    setupEventListeners() {
        if (this.searchInput) {
            this.searchInput.addEventListener('input', () => this.handleSearch());
            // Initial search if value exists
            if (this.searchInput.value) this.handleSearch();
        }
    }

    handleSearch() {
        const query = this.searchInput.value.toLowerCase();
        // Simulated product data
        const products = [
            { id: 1, name: 'Blue denim shirt', price: 17.99, description: 'Shirt - blue', image: 'assets/images/product1.png' },
            { id: 2, name: 'Red hoodie', price: 35.99, description: 'Shirt - red', image: 'assets/images/product2.png' },
            { id: 3, name: 'Green Dress', price: 400, description: 'Green Dress with details', image: 'assets/images/product3.png' }
        ];

        const results = products.filter(product =>
            product.name.toLowerCase().includes(query) ||
            product.description.toLowerCase().includes(query)
        );

        if (this.tableBody) {
            this.displayTableResults(results);
        } else if (this.searchResults) {
            this.displayResults(results);
        }
        // Update small text if present
        const small = document.querySelector('.search_section small');
        if (small) {
            small.textContent = `Showing all results matching "${this.searchInput.value}"`;
        }
    }

    displayResults(results) {
        if (this.searchResults) {
            this.searchResults.innerHTML = results.map(product => `
                <div class="product-result" style="cursor:pointer" data-id="${product.id}">
                    <h3>${product.name}</h3>
                    <p>${product.description}</p>
                    <p>₹${product.price}</p>
                </div>
            `).join('');
            // Add click event to each result
            this.searchResults.querySelectorAll('.product-result').forEach(el => {
                el.addEventListener('click', () => {
                    window.location.href = 'product_detail.html';
                });
            });
        }
    }

    displayTableResults(results) {
        if (this.tableBody) {
            this.tableBody.innerHTML = results.map((product, idx) => `
                <tr class="search-result-row" style="cursor:pointer" data-id="${product.id}">
                    <td class="number text-center">${idx + 1}</td>
                    <td class="image"><img src="${product.image}" width="100px" class="img img-fluid" alt=""></td>
                    <td class="product"><strong>${product.name}</strong><br>${product.description}</td>
                    <td class="rate text-right"><span><i class="fa fa-star"></i><i class="fa fa-star"></i><i class="fa fa-star"></i><i class="fa fa-star"></i><i class="fa fa-star-half-o"></i></span></td>
                    <td class="price text-right">₹${product.price}</td>
                </tr>
            `).join('');
            // Add click event to each row
            this.tableBody.querySelectorAll('.search-result-row').forEach(row => {
                row.addEventListener('click', () => {
                    window.location.href = 'product_detail.html';
                });
            });
        }
    }
}

// Product filtering (not used in current HTML, but left for completeness)
class ProductFilter {
    constructor() {
        this.categoryFilter = document.querySelector('.category-filter');
        this.priceFilter = document.querySelector('.price-filter');
        this.setupEventListeners();
    }

    setupEventListeners() {
        if (this.categoryFilter) {
            this.categoryFilter.addEventListener('change', () => this.filterProducts());
        }
        if (this.priceFilter) {
            this.priceFilter.addEventListener('change', () => this.filterProducts());
        }
    }

    filterProducts() {
        const category = this.categoryFilter?.value;
        const priceRange = this.priceFilter?.value.split('-').map(Number);

        // Simulated product filtering
        const products = [
            { id: 1, name: 'Green Dress', price: 400, category: 'Category 1' },
            // Add more products as needed
        ];

        let filteredProducts = products;

        if (category && category !== 'all') {
            filteredProducts = filteredProducts.filter(product => product.category === category);
        }

        if (priceRange) {
            filteredProducts = filteredProducts.filter(product =>
                product.price >= priceRange[0] && product.price <= priceRange[1]
            );
        }

        this.displayFilteredProducts(filteredProducts);
    }

    displayFilteredProducts(products) {
        const productContainer = document.querySelector('.products-container');
        if (productContainer) {
            productContainer.innerHTML = products.map(product => `
                <div class="product">
                    <h3>${product.name}</h3>
                    <p>₹${product.price}</p>
                </div>
            `).join('');
        }
    }
}

// Checkout handling
class Checkout {
    constructor(cart) {
        this.cart = cart;
        this.checkoutForm = document.querySelector('.checkout-form') || document.querySelector('#checkout-form');
        this.summaryList = document.querySelector('.order-summary-list');
        this.totalAmount = document.querySelector('.order-total-amount');
        this.setupEventListeners();
        this.renderOrderSummary();
    }

    setupEventListeners() {
        if (this.checkoutForm) {
            this.checkoutForm.addEventListener('submit', (e) => this.handleCheckout(e));
        }
        // If using a button instead of form, handle click
        const purchaseBtn = document.querySelector('.btn-primary[href="order_confirmation.html"], .btn-primary[href="order confirmation.html"]');
        if (purchaseBtn && !this.checkoutForm) {
            purchaseBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.handleCheckout(e, true);
            });
        }
    }

    handleCheckout(e, isButton = false) {
        if (e) e.preventDefault();
        // Get form data
        let formData;
        if (this.checkoutForm) {
            formData = new FormData(this.checkoutForm);
        } else {
            // Fallback for checkout.html with no form
            formData = {
                get: (name) => {
                    const el = document.getElementById(name);
                    return el ? el.value : '';
                }
            };
        }
        const orderData = {
            billing: {
                firstName: formData.get('firstName') || document.getElementById('firstName')?.value || '',
                lastName: formData.get('lastName') || document.getElementById('lastName')?.value || '',
                phone: formData.get('phone') || document.getElementById('form18')?.value || '',
                email: formData.get('email') || document.getElementById('form19')?.value || '',
                country: formData.get('country') || document.querySelector('select.custom-select')?.value || '',
                address1: formData.get('address1') || document.getElementById('form14')?.value || '',
                address2: formData.get('address2') || document.getElementById('form15')?.value || '',
                postcode: formData.get('postcode') || document.getElementById('form16')?.value || '',
                city: formData.get('city') || document.getElementById('form17')?.value || '',
                additionalInfo: formData.get('additionalInfo') || document.getElementById('form76')?.value || ''
            },
            cart: this.cart.items,
            total: this.cart.getTotal(),
            orderNumber: Math.random().toString(36).substr(2, 12)
        };

        // Simulate order submission
        localStorage.setItem('lastOrder', JSON.stringify(orderData));
        this.cart.items = [];
        this.cart.saveCart();
        window.location.href = 'order confirmation.html';
    }

    renderOrderSummary() {
        // For checkout.html: render order summary from cart
        if (this.summaryList) {
            this.summaryList.innerHTML = this.cart.items.map(item => `
                <li class="list-group-item d-flex justify-content-between align-items-center border-0 px-0 pb-2">
                    <span>${item.name}</span>
                    <span>x${item.quantity}</span>
                    <span>₹${(item.price * item.quantity).toFixed(2)}</span>
                </li>
            `).join('');
        }
        if (this.totalAmount) {
            this.totalAmount.textContent = `₹${this.cart.getTotal().toFixed(2)}`;
        }
    }
}

// Contact form handling
class ContactForm {
    constructor() {
        this.contactForm = document.querySelector('.contact-form') || document.querySelector('#form');
        this.setupEventListeners();
    }

    setupEventListeners() {
        if (this.contactForm) {
            this.contactForm.addEventListener('submit', (e) => this.handleSubmit(e));
        }
    }

    handleSubmit(e) {
        e.preventDefault();
        // Support both class and id based forms
        const formData = new FormData(this.contactForm);
        const contactData = {
            name: formData.get('name') || document.getElementById('name')?.value || '',
            email: formData.get('email') || document.getElementById('email')?.value || '',
            message: formData.get('message') || formData.get('msg') || document.getElementById('msg')?.value || ''
        };

        // Simulate form submission
        console.log('Contact form submitted:', contactData);
        alert('Thank you for your message! We will get back to you soon.');
        this.contactForm.reset();
    }
}

// Cart page rendering
function renderCartPage(cart) {
    const cartSection = document.getElementById('cart');
    if (!cartSection) return;
    // Render cart items
    const cartRows = cart.items.map(item => `
        <div class="row mb-4 cart-item-row" data-id="${item.id}">
            <div class="col-md-5 col-lg-3 col-xl-3">
                <div class="rounded mb-3 mb-md-0">
                    <img class="img-fluid w-100 rounded" src="assets/images/product1.png" alt="Sample">
                </div>
            </div>
            <div class="col-md-7 col-lg-9 col-xl-9">
                <div>
                    <div class="d-flex justify-content-between">
                        <div>
                            <h5>${item.name}</h5>
                            <p class="mb-3 text-muted text-uppercase small">${item.description || ''}</p>
                        </div>
                        <div>
                            <div class="mb-0 w-100">
                                <input class="quantity-input quantity text-center" min="1" max="10" name="quantity" value="${item.quantity}" type="number" data-id="${item.id}">
                            </div>
                        </div>
                    </div>
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <a href="javascript:;" type="button" class="remove-item small text-uppercase mr-3" data-product-id="${item.id}">
                                <i class="fas fa-trash-alt mr-1"></i> Remove item
                            </a>
                        </div>
                        <p class="mb-0"><span><strong>₹${(item.price * item.quantity).toFixed(2)}</strong></span></p>
                    </div>
                </div>
            </div>
        </div>
        <hr class="mb-4">
    `).join('');
    const cartCol = cartSection.querySelector('.col-md-8');
    if (cartCol) {
        cartCol.innerHTML = `
            <div class="mb-3">
                <div class="pt-4">
                    <h5 class="mb-4">Cart (<span>${cart.items.length}</span> items)</h5>
                    ${cartRows || '<p>Your cart is empty.</p>'}
                </div>
            </div>
        `;
    }
    // Render order summary
    const summaryCol = cartSection.querySelector('.col-md-4');
    if (summaryCol) {
        summaryCol.innerHTML = `
            <div class="mb-3">
                <div class="pt-4">
                    <h5 class="mb-3">Order summary</h5>
                    <ul class="list-group list-group-flush order-summary-list">
                        ${cart.items.map(item => `
                            <li class="list-group-item d-flex justify-content-between align-items-center border-0 px-0 pb-2">
                                <span>${item.name}</span>
                                <span>x${item.quantity}</span>
                                <span>₹${(item.price * item.quantity).toFixed(2)}</span>
                            </li>
                        `).join('')}
                        <li class="list-group-item d-flex justify-content-between align-items-center border-top px-0 mb-3">
                            <div>
                                <strong>Total amount</strong>
                                <strong>
                                    <p class="mb-0">(including VAT)</p>
                                </strong>
                            </div>
                            <span><strong>₹${cart.getTotal().toFixed(2)}</strong></span>
                        </li>
                    </ul>
                    <a href="checkout.html" class="btn btn-primary btn-block">Go to Checkout</a>
                </div>
            </div>
        `;
    }
    // Add event listeners for remove and quantity change
    cartSection.querySelectorAll('.remove-item').forEach(btn => {
        btn.addEventListener('click', () => {
            const productId = btn.dataset.productId;
            cart.removeItem(productId);
            renderCartPage(cart);
        });
    });
    cartSection.querySelectorAll('.quantity-input').forEach(input => {
        input.addEventListener('change', (e) => {
            let val = parseInt(e.target.value);
            if (val < 1) val = 1;
            e.target.value = val;
            const productId = e.target.dataset.id;
            const item = cart.items.find(i => i.id === productId);
            if (item) {
                item.quantity = val;
                cart.saveCart();
                cart.updateCartCount();
                renderCartPage(cart);
            }
        });
    });
}

// Checkout page rendering
function renderCheckoutPage(cart) {
    const checkoutSection = document.getElementById('Checkout');
    if (!checkoutSection) return;
    // Render order summary
    const summaryCol = checkoutSection.querySelector('.col-lg-4');
    if (summaryCol) {
        summaryCol.innerHTML = `
            <div class="mb-3">
                <div class="pt-4">
                    <h5 class="mb-3">Order summary</h5>
                    <ul class="list-group list-group-flush order-summary-list">
                        ${cart.items.map(item => `
                            <li class="list-group-item d-flex justify-content-between align-items-center border-0 px-0 pb-2">
                                <span>${item.name}</span>
                                <span>x${item.quantity}</span>
                                <span>₹${(item.price * item.quantity).toFixed(2)}</span>
                            </li>
                        `).join('')}
                        <li class="list-group-item d-flex justify-content-between align-items-center border-top px-0 mb-3">
                            <div>
                                <strong>Total amount</strong>
                                <strong>
                                    <p class="mb-0">(including VAT)</p>
                                </strong>
                            </div>
                            <span><strong>₹${cart.getTotal().toFixed(2)}</strong></span>
                        </li>
                    </ul>
                </div>
            </div>
        `;
    }
    // Add purchase button handler
    const purchaseBtn = checkoutSection.querySelector('.btn-primary[href="order_confirmation.html"], .btn-primary[href="order confirmation.html"]');
    if (purchaseBtn) {
        purchaseBtn.addEventListener('click', (e) => {
            e.preventDefault();
            // Simulate order
            localStorage.setItem('lastOrder', JSON.stringify({
                cart: cart.items,
                total: cart.getTotal(),
                orderNumber: Math.random().toString(36).substr(2, 12)
            }));
            cart.items = [];
            cart.saveCart();
            window.location.href = 'order confirmation.html';
        });
    }
}

// Add to cart from product detail page
function setupProductDetailAddToCart(cart) {
    const buyBtn = document.querySelector('.buy .btn');
    if (buyBtn) {
        buyBtn.addEventListener('click', (e) => {
            e.preventDefault();
            // Get product info from page
            const name = document.querySelector('.title h3')?.textContent || 'Product';
            const price = parseFloat(document.querySelector('.price span:last-child')?.textContent) || 0;
            const quantity = parseInt(document.querySelector('input.quantity')?.value || 1);
            const id = name.toLowerCase().replace(/\s+/g, '-') + '-' + price;
            cart.addItem({ id, name, price }, quantity);
            alert('Product added to cart!');
        });
    }
}

// Initialize functionalities
document.addEventListener('DOMContentLoaded', () => {
    const cart = new Cart();

    // Navigation
    const navLinks = document.querySelectorAll('.nav-link[href]');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            // Only prevent default for anchor links, not for dropdowns
            if (link.getAttribute('href') && link.getAttribute('href') !== '#') {
                e.preventDefault();
                window.location.href = link.getAttribute('href');
            }
        });
    });

    // Initialize search
    new Search();

    // Initialize product filtering (if used)
    new ProductFilter();

    // Initialize checkout
    new Checkout(cart);

    // Initialize contact form
    new ContactForm();

    // Product quantity handling
    document.querySelectorAll('.quantity-input, input.quantity').forEach(input => {
        input.addEventListener('change', (e) => {
            let quantity = parseInt(e.target.value);
            if (quantity < 1) e.target.value = 1;
        });
    });

    // Add to cart buttons (for product.html)
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', () => {
            const product = {
                id: button.dataset.id || Math.random().toString(36).substr(2, 9),
                name: button.dataset.name,
                price: parseFloat(button.dataset.price),
                quantity: parseInt(button.closest('.product')?.querySelector('.quantity-input')?.value || 1)
            };
            cart.addItem(product);
            alert('Product added to cart!');
        });
    });

    // Remove from cart buttons (for cart.html)
    document.querySelectorAll('.remove-item').forEach(button => {
        button.addEventListener('click', () => {
            const productId = button.dataset.productId;
            cart.removeItem(productId);
            window.location.reload();
        });
    });

    // Render cart page if present
    if (document.getElementById('cart')) {
        renderCartPage(cart);
    }

    // Render checkout page if present
    if (document.getElementById('Checkout')) {
        renderCheckoutPage(cart);
    }

    // Setup add to cart for product detail page
    setupProductDetailAddToCart(cart);
});