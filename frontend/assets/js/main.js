/**
 * Vita Municipal Corporation - Smart Portal
 * Main JavaScript File
 * Handles: Language switching, Form validation, Notice loading, Modals
 */

// ===== Language Management =====
let currentLanguage = localStorage.getItem('preferredLanguage') || 'en';

/**
 * Initialize language on page load
 */
function initLanguage() {
    // Set initial language
    setLanguage(currentLanguage);
    
    // Add event listener to language toggle button
    const langToggle = document.getElementById('langToggle');
    if (langToggle) {
        langToggle.addEventListener('click', toggleLanguage);
    }
}

/**
 * Toggle between English and Marathi
 */
function toggleLanguage() {
    currentLanguage = currentLanguage === 'en' ? 'mr' : 'en';
    setLanguage(currentLanguage);
    localStorage.setItem('preferredLanguage', currentLanguage);
}

/**
 * Set language for the entire page
 * @param {string} lang - Language code ('en' or 'mr')
 */
function setLanguage(lang) {
    currentLanguage = lang;
    document.documentElement.setAttribute('lang', lang);
    document.body.setAttribute('lang', lang);
    
    // Update all elements with data-en and data-mr attributes
    const elements = document.querySelectorAll('[data-en], [data-mr]');
    elements.forEach(element => {
        const text = lang === 'en' ? element.getAttribute('data-en') : element.getAttribute('data-mr');
        if (text) {
            // Handle HTML content
            if (text.includes('&copy;') || text.includes('<')) {
                element.innerHTML = text;
            } else {
                element.textContent = text;
            }
        }
    });
    
    // Update placeholders
    const placeholders = document.querySelectorAll('[data-en-placeholder], [data-mr-placeholder]');
    placeholders.forEach(element => {
        const placeholder = lang === 'en' 
            ? element.getAttribute('data-en-placeholder') 
            : element.getAttribute('data-mr-placeholder');
        if (placeholder) {
            element.setAttribute('placeholder', placeholder);
        }
    });
    
    // Update language toggle button text
    const langText = document.getElementById('langText');
    if (langText) {
        langText.textContent = lang === 'en' ? 'Marathi' : 'English';
    }
    
    // Update select options
    updateSelectOptions(lang);
}

/**
 * Update select option texts based on language
 * @param {string} lang - Language code
 */
function updateSelectOptions(lang) {
    const selects = document.querySelectorAll('select option[data-en], select option[data-mr]');
    selects.forEach(option => {
        const text = lang === 'en' ? option.getAttribute('data-en') : option.getAttribute('data-mr');
        if (text) {
            option.textContent = text;
        }
    });
}

// ===== Notice Board Management =====

/**
 * Load notices from JSON file
 */
async function loadNotices() {
    try {
        const response = await fetch('../assets/data/notices.json');
        if (!response.ok) {
            throw new Error('Failed to load notices');
        }
        const data = await response.json();
        displayNotices(data.notices);
    } catch (error) {
        console.error('Error loading notices:', error);
        displayNoticesError();
    }
}

/**
 * Display notices on the page
 * @param {Array} notices - Array of notice objects
 */
function displayNotices(notices) {
    const container = document.getElementById('noticesContainer');
    const pageContainer = document.getElementById('noticesPageContainer');
    const targetContainer = container || pageContainer;
    
    if (!targetContainer) return;
    
    // Clear loading spinner
    targetContainer.innerHTML = '';
    
    if (!notices || notices.length === 0) {
        targetContainer.innerHTML = '<div class="alert alert-info text-center" role="alert">No notices available at this time.</div>';
        return;
    }
    
    // Limit to 5 notices on homepage
    const noticesToShow = container ? notices.slice(0, 5) : notices;
    
    noticesToShow.forEach(notice => {
        const noticeElement = createNoticeElement(notice);
        targetContainer.appendChild(noticeElement);
    });
}

/**
 * Create a notice element
 * @param {Object} notice - Notice object
 * @returns {HTMLElement} Notice element
 */
function createNoticeElement(notice) {
    const div = document.createElement('div');
    div.className = 'notice-item';
    
    const category = getCategoryLabel(notice.category);
    const date = formatDate(notice.date);
    
    div.innerHTML = `
        <div class="notice-category">${category}</div>
        <h3 class="notice-title">${notice.title}</h3>
        <div class="notice-date">
            <i class="fas fa-calendar-alt me-2"></i>${date}
        </div>
        <p class="notice-description">${notice.description}</p>
    `;
    
    return div;
}

/**
 * Get category label based on current language
 * @param {string} category - Category code
 * @returns {string} Category label
 */
function getCategoryLabel(category) {
    const categories = {
        'public': { en: 'Public Notice', mr: 'सार्वजनिक सूचना' },
        'tender': { en: 'Tender', mr: 'निविदा' },
        'circular': { en: 'Circular', mr: 'परिपत्रक' },
        'press': { en: 'Press Release', mr: 'प्रेस विज्ञप्ती' }
    };
    
    const label = categories[category] || { en: 'Notice', mr: 'सूचना' };
    return currentLanguage === 'en' ? label.en : label.mr;
}

/**
 * Format date for display
 * @param {string} dateString - Date string
 * @returns {string} Formatted date
 */
function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString(currentLanguage === 'en' ? 'en-IN' : 'mr-IN', options);
}

/**
 * Display error message when notices fail to load
 */
function displayNoticesError() {
    const container = document.getElementById('noticesContainer') || document.getElementById('noticesPageContainer');
    if (container) {
        container.innerHTML = '<div class="alert alert-info text-center" role="alert">Unable to load notices. Please try again later.</div>';
    }
}

// ===== Notice Page Search and Filter =====

/**
 * Initialize notice page search and filter
 */
function initNoticePageFeatures() {
    const searchInput = document.getElementById('searchNotices');
    const filterSelect = document.getElementById('filterCategory');
    
    if (searchInput) {
        searchInput.addEventListener('input', handleNoticeSearch);
    }
    
    if (filterSelect) {
        filterSelect.addEventListener('change', handleNoticeFilter);
    }
}

/**
 * Handle notice search
 */
async function handleNoticeSearch() {
    const searchTerm = document.getElementById('searchNotices').value.toLowerCase();
    await filterAndDisplayNotices(searchTerm);
}

/**
 * Handle notice filter by category
 */
async function handleNoticeFilter() {
    const category = document.getElementById('filterCategory').value;
    await filterAndDisplayNotices(null, category);
}

/**
 * Filter and display notices based on search and category
 * @param {string} searchTerm - Search term
 * @param {string} category - Category filter
 */
async function filterAndDisplayNotices(searchTerm = null, category = 'all') {
    try {
        const response = await fetch('../assets/data/notices.json');
        if (!response.ok) {
            throw new Error('Failed to load notices');
        }
        const data = await response.json();
        let filteredNotices = data.notices;
        
        // Filter by category
        if (category !== 'all') {
            filteredNotices = filteredNotices.filter(notice => notice.category === category);
        }
        
        // Filter by search term
        if (searchTerm) {
            filteredNotices = filteredNotices.filter(notice => {
                const title = notice.title.toLowerCase();
                const description = notice.description.toLowerCase();
                return title.includes(searchTerm) || description.includes(searchTerm);
            });
        }
        
        // Display filtered notices
        const container = document.getElementById('noticesPageContainer');
        if (!container) return;
        
        container.innerHTML = '';
        
        if (filteredNotices.length === 0) {
            document.getElementById('noResults').style.display = 'block';
        } else {
            document.getElementById('noResults').style.display = 'none';
            filteredNotices.forEach(notice => {
                const noticeElement = createNoticeElement(notice);
                container.appendChild(noticeElement);
            });
        }
    } catch (error) {
        console.error('Error filtering notices:', error);
        displayNoticesError();
    }
}

// ===== Complaint Form Validation =====

/**
 * Initialize complaint form validation
 */
function initComplaintForm() {
    const form = document.getElementById('complaintForm');
    if (!form) return;
    
    form.addEventListener('submit', handleComplaintSubmit);
    
    // Real-time validation
    const inputs = form.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        input.addEventListener('blur', validateField);
        input.addEventListener('input', clearFieldError);
    });
    
    // File size validation
    const fileInput = document.getElementById('complaintPhoto');
    if (fileInput) {
        fileInput.addEventListener('change', validateFileSize);
    }
}

/**
 * Handle form submission
 * @param {Event} event - Form submit event
 */
function handleComplaintSubmit(event) {
    event.preventDefault();
    event.stopPropagation();

    const form = event.target;

    // Validate all fields
    let isValid = true;
    const requiredFields = form.querySelectorAll('[required]');

    requiredFields.forEach(field => {
        if (!validateField({ target: field })) {
            isValid = false;
        }
    });

    // Validate email if provided
    const emailField = document.getElementById('email');
    if (emailField && emailField.value) {
        if (!validateEmail(emailField.value)) {
            emailField.classList.add('is-invalid');
            isValid = false;
        }
    }

    // Validate mobile number
    const mobileField = document.getElementById('mobile');
    if (mobileField && !validateMobile(mobileField.value)) {
        mobileField.classList.add('is-invalid');
        isValid = false;
    }

    if (!isValid) {
        form.classList.add('was-validated');
        return;
    }

    // Build FormData mapping to backend-friendly field names
    const payload = new FormData();
    payload.append('title', document.getElementById('complaintTitle').value.trim());
    payload.append('description', document.getElementById('complaintDescription').value.trim());
    payload.append('category', document.getElementById('category').value);
    payload.append('location', document.getElementById('location').value.trim());
    payload.append('ward', document.getElementById('ward').value.trim());
    payload.append('priority', document.getElementById('priority').value || 'medium');

    const files = document.getElementById('complaintPhoto').files;
    for (let i = 0; i < files.length; i++) {
        payload.append('attachments', files[i]);
    }

    // UI: disable submit and show loading
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnHtml = submitBtn ? submitBtn.innerHTML : null;
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Submitting...';
    }

    // Clear previous alerts
    const existingAlert = document.getElementById('formAlert');
    if (existingAlert) existingAlert.remove();

    // Submit to backend via FrontendAPI if available
    (async () => {
        try {
            if (!window.FrontendAPI || !window.FrontendAPI.submitComplaint) throw new Error('api_unavailable');
            const res = await window.FrontendAPI.submitComplaint(payload);
            if (res && res.ok) {
                // Prefer backend complaint id if returned
                let cid = '';
                if (res.data) {
                    // common shapes: { data: { complaint: { id: '...' } } } or { complaint: { id: '...' } }
                    if (res.data.data && res.data.data.complaint && res.data.data.complaint.id) cid = res.data.data.complaint.id;
                    else if (res.data.complaint && res.data.complaint.id) cid = res.data.complaint.id;
                    else if (res.data.id) cid = res.data.id;
                }
                if (!cid) cid = generateComplaintId();
                document.getElementById('complaintId').textContent = cid;
                document.getElementById('successMessage').style.display = 'block';
                form.reset();
                form.classList.remove('was-validated');
                document.getElementById('successMessage').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            } else {
                // show user-friendly error
                let msg = 'Failed to submit complaint. Please try again later.';
                if (res && res.data && res.data.message) msg = res.data.message;
                if (res && res.error === 'timeout') msg = 'Request timed out. Please check your network and try again.';
                showFormAlert(msg, 'danger');
            }
        } catch (err) {
            showFormAlert('Unable to submit complaint right now. Please try later.', 'danger');
            console.error('Complaint submission error:', err);
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnHtml;
            }
        }
    })();
}

/**
 * Validate individual field
 * @param {Event} event - Input event
 * @returns {boolean} Is valid
 */
function validateField(event) {
    const field = event.target;
    const value = field.value.trim();
    
    // Clear previous errors
    field.classList.remove('is-invalid');
    
    // Check required fields
    if (field.hasAttribute('required') && !value) {
        field.classList.add('is-invalid');
        return false;
    }
    
    // Validate email
    if (field.type === 'email' && value && !validateEmail(value)) {
        field.classList.add('is-invalid');
        return false;
    }
    
    // Validate mobile
    if (field.type === 'tel' && value && !validateMobile(value)) {
        field.classList.add('is-invalid');
        return false;
    }
    
    return true;
}

/**
 * Clear field error on input
 * @param {Event} event - Input event
 */
function clearFieldError(event) {
    const field = event.target;
    field.classList.remove('is-invalid');
}

/**
 * Validate email format
 * @param {string} email - Email address
 * @returns {boolean} Is valid
 */
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Validate mobile number (10 digits)
 * @param {string} mobile - Mobile number
 * @returns {boolean} Is valid
 */
function validateMobile(mobile) {
    const mobileRegex = /^[0-9]{10}$/;
    return mobileRegex.test(mobile);
}

/**
 * Validate file size (max 5MB)
 * @param {Event} event - File input change event
 */
function validateFileSize(event) {
    const fileInput = event.target;
    const file = fileInput.files[0];
    
    if (file) {
        const maxSize = 5 * 1024 * 1024; // 5MB in bytes
        if (file.size > maxSize) {
            fileInput.classList.add('is-invalid');
            fileInput.setCustomValidity('File size must be less than 5MB');
            fileInput.reportValidity();
        } else {
            fileInput.classList.remove('is-invalid');
            fileInput.setCustomValidity('');
        }
    }
}

/**
 * Generate unique complaint ID
 * @returns {string} Complaint ID
 */
function generateComplaintId() {
    const prefix = 'VMC';
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `${prefix}-${timestamp}-${random}`;
}

/**
 * Show success message after complaint submission
 * @param {string} complaintId - Generated complaint ID
 */
function showComplaintSuccess(complaintId) {
    const successMessage = document.getElementById('successMessage');
    const complaintIdElement = document.getElementById('complaintId');
    
    if (successMessage && complaintIdElement) {
        complaintIdElement.textContent = complaintId;
        successMessage.style.display = 'block';
        
        // Hide after 10 seconds
        setTimeout(() => {
            successMessage.style.display = 'none';
        }, 10000);
    }
}

/**
 * Show a form-level alert message above the complaint form
 * @param {string} message
 * @param {'success'|'danger'|'warning'|'info'} type
 */
function showFormAlert(message, type = 'info') {
    const form = document.getElementById('complaintForm');
    if (!form) return;
    // remove existing
    const existing = document.getElementById('formAlert');
    if (existing) existing.remove();
    const alert = document.createElement('div');
    alert.id = 'formAlert';
    alert.className = `alert alert-${type} mt-3`;
    alert.setAttribute('role', 'alert');
    alert.textContent = message;
    // insert before the form
    form.parentNode.insertBefore(alert, form);
}

// ===== Service Forms Handling =====

/**
 * Initialize all service forms on the services page
 */
function initServiceForms() {
    const forms = document.querySelectorAll('.service-form');
    if (!forms || forms.length === 0) return;

    forms.forEach(form => {
        form.addEventListener('submit', handleServiceSubmit);

        // Attach field validation like complaint form
        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('blur', validateField);
            input.addEventListener('input', clearFieldError);
        });

        const fileInput = form.querySelector('input[type="file"]');
        if (fileInput) {
            fileInput.addEventListener('change', validateFileSize);
        }
    });
}

/**
 * Handle service form submission (client-side only)
 * @param {Event} event
 */
function handleServiceSubmit(event) {
    event.preventDefault();
    event.stopPropagation();

    const form = event.target;
    let isValid = true;
    const requiredFields = form.querySelectorAll('[required]');

    requiredFields.forEach(field => {
        if (!validateField({ target: field })) {
            isValid = false;
        }
    });

    if (!isValid) {
        form.classList.add('was-validated');
        return;
    }

    // Create a simple application/reference ID
    const applicationId = generateApplicationId();

    // Show success block inside the form
    showServiceSuccess(form, applicationId);

    // Reset form UI
    form.reset();
    form.classList.remove('was-validated');
}

/**
 * Generate a short application ID
 * @returns {string}
 */
function generateApplicationId() {
    const prefix = 'APP';
    const ts = Date.now().toString();
    const short = ts.slice(-6);
    const rand = Math.floor(Math.random() * 900 + 100);
    return `${prefix}-${short}-${rand}`;
}

/**
 * Display success message for a service form
 * @param {HTMLFormElement} form
 * @param {string} applicationId
 */
function showServiceSuccess(form, applicationId) {
    const success = form.querySelector('.service-success');
    if (!success) return;
    const idEl = success.querySelector('.application-id');
    if (idEl) idEl.textContent = applicationId;
    success.style.display = 'block';
    // Hide after 10s
    setTimeout(() => {
        success.style.display = 'none';
    }, 10000);
}

// ===== Image Modal =====

/**
 * Open image modal with specified image
 * @param {string} imageSrc - Image source URL
 * @param {string} imageTitle - Image title
 */
function openImageModal(imageSrc, imageTitle) {
    const modalImage = document.getElementById('modalImage');
    const modalTitle = document.getElementById('imageModalLabel');
    
    if (modalImage) {
        modalImage.src = imageSrc;
        modalImage.alt = imageTitle;
    }
    
    if (modalTitle) {
        modalTitle.textContent = imageTitle;
    }
}

// ===== Smooth Scrolling =====

/**
 * Initialize smooth scrolling for anchor links
 */
function initSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href !== '#' && href.length > 1) {
                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    });
}

// ===== Page Initialization =====

/**
 * Initialize all features when DOM is loaded
 */
document.addEventListener('DOMContentLoaded', function() {
    // Initialize language
    initLanguage();
    
    // Load notices if on homepage or notices page
    if (document.getElementById('noticesContainer') || document.getElementById('noticesPageContainer')) {
        loadNotices();
    }
    
    // Initialize notice page features
    if (document.getElementById('noticesPageContainer')) {
        initNoticePageFeatures();
    }
    
    // Initialize complaint form
    if (document.getElementById('complaintForm')) {
        initComplaintForm();
    }

    // Initialize service forms if present
    if (document.querySelectorAll && document.querySelectorAll('.service-form').length) {
        initServiceForms();
    }
    
    // Initialize smooth scrolling
    initSmoothScrolling();
    
    // Update language when it changes (for dynamic content)
    const observer = new MutationObserver(() => {
        if (document.getElementById('noticesContainer') || document.getElementById('noticesPageContainer')) {
            loadNotices();
        }
    });
    
    observer.observe(document.body, {
        attributes: true,
        attributeFilter: ['lang']
    });
});

// ===== Utility Functions =====

/**
 * Debounce function to limit function calls
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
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

// Apply debounce to search
const debouncedSearch = debounce(handleNoticeSearch, 300);
if (document.getElementById('searchNotices')) {
    document.getElementById('searchNotices').addEventListener('input', debouncedSearch);
}




