/**
 * Bio Layout - Main JavaScript File
 * 
 * This file handles all interactive functionality for the Bio Layout website including:
 * - Navigation and scroll behavior
 * - Template preview generation and interactions
 * - Custom CSV generator
 * - Contact form handling
 * - FAQ toggles and collapsible content
 * - Animation triggers and scroll effects
 * - Accessibility features
 */

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeNavigation();
    initializeScrollEffects();
    initializeTemplatePreview();
    initializeCSVGenerator();
    initializeContactForm();
    initializeFAQToggles();
    initializeExampleToggles();
    initializeLastUpdated();
    initializeTableOfContents();
    initializeAnimations();
});

/**
 * Navigation Functionality
 * Handles mobile menu toggle and scroll-based header hiding/showing
 */
function initializeNavigation() {
    const header = document.getElementById('header');
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    
    let lastScrollY = window.scrollY;
    let ticking = false;
    
    // Mobile menu toggle
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            navToggle.classList.toggle('active');
        });
        
        // Close mobile menu when clicking on links
        const navLinks = navMenu.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                navMenu.classList.remove('active');
                navToggle.classList.remove('active');
            });
        });
    }
    
    // Scroll-based header behavior
    function updateHeader() {
        const currentScrollY = window.scrollY;
        
        if (currentScrollY > 100) {
            if (currentScrollY > lastScrollY) {
                // Scrolling down - hide header
                header.classList.add('header-hidden');
            } else {
                // Scrolling up - show header
                header.classList.remove('header-hidden');
            }
        } else {
            // At top - always show header
            header.classList.remove('header-hidden');
        }
        
        lastScrollY = currentScrollY;
        ticking = false;
    }
    
    window.addEventListener('scroll', function() {
        if (!ticking) {
            requestAnimationFrame(updateHeader);
            ticking = true;
        }
    });
}

/**
 * Scroll Effects
 * Implements intersection observer for fade-in animations on scroll
 */
function initializeScrollEffects() {
    // Intersection Observer for scroll animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe elements that should animate on scroll
    const animatedElements = document.querySelectorAll(
        '.section-card, .template-card, .format-card, .practice-card, .example-card, .resource-card'
    );
    
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
        observer.observe(el);
    });
}

/**
 * Template Preview Generation
 * Creates interactive well-plate previews for each template type
 */
function initializeTemplatePreview() {
    const plateConfigs = {
        96: { rows: 8, cols: 12, rowLabels: 'ABCDEFGH' },
        48: { rows: 6, cols: 8, rowLabels: 'ABCDEF' },
        24: { rows: 4, cols: 6, rowLabels: 'ABCD' },
        12: { rows: 3, cols: 4, rowLabels: 'ABC' },
        6: { rows: 2, cols: 3, rowLabels: 'AB' }
    };
    
    // Generate preview grids for each plate type
    Object.keys(plateConfigs).forEach(plateType => {
        const preview = document.getElementById(`preview-${plateType}`);
        if (preview) {
            generatePlatePreview(preview, plateConfigs[plateType], plateType);
        }
    });
    
    // Initialize coordinate tooltip
    initializeCoordinateTooltip();
}

/**
 * Generate Plate Preview
 * Creates an interactive grid representation of a well plate
 */
function generatePlatePreview(container, config, plateType) {
    const grid = container.querySelector('.plate-grid');
    if (!grid) return;
    
    grid.innerHTML = ''; // Clear existing content
    
    for (let row = 0; row < config.rows; row++) {
        for (let col = 0; col < config.cols; col++) {
            const well = document.createElement('div');
            well.className = 'plate-well';
            well.dataset.coordinate = `${config.rowLabels[row]}${col + 1}`;
            well.dataset.plateType = plateType;
            
            // Add special styling for some wells to show examples
            if ((row === 0 && col < 3) || (row === config.rows - 1 && col >= config.cols - 2)) {
                well.style.backgroundColor = 'var(--color-accent)';
                well.style.color = 'white';
            }
            
            grid.appendChild(well);
        }
    }
}

/**
 * Coordinate Tooltip
 * Shows well coordinates when hovering over plate wells
 */
function initializeCoordinateTooltip() {
    const tooltip = document.getElementById('coordinate-tooltip');
    if (!tooltip) return;
    
    document.addEventListener('mouseover', function(e) {
        if (e.target.classList.contains('plate-well')) {
            const coordinate = e.target.dataset.coordinate;
            const plateType = e.target.dataset.plateType;
            
            tooltip.textContent = `${coordinate} (${plateType}-well)`;
            tooltip.style.left = e.pageX + 10 + 'px';
            tooltip.style.top = e.pageY - 30 + 'px';
            tooltip.classList.add('show');
        }
    });
    
    document.addEventListener('mouseout', function(e) {
        if (e.target.classList.contains('plate-well')) {
            tooltip.classList.remove('show');
        }
    });
    
    document.addEventListener('mousemove', function(e) {
        if (tooltip.classList.contains('show')) {
            tooltip.style.left = e.pageX + 10 + 'px';
            tooltip.style.top = e.pageY - 30 + 'px';
        }
    });
}

/**
 * Custom CSV Generator
 * Allows users to create custom plate templates with specified dimensions
 */
function initializeCSVGenerator() {
    const generateBtn = document.getElementById('generate-csv');
    const rowsInput = document.getElementById('custom-rows');
    const colsInput = document.getElementById('custom-cols');
    const preview = document.getElementById('custom-preview');
    
    if (!generateBtn || !rowsInput || !colsInput) return;
    
    // Generate preview when inputs change
    function updatePreview() {
        const rows = parseInt(rowsInput.value) || 8;
        const cols = parseInt(colsInput.value) || 12;
        
        if (rows > 0 && cols > 0 && rows <= 26 && cols <= 50) {
            generateCustomPreview(preview, rows, cols);
        }
    }
    
    rowsInput.addEventListener('input', updatePreview);
    colsInput.addEventListener('input', updatePreview);
    
    // Initial preview
    updatePreview();
    
    // Generate CSV button click handler
    generateBtn.addEventListener('click', function() {
        const rows = parseInt(rowsInput.value) || 8;
        const cols = parseInt(colsInput.value) || 12;
        
        if (rows > 0 && cols > 0 && rows <= 26 && cols <= 50) {
            generateAndDownloadCSV(rows, cols);
        } else {
            alert('Please enter valid dimensions (rows: 1-26, columns: 1-50)');
        }
    });
}

/**
 * Generate Custom Preview
 * Creates a preview of the custom plate dimensions
 */
function generateCustomPreview(container, rows, cols) {
    if (!container) return;
    
    container.innerHTML = `
        <h4>Preview: ${rows} rows × ${cols} columns</h4>
        <div class="plate-grid custom-grid" style="grid-template-columns: repeat(${Math.min(cols, 20)}, 12px); max-width: 300px; margin: 1rem auto;">
            ${generateWells(Math.min(rows, 10), Math.min(cols, 20))}
        </div>
        ${rows > 10 || cols > 20 ? '<p class="format-note">Preview shows maximum 10×20 wells</p>' : ''}
    `;
}

/**
 * Generate Wells HTML
 * Helper function to create well elements for preview
 */
function generateWells(rows, cols) {
    const rowLabels = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let html = '';
    
    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            html += `<div class="plate-well" data-coordinate="${rowLabels[row]}${col + 1}"></div>`;
        }
    }
    
    return html;
}

/**
 * Generate and Download CSV
 * Creates a CSV file client-side and triggers download
 */
function generateAndDownloadCSV(rows, cols) {
    const rowLabels = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let csvContent = '';
    
    // Header row with column numbers
    csvContent += ',';
    for (let col = 1; col <= cols; col++) {
        csvContent += col;
        if (col < cols) csvContent += ',';
    }
    csvContent += '\n';
    
    // Data rows
    for (let row = 0; row < rows; row++) {
        csvContent += rowLabels[row];
        for (let col = 0; col < cols; col++) {
            csvContent += ','; // Empty cell
        }
        csvContent += '\n';
    }
    
    // Create and trigger download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `custom-${rows}x${cols}-plate.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Show success message
    showNotification('CSV file downloaded successfully!');
}

/**
 * Contact Form Handling
 * Processes contact form submission and creates mailto link
 */
function initializeContactForm() {
    const contactForm = document.getElementById('contact-form');
    if (!contactForm) return;
    
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const formData = new FormData(contactForm);
        const name = formData.get('name');
        const email = formData.get('email');
        const subject = formData.get('subject');
        const message = formData.get('message');
        
        // Validate required fields
        if (!name || !email || !subject || !message) {
            showNotification('Please fill in all required fields.', 'error');
            return;
        }
        
        // Create mailto link with form data
        const emailSubject = encodeURIComponent(`[Bio Layout] ${subject}`);
        const emailBody = encodeURIComponent(
            `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`
        );
        
        const mailtoLink = `mailto:contact@biolayout.com?subject=${emailSubject}&body=${emailBody}`;
        
        // Try to open email client
        try {
            window.location.href = mailtoLink;
            showNotification('Opening your email client...', 'success');
            
            // Reset form after short delay
            setTimeout(() => {
                contactForm.reset();
            }, 1000);
        } catch (error) {
            showNotification('Please email us directly at contact@biolayout.com', 'info');
        }
    });
}

/**
 * FAQ Toggle Functionality
 * Handles expanding/collapsing FAQ answers
 */
function initializeFAQToggles() {
    const faqQuestions = document.querySelectorAll('.faq-question');
    
    faqQuestions.forEach(question => {
        question.addEventListener('click', function() {
            const answerId = question.getAttribute('onclick').match(/toggleFAQ\('(.+)'\)/)[1];
            toggleFAQ(answerId);
        });
    });
}

/**
 * Toggle FAQ Answer
 * Shows/hides FAQ answer content
 */
function toggleFAQ(faqId) {
    const answer = document.getElementById(faqId);
    const icon = answer.previousElementSibling.querySelector('.faq-icon');
    
    if (answer.classList.contains('expanded')) {
        answer.classList.remove('expanded');
        icon.style.transform = 'rotate(0deg)';
    } else {
        // Close other open FAQs
        document.querySelectorAll('.faq-answer.expanded').forEach(openAnswer => {
            openAnswer.classList.remove('expanded');
            openAnswer.previousElementSibling.querySelector('.faq-icon').style.transform = 'rotate(0deg)';
        });
        
        answer.classList.add('expanded');
        icon.style.transform = 'rotate(45deg)';
    }
}

/**
 * Example Toggle Functionality
 * Handles expanding/collapsing example content on lab notes page
 */
function initializeExampleToggles() {
    const exampleHeaders = document.querySelectorAll('.example-header');
    
    exampleHeaders.forEach(header => {
        header.addEventListener('click', function() {
            const content = header.nextElementSibling;
            const icon = header.querySelector('.expand-icon');
            
            if (content.classList.contains('expanded')) {
                content.classList.remove('expanded');
                icon.textContent = '+';
            } else {
                content.classList.add('expanded');
                icon.textContent = '−';
            }
        });
    });
}

/**
 * Toggle Example Content
 * Used by onclick handlers in lab notes examples
 */
function toggleExample(exampleId) {
    const content = document.getElementById(exampleId);
    const header = content.previousElementSibling;
    const icon = header.querySelector('.expand-icon');
    
    if (content.classList.contains('expanded')) {
        content.classList.remove('expanded');
        icon.textContent = '+';
    } else {
        content.classList.add('expanded');
        icon.textContent = '−';
    }
}

/**
 * Copy Example Text
 * Copies example lab note content to clipboard
 */
function copyExample(contentId) {
    const content = document.getElementById(contentId);
    if (!content) return;
    
    const text = content.textContent;
    
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(() => {
            showNotification('Example copied to clipboard!', 'success');
        }).catch(() => {
            fallbackCopyTextToClipboard(text);
        });
    } else {
        fallbackCopyTextToClipboard(text);
    }
}

/**
 * Fallback Copy to Clipboard
 * Alternative clipboard method for older browsers
 */
function fallbackCopyTextToClipboard(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.top = '0';
    textArea.style.left = '0';
    textArea.style.position = 'fixed';
    
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
        document.execCommand('copy');
        showNotification('Example copied to clipboard!', 'success');
    } catch (err) {
        showNotification('Please manually copy the text.', 'info');
    }
    
    document.body.removeChild(textArea);
}

/**
 * Copy to Clipboard (for code snippets)
 * General purpose clipboard function
 */
function copyToClipboard(elementId) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    const text = element.textContent;
    
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(() => {
            showNotification('Code copied to clipboard!', 'success');
        }).catch(() => {
            fallbackCopyTextToClipboard(text);
        });
    } else {
        fallbackCopyTextToClipboard(text);
    }
}

/**
 * Initialize Last Updated Date
 * Sets the current date in the accessibility note
 */
function initializeLastUpdated() {
    const lastUpdatedElement = document.getElementById('last-updated');
    if (lastUpdatedElement) {
        const now = new Date();
        const dateString = now.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        lastUpdatedElement.textContent = dateString;
    }
}

/**
 * Table of Contents Initialization
 * Creates smooth scrolling for TOC links
 */
function initializeTableOfContents() {
    const tocLinks = document.querySelectorAll('.toc a[href^="#"]');
    
    tocLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                const headerHeight = document.querySelector('.header').offsetHeight;
                const targetPosition = targetElement.offsetTop - headerHeight - 20;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

/**
 * Initialize General Animations
 * Sets up various animation triggers and effects
 */
function initializeAnimations() {
    // Stagger animation for grid items
    const grids = document.querySelectorAll('.templates-grid, .formats-grid, .practices-grid');
    
    grids.forEach(grid => {
        const items = grid.children;
        Array.from(items).forEach((item, index) => {
            item.style.animationDelay = `${index * 0.1}s`;
        });
    });
    
    // Parallax effect for hero section (if exists)
    const hero = document.querySelector('.hero');
    if (hero) {
        window.addEventListener('scroll', function() {
            const scrolled = window.pageYOffset;
            const rate = scrolled * -0.5;
            hero.style.transform = `translateY(${rate}px)`;
        });
    }
}

/**
 * Show Notification
 * Displays temporary notification messages to user
 */
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Style the notification
    Object.assign(notification.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        padding: '12px 24px',
        borderRadius: '8px',
        color: 'white',
        fontWeight: '500',
        zIndex: '9999',
        opacity: '0',
        transform: 'translateY(-20px)',
        transition: 'all 0.3s ease-out',
        maxWidth: '300px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
    });
    
    // Set background color based on type
    const colors = {
        success: '#10b981',
        error: '#ef4444',
        warning: '#f59e0b',
        info: '#3b82f6'
    };
    notification.style.backgroundColor = colors[type] || colors.info;
    
    // Add to DOM and animate in
    document.body.appendChild(notification);
    
    // Trigger animation
    requestAnimationFrame(() => {
        notification.style.opacity = '1';
        notification.style.transform = 'translateY(0)';
    });
    
    // Auto-remove after 3 seconds
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateY(-20px)';
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

/**
 * Utility Functions
 */

// Debounce function for performance optimization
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

// Throttle function for scroll events
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Check if element is in viewport
function isInViewport(element) {
    const rect = element.getBoundingClientRect();
    return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
}

// Smooth scroll polyfill for older browsers
if (!('scrollBehavior' in document.documentElement.style)) {
    // Polyfill for smooth scrolling
    const smoothScrollPolyfill = function(target) {
        const start = window.pageYOffset;
        const distance = target - start;
        const duration = Math.min(Math.abs(distance) / 2, 500);
        let timeStart = null;
        
        function animation(timeNow) {
            if (timeStart === null) timeStart = timeNow;
            const timeElapsed = timeNow - timeStart;
            const progress = Math.min(timeElapsed / duration, 1);
            
            window.scrollTo(0, start + distance * easeInOutCubic(progress));
            
            if (timeElapsed < duration) {
                requestAnimationFrame(animation);
            }
        }
        
        function easeInOutCubic(t) {
            return t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1;
        }
        
        requestAnimationFrame(animation);
    };
    
    // Override smooth scroll behavior
    const originalScrollTo = window.scrollTo;
    window.scrollTo = function(options) {
        if (typeof options === 'object' && options.behavior === 'smooth') {
            smoothScrollPolyfill(options.top);
        } else {
            originalScrollTo.apply(this, arguments);
        }
    };
}