function initializeApp() {
  // Mobile navigation toggle
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', function() {
      navMenu.classList.toggle('active');
      navToggle.classList.toggle('active');
    });

    // Close mobile menu when clicking on a link
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        navToggle.classList.remove('active');
      });
    });
  }

  // Animated counter for statistics
  function animateCounter(element) {
    const target = parseInt(element.getAttribute('data-count'));
    const duration = 2000;
    const start = parseInt(element.textContent);
    const increment = target / (duration / 16);
    let current = start;

    const counter = setInterval(() => {
      current += increment;
      if (current >= target) {
        element.textContent = target + (target === 98 ? '%' : '');
        clearInterval(counter);
      } else {
        element.textContent = Math.floor(current) + (target === 98 ? '%' : '');
      }
    }, 16);
  }

  // Intersection Observer for animations
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        if (entry.target.classList.contains('stat-number')) {
          animateCounter(entry.target);
        }
        entry.target.style.animation = 'fadeInUp 0.6s ease-out forwards';
      }
    });
  }, observerOptions);

  // Observe elements for animation
  document.addEventListener('DOMContentLoaded', () => {
    const animatedElements = document.querySelectorAll('.service-card, .stat-item, .hero-content');
    animatedElements.forEach(el => {
      observer.observe(el);
    });

    // Observe stat numbers specifically
    document.querySelectorAll('.stat-number').forEach(el => {
      observer.observe(el);
    });
  });

  // Smooth scrolling for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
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

  // Add loading animation
  window.addEventListener('load', () => {
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.3s ease-in';
    setTimeout(() => {
      document.body.style.opacity = '1';
    }, 100);
  });
}

// Run initialization when the DOM is ready
if (typeof document !== 'undefined') {
  initializeApp();
}

// Export for testing
module.exports = { animateCounter, initializeApp };

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { animateCounter };
}
