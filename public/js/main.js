// Mobile nav toggle
const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');

if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    navToggle.classList.toggle('open', isOpen);
    navToggle.setAttribute('aria-expanded', isOpen);
  });

  navLinks.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      if (window.innerWidth <= 768) {
        navLinks.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  });
}

// Nav scroll state — dark on hero, light elsewhere
function updateNav() {
  const nav = document.querySelector('nav');
  const hero = document.querySelector('#home');
  if (!nav) return;

  nav.classList.toggle('scrolled', window.scrollY > 12);

  if (hero) {
    const heroBottom = hero.offsetHeight - 80;
    nav.classList.toggle('nav-dark', window.scrollY < heroBottom);
  }
}

updateNav();
window.addEventListener('scroll', updateNav);
window.addEventListener('resize', updateNav);

// Fade-in on scroll
const observer = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.style.opacity = '1';
      e.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.08 });

document.querySelectorAll('.product-card, .project-card, .why-item, .feature-card').forEach((el) => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(16px)';
  el.style.transition = 'opacity 0.45s ease, transform 0.45s ease';
  observer.observe(el);
});
