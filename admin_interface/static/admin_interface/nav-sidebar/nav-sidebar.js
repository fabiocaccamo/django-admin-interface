(function() {
    // apply the stored nav-sidebar state before the first paint,
    // django applies it only in its deferred nav_sidebar.js,
    // after the content has already been painted
    const main = document.getElementById('main');
    if (main === null) {
        return;
    }
    // same key and default as django's nav_sidebar.js
    const navSidebarIsOpen = localStorage.getItem('django.admin.navSidebarIsOpen');
    main.classList.toggle('shifted', navSidebarIsOpen === null || navSidebarIsOpen === 'true');
})();
