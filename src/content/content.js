/**
 * ==========================================
 * CSSPilot - Content Script
 * Version: 2.0.0
 * ==========================================
 */

console.log("✅ CSSPilot Content Script Loaded");

/**
 * Returns information about the current website.
 */
function getCurrentSite() {

    return {
        hostname: window.location.hostname,
        url: window.location.href,
        origin: window.location.origin,
        title: document.title
    };

}

/**
 * Inject CSS into the current page.
 * (Implementation in next milestone)
 */
function injectCSS(cssId, cssText) {

    removeCSS(cssId);

    const style = document.createElement("style");

    style.id = "csspilot-" + cssId;

    style.textContent = cssText;

    document.head.appendChild(style);

}

/**
 * Remove injected CSS.
 * (Implementation in next milestone)
 */
function removeCSS(cssId) {

    const style = document.getElementById("csspilot-" + cssId);

    if (style) {

        style.remove();

    }

}

/**
 * Update all injected CSS.
 * (Implementation in next milestone)
 */
function refreshCSS() {

    chrome.storage.local.get("sites", (result) => {

        const sites = result.sites || {};

        const profile = sites[location.hostname];

        if (!profile) return;

        profile.css.forEach((item) => {

            if (item.enabled) {

                injectCSS(item.id, item.content);

            } else {

                removeCSS(item.id);

            }

        });

    });

}

refreshCSS();

/**
 * Message Listener
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {

    switch (message.type) {

        case "GET_CURRENT_SITE":

            sendResponse({
                success: true,
                data: getCurrentSite()
            });

            break;

        case "REFRESH_CSS":

            refreshCSS();

            sendResponse({
                success: true
            });

            break;

        case "VISUAL_TEST":

            if (message.enabled) {

                injectCSS(
                    "__visual_test__",
                    `
            *{
                color:red !important;
            }
            `
                );

            } else {

                removeCSS("__visual_test__");

            }

            sendResponse({
                success: true
            });

            break;

        default:

            sendResponse({
                success: false,
                message: "Unknown message type."
            });

    }

    return true;

});