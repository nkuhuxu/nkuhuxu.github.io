/**
 * Shared site shell renderer for static pages.
 * Injects the navigation, footer, skip link, and back-to-top button.
 */

(function() {
  const NAV_ITEMS = [
    { key: 'home', href: 'index.html', label: 'Home' },
    { key: 'publications', href: 'publications.html', label: 'Publications' },
    { key: 'projects', href: 'projects.html', label: 'Projects' },
    { key: 'cv', href: 'cv.html', label: 'CV' }
  ];

  const FOOTER_SOCIALS = [
    {
      href: siteProfile.github,
      label: 'GitHub',
      icon: '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>'
    },
    {
      href: siteProfile.scholar,
      label: 'Google Scholar',
      icon: '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M5.242 13.769L0 9.5 12 0l12 9.5-5.242 4.269C17.548 11.249 14.978 9.5 12 9.5c-2.977 0-5.548 1.748-6.758 4.269zM12 10a7 7 0 1 0 0 14 7 7 0 0 0 0-14z"/></svg>'
    }
  ];

  function whenReady(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn);
      return;
    }
    fn();
  }

  function getCurrentPage() {
    return document.body.dataset.page;
  }

  function buildNav() {
    const currentPage = getCurrentPage();
    const hasMainContent = Boolean(document.getElementById('main-content'));
    const navLinks = NAV_ITEMS.map((item) => {
      const ariaCurrent = item.key === currentPage ? ' aria-current="page"' : '';
      return `<a href="${item.href}" class="nav-button"${ariaCurrent}>${item.label}</a>`;
    }).join('');

    return `${hasMainContent ? '<a href="#main-content" class="skip-link">Skip to main content</a>' : ''}
  <nav class="nav-buttons" role="navigation" aria-label="Main navigation">
    ${navLinks}
    <button id="theme-toggle" class="theme-toggle" aria-label="Toggle dark mode" title="Toggle dark/light mode"></button>
  </nav>`;
  }

  function buildFooter() {
    const socialLinks = FOOTER_SOCIALS.map((item) => `
        <a href="${item.href}" aria-label="${item.label}" target="_blank" rel="noopener">
          ${item.icon}
        </a>`).join('');

    return `
  <div class="page-shell-footer">
    <footer class="site-footer">
      <div class="footer-social">${socialLinks}
      </div>
      <p class="footer-copyright">© 2026 ${siteProfile.name}<span class="footer-credit">Template by <a href="https://github.com/Arvid-pku/Academic-Homepage-Template" target="_blank" rel="noopener">Arvid</a> · Thanks to <a href="https://xunjianyin.github.io/" target="_blank" rel="noopener">Xunjian Yin</a></span></p>
    </footer>
  </div>
  <button id="back-to-top" class="back-to-top" aria-label="Back to top">
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"></polyline></svg>
  </button>`;
  }

  function injectSiteShell() {
    const navMount = document.getElementById('site-nav');
    if (navMount) {
      navMount.innerHTML = buildNav();
    }

    const footerMount = document.getElementById('site-footer');
    if (footerMount) {
      footerMount.innerHTML = buildFooter();
    }
  }

  whenReady(injectSiteShell);
})();
