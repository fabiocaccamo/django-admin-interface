(function() {
    // same key and default as django's nav_sidebar.js
    const NAV_SIDEBAR_IS_OPEN_STORAGE_KEY = 'django.admin.navSidebarIsOpen';

    // apply the stored nav-sidebar state before the first paint,
    // django applies it only in its deferred nav_sidebar.js,
    // after the content has already been painted
    const main = document.getElementById('main');
    if (main === null) {
        return;
    }
    const navSidebarIsOpen = localStorage.getItem(NAV_SIDEBAR_IS_OPEN_STORAGE_KEY);
    main.classList.toggle('shifted', navSidebarIsOpen === null || navSidebarIsOpen === 'true');
})();
