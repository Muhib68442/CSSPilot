let sites = {};
let currentView = 'dashboard';
let selectedHostname = null;
let selectedSnippetId = null;
let selectedSnippetType = null;

document.addEventListener('DOMContentLoaded', () => {
    setupNavigation();
    setupBackups();
    loadDashboard();
});

function setupNavigation() {
    document.querySelectorAll('.nav-item[data-view]').forEach(item => {
        item.addEventListener('click', e => {
            e.preventDefault();
            switchView(item.dataset.view);
        });
    });
}

function switchView(view) {
    currentView = view;

    document.querySelectorAll('.nav-item[data-view]').forEach(item => {
        item.classList.toggle('active', item.dataset.view === view);
    });

    const sidebarSites = document.getElementById('sidebar-sites');
    sidebarSites.classList.toggle('sidebar-sites--visible', view === 'sites');

    const sidebarTools = document.getElementById('sidebar-tools');
    sidebarTools.classList.toggle('sidebar-tools--visible', view === 'tools');

    const sidebarBackups = document.getElementById('sidebar-backups');
    sidebarBackups.classList.toggle('sidebar-backups--visible', view === 'backups');

    document.querySelectorAll('.view-section').forEach(el => {
        el.classList.toggle('view-section--visible', view === 'dashboard');
    });

    const details = document.getElementById('site-details');

    if (view === 'dashboard') {
        details.hidden = true;
        loadDashboard();
    } else if (view === 'tools' || view === 'backups') {
        details.hidden = true;
    } else {
        details.hidden = false;
        const hostnames = Object.keys(sites);
        if (hostnames.length > 0) {
            if (!selectedHostname || !sites[selectedHostname]) {
                selectSite(hostnames[0]);
            } else {
                loadSiteDetails(selectedHostname);
            }
        } else {
            document.getElementById('detail-site-name').textContent = 'No Sites Added';
            document.getElementById('detail-css-list').innerHTML = '<div class="snippet-row"><span class="snippet-name" style="color:var(--color-text-muted)">No CSS snippets</span></div>';
            document.getElementById('detail-js-list').innerHTML = '<div class="snippet-row"><span class="snippet-name" style="color:var(--color-text-muted)">No JavaScript snippets</span></div>';
        }
    }
}

function loadDashboard() {
    chrome.storage.local.get('sites', result => {
        sites = result.sites || {};
        loadStatistics();
        loadSidebar();
        loadSitesTable();
    });
}

function loadStatistics() {
    const hostnames = Object.keys(sites);
    let totalCSS = 0;
    let totalJS = 0;
    let activeSnippets = 0;

    hostnames.forEach(hostname => {
        const profile = sites[hostname];
        if (!profile) return;

        if (Array.isArray(profile.css)) {
            totalCSS += profile.css.length;
            profile.css.forEach(css => {
                if (css.enabled) activeSnippets++;
            });
        }

        if (Array.isArray(profile.javascript)) {
            totalJS += profile.javascript.length;
        }
    });

    document.getElementById('stat-total-sites').textContent = hostnames.length;
    document.getElementById('stat-css-snippets').textContent = totalCSS;
    document.getElementById('stat-js-snippets').textContent = totalJS;
    document.getElementById('stat-active-snippets').textContent = activeSnippets;
}

function loadSidebar() {
    const container = document.getElementById('sidebar-sites');
    container.innerHTML = '';

    Object.keys(sites).forEach(hostname => {
        const a = document.createElement('a');
        a.className = 'sidebar-site-item';
        a.href = '#';
        a.textContent = hostname;
        if (hostname === selectedHostname) a.classList.add('active');
        a.addEventListener('click', e => {
            e.preventDefault();
            selectSite(hostname);
        });
        container.appendChild(a);
    });
}

function loadSitesTable() {
    const tbody = document.getElementById('sites-table-body');
    tbody.innerHTML = '';

    const hostnames = Object.keys(sites);

    if (hostnames.length === 0) {
        const tr = document.createElement('tr');
        tr.innerHTML = '<td colspan="5" style="text-align:center;padding:24px;color:var(--color-text-muted)">No sites added yet</td>';
        tbody.appendChild(tr);
        return;
    }

    hostnames.forEach(hostname => {
        const profile = sites[hostname];
        if (!profile) return;

        const cssCount = Array.isArray(profile.css) ? profile.css.length : 0;
        const jsCount = Array.isArray(profile.javascript) ? profile.javascript.length : 0;
        const enabled = profile.enabled !== false;

        const tr = document.createElement('tr');
        tr.innerHTML =
            '<td class="col-site"><span class="site-domain">' + escapeHtml(hostname) + '</span></td>' +
            '<td class="col-num">' + cssCount + '</td>' +
            '<td class="col-num">' + jsCount + '</td>' +
            '<td><span class="badge badge--' + (enabled ? 'active' : 'inactive') + '">' + (enabled ? 'Active' : 'Inactive') + '</span></td>' +
            '<td class="col-action"><button class="btn btn-sm">Open</button></td>';

        tr.querySelector('.btn').addEventListener('click', e => {
            e.stopPropagation();
            switchView('sites');
            selectSite(hostname);
        });

        tbody.appendChild(tr);
    });
}

function selectSite(hostname) {
    selectedHostname = hostname;
    loadSidebar();
    if (currentView === 'sites') {
        loadSiteDetails(hostname);
    }
}

function loadSiteDetails(hostname) {
    const profile = sites[hostname];
    if (!profile) return;

    document.getElementById('detail-site-name').textContent = hostname;
    renderSnippetList('detail-css-list', profile.css, 'css');
    renderSnippetList('detail-js-list', profile.javascript, 'javascript');

    var deleteBtn = document.getElementById('delete-site-btn');
    deleteBtn.onclick = null;
    deleteBtn.addEventListener('click', function () {
        if (confirm('Delete "' + hostname + '" and all its snippets?')) {
            deleteSite(hostname);
        }
    });

    document.getElementById('create-css-btn').onclick = function () {
        createSnippet(hostname, 'css');
    };

    document.getElementById('create-js-btn').onclick = function () {
        createSnippet(hostname, 'javascript');
    };
}

function createSnippet(hostname, type) {
    var label = type === 'css' ? 'CSS' : 'JavaScript';
    var name = prompt('Enter ' + label + ' snippet name:');
    if (!name || !name.trim()) return;

    chrome.storage.local.get('sites', function (result) {
        var data = result.sites || {};
        var profile = data[hostname];
        if (!profile) return;

        var snippet = {
            id: Date.now(),
            name: name.trim(),
            content: '',
            enabled: true,
            createdAt: Date.now(),
            updatedAt: Date.now()
        };

        if (!Array.isArray(profile[type])) profile[type] = [];
        profile[type].push(snippet);

        chrome.storage.local.set({ sites: data }, function () {
            sites = data;
            selectedSnippetId = snippet.id;
            selectedSnippetType = type;
            if (currentView === 'sites' && selectedHostname === hostname) {
                loadSiteDetails(hostname);
            }
            if (currentView === 'dashboard') {
                loadStatistics();
                loadSitesTable();
            }
        });
    });
}

function deleteSite(hostname) {
    chrome.storage.local.get('sites', result => {
        const data = result.sites || {};
        delete data[hostname];

        chrome.storage.local.set({ sites: data }, () => {
            sites = data;
            if (selectedHostname === hostname) {
                selectedHostname = null;
            }
            if (currentView === 'sites') {
                const keys = Object.keys(data);
                if (keys.length > 0) {
                    selectSite(keys[0]);
                } else {
                    document.getElementById('detail-site-name').textContent = 'No Sites Added';
                    document.getElementById('detail-css-list').innerHTML = '<div class="snippet-row"><span class="snippet-name" style="color:var(--color-text-muted)">No CSS snippets</span></div>';
                    document.getElementById('detail-js-list').innerHTML = '<div class="snippet-row"><span class="snippet-name" style="color:var(--color-text-muted)">No JavaScript snippets</span></div>';
                    loadSidebar();
                }
            }
            loadStatistics();
            loadSitesTable();
            loadSidebar();
        });
    });
}

function setupBackups() {
    document.getElementById('export-all-btn').addEventListener('click', exportAllSites);
    document.getElementById('import-btn').addEventListener('click', function () {
        document.getElementById('import-file-input').click();
    });
    document.getElementById('import-file-input').addEventListener('change', function () {
        if (this.files && this.files[0]) {
            importSites(this.files[0]);
            this.value = '';
        }
    });
}

function exportAllSites() {
    chrome.storage.local.get('sites', function (result) {
        var data = result.sites || {};
        var count = Object.keys(data).length;
        if (count === 0) { alert('No sites to export.'); return; }

        var backup = {
            app: 'CSSPilot',
            version: '1.1.0',
            type: 'backup',
            exportedAt: new Date().toISOString(),
            sites: data
        };

        var json = JSON.stringify(backup, null, 4);
        var blob = new Blob([json], { type: 'application/json' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'csspilot_backup.json';
        a.click();
        URL.revokeObjectURL(url);
    });
}

function importSites(file) {
    var reader = new FileReader();
    reader.onload = function (e) {
        var backup;
        try { backup = JSON.parse(e.target.result); }
        catch (err) { alert('Invalid JSON file.'); return; }

        if (backup.app !== 'CSSPilot') { alert('Invalid CSSPilot backup.'); return; }

        if (backup.type === 'backup' && backup.sites) {
            chrome.storage.local.get('sites', function (result) {
                var data = result.sites || {};
                Object.keys(backup.sites).forEach(function (hostname) {
                    data[hostname] = backup.sites[hostname];
                });
                chrome.storage.local.set({ sites: data }, function () {
                    sites = data;
                    alert('Backup imported successfully (' + Object.keys(backup.sites).length + ' sites).');
                    loadDashboard();
                    if (currentView === 'sites') {
                        selectedHostname = null;
                        switchView('sites');
                    }
                });
            });
        } else if (backup.type === 'site' && backup.hostname && backup.profile) {
            chrome.storage.local.get('sites', function (result) {
                var data = result.sites || {};
                data[backup.hostname] = backup.profile;
                chrome.storage.local.set({ sites: data }, function () {
                    sites = data;
                    alert('Site "' + backup.hostname + '" imported successfully.');
                    loadDashboard();
                    if (currentView === 'sites') {
                        selectedHostname = null;
                        switchView('sites');
                    }
                });
            });
        } else {
            alert('Unrecognized backup format.');
        }
    };
    reader.readAsText(file);
}

function renderSnippetList(containerId, list, type) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';

    const items = Array.isArray(list) ? list : [];

    if (items.length === 0) {
        container.innerHTML = '<div class="snippet-row"><span class="snippet-name" style="color:var(--color-text-muted)">No snippets</span></div>';
        return;
    }

    items.forEach(item => {
        const row = document.createElement('div');
        row.className = 'snippet-row';
        if (selectedSnippetId === item.id && selectedSnippetType === type) {
            row.classList.add('snippet-row--open');
        }
        row.dataset.snippetId = item.id;
        row.dataset.snippetType = type;

        const toggleId = 'tgl-' + type + '-' + item.id;

        row.innerHTML =
            '<span class="snippet-name">' + escapeHtml(item.name) + '</span>' +
            '<span class="snippet-meta">' +
                '<label class="toggle" for="' + toggleId + '">' +
                    '<input type="checkbox" class="toggle-input" id="' + toggleId + '"' + (item.enabled ? ' checked' : '') + '>' +
                    '<span class="toggle-track"><span class="toggle-knob"></span></span>' +
                '</label>' +
                '<span>' + formatTime(item.updatedAt) + '</span>' +
            '</span>';

        row.querySelector('.toggle-input').addEventListener('change', function (e) {
            e.stopPropagation();
            toggleSnippet(selectedHostname, type, item.id, this.checked);
        });

        row.addEventListener('click', function () {
            toggleSnippetEditor(row, item, type, selectedHostname);
        });

        container.appendChild(row);

        if (selectedSnippetId === item.id && selectedSnippetType === type) {
            renderSnippetEditor(row, item, type, selectedHostname);
        }
    });
}

function toggleSnippetEditor(row, item, type, hostname) {
    var existingEditor = row.nextElementSibling;
    if (existingEditor && existingEditor.classList.contains('snippet-editor')) {
        existingEditor.classList.add('snippet-editor--closing');
        row.classList.remove('snippet-row--open');
        if (selectedSnippetId === item.id) {
            selectedSnippetId = null;
            selectedSnippetType = null;
        }
        setTimeout(function () {
            if (existingEditor.parentNode) existingEditor.remove();
        }, 200);
        return;
    }

    document.querySelectorAll('.snippet-editor').forEach(function (el) {
        el.classList.add('snippet-editor--closing');
        setTimeout(function () { if (el.parentNode) el.remove(); }, 200);
    });
    document.querySelectorAll('.snippet-row--open').forEach(function (el) { el.classList.remove('snippet-row--open'); });

    selectedSnippetId = item.id;
    selectedSnippetType = type;
    row.classList.add('snippet-row--open');
    renderSnippetEditor(row, item, type, hostname);
}

function renderSnippetEditor(row, item, type, hostname) {
    const editor = document.createElement('div');
    editor.className = 'snippet-editor';

    editor.innerHTML =
        '<div class="editor-field">' +
            '<label class="editor-label">Name</label>' +
            '<input class="editor-input" id="editor-name-' + item.id + '" type="text" value="' + escapeHtml(item.name) + '">' +
        '</div>' +
        '<div class="editor-field">' +
            '<label class="editor-label">Code</label>' +
            '<textarea class="editor-textarea" id="editor-code-' + item.id + '" spellcheck="false">' + escapeHtml(item.content || '') + '</textarea>' +
        '</div>' +
        '<div class="editor-actions">' +
            '<button class="btn btn-sm editor-save" id="editor-save-' + item.id + '">Save</button>' +
            '<button class="btn btn-sm btn--danger editor-delete" id="editor-delete-' + item.id + '">Delete</button>' +
        '</div>';

    row.parentNode.insertBefore(editor, row.nextSibling);

    document.getElementById('editor-save-' + item.id).addEventListener('click', function () {
        saveSnippetFromEditor(hostname, type, item.id);
    });

    document.getElementById('editor-delete-' + item.id).addEventListener('click', function () {
        if (confirm('Delete "' + item.name + '"?')) {
            deleteSnippetFromEditor(hostname, type, item.id);
        }
    });
}

function saveSnippetFromEditor(hostname, type, id) {
    const nameInput = document.getElementById('editor-name-' + id);
    const codeInput = document.getElementById('editor-code-' + id);
    if (!nameInput || !codeInput) return;

    const name = nameInput.value.trim();
    if (!name) { alert('Name cannot be empty.'); return; }

    chrome.storage.local.get('sites', function (result) {
        const data = result.sites || {};
        const profile = data[hostname];
        if (!profile) return;

        const list = Array.isArray(profile[type]) ? profile[type] : [];
        const snippet = list.find(function (s) { return s.id === id; });
        if (!snippet) return;

        snippet.name = name;
        snippet.content = codeInput.value;
        snippet.updatedAt = Date.now();

        chrome.storage.local.set({ sites: data }, function () {
            sites = data;
            if (currentView === 'sites' && selectedHostname === hostname) {
                selectedSnippetId = null;
                selectedSnippetType = null;
                loadSiteDetails(hostname);
            }
            if (currentView === 'dashboard') {
                loadStatistics();
                loadSitesTable();
            }
        });
    });
}

function deleteSnippetFromEditor(hostname, type, id) {
    chrome.storage.local.get('sites', function (result) {
        const data = result.sites || {};
        const profile = data[hostname];
        if (!profile) return;

        profile[type] = (Array.isArray(profile[type]) ? profile[type] : []).filter(function (s) { return s.id !== id; });

        chrome.storage.local.set({ sites: data }, function () {
            sites = data;
            if (selectedSnippetId === id) {
                selectedSnippetId = null;
                selectedSnippetType = null;
            }
            if (currentView === 'sites' && selectedHostname === hostname) {
                loadSiteDetails(hostname);
            }
            if (currentView === 'dashboard') {
                loadStatistics();
                loadSitesTable();
            }
        });
    });
}

function toggleSnippet(hostname, type, id, enabled) {
    chrome.storage.local.get('sites', result => {
        const data = result.sites || {};
        const profile = data[hostname];
        if (!profile) return;

        const list = Array.isArray(profile[type]) ? profile[type] : [];
        const snippet = list.find(s => s.id === id);
        if (!snippet) return;

        snippet.enabled = enabled;
        snippet.updatedAt = Date.now();

        chrome.storage.local.set({ sites: data }, () => {
            sites = data;
            if (currentView === 'sites' && selectedHostname === hostname) {
                loadSiteDetails(hostname);
            }
            if (currentView === 'dashboard') {
                loadStatistics();
                loadSitesTable();
            }
        });
    });
}

function escapeHtml(str) {
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function formatTime(timestamp) {
    if (!timestamp) return '--';
    var diff = Date.now() - timestamp;
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return Math.floor(diff / 60000) + 'm ago';
    if (diff < 86400000) return Math.floor(diff / 3600000) + 'h ago';
    if (diff < 604800000) return Math.floor(diff / 86400000) + 'd ago';
    return new Date(timestamp).toLocaleDateString();
}
