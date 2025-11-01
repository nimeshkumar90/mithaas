// ==========================================
// Mithaas Cloud Bakery - JavaScript
// ==========================================

// ========== Global Variables ==========
let cart = [];
const DELIVERY_FEE = 50;
const TAX_RATE = 0.05;

// ========== Initialize on Page Load ==========
document.addEventListener('DOMContentLoaded', function() {
    initializeCart();
    initializeNavbar();
    initializeCarousel();
    initializeFilters();
    initializeSearch();
    updateCartBadge();
    
    // If on cart page, render cart
    if (document.getElementById('cartTableBody')) {
        renderCart();
    }
});

// ========== Cart Management ==========
function initializeCart() {
    // Load cart from localStorage
    const savedCart = localStorage.getItem('mithaasCart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
    }
}

function saveCart() {
    localStorage.setItem('mithaasCart', JSON.stringify(cart));
    updateCartBadge();
}

function addToCart(itemName, itemPrice) {
    // Check if item already exists in cart
    const existingItem = cart.find(item => item.name === itemName);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            name: itemName,
            price: itemPrice,
            quantity: 1
        });
    }
    
    saveCart();
    showNotification(`${itemName} added to cart!`);
    
    // If on cart page, re-render
    if (document.getElementById('cartTableBody')) {
        renderCart();
    }
}

function removeFromCart(itemName) {
    cart = cart.filter(item => item.name !== itemName);
    saveCart();
    renderCart();
    showNotification(`${itemName} removed from cart`);
}

function updateQuantity(itemName, change) {
    const item = cart.find(item => item.name === itemName);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(itemName);
        } else {
            saveCart();
            renderCart();
        }
    }
}

function updateCartBadge() {
    const badge = document.getElementById('cartBadge');
    if (badge) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        badge.textContent = totalItems;
        
        if (totalItems > 0) {
            badge.style.display = 'flex';
        } else {
            badge.style.display = 'none';
        }
    }
}

function calculateSubtotal() {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
}

function calculateTax(subtotal) {
    return subtotal * TAX_RATE;
}

function calculateTotal() {
    const subtotal = calculateSubtotal();
    const tax = calculateTax(subtotal);
    return subtotal + DELIVERY_FEE + tax;
}

// ========== Cart Page Rendering ==========
function renderCart() {
    const cartTableBody = document.getElementById('cartTableBody');
    const emptyCart = document.getElementById('emptyCart');
    const cartLayout = document.getElementById('cartLayout');
    const suggestedItems = document.getElementById('suggestedItems');
    
    if (!cartTableBody) return;
    
    // Clear existing items
    cartTableBody.innerHTML = '';
    
    if (cart.length === 0) {
        // Show empty cart state
        if (emptyCart) emptyCart.style.display = 'block';
        if (cartLayout) cartLayout.style.display = 'none';
        if (suggestedItems) suggestedItems.style.display = 'block';
    } else {
        // Hide empty cart state
        if (emptyCart) emptyCart.style.display = 'none';
        if (cartLayout) cartLayout.style.display = 'grid';
        if (suggestedItems) suggestedItems.style.display = 'block';
        
        // Render cart items
        cart.forEach(item => {
            const itemElement = createCartItemElement(item);
            cartTableBody.appendChild(itemElement);
        });
        
        // Update price summary
        updatePriceSummary();
    }
}

function createCartItemElement(item) {
    const itemDiv = document.createElement('div');
    itemDiv.className = 'cart-item';
    
    const subtotal = item.price * item.quantity;
    
    // Map item names to image URLs
    const imageMap = {
        'Rasmalai Cheesecake': 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=160&h=160&fit=crop',
        'Kesar Pistachio Cupcake': 'https://images.unsplash.com/photo-1587668178277-295251f900ce?w=160&h=160&fit=crop',
        'Chocolate Jalebi Tart': 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?w=160&h=160&fit=crop',
        'Gulab Jamun Brownie': 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=160&h=160&fit=crop',
        'Pista Cookies': 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=160&h=160&fit=crop',
        'Mango Phirni Mousse': 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=160&h=160&fit=crop',
        'Coconut Barfi Cake': 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=160&h=160&fit=crop',
        'Kaju Katli Shortbread': 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=160&h=160&fit=crop',
        'Kulfi Panna Cotta': 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=160&h=160&fit=crop',
        'Modak Macaron': 'https://images.unsplash.com/photo-1519915028121-7d3463d20b13?w=160&h=160&fit=crop',
        'Besan Ladoo Biscotti': 'https://images.unsplash.com/photo-1590080876849-49eb3629c4cc?w=160&h=160&fit=crop',
        'Rose Gulkand Cake': 'https://images.unsplash.com/photo-1535141192574-5d4897c12636?w=160&h=160&fit=crop'
    };
    
    const imageUrl = imageMap[item.name] || 'https://images.unsplash.com/photo-1587668178277-295251f900ce?w=160&h=160&fit=crop';
    
    itemDiv.innerHTML = `
        <div class="cart-item-info">
            <div class="cart-item-image">
                <img src="${imageUrl}" alt="${item.name}" class="product-img">
            </div>
            <div class="cart-item-details">
                <h4>${item.name}</h4>
            </div>
        </div>
        <div class="cart-item-price">₹${item.price}</div>
        <div class="quantity-control">
            <button class="quantity-btn" onclick="updateQuantity('${item.name}', -1)">−</button>
            <span class="quantity-value">${item.quantity}</span>
            <button class="quantity-btn" onclick="updateQuantity('${item.name}', 1)">+</button>
        </div>
        <div class="cart-item-subtotal">₹${subtotal}</div>
        <button class="btn-remove" onclick="removeFromCart('${item.name}')" title="Remove item">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
        </button>
    `;
    
    return itemDiv;
}

function updatePriceSummary() {
    const subtotal = calculateSubtotal();
    const tax = calculateTax(subtotal);
    const total = calculateTotal();
    
    const subtotalElement = document.getElementById('subtotalValue');
    const taxElement = document.getElementById('taxValue');
    const totalElement = document.getElementById('totalValue');
    
    if (subtotalElement) subtotalElement.textContent = `₹${subtotal}`;
    if (taxElement) taxElement.textContent = `₹${Math.round(tax)}`;
    if (totalElement) totalElement.textContent = `₹${Math.round(total)}`;
}

function proceedToCheckout() {
    if (cart.length === 0) {
        showNotification('Your cart is empty!');
        return;
    }
    
    const total = calculateTotal();
    showNotification(`Proceeding to checkout... Total: ₹${Math.round(total)}`);
    
    // In a real application, this would redirect to a checkout page
    setTimeout(() => {
        alert('Thank you for your order! This is a demo, so no actual payment will be processed.');
    }, 1000);
}

// ========== Notification System ==========
function showNotification(message) {
    // Remove existing notification if any
    const existingNotif = document.querySelector('.notification');
    if (existingNotif) {
        existingNotif.remove();
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 24px;
        background: #31694E;
        color: white;
        padding: 16px 24px;
        border-radius: 12px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
        z-index: 10000;
        animation: slideIn 0.3s ease;
        font-weight: 500;
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add notification animations to CSS dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ========== Navbar Functionality ==========
function initializeNavbar() {
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    
    // Navbar scroll effect
    window.addEventListener('scroll', function() {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
    
    // Mobile menu toggle
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            
            // Animate hamburger
            const spans = hamburger.querySelectorAll('span');
            if (navMenu.classList.contains('active')) {
                spans[0].style.transform = 'rotate(45deg) translateY(10px)';
                spans[1].style.opacity = '0';
                spans[2].style.transform = 'rotate(-45deg) translateY(-10px)';
            } else {
                spans[0].style.transform = 'none';
                spans[1].style.opacity = '1';
                spans[2].style.transform = 'none';
            }
        });
    }
}

// ========== Carousel Functionality ==========
function initializeCarousel() {
    const carousel = document.getElementById('carousel');
    const prevBtn = document.getElementById('carouselPrev');
    const nextBtn = document.getElementById('carouselNext');
    
    if (!carousel || !prevBtn || !nextBtn) return;
    
    let currentIndex = 0;
    const cards = carousel.querySelectorAll('.product-card');
    const cardsToShow = getCardsToShow();
    
    function getCardsToShow() {
        if (window.innerWidth <= 768) return 1;
        if (window.innerWidth <= 1024) return 2;
        return 3;
    }
    
    function updateCarousel() {
        const cardWidth = cards[0].offsetWidth;
        const gap = 30;
        const offset = currentIndex * (cardWidth + gap);
        carousel.style.transform = `translateX(-${offset}px)`;
        carousel.style.transition = 'transform 0.5s ease';
    }
    
    prevBtn.addEventListener('click', function() {
        if (currentIndex > 0) {
            currentIndex--;
            updateCarousel();
        }
    });
    
    nextBtn.addEventListener('click', function() {
        const maxIndex = cards.length - cardsToShow;
        if (currentIndex < maxIndex) {
            currentIndex++;
            updateCarousel();
        }
    });
    
    // Update on window resize
    window.addEventListener('resize', function() {
        currentIndex = 0;
        updateCarousel();
    });
}

// ========== Menu Filter Functionality ==========
function initializeFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Remove active class from all buttons
            filterBtns.forEach(b => b.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            // Get category
            const category = this.getAttribute('data-category');
            
            // Filter items
            filterMenuItems(category);
        });
    });
}

function filterMenuItems(category) {
    const menuCards = document.querySelectorAll('.menu-card');
    const noResults = document.getElementById('noResults');
    let visibleCount = 0;
    
    menuCards.forEach(card => {
        const cardCategory = card.getAttribute('data-category');
        
        if (category === 'all' || cardCategory === category) {
            card.style.display = 'block';
            // Add animation
            card.style.animation = 'fadeIn 0.5s ease';
            visibleCount++;
        } else {
            card.style.display = 'none';
        }
    });
    
    // Show/hide no results message
    if (noResults) {
        if (visibleCount === 0) {
            noResults.style.display = 'block';
        } else {
            noResults.style.display = 'none';
        }
    }
}

// ========== Search Functionality ==========
function initializeSearch() {
    const searchInput = document.getElementById('searchInput');
    
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            const searchTerm = this.value.toLowerCase();
            searchMenuItems(searchTerm);
        });
    }
}

function searchMenuItems(searchTerm) {
    const menuCards = document.querySelectorAll('.menu-card');
    const noResults = document.getElementById('noResults');
    let visibleCount = 0;
    
    menuCards.forEach(card => {
        const itemName = card.querySelector('.menu-card-name').textContent.toLowerCase();
        const itemDescription = card.querySelector('.menu-card-description').textContent.toLowerCase();
        
        if (itemName.includes(searchTerm) || itemDescription.includes(searchTerm)) {
            card.style.display = 'block';
            visibleCount++;
        } else {
            card.style.display = 'none';
        }
    });
    
    // Show/hide no results message
    if (noResults) {
        if (visibleCount === 0) {
            noResults.style.display = 'block';
        } else {
            noResults.style.display = 'none';
        }
    }
    
    // Reset filter buttons if searching
    if (searchTerm) {
        const filterBtns = document.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => btn.classList.remove('active'));
    }
}

// ========== Smooth Scroll ==========
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        
        // Only prevent default for actual anchor links
        if (href !== '#') {
            e.preventDefault();
            const target = document.querySelector(href);
            
            if (target) {
                const offsetTop = target.offsetTop - 80;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        }
    });
});

// ========== Intersection Observer for Animations ==========
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements on page load
document.addEventListener('DOMContentLoaded', function() {
    const elements = document.querySelectorAll('.product-card, .menu-card, .review-card');
    elements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

// ========== Form Submission ==========
const newsletterForms = document.querySelectorAll('.newsletter-form');
newsletterForms.forEach(form => {
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const email = this.querySelector('input[type="email"]').value;
        showNotification(`Thank you for subscribing with ${email}!`);
        this.reset();
    });
});

// ========== Window Load Event ==========
window.addEventListener('load', function() {
    // Add loaded class to body for any CSS animations
    document.body.classList.add('loaded');
});

// ========== Console Welcome Message ==========
console.log('%cWelcome to Mithaas Cloud Bakery! 🧁', 'color: #31694E; font-size: 20px; font-weight: bold;');
console.log('%cWhere Tradition Meets Taste', 'color: #658C58; font-size: 14px;');
