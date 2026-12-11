(function() {
    // the scrollable sticky elements (nav-sidebar, sticky list-filter)

    // the elements before the given one in the page flow: the previous siblings
    // of the element and of each of its ancestors
    const getElementsAbove = (element) => {
        const elementsAbove = [];
        for (let node = element; node !== null && node !== document.body; node = node.parentElement) {
            for (let sibling = node.previousElementSibling; sibling !== null; sibling = sibling.previousElementSibling) {
                elementsAbove.push(sibling);
            }
        }
        return elementsAbove;
    };

    const isScrollable = (element) => element.scrollHeight > element.clientHeight;

    // fit the element to the visible part of the viewport: its css max-height,
    // based on 100vh, ignores what is above it before the page is scrolled
    // and the sticky footer below it
    const fitStickyMaxHeight = (element, getBottomLimit, observedElements) => {
        let isUpdateRequested = false;
        const updateMaxHeight = () => {
            isUpdateRequested = false;
            // hidden (eg. display: none on small screens): nothing to fit
            if (element.offsetParent === null) {
                return;
            }
            const style = window.getComputedStyle(element);
            // not sticky (eg. on small screens): the css height applies
            if (style.position !== 'sticky') {
                element.style.maxHeight = '';
                element.style.overscrollBehavior = '';
                return;
            }
            const stickyTop = parseFloat(style.top) || 0;
            const visibleTop = Math.max(element.getBoundingClientRect().top, stickyTop);
            element.style.maxHeight = `${Math.max(0, getBottomLimit(stickyTop) - visibleTop)}px`;
            // scrolling to the end of the element must not scroll the page,
            // only when scrollable: chromium contains the scroll even when it is not
            element.style.overscrollBehavior = isScrollable(element) ? 'contain' : '';
        };
        const requestUpdate = () => {
            if (!isUpdateRequested) {
                isUpdateRequested = true;
                window.requestAnimationFrame(updateMaxHeight);
            }
        };
        window.addEventListener('scroll', requestUpdate, { passive: true });
        window.addEventListener('resize', requestUpdate, { passive: true });
        // the elements above (and the element content) can change height without
        // a scroll or a resize, eg. when the logo loads or the sidebar is filtered;
        // border-box: padding and border changes count too
        const resizeObserver = new ResizeObserver(requestUpdate);
        for (const observedElement of observedElements) {
            resizeObserver.observe(observedElement, { box: 'border-box' });
        }
        updateMaxHeight();
    };

    // keep the wheel scrolling inside the element at its ends: the css
    // overscroll-behavior: contain is ignored by firefox when the wheel
    // starts with the element already scrolled to the end
    const containWheelScroll = (element) => {
        element.addEventListener('wheel', (event) => {
            // ctrl/cmd + wheel zooms the page
            if (event.ctrlKey || event.metaKey) {
                return;
            }
            // not scrollable: the wheel scrolls the page
            if (!isScrollable(element)) {
                return;
            }
            const isAtTop = element.scrollTop <= 0;
            const isAtBottom = element.scrollTop + element.clientHeight >= element.scrollHeight - 1;
            if ((event.deltaY < 0 && isAtTop) || (event.deltaY > 0 && isAtBottom)) {
                event.preventDefault();
            }
        }, { passive: false });
    };

    const getViewportBottom = () => document.documentElement.clientHeight;

    const navSidebar = document.getElementById('nav-sidebar');
    if (navSidebar !== null) {
        fitStickyMaxHeight(navSidebar, getViewportBottom, [navSidebar, ...getElementsAbove(navSidebar)]);
        containWheelScroll(navSidebar);
    }

    const listFilter = document.getElementById('changelist-filter');
    if (listFilter !== null) {
        const footer = document.querySelector('#changelist .changelist-footer');
        const isFooterFixed = () => footer !== null && window.getComputedStyle(footer).position === 'fixed';
        // stop above the sticky footer (or the viewport bottom),
        // with the same margin the filter keeps from the top when sticky
        const getListFilterBottom = (stickyTop) => {
            const bottom = isFooterFixed() ? footer.getBoundingClientRect().top : getViewportBottom();
            return bottom - stickyTop;
        };
        const observedElements = [listFilter, ...getElementsAbove(listFilter)];
        if (footer !== null) {
            observedElements.push(footer);
        }
        fitStickyMaxHeight(listFilter, getListFilterBottom, observedElements);
        containWheelScroll(listFilter);
    }
})();
