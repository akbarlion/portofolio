// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Parallax effect
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const parallaxElements = document.querySelectorAll('.parallax');
    
    parallaxElements.forEach(element => {
        const speed = 0.5;
        const yPos = -(scrolled * speed);
        element.style.transform = `translateY(${yPos}px)`;
    });
});

// Navbar background change on scroll
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 100) {
        navbar.style.background = 'rgba(0, 0, 0, 0.95)';
    } else {
        navbar.style.background = 'rgba(0, 0, 0, 0.9)';
    }
});

// Scroll animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, observerOptions);

// Add fade-in class to elements and observe them
document.addEventListener('DOMContentLoaded', () => {
    const animateElements = document.querySelectorAll('.about-content, .project-card, .contact-content');
    animateElements.forEach(el => {
        el.classList.add('fade-in');
        observer.observe(el);
    });
});

// Contact form handling with Formspree
document.querySelector('.contact-form').addEventListener('submit', function(e) {
    const button = this.querySelector('button[type="submit"]');
    const originalText = button.textContent;
    
    // Show loading state
    button.textContent = 'Sending...';
    button.disabled = true;
    
    // Let Formspree handle the submission
    // After submission, Formspree will redirect or show success
    setTimeout(() => {
        button.textContent = originalText;
        button.disabled = false;
    }, 2000);
});

// Clear form when page loads (after coming back from Formspree)
window.addEventListener('load', function() {
    // Check if URL has success parameter (from Formspree redirect)
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('success') === 'true' || document.referrer.includes('formspree')) {
        // Clear the form
        const form = document.querySelector('.contact-form');
        if (form) {
            form.reset();
        }
        
        // Show success message
        const button = form.querySelector('button[type="submit"]');
        const originalText = button.textContent;
        button.textContent = 'Message Sent! ✓';
        button.style.background = '#4CAF50';
        
        setTimeout(() => {
            button.textContent = originalText;
            button.style.background = '';
        }, 3000);
        
        // Clean URL (remove success parameter)
        if (urlParams.get('success')) {
            window.history.replaceState({}, document.title, window.location.pathname);
        }
    }
});

// Add some interactive hover effects
document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-10px) scale(1.02)';
    });
    
    card.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0) scale(1)';
    });
});

// Typing effect for hero title (optional enhancement)
function typeWriter(element, text, speed = 100) {
    let i = 0;
    element.innerHTML = '';
    
    function type() {
        if (i < text.length) {
            element.innerHTML += text.charAt(i);
            i++;
            setTimeout(type, speed);
        }
    }
    type();
}

// Initialize typing effect when page loads
window.addEventListener('load', () => {
    const heroTitle = document.querySelector('.hero-title');
    if (heroTitle) {
        const originalText = heroTitle.textContent;
        setTimeout(() => {
            typeWriter(heroTitle, originalText, 80);
        }, 1000);
    }
});

// Projects Carousel with Infinite Scroll
class ProjectsCarousel {
    constructor() {
        this.track = document.querySelector('.projects-track');
        this.container = document.querySelector('.projects-container');
        this.cards = document.querySelectorAll('.project-card');
        this.dotsContainer = document.querySelector('.carousel-dots');
        
        this.init();
        this.duplicateCards();
    }
    
    duplicateCards() {
        const originalCards = Array.from(this.cards);
        originalCards.forEach(card => {
            const clone = card.cloneNode(true);
            this.track.appendChild(clone);
        });
    }
    
    addDragListeners() {
        let isDragging = false;
        let startX = 0;
        let currentX = 0;
        let initialTransform = 0;
        
        this.container.addEventListener('mousedown', (e) => {
            isDragging = true;
            startX = e.clientX;
            initialTransform = -this.currentIndex * 370;
            this.track.style.transition = 'none';
            this.container.style.cursor = 'grabbing';
        });
        
        this.container.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            e.preventDefault();
            
            currentX = e.clientX;
            const deltaX = currentX - startX;
            this.track.style.transform = `translateX(${initialTransform + deltaX}px)`;
        });
        
        this.container.addEventListener('mouseup', () => {
            if (!isDragging) return;
            
            isDragging = false;
            this.container.style.cursor = 'grab';
            this.track.style.transition = 'transform 0.3s ease-out';
            
            const deltaX = currentX - startX;
            const threshold = 30;
            
            if (deltaX > threshold) {
                this.prevSlide();
            } else if (deltaX < -threshold) {
                this.nextSlide();
            } else {
                this.track.style.transform = `translateX(-${this.currentIndex * 370}px)`;
            }
        });
        
        // Touch events
        this.container.addEventListener('touchstart', (e) => {
            isDragging = true;
            startX = e.touches[0].clientX;
            initialTransform = -this.currentIndex * 370;
            this.track.style.transition = 'none';
        });
        
        this.container.addEventListener('touchmove', (e) => {
            if (!isDragging) return;
            e.preventDefault();
            
            currentX = e.touches[0].clientX;
            const deltaX = currentX - startX;
            this.track.style.transform = `translateX(${initialTransform + deltaX}px)`;
        });
        
        this.container.addEventListener('touchend', () => {
            if (!isDragging) return;
            
            isDragging = false;
            this.track.style.transition = 'transform 0.3s ease-out';
            
            const deltaX = currentX - startX;
            const threshold = 30;
            
            if (deltaX > threshold) {
                this.prevSlide();
            } else if (deltaX < -threshold) {
                this.nextSlide();
            } else {
                this.track.style.transform = `translateX(-${this.currentIndex * 370}px)`;
            }
        });
    }
    
    prevSlide() {
        if (this.currentIndex > 0) {
            this.currentIndex--;
        } else {
            this.currentIndex = 5;
        }
        this.track.style.transform = `translateX(-${this.currentIndex * 370}px)`;
        this.updateDots();
    }
    
    init() {
        this.createDots();
        this.addDragListeners();
        this.currentIndex = 0;
    }
    
    nextSlide() {
        this.currentIndex++;
        if (this.currentIndex >= 6) {
            this.track.style.transition = 'none';
            this.currentIndex = 0;
            this.track.style.transform = 'translateX(0)';
            
            setTimeout(() => {
                this.track.style.transition = 'transform 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
                this.currentIndex = 1;
                this.track.style.transform = 'translateX(-370px)';
            }, 50);
        } else {
            this.track.style.transform = `translateX(-${this.currentIndex * 370}px)`;
        }
        this.updateDots();
    }
    
    nextSlide() {
        this.currentIndex++;
        
        if (this.currentIndex > 6) {
            this.track.style.transition = 'none';
            this.currentIndex = 1;
            this.track.style.transform = 'translateX(-370px)';
            
            setTimeout(() => {
                this.track.style.transition = 'transform 0.3s ease-out';
            }, 50);
        } else {
            this.track.style.transform = `translateX(-${this.currentIndex * 370}px)`;
        }
        
        this.updateDots();
    }
    
    updateDots() {
        const dots = document.querySelectorAll('.dot');
        const originalCardCount = this.cards.length / 2;
        dots.forEach((dot, index) => {
            dot.classList.toggle('active', index === this.currentIndex % originalCardCount);
        });
    }
    
    createDots() {
        const originalCardCount = this.cards.length / 2;
        for (let i = 0; i < originalCardCount; i++) {
            const dot = document.createElement('div');
            dot.classList.add('dot');
            if (i === 0) dot.classList.add('active');
            this.dotsContainer.appendChild(dot);
        }
    }
    

    

}

document.addEventListener('DOMContentLoaded', () => {
    if (document.querySelector('.projects-track')) {
        new ProjectsCarousel();
    }
});