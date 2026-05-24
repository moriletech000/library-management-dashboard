// Library Management Dashboard JavaScript

// Page Navigation System
let currentPage = 'index.html';
let pageHistory = [];

// Initialize Lucide Icons
document.addEventListener('DOMContentLoaded', function() {
    lucide.createIcons();
    initializeInteractions();
    initializeAnimations();
    initializePageNavigation();
});

// Page Navigation Handler
function initializePageNavigation() {
    const navItems = document.querySelectorAll('.nav-item[data-page]');
    
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const targetPage = this.getAttribute('data-page');
            
            // Don't reload if already on this page
            if (targetPage === currentPage) return;
            
            // Determine swipe direction based on nav order
            const currentIndex = getPageIndex(currentPage);
            const targetIndex = getPageIndex(targetPage);
            const direction = targetIndex > currentIndex ? 'left' : 'right';
            
            // Load the new page
            loadPage(targetPage, direction);
            
            // Update active state
            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');
        });
    });
}

function getPageIndex(pageName) {
    const pages = ['index.html', 'members.html', 'add-books.html', 'checkout-books.html', 'analytics.html', 'settings.html', 'help.html'];
    return pages.indexOf(pageName);
}

async function loadPage(pageName, direction = 'left') {
    const container = document.getElementById('page-container');
    const currentContent = container.querySelector('.page-content.active');
    
    try {
        // Fetch the new page
        const response = await fetch(pageName);
        if (!response.ok) throw new Error('Page not found');
        
        const html = await response.text();
        
        // Parse the HTML
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        
        // Extract main content (everything inside ml-60 div)
        const newMainContent = doc.querySelector('.ml-60');
        if (!newMainContent) {
            console.error('Could not find main content in', pageName);
            return;
        }
        
        // Create new page content wrapper
        const newPageContent = document.createElement('div');
        newPageContent.className = `page-content slide-in-${direction}`;
        newPageContent.innerHTML = newMainContent.innerHTML;
        
        // Add to container
        container.appendChild(newPageContent);
        
        // Force reflow
        newPageContent.offsetHeight;
        
        // Start animations
        requestAnimationFrame(() => {
            // Slide out current page
            if (currentContent) {
                currentContent.classList.remove('active');
                currentContent.classList.add(`slide-out-${direction}`);
            }
            
            // Slide in new page
            newPageContent.classList.remove(`slide-in-${direction}`);
            newPageContent.classList.add('active');
        });
        
        // Remove old content after animation completes
        setTimeout(() => {
            if (currentContent && currentContent !== newPageContent) {
                currentContent.remove();
            }
        }, 450);
        
        // Reinitialize Lucide icons for new content
        setTimeout(() => {
            lucide.createIcons();
            initializeInteractionsForElement(newPageContent);
        }, 50);
        
        // Update current page
        pageHistory.push(currentPage);
        currentPage = pageName;
        
    } catch (error) {
        console.error('Error loading page:', error);
        showNotification('Failed to load page', 'error');
    }
}

function initializeInteractionsForElement(element) {
    // Tab switching functionality
    const tabButtons = element.querySelectorAll('.tab-btn');
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const parentTabs = this.closest('.flex').querySelectorAll('.tab-btn');
            parentTabs.forEach(tab => tab.classList.remove('active'));
            this.classList.add('active');
            createRipple(this, event);
        });
    });

    // Table row interactions
    const tableRows = element.querySelectorAll('tbody tr');
    tableRows.forEach(row => {
        row.addEventListener('mouseenter', function() {
            this.style.backgroundColor = '#f9fafb';
            this.style.transform = 'translateX(2px)';
        });
        
        row.addEventListener('mouseleave', function() {
            this.style.backgroundColor = '';
            this.style.transform = '';
        });
    });

    // Book cards interaction
    const bookCards = element.querySelectorAll('.book-card');
    bookCards.forEach(card => {
        card.addEventListener('click', function() {
            this.style.transform = 'scale(0.98)';
            setTimeout(() => {
                this.style.transform = '';
            }, 150);
        });
    });
}

// Interactive Elements
function initializeInteractions() {
    // Navigation hover effects
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('mouseenter', function() {
            this.style.transform = 'translateX(4px)';
        });
        
        item.addEventListener('mouseleave', function() {
            if (!this.classList.contains('active')) {
                this.style.transform = 'translateX(0)';
            }
        });
    });

    // Tab switching functionality
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all tabs
            tabButtons.forEach(tab => tab.classList.remove('active'));
            // Add active class to clicked tab
            this.classList.add('active');
            
            // Add ripple effect
            createRipple(this, event);
        });
    });

    // Search input focus effects
    const searchInput = document.querySelector('input[type="text"]');
    if (searchInput) {
        searchInput.addEventListener('focus', function() {
            this.parentElement.style.transform = 'scale(1.02)';
        });
        
        searchInput.addEventListener('blur', function() {
            this.parentElement.style.transform = 'scale(1)';
        });
    }

    // Stat cards hover animation
    const statCards = document.querySelectorAll('.stat-card');
    statCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            animateNumber(this);
        });
    });

    // Book cards interaction
    const bookCards = document.querySelectorAll('.book-card');
    bookCards.forEach(card => {
        card.addEventListener('click', function() {
            // Add click animation
            this.style.transform = 'scale(0.98)';
            setTimeout(() => {
                this.style.transform = '';
            }, 150);
        });
    });

    // Table row interactions
    const tableRows = document.querySelectorAll('tbody tr');
    tableRows.forEach(row => {
        row.addEventListener('mouseenter', function() {
            this.style.backgroundColor = '#f9fafb';
            this.style.transform = 'translateX(2px)';
        });
        
        row.addEventListener('mouseleave', function() {
            this.style.backgroundColor = '';
            this.style.transform = '';
        });
    });
}

// Animation Functions
function initializeAnimations() {
    // Animate stats on page load
    setTimeout(() => {
        animateStatsOnLoad();
    }, 500);

    // Intersection Observer for scroll animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe all major sections
    const sections = document.querySelectorAll('.stat-card, .bg-white');
    sections.forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(20px)';
        section.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(section);
    });
}

function animateStatsOnLoad() {
    const statNumbers = document.querySelectorAll('.stat-card .text-3xl');
    statNumbers.forEach(number => {
        const finalValue = parseInt(number.textContent.replace(/[^0-9]/g, ''));
        animateCounter(number, 0, finalValue, 2000);
    });
}

function animateCounter(element, start, end, duration) {
    const startTime = performance.now();
    const originalText = element.textContent;
    
    function updateCounter(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function for smooth animation
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const currentValue = Math.floor(start + (end - start) * easeOutQuart);
        
        // Preserve original formatting (commas, dollar signs, etc.)
        if (originalText.includes('$')) {
            element.textContent = '$' + currentValue.toLocaleString();
        } else {
            element.textContent = currentValue.toLocaleString();
        }
        
        if (progress < 1) {
            requestAnimationFrame(updateCounter);
        } else {
            element.textContent = originalText; // Restore original text
        }
    }
    
    requestAnimationFrame(updateCounter);
}

function animateNumber(card) {
    const number = card.querySelector('.text-3xl');
    if (number && !number.classList.contains('animating')) {
        number.classList.add('animating');
        number.style.transform = 'scale(1.1)';
        number.style.color = '#10b981';
        
        setTimeout(() => {
            number.style.transform = '';
            number.style.color = '';
            number.classList.remove('animating');
        }, 300);
    }
}

function createRipple(element, event) {
    const ripple = document.createElement('span');
    const rect = element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;
    
    ripple.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        left: ${x}px;
        top: ${y}px;
        background: rgba(16, 185, 129, 0.3);
        border-radius: 50%;
        transform: scale(0);
        animation: ripple 0.6s ease-out;
        pointer-events: none;
    `;
    
    element.style.position = 'relative';
    element.style.overflow = 'hidden';
    element.appendChild(ripple);
    
    setTimeout(() => {
        ripple.remove();
    }, 600);
}

// Add CSS for ripple animation
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple {
        to {
            transform: scale(2);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Utility Functions
function formatNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Search functionality (demo)
function initializeSearch() {
    const searchInput = document.querySelector('input[type="text"]');
    if (searchInput) {
        const debouncedSearch = debounce((query) => {
            console.log('Searching for:', query);
            // Implement search logic here
        }, 300);
        
        searchInput.addEventListener('input', (e) => {
            debouncedSearch(e.target.value);
        });
    }
}

// Mobile Menu Toggle
let menuButton = null;
let menuOverlay = null;

function createMobileMenu() {
    const sidebar = document.querySelector('.fixed.left-0');
    
    // Only create menu button if it doesn't exist and screen is mobile
    if (window.innerWidth <= 1024 && !menuButton) {
        // Create menu button
        menuButton = document.createElement('button');
        menuButton.innerHTML = '<i data-lucide="menu"></i>';
        menuButton.className = 'mobile-menu-btn fixed top-4 left-4 z-50 p-3 bg-white rounded-lg shadow-lg transition-all duration-200 hover:bg-gray-50';
        menuButton.setAttribute('aria-label', 'Toggle Menu');
        
        // Create overlay
        menuOverlay = document.createElement('div');
        menuOverlay.className = 'mobile-menu-overlay fixed inset-0 bg-black bg-opacity-50 z-40 hidden transition-opacity duration-300';
        
        // Toggle sidebar on button click
        menuButton.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleSidebar();
        });
        
        // Close sidebar when clicking overlay
        menuOverlay.addEventListener('click', () => {
            closeSidebar();
        });
        
        // Close sidebar when clicking a nav item
        const navItems = sidebar.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', () => {
                if (window.innerWidth <= 1024) {
                    closeSidebar();
                }
            });
        });
        
        // Append to body
        document.body.appendChild(menuButton);
        document.body.appendChild(menuOverlay);
        
        // Initialize icons
        lucide.createIcons();
    } else if (window.innerWidth > 1024 && menuButton) {
        // Remove mobile menu elements on larger screens
        removeMobileMenu();
    }
}

function toggleSidebar() {
    const sidebar = document.querySelector('.fixed.left-0');
    const isOpen = sidebar.classList.contains('open');
    
    if (isOpen) {
        closeSidebar();
    } else {
        openSidebar();
    }
}

function openSidebar() {
    const sidebar = document.querySelector('.fixed.left-0');
    sidebar.classList.add('open');
    menuOverlay.classList.remove('hidden');
    menuOverlay.classList.add('active');
    
    // Change menu icon to close icon
    if (menuButton) {
        menuButton.innerHTML = '<i data-lucide="x"></i>';
        lucide.createIcons();
    }
    
    // Prevent body scroll when menu is open
    document.body.style.overflow = 'hidden';
}

function closeSidebar() {
    const sidebar = document.querySelector('.fixed.left-0');
    sidebar.classList.remove('open');
    menuOverlay.classList.remove('active');
    menuOverlay.classList.add('hidden');
    
    // Change close icon back to menu icon
    if (menuButton) {
        menuButton.innerHTML = '<i data-lucide="menu"></i>';
        lucide.createIcons();
    }
    
    // Restore body scroll
    document.body.style.overflow = '';
}

function removeMobileMenu() {
    if (menuButton) {
        menuButton.remove();
        menuButton = null;
    }
    if (menuOverlay) {
        menuOverlay.remove();
        menuOverlay = null;
    }
    
    // Ensure sidebar is visible and body scroll is restored
    const sidebar = document.querySelector('.fixed.left-0');
    sidebar.classList.remove('open');
    document.body.style.overflow = '';
}

// Handle window resize
function handleResize() {
    createMobileMenu();
}

// Initialize mobile menu on load
window.addEventListener('load', createMobileMenu);

// Handle resize with debounce
window.addEventListener('resize', debounce(handleResize, 250));

// Close sidebar on escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && window.innerWidth <= 1024) {
        closeSidebar();
    }
});

// Notification system (demo)
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg transition-all duration-300 transform translate-x-full`;
    
    const colors = {
        info: 'bg-blue-500 text-white',
        success: 'bg-emerald-500 text-white',
        warning: 'bg-amber-500 text-white',
        error: 'bg-red-500 text-white'
    };
    
    notification.className += ` ${colors[type]}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Animate out and remove
    setTimeout(() => {
        notification.style.transform = 'translateX(full)';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// Demo notifications (remove in production)
setTimeout(() => {
    showNotification('Welcome to Library Management Dashboard!', 'success');
}, 2000);

// Export functions for potential module use
window.LibraryDashboard = {
    showNotification,
    formatNumber,
    animateCounter,
    createRipple
};