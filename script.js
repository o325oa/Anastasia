/* Настройки сайта: можно менять имя и дату начала отношений. */
const CONFIG = {
  name: 'Анастасия',
  from: 'Твой муж',
  startDate: '2024-08-23T00:00:00'
};

(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  $('#year').textContent = new Date().getFullYear();
  document.title = `${CONFIG.name}, я люблю тебя`;

  // Плавное появление элементов при прокрутке.
  const revealItems = [...document.querySelectorAll('.reveal')];
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('is-visible'));
  }

  // Счётчик времени с даты начала отношений.
  const start = new Date(CONFIG.startDate).getTime();
  function updateCounter() {
    const now = Date.now();
    const elapsed = Math.max(0, now - start);
    const totalSeconds = Math.floor(elapsed / 1000);
    $('#days').textContent = Math.floor(totalSeconds / 86400).toLocaleString('ru-RU');
    $('#hours').textContent = String(Math.floor(totalSeconds % 86400 / 3600)).padStart(2, '0');
    $('#minutes').textContent = String(Math.floor(totalSeconds % 3600 / 60)).padStart(2, '0');
    $('#seconds').textContent = String(totalSeconds % 60).padStart(2, '0');
  }
  updateCounter();
  window.setInterval(updateCounter, 1000);

  // Возможность свернуть и снова открыть письмо.
  const letter = $('#letter-content');
  const toggle = $('#letter-toggle');
  toggle.addEventListener('click', () => {
    const collapsed = letter.classList.toggle('collapsed');
    toggle.setAttribute('aria-expanded', String(!collapsed));
    toggle.innerHTML = collapsed ? 'Открыть письмо <span>↓</span>' : 'Свернуть письмо <span>↑</span>';
  });

  // Сердечко запускает лёгкий дождь из сердечек — без звука и всплывающих окон.
  const heartButton = $('#heart-button');
  const hint = $('#heart-hint');
  let clicks = 0;
  heartButton.addEventListener('click', () => {
    clicks++;
    const rect = heartButton.getBoundingClientRect();
    const count = matchMedia('(prefers-reduced-motion: reduce)').matches ? 3 : 12;
    for (let i = 0; i < count; i++) {
      const heart = document.createElement('span');
      heart.className = 'floating-heart';
      heart.textContent = ['♥', '♡', '✦'][Math.floor(Math.random() * 3)];
      heart.style.left = `${rect.left + rect.width / 2 + (Math.random() - .5) * 50}px`;
      heart.style.top = `${rect.top + rect.height / 2}px`;
      heart.style.setProperty('--dx', `${(Math.random() - .5) * 180}px`);
      heart.style.animationDelay = `${Math.random() * .25}s`;
      document.body.append(heart);
      window.setTimeout(() => heart.remove(), 2200);
    }
    hint.textContent = clicks === 1 ? 'Первое сердечко — тебе. И ещё бесконечно много впереди ♥' : 'Каждое сердечко — напоминание о том, как сильно я тебя люблю ♥';
    heartButton.animate([{ transform: 'scale(1)' }, { transform: 'scale(.9)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 360, easing: 'ease-out' });
  });
})();
