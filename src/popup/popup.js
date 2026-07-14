async function loadCurrentSite() {

    const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true
    });

    if (!tab.id) {

        return;

    }

    const response = await chrome.tabs.sendMessage(tab.id, {
        type: "GET_CURRENT_SITE"
    });

    if (!response.success) {

        return;

    }

    document.getElementById("current-site").textContent =
        response.data.hostname;

}

document
    .getElementById("dashboard-button")
    .addEventListener("click", () => {

        chrome.runtime.openOptionsPage();

    });

loadCurrentSite();