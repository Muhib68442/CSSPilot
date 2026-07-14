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

    switch (message.type) {

        case "GET_CURRENT_SITE":

            sendResponse({
                success: true,
                data: currentSite
            });

            break;

        default:

            sendResponse({
                success: false,
                message: "Unknown message."
            });

    }

    return true;

});