const toggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('.nav-btn');

toggle.addEventListener('click', () => {
  nav.classList.toggle('active');
});
