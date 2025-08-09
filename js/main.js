/**
 * AG Construction & Refurbishment Ltd - Main JavaScript
 * 
 * This file contains all the interactive functionality for the website,
 * including navigation, animations, sliders, and form handling.
 */

document.addEventListener('DOMContentLoaded', function () {
     // Initialize all components
     initNavigation();
     initSmoothScroll();
     initHeroSlider();
     initScrollReveal();
     initTestimonialsSlider();
     initProjectFilter();
     initContactForm();
     initBackToTop();
     initLazyLoading();
     initA11y();

     // Add loaded class to body when everything is ready
     document.body.classList.add('loaded');
});

/**
 * Initialize main navigation functionality
 */
function initNavigation() {
     const header = document.querySelector('.header');
     const mobileNavToggle = document.querySelector('.mobile-nav-toggle');
     const primaryNav = document.querySelector('.primary-navigation');
     const navLinks = document.querySelectorAll('.nav-link');
     const overlay = document.querySelector('.overlay') || document.createElement('div');

     // Create overlay if it doesn't exist
     if (!document.querySelector('.overlay')) {
          overlay.className = 'overlay';
          document.body.appendChild(overlay);
     }

     // Toggle mobile navigation
     function toggleMobileNav() {
          const isExpanded = mobileNavToggle.getAttribute('aria-expanded') === 'true';
          const closeIcon = document.querySelector('.mobile-nav-toggle .close-icon');
          const menuIcon = document.querySelector('.mobile-nav-toggle .menu-icon');

          // Toggle aria-expanded and data-visible
          mobileNavToggle.setAttribute('aria-expanded', !isExpanded);
          primaryNav.setAttribute('data-visible', !isExpanded ? 'true' : 'false');

          // Force toggle icons with !important equivalent
          if (closeIcon && menuIcon) {
               if (!isExpanded) {
                    // Opening menu - hide menu icon, show close icon
                    menuIcon.style.cssText = 'display: none !important';
                    closeIcon.style.cssText = 'display: flex !important; position: absolute; z-index: 9999; top: 50%; left: 50%; transform: translate(-50%, -50%);';
               } else {
                    // Closing menu - show menu icon, hide close icon
                    menuIcon.style.cssText = 'display: block !important';
                    closeIcon.style.cssText = 'display: none !important';
               }
          }

          // Toggle overlay and body scroll
          overlay.classList.toggle('visible', !isExpanded);
          document.body.style.overflow = !isExpanded ? 'hidden' : '';

          // Toggle aria-hidden for better screen reader support
          const mainContent = document.querySelector('main');
          if (mainContent) {
               mainContent.setAttribute('aria-hidden', !isExpanded);
          }
     }

     // Close mobile navigation
     function closeMobileNav() {
          mobileNavToggle.setAttribute('aria-expanded', 'false');
          primaryNav.setAttribute('data-visible', 'false');
          overlay.classList.remove('visible');
          document.body.style.overflow = '';

          // Reset aria-hidden for main content
          const mainContent = document.querySelector('main');
          if (mainContent) {
               mainContent.removeAttribute('aria-hidden');
          }
     }

     // Toggle mobile menu on button click
     if (mobileNavToggle) {
          // Remove any existing event listeners to prevent duplicates
          const newToggle = mobileNavToggle.cloneNode(true);
          mobileNavToggle.parentNode.replaceChild(newToggle, mobileNavToggle);

          newToggle.addEventListener('click', toggleMobileNav);
     }

     // Close mobile menu when clicking on overlay
     overlay.addEventListener('click', closeMobileNav);

     // Close mobile menu when clicking on a nav link
     navLinks.forEach(link => {
          link.addEventListener('click', closeMobileNav);
     });

     // Close mobile menu when pressing Escape key
     document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape' && mobileNavToggle.getAttribute('aria-expanded') === 'true') {
               closeMobileNav();
          }
     });

     // Handle window resize
     let resizeTimer;
     window.addEventListener('resize', () => {
          clearTimeout(resizeTimer);
          resizeTimer = setTimeout(() => {
               if (window.innerWidth > 1024) {
                    // Reset mobile menu state on desktop
                    closeMobileNav();
               }
          }, 250);
     });

     // Add scroll event for sticky header
     let lastScroll = 0;
     window.addEventListener('scroll', () => {
          const currentScroll = window.pageYOffset;

          // Add/remove scrolled class based on scroll position
          if (currentScroll > 100) {
               header.classList.add('scrolled');
          } else {
               header.classList.remove('scrolled');
          }

          // Hide/show header on scroll direction
          if (currentScroll > lastScroll && currentScroll > 100) {
               // Scrolling down
               header.classList.add('header--hidden');
          } else {
               // Scrolling up
               header.classList.remove('header--hidden');
          }
          lastScroll = currentScroll;
     });
}

/**
 * Initialize smooth scrolling for anchor links
 */
function initSmoothScroll() {
     document.querySelectorAll('a[href^="#"]').forEach(anchor => {
          if (anchor.getAttribute('href') !== '#') {
               anchor.addEventListener('click', function (e) {
                    e.preventDefault();

                    const targetId = this.getAttribute('href');
                    const targetElement = document.querySelector(targetId);

                    if (targetElement) {
                         const headerOffset = 100;
                         const elementPosition = targetElement.getBoundingClientRect().top;
                         const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                         window.scrollTo({
                              top: offsetPosition,
                              behavior: 'smooth'
                         });
                    }
               });
          }
     });
}

/**
 * Initialize hero slider/carousel
 */
function initHeroSlider() {
     const heroSlides = document.querySelectorAll('.hero-slide');
     if (heroSlides.length <= 1) return;

     let currentSlide = 0;
     const totalSlides = heroSlides.length;
     let slideInterval;

     function showSlide(index) {
          // Hide all slides
          heroSlides.forEach((slide, i) => {
               slide.style.opacity = '0';
               slide.style.zIndex = '1';
               slide.classList.remove('active');
          });

          // Show current slide
          heroSlides[index].style.opacity = '1';
          heroSlides[index].style.zIndex = '2';
          heroSlides[index].classList.add('active');
     }

     function nextSlide() {
          currentSlide = (currentSlide + 1) % totalSlides;
          showSlide(currentSlide);
     }

     // Auto-rotate slides every 5 seconds
     function startSlider() {
          slideInterval = setInterval(nextSlide, 5000);
     }

     // Pause on hover
     const heroSection = document.querySelector('.hero');
     if (heroSection) {
          heroSection.addEventListener('mouseenter', () => {
               clearInterval(slideInterval);
          });

          heroSection.addEventListener('mouseleave', () => {
               startSlider();
          });
     }

     // Initialize
     showSlide(0);
     startSlider();
}

/**
 * Initialize scroll reveal animations
 */
function initScrollReveal() {
     const animateOnScroll = (elements, className = 'animate') => {
          const observer = new IntersectionObserver((entries) => {
               entries.forEach(entry => {
                    if (entry.isIntersecting) {
                         entry.target.classList.add(className);
                         observer.unobserve(entry.target);
                    }
               });
          }, {
               threshold: 0.1,
               rootMargin: '0px 0px -50px 0px'
          });

          elements.forEach(element => {
               observer.observe(element);
          });
     };

     // Animate elements with data-animate attribute
     const animatedElements = document.querySelectorAll('[data-animate]');
     animateOnScroll(animatedElements);

     // Animate service cards on scroll
     const serviceCards = document.querySelectorAll('.service-card');
     if (serviceCards.length > 0) {
          const serviceObserver = new IntersectionObserver((entries) => {
               entries.forEach(entry => {
                    if (entry.isIntersecting) {
                         entry.target.style.opacity = '1';
                         entry.target.style.transform = 'translateY(0)';
                         serviceObserver.unobserve(entry.target);
                    }
               });
          }, { threshold: 0.1 });

          serviceCards.forEach((card, index) => {
               // Add initial styles for animation
               card.style.opacity = '0';
               card.style.transform = 'translateY(20px)';
               card.style.transition = `opacity 0.6s ease ${index * 0.1}s, transform 0.6s ease ${index * 0.1}s`;

               // Start observing
               serviceObserver.observe(card);
          });
     }

     // Animate stats counters
     const stats = document.querySelectorAll('.stat-number');
     if (stats.length > 0) {
          const statsObserver = new IntersectionObserver((entries) => {
               entries.forEach(entry => {
                    if (entry.isIntersecting) {
                         animateCounters();
                         statsObserver.unobserve(entry.target);
                    }
               });
          }, { threshold: 0.5 });

          stats.forEach(stat => {
               statsObserver.observe(stat);
          });
     }
}

/**
 * Animate counter elements
 */
function animateCounters() {
     const counters = document.querySelectorAll('.stat-number');
     const speed = 200; // The lower the slower

     counters.forEach(counter => {
          const target = +counter.getAttribute('data-count');
          const count = +counter.innerText;
          const increment = target / speed;

          if (count < target) {
               counter.innerText = Math.ceil(count + increment);
               setTimeout(animateCounters, 1);
          } else {
               counter.innerText = target.toLocaleString();
          }
     });
}

/**
 * Initialize testimonials slider
 */
function initTestimonialsSlider() {
     const slider = document.querySelector('.testimonial-slider');
     if (!slider) return;

     // Testimonials data
     const testimonials = [
          {
               name: 'John Smith',
               role: 'Homeowner',
               content: 'AG Construction completely transformed our home. The team was professional, efficient, and the quality of work was outstanding. Highly recommended!',
               rating: 5
          },
          {
               name: 'Sarah Johnson',
               role: 'Business Owner',
               content: 'We hired AG Construction for our office renovation and were extremely satisfied. They completed the project on time and within budget. Will definitely work with them again.',
               rating: 5
          },
          {
               name: 'Michael Brown',
               role: 'Property Developer',
               content: 'Professional team that delivers quality work. Their attention to detail and workmanship is exceptional. One of the best construction companies we\'ve worked with.',
               rating: 4
          },
          {
               name: 'Emma Davis',
               role: 'Interior Designer',
               content: 'I regularly collaborate with AG Construction on projects. Their craftsmanship is top-notch and they always go above and beyond to ensure client satisfaction.',
               rating: 5
          }
     ];

     // Generate testimonials HTML
     const testimonialsHTML = testimonials.map(testimonial => `
        <div class="testimonial-slide">
            <div class="testimonial-card">
                <div class="testimonial-content">
                    <p>"${testimonial.content}"</p>
                </div>
                <div class="testimonial-rating">
                    ${'★'.repeat(testimonial.rating)}${'☆'.repeat(5 - testimonial.rating)}
                </div>
                <div class="testimonial-author">
                    <h4>${testimonial.name}</h4>
                    <span>${testimonial.role}</span>
                </div>
            </div>
        </div>
    `).join('');

     // Insert testimonials into the slider
     slider.innerHTML = testimonialsHTML;

     // Check if Slick is loaded
     if (typeof jQuery === 'undefined' || !jQuery.fn.slick) {
          console.warn('Slick slider not found. Loading from CDN...');
          loadSlickSlider();
          return;
     }

     // Initialize Slick slider
     jQuery(slider).slick({
          dots: true,
          arrows: true,
          nextArrow: '<button type="button" class="slick-next" aria-label="Next"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg></button>',
          prevArrow: '<button type="button" class="slick-prev" aria-label="Previous"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></button>',
          infinite: true,
          speed: 500,
          slidesToShow: 1,
          centerMode: true,
          variableWidth: false,
          autoplay: true,
          autoplaySpeed: 5000,
          pauseOnHover: true,
          responsive: [
               {
                    breakpoint: 768,
                    settings: {
                         centerMode: false,
                         adaptiveHeight: true,
                         arrows: false // Hide arrows on mobile
                    }
               }
          ]
     });
}

/**
 * Load Slick slider from CDN if not already loaded
 */
function loadSlickSlider() {
     // Check if already loaded
     if (document.querySelector('link[href*="slick"]') && document.querySelector('script[src*="slick"]')) {
          initTestimonialsSlider();
          return;
     }

     // Load CSS
     const link = document.createElement('link');
     link.rel = 'stylesheet';
     link.type = 'text/css';
     link.href = 'https://cdn.jsdelivr.net/npm/slick-carousel@1.8.1/slick/slick.css';
     document.head.appendChild(link);

     // Load theme CSS
     const themeLink = document.createElement('link');
     themeLink.rel = 'stylesheet';
     themeLink.type = 'text/css';
     themeLink.href = 'https://cdn.jsdelivr.net/npm/slick-carousel@1.8.1/slick/slick-theme.css';
     document.head.appendChild(themeLink);

     // Load jQuery if not already loaded
     if (typeof jQuery === 'undefined') {
          const jqueryScript = document.createElement('script');
          jqueryScript.src = 'https://code.jquery.com/jquery-3.6.0.min.js';
          jqueryScript.integrity = 'sha256-/xUj+3OJU5yExlq6GSYGSHk7tPXikynS7ogEvDej/m4=';
          jqueryScript.crossOrigin = 'anonymous';
          jqueryScript.onload = loadSlickJS;
          document.body.appendChild(jqueryScript);
     } else {
          loadSlickJS();
     }

     function loadSlickJS() {
          const slickScript = document.createElement('script');
          slickScript.src = 'https://cdn.jsdelivr.net/npm/slick-carousel@1.8.1/slick/slick.min.js';
          slickScript.onload = initTestimonialsSlider;
          document.body.appendChild(slickScript);
     }
}

/**
 * Initialize project filtering and lightbox
 */
function initProjectFilter() {
     const filterButtons = document.querySelectorAll('.filter-btn');
     const projectItems = document.querySelectorAll('.project-card');

     if (filterButtons.length === 0 || projectItems.length === 0) return;

     // Show all projects by default without any animations
     projectItems.forEach(project => {
          project.style.display = 'block';
          project.style.opacity = '1';
     });

     // Filter projects
     function filterProjects(category) {
          projectItems.forEach(project => {
               const shouldShow = category === 'all' || project.dataset.category === category;

               if (shouldShow) {
                    // Show the project
                    project.style.display = 'block';
                    // Force reflow to ensure display property is applied
                    void project.offsetHeight;
                    // Fade in
                    project.style.opacity = '1';
               } else {
                    // Fade out
                    project.style.opacity = '0';
                    // Wait for fade out before hiding
                    setTimeout(() => {
                         if (project.style.opacity === '0') {
                              project.style.display = 'none';
                         }
                    }, 300);
               }
          });
     }

     // Add click event to filter buttons
     filterButtons.forEach(button => {
          button.addEventListener('click', () => {
               const filter = button.dataset.filter;
               // Don't do anything if clicking the already active filter
               if (button.classList.contains('active') && filter === 'all') return;

               // Update active state
               filterButtons.forEach(btn => btn.classList.remove('active'));
               button.classList.add('active');

               // Apply filter
               filterProjects(filter);
          });
     });

     // Initialize lightbox for project images
     initLightbox();
}

/**
 * Initialize lightbox for project images
 */
function initLightbox() {
     // Check if lightbox elements exist
     if (!document.querySelector('.lightbox')) {
          // Create lightbox HTML if it doesn't exist
          const lightboxHTML = `
            <div class="lightbox">
                <span class="lightbox-close">&times;</span>
                <img src="" alt="" class="lightbox-img">
                <div class="lightbox-caption"></div>
                <button class="lightbox-nav lightbox-prev">❮</button>
                <button class="lightbox-nav lightbox-next">❯</button>
            </div>
            <div class="lightbox-overlay"></div>
        `;
          document.body.insertAdjacentHTML('beforeend', lightboxHTML);
     }

     const lightbox = document.querySelector('.lightbox');
     const lightboxImg = document.querySelector('.lightbox-img');
     const lightboxCaption = document.querySelector('.lightbox-caption');
     const closeBtn = document.querySelector('.lightbox-close');
     const prevBtn = document.querySelector('.lightbox-prev');
     const nextBtn = document.querySelector('.lightbox-next');
     const overlay = document.querySelector('.lightbox-overlay');

     let currentImageIndex = 0;
     let images = [];

     // Get all project images with data-lightbox attribute
     const projectLinks = document.querySelectorAll('[data-lightbox="project-gallery"]');

     if (projectLinks.length === 0) return;

     // Initialize images array with all project images
     projectLinks.forEach((link, index) => {
          images.push({
               src: link.getAttribute('href'),
               title: link.getAttribute('data-title') || ''
          });

          // Add click event to open lightbox
          link.addEventListener('click', (e) => {
               e.preventDefault();
               currentImageIndex = index;
               openLightbox();
          });
     });

     // Open lightbox with current image
     function openLightbox() {
          if (images.length === 0) return;

          const { src, title } = images[currentImageIndex];
          lightboxImg.src = src;
          lightboxCaption.textContent = title;
          lightbox.classList.add('active');
          document.body.style.overflow = 'hidden';

          // Update navigation buttons
          updateNavButtons();
     }

     // Close lightbox
     function closeLightbox() {
          lightbox.classList.remove('active');
          document.body.style.overflow = '';
     }

     // Navigate to previous image
     function prevImage() {
          currentImageIndex = (currentImageIndex - 1 + images.length) % images.length;
          updateLightboxImage();
     }

     // Navigate to next image
     function nextImage() {
          currentImageIndex = (currentImageIndex + 1) % images.length;
          updateLightboxImage();
     }

     // Update lightbox image and caption
     function updateLightboxImage() {
          const { src, title } = images[currentImageIndex];
          lightboxImg.style.opacity = '0';

          lightboxImg.onload = () => {
               lightboxImg.style.opacity = '1';
               lightboxCaption.textContent = title;
               updateNavButtons();
          };

          lightboxImg.src = src;
     }

     // Update navigation buttons state
     function updateNavButtons() {
          prevBtn.style.display = images.length > 1 ? 'block' : 'none';
          nextBtn.style.display = images.length > 1 ? 'block' : 'none';
     }

     // Event listeners
     closeBtn.addEventListener('click', closeLightbox);
     overlay.addEventListener('click', closeLightbox);
     prevBtn.addEventListener('click', prevImage);
     nextBtn.addEventListener('click', nextImage);

     // Keyboard navigation
     document.addEventListener('keydown', (e) => {
          if (!lightbox.classList.contains('active')) return;

          switch (e.key) {
               case 'Escape':
                    closeLightbox();
                    break;
               case 'ArrowLeft':
                    prevImage();
                    break;
               case 'ArrowRight':
                    nextImage();
                    break;
          }
     });

     // Close lightbox when clicking outside the image
     lightbox.addEventListener('click', (e) => {
          if (e.target === lightbox) {
               closeLightbox();
          }
     });
}

/**
 * Initialize contact form with validation
 */
function initContactForm() {
     const form = document.querySelector('.contact-form');
     if (!form) return;

     const nameInput = form.querySelector('input[name="name"]');
     const emailInput = form.querySelector('input[type="email"]');
     const phoneInput = form.querySelector('input[type="tel"]');
     const messageInput = form.querySelector('textarea');
     const submitBtn = form.querySelector('button[type="submit"]');
     const formMessages = {
          success: document.querySelector('.form-success-message'),
          error: document.querySelector('.form-error-message')
     };

     // Hide messages initially
     if (formMessages.success) formMessages.success.style.display = 'none';
     if (formMessages.error) formMessages.error.style.display = 'none';

     // Form validation
     function validateForm() {
          let isValid = true;
          resetErrors();

          // Name validation
          if (!nameInput.value.trim()) {
               showError(nameInput, 'Please enter your name');
               isValid = false;
          }

          // Email validation
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailInput.value.trim()) {
               showError(emailInput, 'Please enter your email');
               isValid = false;
          } else if (!emailRegex.test(emailInput.value.trim())) {
               showError(emailInput, 'Please enter a valid email address');
               isValid = false;
          }

          // Phone validation (optional)
          if (phoneInput && phoneInput.value.trim()) {
               const phoneRegex = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/;
               if (!phoneRegex.test(phoneInput.value.trim())) {
                    showError(phoneInput, 'Please enter a valid phone number');
                    isValid = false;
               }
          }

          // Message validation
          if (!messageInput.value.trim()) {
               showError(messageInput, 'Please enter your message');
               isValid = false;
          }

          return isValid;
     }

     // Show error message
     function showError(input, message) {
          const formGroup = input.closest('.form-group');
          if (!formGroup) return;

          formGroup.classList.add('error');

          let errorElement = formGroup.querySelector('.error-message');
          if (!errorElement) {
               errorElement = document.createElement('div');
               errorElement.className = 'error-message';
               formGroup.appendChild(errorElement);
          }

          errorElement.textContent = message;
          input.focus();
     }

     // Reset all error states
     function resetErrors() {
          document.querySelectorAll('.form-group').forEach(group => {
               group.classList.remove('error');
               const errorElement = group.querySelector('.error-message');
               if (errorElement) {
                    errorElement.textContent = '';
               }
          });
     }

     // Show form message
     function showMessage(type, message) {
          const messageElement = formMessages[type];
          if (!messageElement) return;

          // Hide all messages first
          Object.values(formMessages).forEach(el => {
               if (el) el.style.display = 'none';
          });

          // Show the requested message
          messageElement.textContent = message;
          messageElement.style.display = 'flex';

          // Scroll to message
          messageElement.scrollIntoView({ behavior: 'smooth', block: 'center' });

          // Hide message after 5 seconds
          setTimeout(() => {
               messageElement.style.display = 'none';
          }, 5000);
     }

     // Form submission
     form.addEventListener('submit', async (e) => {
          e.preventDefault();

          if (!validateForm()) return;

          // Disable submit button
          const originalBtnText = submitBtn.innerHTML;
          submitBtn.disabled = true;
          submitBtn.innerHTML = '<span class="spinner"></span> Sending...';

          try {
               // Get form data
               const formData = new FormData(form);
               const formObject = {};
               formData.forEach((value, key) => {
                    formObject[key] = value;
               });

               // Here you would typically send the form data to your server
               // For demonstration, we'll simulate a successful submission
               await new Promise(resolve => setTimeout(resolve, 1500));

               // Show success message
               showMessage('success', 'Thank you for your message! We will get back to you soon.');

               // Reset form
               form.reset();
          } catch (error) {
               console.error('Form submission error:', error);
               showMessage('error', 'There was an error sending your message. Please try again later.');
          } finally {
               // Re-enable submit button
               submitBtn.disabled = false;
               submitBtn.innerHTML = originalBtnText;
          }
     });

     // Real-time validation on blur
     [nameInput, emailInput, phoneInput, messageInput].forEach(input => {
          if (input) {
               input.addEventListener('blur', () => {
                    if (input.value.trim()) {
                         const formGroup = input.closest('.form-group');
                         if (formGroup) {
                              formGroup.classList.remove('error');
                              const errorElement = formGroup.querySelector('.error-message');
                              if (errorElement) {
                                   errorElement.textContent = '';
                              }
                         }
                    }
               });
          }
     });
}

/**
 * Initialize back to top button
 */
function initBackToTop() {
     const backToTop = document.querySelector('.back-to-top');
     if (!backToTop) return;

     window.addEventListener('scroll', () => {
          if (window.pageYOffset > 300) {
               backToTop.classList.add('visible');
          } else {
               backToTop.classList.remove('visible');
          }
     });

     backToTop.addEventListener('click', (e) => {
          e.preventDefault();
          window.scrollTo({
               top: 0,
               behavior: 'smooth'
          });
     });
}

/**
 * Initialize lazy loading for images and iframes
 */
function initLazyLoading() {
     // Use native lazy loading if supported
     if ('loading' in HTMLImageElement.prototype) {
          const lazyImages = document.querySelectorAll('img[loading="lazy"]');
          lazyImages.forEach(img => {
               img.src = img.dataset.src;
               img.removeAttribute('data-src');
          });
     } else {
          // Fallback to IntersectionObserver
          const lazyImages = document.querySelectorAll('img[data-src]');

          if ('IntersectionObserver' in window) {
               const imageObserver = new IntersectionObserver((entries, observer) => {
                    entries.forEach(entry => {
                         if (entry.isIntersecting) {
                              const img = entry.target;
                              img.src = img.dataset.src;
                              img.classList.add('lazy-loaded');
                              img.removeAttribute('data-src');
                              observer.unobserve(img);
                         }
                    });
               }, {
                    threshold: 0.1,
                    rootMargin: '0px 0px -50px 0px'
               });

               lazyImages.forEach(img => {
                    imageObserver.observe(img);
               });
          } else {
               // Fallback for browsers without IntersectionObserver
               let active = false;

               const lazyLoad = () => {
                    if (active === false) {
                         active = true;

                         setTimeout(() => {
                              lazyImages.forEach(img => {
                                   if (img.getBoundingClientRect().top <= window.innerHeight &&
                                        img.getBoundingClientRect().bottom >= 0 &&
                                        getComputedStyle(img).display !== 'none') {
                                        img.src = img.dataset.src;
                                        img.classList.add('lazy-loaded');
                                        img.removeAttribute('data-src');
                                   }
                              });

                              if (document.querySelectorAll('img[data-src]').length === 0) {
                                   document.removeEventListener('scroll', lazyLoad);
                                   window.removeEventListener('resize', lazyLoad);
                                   window.removeEventListener('orientationchange', lazyLoad);
                              }

                              active = false;
                         }, 200);
                    }
               };

               document.addEventListener('scroll', lazyLoad);
               window.addEventListener('resize', lazyLoad);
               window.addEventListener('orientationchange', lazyLoad);

               // Initial load
               lazyLoad();
          }
     }
}

/**
 * Initialize accessibility features
 */
function initA11y() {
     // Add aria-labels to decorative icons
     document.querySelectorAll('.icon-decorative').forEach(icon => {
          icon.setAttribute('aria-hidden', 'true');
     });

     // Add role="button" to clickable elements that aren't buttons or links
     document.querySelectorAll('[tabindex="0"]').forEach(element => {
          if (element.tagName !== 'BUTTON' && element.tagName !== 'A' && element.tagName !== 'INPUT' && element.tagName !== 'SELECT' && element.tagName !== 'TEXTAREA') {
               element.setAttribute('role', 'button');
          }
     });


     // Handle keyboard navigation for dropdowns
     document.querySelectorAll('[aria-haspopup="true"]').forEach(dropdown => {
          const button = dropdown.querySelector('button, [role="button"]');
          const menu = dropdown.querySelector('[role="menu"]');

          if (button && menu) {
               const menuItems = menu.querySelectorAll('[role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"]');
               const firstMenuItem = menuItems[0];
               const lastMenuItem = menuItems[menuItems.length - 1];

               button.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown' || e.key === 'Down') {
                         e.preventDefault();
                         button.setAttribute('aria-expanded', 'true');
                         firstMenuItem.focus();
                    } else if (e.key === 'ArrowUp' || e.key === 'Up') {
                         e.preventDefault();
                         button.setAttribute('aria-expanded', 'true');
                         lastMenuItem.focus();
                    }
               });

               menuItems.forEach((item, index) => {
                    item.addEventListener('keydown', (e) => {
                         if (e.key === 'Escape') {
                              e.preventDefault();
                              button.setAttribute('aria-expanded', 'false');
                              button.focus();
                         } else if (e.key === 'ArrowDown' || e.key === 'Down') {
                              e.preventDefault();
                              const nextItem = menuItems[index + 1] || firstMenuItem;
                              nextItem.focus();
                         } else if (e.key === 'ArrowUp' || e.key === 'Up') {
                              e.preventDefault();
                              const prevItem = menuItems[index - 1] || lastMenuItem;
                              prevItem.focus();
                         } else if (e.key === 'Home') {
                              e.preventDefault();
                              firstMenuItem.focus();
                         } else if (e.key === 'End') {
                              e.preventDefault();
                              lastMenuItem.focus();
                         }
                    });
               });

               // Close menu when clicking outside
               document.addEventListener('click', (e) => {
                    if (!dropdown.contains(e.target) && button.getAttribute('aria-expanded') === 'true') {
                         button.setAttribute('aria-expanded', 'false');
                    }
               });
          }
     });
}

// Expose functions to global scope if needed
window.animateCounters = animateCounters;
