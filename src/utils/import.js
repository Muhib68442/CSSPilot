/**
 * CSSPilot
 * Import Utility
 */

async function importCurrentSite(file) {

    if (!file) {

        alert("No file selected.");

        return;

    }

    const text = await file.text();

    let backup;

    try {

        backup = JSON.parse(text);

    } catch {

        alert("Invalid JSON file.");

        return;

    }

    if (backup.app !== "CSSPilot") {

        alert("Invalid CSSPilot backup.");

        return;

    }

    if (backup.type !== "site") {

        alert("This is not a site backup.");

        return;

    }

    const result = await chrome.storage.local.get("sites");

    const sites = result.sites || {};

    sites[backup.hostname] = backup.profile;

    await chrome.storage.local.set({

        sites

    });

    alert("Profile imported successfully.");

}