console.log("Popup Loaded");

let currentHostname = "";

document.addEventListener("DOMContentLoaded", () => {

    document
        .getElementById("dashboard-button")
        .addEventListener("click", () => {

            chrome.runtime.openOptionsPage();

        });

    document
        .getElementById("add-css-button")
        .addEventListener("click", addDummyCSS);

    init();

});

async function init() {

    try {

        const [tab] = await chrome.tabs.query({
            active: true,
            currentWindow: true
        });

        const response = await chrome.tabs.sendMessage(tab.id, {
            type: "GET_CURRENT_SITE"
        });

        currentHostname = response.data.hostname;

        document.getElementById("current-site").textContent = currentHostname;

        chrome.storage.local.get("sites", (result) => {

            let sites = result.sites || {};

            if (!sites[currentHostname]) {

                sites[currentHostname] = {
                    enabled: true,
                    css: [],
                    javascript: [],
                    createdAt: Date.now()
                };

                chrome.storage.local.set({ sites }, () => {
                    loadProfile();
                });

            } else {

                loadProfile();

            }

        });

    } catch (error) {

        console.error(error);

    }

}

function loadProfile() {

    chrome.storage.local.get("sites", (result) => {

        const sites = result.sites || {};

        const profile = sites[currentHostname];

        document.getElementById("profile-status").textContent = "Existing";

        document.getElementById("css-count").textContent =
            profile.css.length;

        renderCSSList(profile.css);

    });

}
function renderCSSList(cssArray) {

    const list = document.getElementById("css-list");

    list.innerHTML = "";

    cssArray.forEach((item) => {

        const div = document.createElement("div");

        div.className = "css-item";

        div.textContent =
            (item.enabled ? "🟢 " : "⚫ ") + item.name;

        div.addEventListener("click", () => {

            toggleCSS(item.id);

        });

        list.appendChild(div);

    });

}
function addDummyCSS() {

    chrome.storage.local.get("sites", (result) => {

        let sites = result.sites || {};

        sites[currentHostname].css.push({

            id: Date.now(),

            name: "New CSS " + (sites[currentHostname].css.length + 1),

            enabled: true,

            content: `html{
    filter:hue-rotate(90deg) !important;
}
`

        });

        chrome.storage.local.set({

            sites

        }, () => {

            loadProfile();

            console.log("Dummy CSS Added");

        });

    });

}

function toggleCSS(cssId) {

    chrome.storage.local.get("sites", (result) => {

        let sites = result.sites || {};

        let profile = sites[currentHostname];

        profile.css.forEach((item) => {

            if (item.id === cssId) {

                item.enabled = !item.enabled;

            }

        });

        chrome.storage.local.set({ sites }, async () => {

            const [tab] = await chrome.tabs.query({
                active: true,
                currentWindow: true
            });

            chrome.tabs.sendMessage(tab.id, {
                type: "REFRESH_CSS"
            });

            loadProfile();

        });

    });

}