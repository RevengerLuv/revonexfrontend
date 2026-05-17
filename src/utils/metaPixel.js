const PIXEL_ID = process.env.REACT_APP_REVONEX_META_PIXEL_ID;

export const initPixel = () => {
    if (typeof window !== 'undefined' && PIXEL_ID) {
        window.__revonexPixelIds = window.__revonexPixelIds || new Set();

        !function (f, b, e, v, n, t, s) {
            if (f.fbq) return; n = f.fbq = function () {
                n.callMethod ?
                n.callMethod.apply(n, arguments) : n.queue.push(arguments)
            };
            if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0';
            n.queue = []; t = b.createElement(e); t.async = !0;
            t.src = v; s = b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t, s)
        }(window, document, 'script',
            'https://connect.facebook.net/en_US/fbevents.js');

        if (!window.__revonexPixelIds.has(PIXEL_ID)) {
            window.fbq('init', PIXEL_ID);
            window.__revonexPixelIds.add(PIXEL_ID);
        }
        window.fbq('track', 'PageView');
    }
};

export const trackPixelEvent = (eventName, data = {}) => {
    if (typeof window !== 'undefined' && PIXEL_ID && window.fbq) {
        window.fbq('track', eventName, data);
    }
};

export const trackCustomEvent = (eventName, data = {}) => {
    if (typeof window !== 'undefined' && PIXEL_ID && window.fbq) {
        window.fbq('trackCustom', eventName, data);
    }
};
