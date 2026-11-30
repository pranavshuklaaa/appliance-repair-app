(function() {
    'use strict';

    // --- BOOT SCREEN ---
    const bootScreen = document.getElementById('bootScreen');
    const bootLog = document.getElementById('bootLog');
    const bootProgress = document.getElementById('bootProgress');
    const bootPercent = document.getElementById('bootPercent');
    const bootStatus = document.getElementById('bootStatus');

    if (bootScreen) {
        const lines = [
            ['info', '> NEXUS_CORE v6.1 — booting…'],
            ['ok', '[OK] Kernel modules loaded'],
            ['ok', '[OK] Virtual filesystem mounted'],
            ['ok', '[OK] Encryption handshake complete'],
            ['ok', '[OK] Repair manifest loaded'],
            ['info', '> NEXUS fully operational'],
        ];
        let i = 0;

        function step() {
            if (i >= lines.length) {
                bootStatus.textContent = 'SYSTEM READY';
                bootPercent.textContent = '100%';
                setTimeout(() => {
                    bootScreen.classList.add('done');
                    setTimeout(() => bootScreen.remove(), 600);
                }, 400);
                return;
            }
            const [type, text] = lines[i];
            const div = document.createElement('div');
            div.className = type;
            div.textContent = text;
            bootLog.appendChild(div);
            bootLog.scrollTop = bootLog.scrollHeight;
            i++;
            const pct = Math.round((i / lines.length) * 100);
            bootProgress.style.width = pct + '%';
            bootPercent.textContent = pct + '%';
            setTimeout(step, 150);
        }
        step();
    }

    // --- CLOCK ---
    const clockEl = document.getElementById('clock');
    if (clockEl) {
        setInterval(() => {
            const d = new Date();
            clockEl.textContent = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
        }, 1000);
    }

    // --- STATE & DATA ---
    let repairs = [
        { id: 1, appliance: 'Washing Machine', issue: 'Leaking water', customer: 'Alice Johnson', priority: 'High', status: 'Pending', createdAt: Date.now() - 86400000 },
        { id: 2, appliance: 'Refrigerator', issue: 'Not cooling', customer: 'Bob Smith', priority: 'Urgent', status: 'In Progress', createdAt: Date.now() - 43200000 },
        { id: 3, appliance: 'Oven', issue: 'Heating element broken', customer: 'Carol Davis', priority: 'Medium', status: 'Completed', createdAt: Date.now() - 21600000 },
    ];
    let nextId = 4;
    let pendingDeleteId = null;

    // --- DOM SELECTORS ---
    const $ = (id) => document.getElementById(id);
    const authView = $('authView');
    const dashboardView = $('dashboardView');
    const loginForm = $('loginForm');
    const logoutBtn = $('logoutBtn');
    const tabLogin = $('tabLogin');
    const tabRegister = $('tabRegister');
    const registerForm = $('registerForm');

    const tableBody = $('tableBody');
    const searchInput = $('searchInput');
    const filterStatus = $('filterStatus');

    const repairForm = $('repairForm');
    const repairId = $('repairId');
    const appliance = $('appliance');
    const issue = $('issue');
    const customerName = $('customerName');
    const priority = $('priority');
    const status = $('status');
    const formTitle = $('formTitle');
    const submitBtn = $('submitBtn');
    const cancelEditBtn = $('cancelEditBtn');

    const modal = $('modal');
    const modalCancel = $('modalCancel');
    const modalConfirm = $('modalConfirm');
    const modalTitle = $('modalTitle');
    const toast = $('toast');
    const toastMessage = $('toastMessage');

    // --- HELPERS ---
    function showToast(msg, type = 'success') {
        if (!toast || !toastMessage) return;
        toastMessage.textContent = msg;
        toast.className = 'toast show ' + type;
        setTimeout(() => toast.classList.remove('show'), 3000);
    }

    function addActivity(text) {
        const list = $('activityList');
        if (!list) return;
        const d = new Date();
        const time = `[${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}]`;
        const item = document.createElement('div');
        item.className = 'activity-item';
        item.innerHTML = `<span class="act-time">${time}</span><span>${text}</span>`;
        list.insertBefore(item, list.firstChild);
        if (list.children.length > 8) list.removeChild(list.lastChild);
    }

    // --- AUTHENTICATION ---
    if (tabLogin) tabLogin.addEventListener('click', () => {
        tabLogin.classList.add('active');
        tabRegister.classList.remove('active');
        loginForm.classList.remove('hidden');
        registerForm.classList.add('hidden');
    });

    if (tabRegister) tabRegister.addEventListener('click', () => {
        tabRegister.classList.add('active');
        tabLogin.classList.remove('active');
        registerForm.classList.remove('hidden');
        loginForm.classList.add('hidden');
    });

    if (loginForm) loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = $('loginEmail').value.trim();
        const pass = $('loginPassword').value;

        if (email === 'admin@nexus.io' && pass === 'admin123') {
            authView.classList.add('hidden');
            dashboardView.classList.remove('hidden');
            $('userName').textContent = 'Admin User';
            $('userRole').textContent = 'ADMIN';
            $('userAvatar').textContent = 'AU';
            renderAll();
            showToast('ACCESS GRANTED');
            addActivity('Admin logged in');
        } else {
            showToast('INVALID CREDENTIALS', 'error');
        }
    });

    if (logoutBtn) logoutBtn.addEventListener('click', () => {
        dashboardView.classList.add('hidden');
        authView.classList.remove('hidden');
        resetForm();
        showToast('DISCONNECTED', 'info');
    });

    // --- CRUD OPERATIONS ---
    if (repairForm) repairForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const appl = appliance.value.trim();
        const iss = issue.value.trim();
        const cust = customerName.value.trim();

        if (!appl || !iss || !cust) {
            showToast('ALL FIELDS REQUIRED', 'error');
            return;
        }

        const id = repairId.value ? Number(repairId.value) : null;

        if (id) {
            const r = repairs.find(x => x.id === id);
            if (r) {
                r.appliance = appl;
                r.issue = iss;
                r.customer = cust;
                r.priority = priority.value;
                r.status = status.value;
                showToast('ENTRY UPDATED');
                addActivity(`Updated entry #${id}`);
            }
        } else {
            repairs.unshift({
                id: nextId++,
                appliance: appl,
                issue: iss,
                customer: cust,
                priority: priority.value,
                status: status.value,
                createdAt: Date.now()
            });
            showToast('ENTRY TRANSMITTED');
            addActivity(`Created new entry`);
        }
        resetForm();
        renderAll();
    });

    function resetForm() {
        if (!repairForm) return;
        repairId.value = '';
        repairForm.reset();
        priority.value = 'Medium';
        status.value = 'Pending';
        formTitle.innerHTML = '<span class="term-prompt">></span> NEW_ENTRY';
        submitBtn.innerHTML = '<i class="fas fa-upload"></i> TRANSMIT ENTRY';
        cancelEditBtn.classList.add('hidden');
    }

    if (cancelEditBtn) cancelEditBtn.addEventListener('click', () => {
        resetForm();
        showToast('EDIT CANCELLED', 'info');
    });

    // --- EDIT & DELETE ---
    window.startEdit = function(id) {
        const r = repairs.find(x => x.id === id);
        if (!r) return;
        repairId.value = r.id;
        appliance.value = r.appliance;
        issue.value = r.issue;
        customerName.value = r.customer;
        priority.value = r.priority;
        status.value = r.status;
        formTitle.innerHTML = `<span class="term-prompt">></span> EDIT_ENTRY #${r.id}`;
        submitBtn.innerHTML = '<i class="fas fa-check"></i> UPDATE ENTRY';
        cancelEditBtn.classList.remove('hidden');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.askDelete = function(id) {
        pendingDeleteId = id;
        if (modal) {
            modalTitle.textContent = `DELETE_ENTRY #${id}?`;
            modal.classList.remove('hidden');
        }
    };

    if (modalCancel) modalCancel.addEventListener('click', () => {
        modal.classList.add('hidden');
        pendingDeleteId = null;
    });

    if (modalConfirm) modalConfirm.addEventListener('click', () => {
        if (pendingDeleteId) {
            repairs = repairs.filter(x => x.id !== pendingDeleteId);
            showToast('ENTRY PURGED');
            addActivity(`Purged entry #${pendingDeleteId}`);
            pendingDeleteId = null;
            modal.classList.add('hidden');
            renderAll();
        }
    });

    // --- RENDER FUNCTIONS ---
    function renderAll() {
        renderStats();
        renderTable();
        renderChart();
        renderMap();
    }

    function renderStats() {
        if ($('statTotal')) $('statTotal').textContent = repairs.length;
        if ($('statPending')) $('statPending').textContent = repairs.filter(r => r.status === 'Pending').length;
        if ($('statProgress')) $('statProgress').textContent = repairs.filter(r => r.status === 'In Progress').length;
        if ($('statCompleted')) $('statCompleted').textContent = repairs.filter(r => r.status === 'Completed').length;
    }

    function renderTable() {
        if (!tableBody) return;
        const q = searchInput ? searchInput.value.toLowerCase() : '';
        const f = filterStatus ? filterStatus.value : '';

        const filtered = repairs.filter(r => {
            const matchStatus = !f || r.status === f;
            const matchSearch = !q ||
                r.appliance.toLowerCase().includes(q) ||
                r.customer.toLowerCase().includes(q);
            return matchStatus && matchSearch;
        });

        if (filtered.length === 0) {
            tableBody.innerHTML = '';
            if ($('emptyState')) $('emptyState').classList.remove('hidden');
            return;
        }
        if ($('emptyState')) $('emptyState').classList.add('hidden');

        tableBody.innerHTML = filtered.map(r => {
            const statusClass = r.status.toLowerCase().replace(/\s+/g, '-');
            const priorityClass = r.priority.toLowerCase();
            return `
        <tr>
          <td>#${String(r.id).padStart(3, '0')}</td>
          <td><strong>${r.appliance}</strong></td>
          <td>${r.issue}</td>
          <td>${r.customer}</td>
          <td><span class="priority ${priorityClass}">${r.priority.toUpperCase()}</span></td>
          <td><span class="badge ${statusClass}">${r.status.toUpperCase()}</span></td>
          <td>
            <div class="row-actions">
              <button class="mini-btn" onclick="window.startEdit(${r.id})"><i class="fas fa-pen"></i></button>
              <button class="mini-btn delete" onclick="window.askDelete(${r.id})"><i class="fas fa-trash"></i></button>
            </div>
          </td>
        </tr>
      `;
        }).join('');
    }

    function renderChart() {
        const total = repairs.length || 1;
        const circ = 2 * Math.PI * 45;
        const p = repairs.filter(r => r.status === 'Pending').length;
        const ip = repairs.filter(r => r.status === 'In Progress').length;
        const c = repairs.filter(r => r.status === 'Completed').length;

        let offset = 0;
        const setSeg = (id, count) => {
            const el = $(id);
            if (!el) return;
            const len = (count / total) * circ;
            el.style.strokeDasharray = `${len} ${circ}`;
            el.style.strokeDashoffset = -offset;
            offset += len;
        };

        setSeg('segPending', p);
        setSeg('segProgress', ip);
        setSeg('segCompleted', c);
        if ($('donutTotal')) $('donutTotal').textContent = repairs.length;
    }

    function renderMap() {
        const canvas = $('tacticalMap');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const w = canvas.width = canvas.offsetWidth;
        const h = canvas.height = canvas.offsetHeight;

        ctx.fillStyle = 'rgba(0, 15, 30, 0.5)';
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = 'rgba(0, 229, 255, 0.15)';
        for (let x = 0; x < w; x += 30) { ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, h);
            ctx.stroke(); }
        for (let y = 0; y < h; y += 30) { ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke(); }

        repairs.forEach((r, i) => {
            const px = 20 + (i * 47) % (w - 40);
            const py = 20 + (i * 73) % (h - 40);

            let color = '#00e5ff';
            if (r.priority === 'Urgent') color = '#ff3b3b';
            else if (r.priority === 'High') color = '#ffb300';
            else if (r.priority === 'Low') color = '#7dff5c';

            ctx.beginPath();
            ctx.arc(px, py, 4, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();

            ctx.strokeStyle = color;
            ctx.beginPath();
            ctx.arc(px, py, 8, 0, Math.PI * 2);
            ctx.stroke();
        });
        if ($('mapCount')) $('mapCount').textContent = `${repairs.length} UNITS`;
    }

    if (searchInput) searchInput.addEventListener('input', renderTable);
    if (filterStatus) filterStatus.addEventListener('change', renderTable);

    resetForm();

})();