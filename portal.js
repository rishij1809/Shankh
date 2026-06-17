document.addEventListener('DOMContentLoaded', () => {
    const loginContainer = document.getElementById('login-container');
    const dashboardContainer = document.getElementById('dashboard-container');
    const loginForm = document.getElementById('login-form');
    const pinInput = document.getElementById('pin');
    const loginError = document.getElementById('login-error');
    const logoutBtn = document.getElementById('logout-btn');
    
    const leadsTbody = document.getElementById('leads-tbody');
    const totalLeadsEl = document.getElementById('total-leads');
    const noLeadsEl = document.getElementById('no-leads');

    // Hardcoded PIN for demonstration purposes
    const SECURE_PIN = "Admin@123";

    // Check if already logged in
    if (sessionStorage.getItem('isOwnerLoggedIn') === 'true') {
        showDashboard();
    }

    // Handle Login
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const pin = pinInput.value;

        if (pin === SECURE_PIN) {
            sessionStorage.setItem('isOwnerLoggedIn', 'true');
            loginError.textContent = '';
            showDashboard();
        } else {
            loginError.textContent = 'Invalid PIN. Please try again.';
            pinInput.value = '';
        }
    });

    // Handle Logout
    logoutBtn.addEventListener('click', () => {
        sessionStorage.removeItem('isOwnerLoggedIn');
        dashboardContainer.style.display = 'none';
        loginContainer.style.display = 'flex';
        pinInput.value = '';
    });

    function showDashboard() {
        loginContainer.style.display = 'none';
        dashboardContainer.style.display = 'flex';
        fetchLeads();
    }

    async function fetchLeads() {
        try {
            const response = await fetch('/api/leads');
            if (!response.ok) throw new Error('Failed to fetch leads');
            
            const leads = await response.json();
            
            totalLeadsEl.textContent = leads.length;

            if (leads.length === 0) {
                leadsTbody.innerHTML = '';
                noLeadsEl.style.display = 'block';
            } else {
                noLeadsEl.style.display = 'none';
                renderLeads(leads);
            }
        } catch (error) {
            console.error('Error fetching leads:', error);
            leadsTbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:red;">Error loading leads. Make sure the server is running.</td></tr>`;
        }
    }

    function renderLeads(leads) {
        leadsTbody.innerHTML = '';
        
        leads.forEach(lead => {
            const tr = document.createElement('tr');
            
            // Format date
            const dateObj = new Date(lead.date);
            const formattedDate = `${dateObj.toLocaleDateString()} ${dateObj.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`;

            tr.innerHTML = `
                <td>${formattedDate}</td>
                <td><strong>${escapeHTML(lead.name)}</strong></td>
                <td><a href="mailto:${escapeHTML(lead.email)}">${escapeHTML(lead.email)}</a></td>
                <td><a href="tel:${escapeHTML(lead.phone)}">${escapeHTML(lead.phone)}</a></td>
                <td><span style="background:#e2e8f0; padding:4px 8px; border-radius:4px; font-size:0.8rem;">${escapeHTML(lead.service)}</span></td>
                <td>${escapeHTML(lead.message)}</td>
            `;
            leadsTbody.appendChild(tr);
        });
    }

    // Prevent XSS
    function escapeHTML(str) {
        if (!str) return '';
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }
});
