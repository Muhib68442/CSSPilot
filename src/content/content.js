/**
 * CSSPilot
 * Content Script
 * Version: 2.0.0
 */

console.log("✅ CSSPilot Content Script Loaded");

const currentSite = {
    url: window.location.href,
    origin: window.location.origin,
    hostname: window.location.hostname,
    title: document.title
};

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {

    if (message.type === "GET_CURRENT_SITE") {

        sendResponse({
            success: true,
            data: {
                hostname: location.hostname,
                url: location.href,
                title: document.title
            }
        });

    }

    return true;

});