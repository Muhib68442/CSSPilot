/**
 * ==========================================
 * CSSPilot Popup
 * Part A - State + Init + Render
 * ==========================================
 */

let currentHostname = "";
let currentProfile = null;
let selectedCSSId = null;

document.addEventListener("DOMContentLoaded", () => {

    document
        .getElementById("dashboard-button")
        ?.addEventListener("click", () => {

            chrome.runtime.openOptionsPage();

        });

    document
        .getElementById("new-css-button")
        ?.addEventListener("click", createNewCSS);

    document
        .getElementById("save-css-button")
        ?.addEventListener("click", saveSelectedCSS);

    document
        .getElementById("delete-css-button")
        ?.addEventListener("click", deleteSelectedCSS);

    document
        .getElementById("test-button")
        ?.addEventListener("click", runVisualTest);

    init();

});

async function init() {

    const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true
    });

    if (!tab) return;

    const response = await chrome.tabs.sendMessage(tab.id, {
        type: "GET_CURRENT_SITE"
    });

    currentHostname = response.data.hostname;

    document.getElementById("current-site").textContent = currentHostname;

    ensureProfile();

}

function ensureProfile() {

    chrome.storage.local.get("sites", (result) => {

        const sites = result.sites || {};

        if (!sites[currentHostname]) {

            sites[currentHostname] = {
                enabled: true,
                css: [],
                javascript: [],
                createdAt: Date.now()
            };

            chrome.storage.local.set({ sites }, loadProfile);

            return;

        }

        loadProfile();

    });

}

function loadProfile() {

    chrome.storage.local.get("sites", (result) => {

        const sites = result.sites || {};

        currentProfile = sites[currentHostname];

        if (!currentProfile)
            return;

        document.getElementById("css-count").textContent =
            currentProfile.css.length;

        renderCSSList();

    });

}

function renderCSSList() {

    const list = document.getElementById("css-list");

    list.innerHTML = "";

    if (currentProfile.css.length === 0) {

        list.innerHTML = `
            <div class="empty">
                No CSS Snippets
            </div>
        `;

        clearEditor();

        return;

    }

    currentProfile.css.forEach((item) => {

        const div = document.createElement("div");

        div.className = "css-item";

        if (item.id === selectedCSSId) {

            div.style.borderColor = "#2d7ef7";
            div.style.background = "#eef5ff";

        }

        div.innerHTML = `
            <strong>${item.enabled ? "🟢" : "⚫"} ${item.name}</strong>
        `;

        div.addEventListener("click", () => {

            selectedCSSId = item.id;

            fillEditor(item);

            renderCSSList();

        });

        list.appendChild(div);

    });

}

function fillEditor(item) {

    document.getElementById("css-name").value =
        item.name;

    document.getElementById("css-content").value =
        item.content;

}

function clearEditor() {

    selectedCSSId = null;

    document.getElementById("css-name").value = "";

    document.getElementById("css-content").value = "";

}

function loadProfile() {

    chrome.storage.local.get("sites", (result) => {

        const sites = result.sites || {};

        currentProfile = sites[currentHostname];

        if (!currentProfile) return;

        document.getElementById("css-count").textContent =
            currentProfile.css.length;

        renderCSSList();

    });

}

// B 
/**
 * ==========================================
 * Part B - CRUD
 * ==========================================
 */

function createNewCSS() {

    selectedCSSId = null;

    clearEditor();

    document.getElementById("css-name").focus();

}

function saveSelectedCSS() {

    const name = document.getElementById("css-name").value.trim();

    const content = document.getElementById("css-content").value;

    if (!name) {

        alert("Please enter a CSS name.");

        return;

    }

    chrome.storage.local.get("sites", (result) => {

        const sites = result.sites || {};

        const profile = sites[currentHostname];

        if (!profile)
            return;

        /**
         * EDIT
         */
        if (selectedCSSId) {

            const css = profile.css.find(item => item.id === selectedCSSId);

            if (!css)
                return;

            css.name = name;

            css.content = content;

        }

        /**
         * CREATE
         */
        else {

            const css = {

                id: Date.now(),

                name,

                content,

                enabled: true,

                createdAt: Date.now(),

                updatedAt: Date.now()

            };

            profile.css.push(css);

            selectedCSSId = css.id;

        }

        chrome.storage.local.set({ sites }, () => {

            loadProfile();

            refreshContentScript();

        });

    });

}

function deleteSelectedCSS() {

    if (!selectedCSSId)
        return;

    if (!confirm("Delete this CSS snippet?"))
        return;

    chrome.storage.local.get("sites", (result) => {

        const sites = result.sites || {};

        const profile = sites[currentHostname];

        if (!profile)
            return;

        profile.css = profile.css.filter(item => {

            return item.id !== selectedCSSId;

        });

        selectedCSSId = null;

        chrome.storage.local.set({ sites }, () => {

            loadProfile();

            clearEditor();

            refreshContentScript();

        });

    });

}

async function refreshContentScript() {

    const [tab] = await chrome.tabs.query({

        active: true,

        currentWindow: true

    });

    if (!tab)
        return;

    chrome.tabs.sendMessage(tab.id, {

        type: "REFRESH_CSS"

    });

}

function renderCSSList() {

    const list = document.getElementById("css-list");

    list.innerHTML = "";

    if (!currentProfile || currentProfile.css.length === 0) {

        list.innerHTML = `
            <div class="empty">
                No CSS Snippets
            </div>
        `;

        return;

    }

    currentProfile.css.forEach((item) => {

        const row = document.createElement("div");

        row.className = "css-item";

        if (item.id === selectedCSSId) {

            row.style.borderColor = "#2d7ef7";
            row.style.background = "#eef5ff";

        }

        const title = document.createElement("div");

        title.innerHTML = `
            <strong>${item.enabled ? "🟢" : "⚫"} ${item.name}</strong>
        `;

        title.style.cursor = "pointer";

        title.onclick = () => {

            selectedCSSId = item.id;

            fillEditor(item);

            renderCSSList();

        };

        const actions = document.createElement("div");

        actions.style.marginTop = "8px";

        const toggle = document.createElement("button");
        toggle.textContent = item.enabled ? "Disable" : "Enable";

        toggle.onclick = (e) => {

            e.stopPropagation();

            toggleCSS(item.id);

        };

        actions.appendChild(toggle);

        row.appendChild(title);

        row.appendChild(actions);

        list.appendChild(row);

    });

}

let testEnabled = false;

async function runVisualTest() {

    testEnabled = !testEnabled;

    const [tab] = await chrome.tabs.query({

        active: true,

        currentWindow: true

    });

    if (!tab)
        return;

    chrome.tabs.sendMessage(tab.id, {

        type: "VISUAL_TEST",

        enabled: testEnabled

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
            refreshContentScript();

        });

    });

}

// EXPORT
document.getElementById("export-site-btn").addEventListener("click", function () {
    exportCurrentSite(currentHostname);
});

// IMPORT 
const importButton = document.getElementById("import-site-btn");
const importFile = document.getElementById("import-file");

importButton.addEventListener("click", function () {
    importFile.click();
});

importFile.addEventListener("change", async function () {

    const file = this.files[0];

    if (!file) {

        return;

    }

    await importCurrentSite(file);

    loadProfile();

    this.value = "";

});