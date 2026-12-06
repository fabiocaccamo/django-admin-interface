(function() {
    document.addEventListener('DOMContentLoaded', () => {
        document.querySelectorAll('.list-filter-dropdown select').forEach(select => {
            select.addEventListener('change', (event) => {
                const value = event.target.value;
                if (!value) {
                    return;
                }

                // follow only same-origin urls, javascript: and external urls have a different origin
                const url = new URL(value, window.location.href);
                if (url.origin === window.location.origin) {
                    window.location = url.href;
                }
            });
        });
    });
})();
