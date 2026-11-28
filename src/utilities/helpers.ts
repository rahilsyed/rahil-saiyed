// Collects the visitor's browser, screen, device and page details for /api/visitor/track
export const getVisitorData = () => {
    const nav = navigator as Navigator & { deviceMemory?: number };

    return {
        browserData: {
            userAgent: nav.userAgent,
            language: nav.language,
            languages: [...nav.languages],
            platform: nav.platform,
            cookiesEnabled: nav.cookieEnabled,
            hardwareConcurrency: nav.hardwareConcurrency,
            deviceMemory: nav.deviceMemory ?? null, // Not available in Firefox / Safari
            maxTouchPoints: nav.maxTouchPoints,
        },
        screenData: {
            width: window.screen.width,
            height: window.screen.height,
            availWidth: window.screen.availWidth,
            availHeight: window.screen.availHeight,
            pixelRatio: window.devicePixelRatio,
        },
        deviceData: {
            viewportWidth: window.innerWidth,
            viewportHeight: window.innerHeight,
            online: nav.onLine,
        },
        websiteData: {
            url: window.location.href,
            hostname: window.location.hostname,
            pathname: window.location.pathname,
            referrer: document.referrer || null,
            title: document.title,
        },
        clientTimestamp: new Date().toISOString(),
    };
};
