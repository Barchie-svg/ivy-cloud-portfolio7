/* ==========================================================
   Ivy Barchebo — Portfolio JavaScript
   Handles navigation, scroll animations, contact form
   with backend integration, and interactive features.
   ========================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // ========== CONFIGURATION ==========
    // Change this URL to your deployed backend (e.g. https://your-app.onrender.com)
    // During local development, use http://localhost:3000
    const API_BASE_URL = 'http://localhost:3000';


    // ========== ELEMENTS ==========
    const navbar      = document.getElementById('navbar');
    const navToggle   = document.getElementById('navToggle');
    const navMenu     = document.getElementById('navMenu');
    const navLinks    = document.querySelectorAll('.nav-link');
    const backToTop   = document.getElementById('backToTop');
    const contactForm = document.getElementById('contactForm');
    const submitBtn   = document.getElementById('submitBtn');


    // ========== MOBILE NAVIGATION TOGGLE ==========
    navToggle.addEventListener('click', () => {
        navToggle.classList.toggle('active');
        navMenu.classList.toggle('open');
    });

    // Close mobile menu when a link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navToggle.classList.remove('active');
            navMenu.classList.remove('open');
        });
    });


    // ========== NAVBAR SCROLL EFFECT ==========
    function handleNavbarScroll() {
        if (window.scrollY > 80) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    }


    // ========== ACTIVE NAV LINK HIGHLIGHTING ==========
    const sections = document.querySelectorAll('section[id]');

    function highlightActiveNavLink() {
        const scrollPosition = window.scrollY + 120;

        sections.forEach(section => {
            const sectionTop    = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId     = section.getAttribute('id');

            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }


    // ========== BACK TO TOP BUTTON ==========
    function handleBackToTop() {
        if (window.scrollY > 500) {
            backToTop.classList.add('visible');
        } else {
            backToTop.classList.remove('visible');
        }
    }

    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });


    // ========== SCROLL ANIMATIONS ==========
    const animatedElements = document.querySelectorAll('.animate-on-scroll');

    function handleScrollAnimations() {
        const triggerBottom = window.innerHeight * 0.88;

        animatedElements.forEach(el => {
            const elementTop = el.getBoundingClientRect().top;

            if (elementTop < triggerBottom) {
                el.classList.add('visible');
            }
        });
    }


    // ========== COMBINED SCROLL HANDLER ==========
    let ticking = false;

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                handleNavbarScroll();
                highlightActiveNavLink();
                handleBackToTop();
                handleScrollAnimations();
                ticking = false;
            });
            ticking = true;
        }
    });

    // Run once on load
    handleScrollAnimations();
    handleNavbarScroll();


    // ========== SMOOTH SCROLL FOR ANCHOR LINKS ==========
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });


    // ==========================================================
    //  CONTACT FORM — Validation & Backend Submission
    // ==========================================================

    if (!contactForm) return;

    // Field references
    const fields = {
        name:    { input: document.getElementById('name'),    error: document.getElementById('nameError') },
        email:   { input: document.getElementById('email'),   error: document.getElementById('emailError') },
        subject: { input: document.getElementById('subject'), error: document.getElementById('subjectError') },
        message: { input: document.getElementById('message'), error: document.getElementById('messageError') },
    };

    // --- Validation rules ---
    const validators = {
        name(value) {
            if (!value.trim()) return 'Name is required.';
            if (value.trim().length < 2) return 'Name must be at least 2 characters.';
            if (value.trim().length > 100) return 'Name must be under 100 characters.';
            return '';
        },
        email(value) {
            if (!value.trim()) return 'Email is required.';
            // Simple but effective email pattern
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value.trim())) return 'Please enter a valid email address.';
            return '';
        },
        subject(value) {
            if (!value.trim()) return 'Subject is required.';
            if (value.trim().length < 2) return 'Subject must be at least 2 characters.';
            if (value.trim().length > 200) return 'Subject must be under 200 characters.';
            return '';
        },
        message(value) {
            if (!value.trim()) return 'Message is required.';
            if (value.trim().length < 10) return 'Message must be at least 10 characters.';
            if (value.trim().length > 5000) return 'Message must be under 5000 characters.';
            return '';
        },
    };

    // --- Show / clear field errors ---
    function showFieldError(fieldName, message) {
        const { input, error } = fields[fieldName];
        error.textContent = message;
        input.classList.add('input-error');
        input.classList.remove('input-success');
    }

    function clearFieldError(fieldName) {
        const { input, error } = fields[fieldName];
        error.textContent = '';
        input.classList.remove('input-error');
        if (input.value.trim()) {
            input.classList.add('input-success');
        } else {
            input.classList.remove('input-success');
        }
    }

    // --- Real-time validation on blur ---
    Object.keys(fields).forEach(fieldName => {
        fields[fieldName].input.addEventListener('blur', () => {
            const errorMsg = validators[fieldName](fields[fieldName].input.value);
            if (errorMsg) {
                showFieldError(fieldName, errorMsg);
            } else {
                clearFieldError(fieldName);
            }
        });

        // Clear error styling as user types
        fields[fieldName].input.addEventListener('input', () => {
            if (fields[fieldName].input.classList.contains('input-error')) {
                const errorMsg = validators[fieldName](fields[fieldName].input.value);
                if (!errorMsg) clearFieldError(fieldName);
            }
        });
    });

    // --- Validate all fields at once ---
    function validateAll() {
        let isValid = true;

        Object.keys(fields).forEach(fieldName => {
            const errorMsg = validators[fieldName](fields[fieldName].input.value);
            if (errorMsg) {
                showFieldError(fieldName, errorMsg);
                isValid = false;
            } else {
                clearFieldError(fieldName);
            }
        });

        return isValid;
    }

    // --- Toggle loading state on submit button ---
    function setLoading(loading) {
        const btnText    = submitBtn.querySelector('.btn-text');
        const btnLoading = submitBtn.querySelector('.btn-loading');

        submitBtn.disabled       = loading;
        btnText.style.display    = loading ? 'none'   : 'inline';
        btnLoading.style.display = loading ? 'inline'  : 'none';
    }

    // --- Show form-level result message ---
    function showFormMessage(text, type) {
        // Remove any existing message
        const existing = contactForm.querySelector('.form-message');
        if (existing) existing.remove();

        const messageDiv = document.createElement('div');
        messageDiv.className = `form-message`;
        messageDiv.textContent = text;

        Object.assign(messageDiv.style, {
            padding:      '14px 18px',
            borderRadius: '6px',
            fontSize:     '0.88rem',
            marginTop:    '16px',
            lineHeight:   '1.6',
        });

        if (type === 'success') {
            messageDiv.style.background = 'rgba(16, 185, 129, 0.1)';
            messageDiv.style.border     = '1px solid rgba(16, 185, 129, 0.25)';
            messageDiv.style.color      = '#10b981';
        } else {
            messageDiv.style.background = 'rgba(239, 68, 68, 0.1)';
            messageDiv.style.border     = '1px solid rgba(239, 68, 68, 0.25)';
            messageDiv.style.color      = '#ef4444';
        }

        contactForm.appendChild(messageDiv);

        // Auto-remove after 10 seconds
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.style.opacity    = '0';
                messageDiv.style.transition = 'opacity 0.3s ease';
                setTimeout(() => messageDiv.remove(), 300);
            }
        }, 10000);
    }


    // --- Form submission ---
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Remove previous message
        const prevMsg = contactForm.querySelector('.form-message');
        if (prevMsg) prevMsg.remove();

        // Client-side validation
        if (!validateAll()) return;

        // Check honeypot (bot trap)
        const honeypot = document.getElementById('website');
        if (honeypot && honeypot.value) {
            // Silently reject — looks like a bot filled it in
            showFormMessage('Thank you! Your message has been sent.', 'success');
            contactForm.reset();
            return;
        }

        setLoading(true);

        // Build payload
        const payload = {
            name:    fields.name.input.value.trim(),
            email:   fields.email.input.value.trim(),
            subject: fields.subject.input.value.trim(),
            message: fields.message.input.value.trim(),
        };

        try {
            const response = await fetch(`${API_BASE_URL}/api/contact`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            const data = await response.json();

            if (response.ok) {
                showFormMessage(
                    data.message || 'Thank you! Your message has been sent successfully.',
                    'success'
                );
                contactForm.reset();
                // Clear all success styling
                Object.keys(fields).forEach(f => {
                    fields[f].input.classList.remove('input-success');
                });
            } else if (response.status === 429) {
                showFormMessage(
                    data.error || 'Too many requests. Please wait a minute and try again.',
                    'error'
                );
            } else if (response.status === 422 && data.errors) {
                // Server-side validation errors
                data.errors.forEach(err => {
                    if (fields[err.field]) {
                        showFieldError(err.field, err.message);
                    }
                });
                showFormMessage('Please fix the errors above and try again.', 'error');
            } else {
                showFormMessage(
                    data.error || 'Something went wrong. Please try again later.',
                    'error'
                );
            }
        } catch (error) {
            console.error('Contact form error:', error);
            showFormMessage(
                'Could not reach the server. Please check your connection or try again later.',
                'error'
            );
        } finally {
            setLoading(false);
        }
    });

});
