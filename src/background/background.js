/**
 * CSSPilot
 * Background Service Worker
 * Version: 2.0.0
 */

console.log("=================================");
console.log("🚀 CSSPilot Background Started");
console.log("Version: 2.0.0");
console.log("=================================");

chrome.runtime.onInstalled.addListener((details) => {

    console.log("Extension Installed");

    console.log({
        reason: details.reason,
        previousVersion: details.previousVersion ?? null
    });

});

chrome.runtime.onStartup.addListener(() => {

    console.log("Browser Startup");

});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {

    console.log("Incoming Message");

    console.log({
        message,
        sender
    });

    sendResponse({
        success: true
    });

    return true;

});