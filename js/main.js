/**
 * CAROLINA MENDEZ COACHING
 * JavaScript Principal
 * Versión: 1.0.0
 */

(function() {
    'use strict';

    // ============================================
    // CONFIGURACIÓN
    // ============================================
    const CONFIG = {
        selectors: {
            navbar: '#navbar',
            hamburger: '#hamburger',
            mobileMenu: '#mobile-menu',
            navLinks: '.nav-link, .nav-mobile-link',
            contactForm: '#contactForm',
            toast: '#toast',
            toastMessage: '#toastMessage',
            testimonialsTrack: '.testimonials-track',
            navDots: '.nav-dots .dot',
            prevBtn: '.nav-btn.prev',
            nextBtn: '.nav-btn.next'
        },
        classes: {
            active: 'active',
            scrolled: 'scrolled',
            loading: 'loading',
            error: 'error',
            aosAnimate: 'aos-animate'
        },
        scroll: {
            throttle: 16
        }
    };

    // ============================================
    // UTILIDADES
    // ============================================
    const utils = {
        throttle: function(func, limit) {
            let inThrottle;
            return function(...args) {
                if (!inThrottle) {
                    func.apply(this, args);
                    inThrottle = true;
                    setTimeout(() => inThrottle = false, limit);
                }
            };
        },

        debounce: function(func, wait) {
            let timeout;
            return function(...args) {
                clearTimeout(timeout);
                timeout = setTimeout(() => func.apply(this, args), wait);
            };
        },

        scrollTo: function(target, offset = 80) {
            const element = typeof target === 'string' ? document.querySelector(target) : target;
            if (!element) return;
            
            const elementPosition = element.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - offset;
            
            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        },

        isValidEmail: function(email) {
            const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return re.test(email);
        }
    };

    // ============================================
    // NAVBAR
    // ============================================
    const navbar = {
        element: null,
        hamburger: null,
        mobileMenu: null,
        isOpen: false,

        init: function() {
            this.element = document.querySelector(CONFIG.selectors.navbar);
            this.hamburger = document.querySelector(CONFIG.selectors.hamburger);
            this.mobileMenu = document.querySelector(CONFIG.selectors.mobileMenu);
            
            if (!this.element) return;
            
            this.bindEvents();
            this.handleScroll();
        },

        bindEvents: function() {
            window.addEventListener('scroll', utils.throttle(() => {
                this.handleScroll();
            }, CONFIG.scroll.throttle));

            if (this.hamburger) {
                this.hamburger.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.toggleMobileMenu();
                });
            }

            document.addEventListener('click', (e) => {
                if (this.isOpen && !this.mobileMenu.contains(e.target) && !this.hamburger.contains(e.target)) {
                    this.closeMobileMenu();
                }
            });

            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && this.isOpen) {
                    this.closeMobileMenu();
                }
            });
        },

        handleScroll: function() {
            if (window.scrollY > 50) {
                this.element.classList.add(CONFIG.classes.scrolled);
            } else {
                this.element.classList.remove(CONFIG.classes.scrolled);
            }
        },

        toggleMobileMenu: function() {
            if (this.isOpen) {
                this.closeMobileMenu();
            } else {
                this.openMobileMenu();
            }
        },

        openMobileMenu: function() {
            this.isOpen = true;
            this.hamburger.classList.add(CONFIG.classes.active);
            this.hamburger.setAttribute('aria-expanded', 'true');
            this.mobileMenu.classList.add(CONFIG.classes.active);
            this.mobileMenu.removeAttribute('hidden');
            document.body.style.overflow = 'hidden';
        },

        closeMobileMenu: function() {
            this.isOpen = false;
            this.hamburger.classList.remove(CONFIG.classes.active);
            this.hamburger.setAttribute('aria-expanded', 'false');
            this.mobileMenu.classList.remove(CONFIG.classes.active);
            setTimeout(() => {
                this.mobileMenu.setAttribute('hidden', '');
            }, 300);
            document.body.style.overflow = '';
        }
    };

    // ============================================
    // NAVEGACIÓN SUAVE
    // ============================================
    const smoothNavigation = {
        init: function() {
            const links = document.querySelectorAll(CONFIG.selectors.navLinks);
            
            links.forEach(link => {
                link.addEventListener('click', (e) => {
                    const href = link.getAttribute('href');
                    
                    if (href && href.startsWith('#')) {
                        e.preventDefault();
                        const target = document.querySelector(href);
                        
                        if (target) {
                            if (navbar.isOpen) {
                                navbar.closeMobileMenu();
                            }
                            
                            utils.scrollTo(target);
                            this.updateActiveLink(link);
                        }
                    }
                });
            });
        },

        updateActiveLink: function(activeLink) {
            document.querySelectorAll(CONFIG.selectors.navLinks).forEach(link => {
                link.classList.remove(CONFIG.classes.active);
            });
            activeLink.classList.add(CONFIG.classes.active);
        }
    };

    // ============================================
    // TESTIMONIALS SLIDER
    // ============================================
    const testimonialsSlider = {
        track: null,
        dots: null,
        prevBtn: null,
        nextBtn: null,
        currentIndex: 0,
        cardCount: 0,

        init: function() {
            this.track = document.querySelector(CONFIG.selectors.testimonialsTrack);
            this.dots = document.querySelectorAll(CONFIG.selectors.navDots);
            this.prevBtn = document.querySelector(CONFIG.selectors.prevBtn);
            this.nextBtn = document.querySelector(CONFIG.selectors.nextBtn);
            
            if (!this.track) return;
            
            this.cardCount = this.track.children.length;
            this.bindEvents();
        },

        bindEvents: function() {
            if (this.prevBtn) {
                this.prevBtn.addEventListener('click', () => this.prev());
            }
            
            if (this.nextBtn) {
                this.nextBtn.addEventListener('click', () => this.next());
            }
            
            this.dots.forEach((dot, index) => {
                dot.addEventListener('click', () => this.goTo(index));
            });

            // Auto-scroll
            setInterval(() => {
                this.next();
            }, 5000);
        },

        goTo: function(index) {
            this.currentIndex = index;
            this.updateSlider();
        },

        prev: function() {
            this.currentIndex = (this.currentIndex - 1 + this.cardCount) % this.cardCount;
            this.updateSlider();
        },

        next: function() {
            this.currentIndex = (this.currentIndex + 1) % this.cardCount;
            this.updateSlider();
        },

        updateSlider: function() {
            const cardWidth = this.track.children[0].offsetWidth + 24; // gap
            this.track.scrollTo({
                left: this.currentIndex * cardWidth,
                behavior: 'smooth'
            });
            
            this.dots.forEach((dot, index) => {
                dot.classList.toggle(CONFIG.classes.active, index === this.currentIndex);
            });
        }
    };

    // ============================================
    // FORMULARIO DE CONTACTO
    // ============================================
    const contactForm = {
        form: null,
        submitBtn: null,

        init: function() {
            this.form = document.querySelector(CONFIG.selectors.contactForm);
            
            if (!this.form) return;
            
            this.submitBtn = this.form.querySelector('#submitBtn');
            this.bindEvents();
        },

        bindEvents: function() {
            this.form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleSubmit();
            });

            const inputs = this.form.querySelectorAll('input, select, textarea');
            inputs.forEach(input => {
                input.addEventListener('blur', () => {
                    this.validateField(input);
                });
                
                input.addEventListener('input', () => {
                    this.clearError(input);
                });
            });
        },

        validateField: function(field) {
            const value = field.value.trim();
            let isValid = true;
            let errorMessage = '';

            this.clearError(field);

            switch(field.name) {
                case 'nombre':
                    if (value.length < 3) {
                        isValid = false;
                        errorMessage = 'El nombre debe tener al menos 3 caracteres';
                    }
                    break;
                    
                case 'email':
                    if (!utils.isValidEmail(value)) {
                        isValid = false;
                        errorMessage = 'Ingresa un correo electrónico válido';
                    }
                    break;
                    
                case 'interes':
                    if (!value) {
                        isValid = false;
                        errorMessage = 'Selecciona una opción';
                    }
                    break;
                    
                case 'mensaje':
                    if (value.length < 20) {
                        isValid = false;
                        errorMessage = 'Cuéntanos un poco más (mínimo 20 caracteres)';
                    }
                    break;
            }

            if (!isValid) {
                this.showError(field, errorMessage);
            }

            return isValid;
        },

        showError: function(field, message) {
            field.classList.add(CONFIG.classes.error);
            const errorElement = document.getElementById(`${field.name}-error`);
            if (errorElement) {
                errorElement.textContent = message;
            }
        },

        clearError: function(field) {
            field.classList.remove(CONFIG.classes.error);
            const errorElement = document.getElementById(`${field.name}-error`);
            if (errorElement) {
                errorElement.textContent = '';
            }
        },

        validateForm: function() {
            const requiredFields = this.form.querySelectorAll('[required]');
            let isValid = true;

            requiredFields.forEach(field => {
                if (!this.validateField(field)) {
                    isValid = false;
                }
            });

            return isValid;
        },

        handleSubmit: function() {
            if (!this.validateForm()) {
                const firstError = this.form.querySelector('.error');
                if (firstError) {
                    firstError.focus();
                }
                return;
            }

            this.setLoading(true);

            setTimeout(() => {
                this.setLoading(false);
                toast.show('¡Mensaje enviado! Te contactaré en menos de 24 horas.');
                this.form.reset();
            }, 1500);
        },

        setLoading: function(loading) {
            if (loading) {
                this.submitBtn.classList.add(CONFIG.classes.loading);
                this.submitBtn.disabled = true;
            } else {
                this.submitBtn.classList.remove(CONFIG.classes.loading);
                this.submitBtn.disabled = false;
            }
        }
    };

    // ============================================
    // TOAST NOTIFICATIONS
    // ============================================
    const toast = {
        element: null,
        message: null,
        timeout: null,

        init: function() {
            this.element = document.querySelector(CONFIG.selectors.toast);
            this.message = document.querySelector(CONFIG.selectors.toastMessage);
        },

        show: function(text, duration = 4000) {
            if (!this.element || !this.message) return;
            
            if (this.timeout) {
                clearTimeout(this.timeout);
            }
            
            this.message.textContent = text;
            this.element.classList.add(CONFIG.classes.active);
            this.element.removeAttribute('hidden');
            
            this.timeout = setTimeout(() => {
                this.hide();
            }, duration);
        },

        hide: function() {
            this.element.classList.remove(CONFIG.classes.active);
            setTimeout(() => {
                this.element.setAttribute('hidden', '');
            }, 300);
        }
    };

    // ============================================
    // ANIMACIONES AL SCROLL
    // ============================================
    const scrollAnimations = {
        elements: null,

        init: function() {
            this.elements = document.querySelectorAll('[data-aos]');
            
            if (!this.elements.length) return;
            
            this.checkElements();
            window.addEventListener('scroll', utils.throttle(() => {
                this.checkElements();
            }, 100));
        },

        checkElements: function() {
            const windowHeight = window.innerHeight;
            const triggerOffset = windowHeight * 0.85;

            this.elements.forEach(element => {
                const elementTop = element.getBoundingClientRect().top;
                
                if (elementTop < triggerOffset) {
                    const delay = element.getAttribute('data-aos-delay');
                    if (delay) {
                        setTimeout(() => {
                            element.classList.add(CONFIG.classes.aosAnimate);
                        }, parseInt(delay));
                    } else {
                        element.classList.add(CONFIG.classes.aosAnimate);
                    }
                }
            });
        }
    };

    // ============================================
    // CONTADOR DE STATS
    // ============================================
    const statsCounter = {
        elements: null,
        hasAnimated: false,

        init: function() {
            this.elements = document.querySelectorAll('[data-count]');
            
            if (!this.elements.length) return;
            
            window.addEventListener('scroll', utils.throttle(() => {
                this.checkAndAnimate();
            }, 100));
        },

        checkAndAnimate: function() {
            if (this.hasAnimated) return;
            
            const statsSection = document.querySelector('.credibility-section');
            if (!statsSection) return;
            
            const rect = statsSection.getBoundingClientRect();
            if (rect.top < window.innerHeight * 0.8) {
                this.hasAnimated = true;
                this.animate();
            }
        },

        animate: function() {
            this.elements.forEach(element => {
                const target = parseInt(element.getAttribute('data-count'));
                const suffix = element.textContent.replace(/[0-9]/g, '');
                const duration = 2000;
                const step = target / (duration / 16);
                let current = 0;

                const counter = setInterval(() => {
                    current += step;
                    if (current >= target) {
                        current = target;
                        clearInterval(counter);
                    }
                    element.textContent = Math.floor(current) + suffix;
                }, 16);
            });
        }
    };

    // ============================================
    // INICIALIZACIÓN
    // ============================================
    function init() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initApp);
        } else {
            initApp();
        }
    }

    function initApp() {
        navbar.init();
        smoothNavigation.init();
        testimonialsSlider.init();
        contactForm.init();
        toast.init();
        scrollAnimations.init();
        statsCounter.init();
        
        console.log('✨ Carolina Mendez Coaching - Landing Page cargada');
    }

    init();

})();
