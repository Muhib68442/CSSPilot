console.log("Popup Loaded");

async function init() {

    try {

        const tabs = await chrome.tabs.query({
            active: true,
            currentWindow: true
        });

        const tab = tabs[0];

        if (!tab) {
            return;
        }

        const response = await chrome.tabs.sendMessage(tab.id, {
            type: "GET_CURRENT_SITE"
        });

        const hostname = response.data.hostname;

        document.getElementById("current-site").textContent = hostname;

        chrome.storage.local.get("sites", (result) => {

            let sites = result.sites || {};

            if (sites[hostname]) {

                document.getElementById("profile-status").textContent = "Existing";

            } else {

                sites[hostname] = {
                    enabled: true,
                    css: [],
                    javascript: [],
                    createdAt: Date.now()
                };

                chrome.storage.local.set({ sites }, () => {

                    document.getElementById("profile-status").textContent = "Created";

                    console.log("Profile Created");

                });

            }

        });

    } catch (error) {

        console.error(error);

        document.getElementById("current-site").textContent = "Unavailable";

        document.getElementById("profile-status").textContent = "Error";

    }

}

document.addEventListener("DOMContentLoaded", () => {

    document
        .getElementById("dashboard-button")
        .addEventListener("click", () => {

            chrome.runtime.openOptionsPage();

        });

    init();

});