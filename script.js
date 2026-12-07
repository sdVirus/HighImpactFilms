const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.site-nav');
const navLinks = document.querySelectorAll('.site-nav a');
const header = document.querySelector('.site-header');
const hero = document.querySelector('.hero');
const hasPersistentHeader = document.body.classList.contains('vlog-page') || document.body.classList.contains('service-page');

function closeMenu() {
  navigation.classList.remove('is-open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.querySelector('.visually-hidden').textContent = 'Open menu';
}

menuButton.addEventListener('click', () => {
  const isOpen = navigation.classList.toggle('is-open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.querySelector('.visually-hidden').textContent = isOpen ? 'Close menu' : 'Open menu';
});

navLinks.forEach((link) => link.addEventListener('click', closeMenu));

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMenu();
});

function updateHeaderVisibility() {
  header.classList.toggle('is-visible', hasPersistentHeader || window.scrollY > 80);
}

window.addEventListener('scroll', updateHeaderVisibility, { passive: true });
updateHeaderVisibility();

function useHeroForCountry(countryCode) {
  if (!hero) return;
  hero.classList.toggle('hero--outside-india', countryCode.toLowerCase() !== 'in');
}

async function setHeroForVisitorLocation() {
  if (!hero) return;
  const savedCountry = sessionStorage.getItem('hif-visitor-country');
  if (savedCountry) {
    useHeroForCountry(savedCountry);
    return;
  }

  if (!navigator.geolocation) return;

  navigator.geolocation.getCurrentPosition(
    async ({ coords }) => {
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${coords.latitude}&lon=${coords.longitude}&zoom=3`,
          { headers: { Accept: 'application/json' } },
        );
        if (!response.ok) return;

        const location = await response.json();
        const countryCode = location.address?.country_code;
        if (!countryCode) return;

        sessionStorage.setItem('hif-visitor-country', countryCode);
        useHeroForCountry(countryCode);
      } catch {
        // The default shooting image remains in place if country lookup is unavailable.
      }
    },
    () => {
      // The default shooting image remains in place when location access is declined.
    },
    { enableHighAccuracy: false, maximumAge: 86_400_000, timeout: 8_000 },
  );
}

setHeroForVisitorLocation();

document.querySelector('#year').textContent = new Date().getFullYear();
