/**
 * CSSPilot
 * Export Utility
 */

async function exportCurrentSite(hostname) {
    const result = await chrome.storage.local.get("sites");

    const sites = result.sites || {};

    if (!sites[hostname]) {

        alert("No profile found.");

        return;

    }

    const backup = {

        app: "CSSPilot",

        version: "1.0.3",

        type: "site",

        hostname,

        exportedAt: new Date().toISOString(),

        profile: sites[hostname]

    };

    const json = JSON.stringify(backup, null, 4);

    const blob = new Blob(
        [json],
        {
            type: "application/json"
        }
    );

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");

    a.href = url;

    a.download = `csspilot_${hostname}.json`;

    a.click();

    URL.revokeObjectURL(url);

}