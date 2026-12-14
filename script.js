// 1. Coins les cartes et le panneau GitHub
for (const el of document.querySelectorAll('.tarot, .panel')) {
  el.insertAdjacentHTML('beforeend',
    [1, 2, 3, 4].map(i => `<svg class="corner c${i}" aria-hidden="true"><use href="#corner"/></svg>`).join(''));
}

// un clic sur une compétence met en avant les projets qui l’utilisent
const chips = document.querySelectorAll('.chip');
const cards = document.querySelectorAll('.tarot');
const hint = document.getElementById('hint');

chips.forEach(chip => chip.addEventListener('click', () => {
  const wasOn = chip.getAttribute('aria-pressed') === 'true';
  chips.forEach(c => c.setAttribute('aria-pressed', 'false'));
  chip.setAttribute('aria-pressed', String(!wasOn));

  let count = 0;
  cards.forEach(card => {
    const match = !wasOn && (card.dataset.tech ?? '').split(' ').includes(chip.dataset.k);
    card.classList.toggle('hit', match);
    card.classList.toggle('dim', !wasOn && !match);
    count += match;
  });
  hint.textContent = wasOn ? '' : count
    ? `${chip.textContent} : utilisé dans ${count} projet${count > 1 ? 's' : ''} ci-dessus.`
    : `${chip.textContent} : pas encore associé à un projet ci-dessus.`;
}));

// Initialisation du calendrier GitHub (sans les streaks)
if (typeof GitHubCalendar === 'function') {
  try {
    GitHubCalendar(".calendar", "BULUT-Melissa-25006748", { 
      responsive: true, 
      global_stats: false 
    });
  } catch (err) {
    console.error('Erreur GitHubCalendar :', err);
  }
}

// Bascule mode clair / mode sombre
const themeToggle = document.getElementById('themeToggle');
const applyTheme = (theme) => {
  const isLight = theme === 'light';
  document.documentElement.setAttribute('data-theme', isLight ? 'light' : 'dark');
  if (themeToggle) {
    const useEl = themeToggle.querySelector('use');
    if (useEl) useEl.setAttribute('href', isLight ? '#m-cres' : '#m-sun');
    themeToggle.setAttribute('aria-label', isLight ? 'Passer en mode sombre' : 'Passer en mode clair');
  }
};

applyTheme(localStorage.getItem('theme') || 'dark');

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    const update = () => {
      localStorage.setItem('theme', next);
      applyTheme(next);
    };

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduceMotion) {
      update();
      return;
    }

    // Animation circulaire via View Transitions API
    // Source : https://developer.mozilla.org/fr/docs/Web/API/Document/startViewTransition
    const rect = themeToggle.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = document.startViewTransition(update);
    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`
          ]
        },
        {
          duration: 550,
          easing: 'cubic-bezier(.4, 0, .2, 1)',
          pseudoElement: '::view-transition-new(root)'
        }
      );
    }).catch(() => {});
  });
}