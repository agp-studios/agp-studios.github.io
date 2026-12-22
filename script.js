
/* =========================================
   AGP STUDIOS — GLOBAL SCRIPT
========================================= */

/* MOBILE NAVIGATION */

const menuButton = document.querySelector('.menu-btn');
const nav = document.querySelector('.nav-links');

if (menuButton && nav) {
  menuButton.addEventListener('click', () => {
    const open = nav.classList.toggle('open');

    menuButton.setAttribute(
      'aria-expanded',
      String(open)
    );
  });
}

/* ACTIVE NAVIGATION PAGE */

const page = document.body.dataset.page;

document.querySelectorAll('.nav-links a, .nav-utilities a').forEach(link => {
  if (link.dataset.page === page) {
    link.setAttribute('aria-current', 'page');
  }
});

/* DYNAMIC COPYRIGHT YEAR */

document.querySelectorAll('[data-year]').forEach(el => {
  el.textContent = new Date().getFullYear();
});


/* =========================================
   AGP STUDIOS — DEVICE THEME + MANUAL TOGGLE
========================================= */

const THEME_KEY = 'agp-studios-theme';

const themeIcons = {
  light: '☀',
  dark: '☾'
};

const themeNames = {
  light: 'Light',
  dark: 'Dark'
};

const themeButton = document.createElement('button');

themeButton.type = 'button';
themeButton.className = 'theme-toggle';
themeButton.setAttribute('aria-label', 'Change website theme');

const mediaQuery = window.matchMedia(
  '(prefers-color-scheme: light)'
);

/* null means automatically follow the device */
let currentTheme = null;

/* LOAD SAVED PREFERENCE */

try {
  const savedTheme = localStorage.getItem(THEME_KEY);

  if (savedTheme === 'light' || savedTheme === 'dark') {
    currentTheme = savedTheme;
  } else if (savedTheme === 'system') {
    localStorage.removeItem(THEME_KEY);
  }
} catch (error) {
  console.warn('AGP theme preference could not be loaded.');
}

/* GET ACTIVE THEME */

function getEffectiveTheme() {
  return currentTheme ||
    (mediaQuery.matches ? 'light' : 'dark');
}

/* APPLY THEME */

function applyTheme() {
  const root = document.documentElement;

  if (currentTheme === null) {
    root.removeAttribute('data-theme');
  } else {
    root.setAttribute('data-theme', currentTheme);
  }

  const effectiveTheme = getEffectiveTheme();

  const nextTheme =
    effectiveTheme === 'light' ? 'dark' : 'light';

  themeButton.textContent = themeIcons[effectiveTheme];

  themeButton.title = `Switch to ${themeNames[nextTheme]} theme`;

  themeButton.setAttribute(
    'aria-label',
    `Current theme: ${themeNames[effectiveTheme]}. Click to switch to ${themeNames[nextTheme]}.`
  );

  /* Update browser theme color */

  const themeColor = document.querySelector(
    'meta[name="theme-color"]'
  );

  if (themeColor) {
    themeColor.content =
      effectiveTheme === 'light' ? '#f6f4fb' : '#090711';
  }
}

/* SAVE PREFERENCE */

function saveTheme() {
  try {
    localStorage.setItem(THEME_KEY, currentTheme);
  } catch (error) {
    console.warn('AGP theme preference could not be saved.');
  }
}

/* TOGGLE BETWEEN LIGHT AND DARK */

themeButton.addEventListener('click', () => {
  const effectiveTheme = getEffectiveTheme();

  currentTheme =
    effectiveTheme === 'light' ? 'dark' : 'light';

  saveTheme();
  applyTheme();
});

/* ADD THEME BUTTON TO UTILITY PILL */

const navUtilities = document.querySelector('.nav-utilities');

if (navUtilities) {
  navUtilities.appendChild(themeButton);
}

/* FOLLOW DEVICE THEME CHANGES */

function handleSystemThemeChange() {
  if (currentTheme === null) {
    applyTheme();
  }
}

if (mediaQuery.addEventListener) {
  mediaQuery.addEventListener(
    'change',
    handleSystemThemeChange
  );
} else {
  mediaQuery.addListener(handleSystemThemeChange);
}

/* INITIALISE */

applyTheme();


/* =========================================
   AGP STUDIOS — GLOBAL WEBSITE SEARCH
========================================= */

const searchPages = [
  {
    url: 'index.html',
    name: 'Home',
    keywords: 'AGP STUDIOS creative studio music games software community Frame OS'
  },
  {
    url: 'music.html',
    name: 'Music',
    keywords: 'AGP BHARAT instrumental music songs tracks releases audio player'
  },
  {
    url: 'games.html',
    name: 'Games',
    keywords: 'AGP GAMES game development FPS 2D 3D horror gaming'
  },
  {
    url: 'software.html',
    name: 'Software',
    keywords: 'Frame OS AGP software applications projects development'
  },
  {
    url: 'community.html',
    name: 'Community',
    keywords: 'Discord social links community AGP STUDIOS'
  },
  {
    url: 'about.html',
    name: 'About',
    keywords: 'about AGP STUDIOS creator information'
  },
  {
    url: 'settings.html',
    name: 'Settings',
    keywords: 'theme light dark system volume motion preferences'
  },
  {
    url: 'updates.html',
    name: "What's New",
    keywords: 'updates changelog announcements features fixes releases'
  }
];

/* CREATE SEARCH BUTTON */

const searchButton = document.createElement('button');

searchButton.type = 'button';
searchButton.className = 'search-toggle';
searchButton.textContent = '⌕';
searchButton.setAttribute('aria-label', 'Search website');
searchButton.title = 'Search website (Ctrl + K)';

if (navUtilities) {
  navUtilities.insertBefore(
    searchButton,
    navUtilities.firstChild
  );
}

/* CREATE SEARCH WINDOW */

const searchOverlay = document.createElement('div');

searchOverlay.className = 'search-overlay';
searchOverlay.setAttribute('aria-hidden', 'true');

searchOverlay.innerHTML = `
  <div class="search-dialog" role="dialog" aria-modal="true" aria-label="Website search">
    <div class="search-header">
      <h2>Search AGP STUDIOS</h2>
      <button type="button" class="search-close" aria-label="Close search">×</button>
    </div>

    <input
      type="search"
      class="search-input"
      placeholder="Search music, games, software..."
      autocomplete="off"
    >

    <div class="search-results"></div>
  </div>
`;

document.body.appendChild(searchOverlay);

/* GET SEARCH ELEMENTS */

const searchClose = searchOverlay.querySelector('.search-close');
const searchInput = searchOverlay.querySelector('.search-input');
const searchResults = searchOverlay.querySelector('.search-results');

/* SEARCH WEBSITE PAGES */

function displaySearchResults(query) {
  searchResults.replaceChildren();

  if (!query.trim()) {
    const message = document.createElement('p');
    message.className = 'search-empty';
    message.textContent = 'Start typing to search AGP STUDIOS.';
    searchResults.appendChild(message);
    return;
  }

  const words = query.toLowerCase().trim().split(/\s+/);

  const matches = searchPages.filter(page => {
    const searchable = (
      page.name + ' ' + page.keywords
    ).toLowerCase();

    return words.every(word => searchable.includes(word));
  });

  if (!matches.length) {
    const empty = document.createElement('p');
    empty.className = 'search-empty';
    empty.textContent = 'No results found. Try another search.';
    searchResults.appendChild(empty);
    return;
  }

  matches.forEach(page => {
    const result = document.createElement('a');
    result.className = 'search-result';
    result.href = page.url;

    const title = document.createElement('strong');
    title.textContent = page.name;

    const description = document.createElement('span');
    description.textContent = page.keywords;

    result.append(title, description);
    searchResults.appendChild(result);
  });
}

/* OPEN AND CLOSE SEARCH */

function openSearch() {
  searchOverlay.classList.add('active');
  searchOverlay.setAttribute('aria-hidden', 'false');
  searchInput.value = '';
  displaySearchResults('');
  searchInput.focus();
}

function closeSearch() {
  searchOverlay.classList.remove('active');
  searchOverlay.setAttribute('aria-hidden', 'true');
  searchButton.focus();
}

searchButton.addEventListener('click', openSearch);
searchClose.addEventListener('click', closeSearch);

searchOverlay.addEventListener('click', event => {
  if (event.target === searchOverlay) {
    closeSearch();
  }
});

searchInput.addEventListener('input', () => {
  displaySearchResults(searchInput.value);
});

/* KEYBOARD SHORTCUTS */

document.addEventListener('keydown', event => {
  if (
    (event.ctrlKey || event.metaKey) &&
    event.key.toLowerCase() === 'k'
  ) {
    event.preventDefault();
    openSearch();
  }

  if (
    event.key === 'Escape' &&
    searchOverlay.classList.contains('active')
  ) {
    closeSearch();
  }
});

/* =========================================
   AGP STUDIOS — SMART NAVIGATION PILL
========================================= */

const navLinks = document.querySelector('.nav-links');

if (navLinks) {
  const indicator = document.createElement('span');
  indicator.className = 'nav-indicator';
  navLinks.appendChild(indicator);

  const transitionKey = 'agp-nav-transition';
  const previousKey = 'agp-nav-previous-page';
  const lastMainKey = 'agp-nav-last-main-page';

  let transitionType = null;
  let previousPage = null;
  let lastMainPage = null;

  try {
    transitionType = sessionStorage.getItem(transitionKey);
    previousPage = sessionStorage.getItem(previousKey);
    lastMainPage = sessionStorage.getItem(lastMainKey);

    sessionStorage.removeItem(transitionKey);
    sessionStorage.removeItem(previousKey);
  } catch (error) {
    // Navigation works even when session storage is unavailable.
  }

  const activeLink = navLinks.querySelector(
    'a[aria-current="page"]'
  );

  const allMainLinks = [
    ...navLinks.querySelectorAll('a[data-page]')
  ];

  const previousLink = allMainLinks.find(
    link => link.dataset.page === previousPage
  );

  function positionIndicator(link) {
  const navRect = navLinks.getBoundingClientRect();
  const linkRect = link.getBoundingClientRect();

  const x = linkRect.left - navRect.left - navLinks.clientLeft;
  const y = linkRect.top - navRect.top - navLinks.clientTop;

  indicator.style.transform =
    `translate3d(${x}px, ${y}px, 0)`;

  indicator.style.width = `${linkRect.width}px`;
  indicator.style.height = `${linkRect.height}px`;
}

  function enableAnimation(callback) {
    requestAnimationFrame(() => {
      indicator.style.transition = '';
      requestAnimationFrame(callback);
    });
  }

  if (activeLink) {
    try {
      sessionStorage.setItem(
        lastMainKey,
        activeLink.dataset.page
      );
    } catch (error) {}

    if (
      transitionType === 'slide' &&
      previousLink &&
      previousLink !== activeLink
    ) {
      indicator.style.transition = 'none';
      positionIndicator(previousLink);

      void indicator.offsetWidth;

      enableAnimation(() => {
        positionIndicator(activeLink);
      });

    } else if (transitionType === 'fade-in') {
  indicator.style.transition = 'none';
  indicator.style.opacity = '0';

  const showIndicator = () => {
    positionIndicator(activeLink);
    void indicator.offsetWidth;

    enableAnimation(() => {
      indicator.style.opacity = '1';
    });
  };

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(showIndicator);
  } else {
    showIndicator();
  }

    } else {
      indicator.style.transition = 'none';
      positionIndicator(activeLink);
      indicator.style.opacity = '1';

      void indicator.offsetWidth;

      indicator.style.transition = '';
    }

  } else {
    const fadeLink = previousLink ||
      allMainLinks.find(link =>
        link.dataset.page === lastMainPage
      );

    if (transitionType === 'fade-out' && fadeLink) {
      indicator.style.transition = 'none';
      positionIndicator(fadeLink);
      indicator.style.opacity = '1';

      void indicator.offsetWidth;

      enableAnimation(() => {
        indicator.style.opacity = '0';
      });
    } else {
      indicator.style.opacity = '0';
    }
  }

  /* Main navigation clicks */

  allMainLinks.forEach(link => {
    link.addEventListener('click', () => {
      try {
        if (activeLink) {
          sessionStorage.setItem(
            previousKey,
            activeLink.dataset.page
          );
          sessionStorage.setItem(transitionKey, 'slide');
        } else {
          sessionStorage.setItem(transitionKey, 'fade-in');
        }
      } catch (error) {}
    });
  });

  /* About and Settings clicks */

  document.querySelectorAll(
    '.nav-utilities a[data-page]'
  ).forEach(link => {
    link.addEventListener('click', () => {
      try {
        if (activeLink) {
          sessionStorage.setItem(
            previousKey,
            activeLink.dataset.page
          );
          sessionStorage.setItem(transitionKey, 'fade-out');
        } else {
          sessionStorage.setItem(transitionKey, 'hidden');
        }
      } catch (error) {}
    });
  });

  /* Keep alignment after resizing */

  window.addEventListener('resize', () => {
    if (activeLink) {
      indicator.style.transition = 'none';
      positionIndicator(activeLink);
      void indicator.offsetWidth;
      indicator.style.transition = '';
    }
  });
}
