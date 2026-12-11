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

    // fit the nav-sidebar to the visible part of the viewport,
    // django limits it to 100vh, ignoring the header and breadcrumbs above it
    // until the page is scrolled past them
    document.addEventListener('DOMContentLoaded', () => {
        const navSidebar = document.getElementById('nav-sidebar');
        if (navSidebar === null) {
            return;
        }
        let isUpdateRequested = false;
        const updateMaxHeight = () => {
            isUpdateRequested = false;
            // hidden (eg. display: none on small screens): nothing to fit
            if (navSidebar.offsetParent === null) {
                return;
            }
            const visibleTop = Math.max(0, navSidebar.getBoundingClientRect().top);
            navSidebar.style.maxHeight = `${document.documentElement.clientHeight - visibleTop}px`;
        };
        const requestUpdate = () => {
            if (!isUpdateRequested) {
                isUpdateRequested = true;
                window.requestAnimationFrame(updateMaxHeight);
            }
        };
        window.addEventListener('scroll', requestUpdate, { passive: true });
        window.addEventListener('resize', requestUpdate, { passive: true });
        // the elements above the sidebar (header, breadcrumbs, ...) can change height
        // without a scroll or a resize, eg. when the logo loads
        const resizeObserver = new ResizeObserver(requestUpdate);
        for (let element = main.previousElementSibling; element !== null; element = element.previousElementSibling) {
            // border-box: padding and border changes move the sidebar too
            resizeObserver.observe(element, { box: 'border-box' });
        }
        updateMaxHeight();
    });
})();
