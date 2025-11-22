// ===========================
// EcoQuest Admin Dashboard - Main JavaScript
// ===========================

// ===========================
// ADMIN APPLICATION STATE
// ===========================

const adminState = {
    currentAdmin: null,
    currentLanguage: 'en',
    sidebarOpen: true,
    historyDepth: 0, // track admin history depth for back button
    currentPage: 'dashboard' // track current page
};

// Sample admin data
const adminUsers = [
    { id: 1, username: 'john_doe', email: 'john@ecoquest.com', joinDate: '2024-01-15', ecoPoints: 850, status: 'active' },
    { id: 2, username: 'jane_smith', email: 'jane@ecoquest.com', joinDate: '2024-02-20', ecoPoints: 1200, status: 'active' },
    { id: 3, username: 'mike_wilson', email: 'mike@ecoquest.com', joinDate: '2024-03-10', ecoPoints: 450, status: 'inactive' },
    { id: 4, username: 'sarah_lee', email: 'sarah@ecoquest.com', joinDate: '2024-04-05', ecoPoints: 950, status: 'active' },
];

const adminBookings = [
    { id: 'BK001', user: 'john_doe', tour: 'Mountain Hiking Adventure', date: '2025-11-20', participants: 4, amount: 180, status: 'confirmed' },
    { id: 'BK002', user: 'jane_smith', tour: 'Wildlife Safari', date: '2025-11-22', participants: 2, amount: 130, status: 'confirmed' },
    { id: 'BK003', user: 'mike_wilson', tour: 'Waterfall Trek', date: '2025-11-25', participants: 3, amount: 165, status: 'pending' },
];

const adminTours = [
    { id: 1, title: 'Mountain Hiking Adventure', price: 45, capacity: 15, bookings: 8, icon: '⛰️' },
    { id: 2, title: 'Wildlife Safari', price: 65, capacity: 10, bookings: 5, icon: '🦁' },
    { id: 3, title: 'Waterfall Trek', price: 55, capacity: 12, bookings: 9, icon: '💧' },
];

const adminWildlifeUpdates = [
    { id: 1, title: 'Tiger Spotted', content: 'Bengal tiger spotted near north trail', ranger: 'Ranger Ahmad', timestamp: '2 hours ago' },
    { id: 2, title: 'Rare Orchid Blooming', content: 'Orchids in full bloom at central forest', ranger: 'Ranger Siti', timestamp: '1 day ago' },
];

const adminEvents = [
    { id: 1, title: 'Forest Cleanup Drive', date: '2025-11-20', location: 'Central Forest Area' },
    { id: 2, title: 'Wildlife Photography Workshop', date: '2025-11-22', location: 'Nature Center' },
];

// ===========================
// LANGUAGE SYSTEM
// ===========================

function initializeAdminLanguage() {
    const savedLang = localStorage.getItem('ecoquest_admin_language') || 'en';
    adminState.currentLanguage = savedLang;
    setAdminLanguage(savedLang);
}

function setAdminLanguage(lang) {
    adminState.currentLanguage = lang;
    localStorage.setItem('ecoquest_admin_language', lang);
    
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.lang === lang) {
            btn.classList.add('active');
        }
    });
    
    updateAllAdminTranslations();
}

function updateAllAdminTranslations() {
    const lang = adminState.currentLanguage;
    
    document.querySelectorAll('[data-en]').forEach(el => {
        const key = `data-${lang}`;
        if (el.hasAttribute(key)) {
            el.textContent = el.getAttribute(key);
        }
    });
}

// ===========================
// ADMIN AUTHENTICATION
// ===========================

function initializeAdminLogin() {
    const loginForm = document.getElementById('adminLoginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleAdminLogin);
    }
    
    // Check if already logged in
    const savedAdmin = localStorage.getItem('ecoquest_admin');
    if (savedAdmin) {
        const admin = JSON.parse(savedAdmin);
        adminState.currentAdmin = admin;
        showAdminDashboard();
    }
}

function handleAdminLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('adminUsername').value.trim();
    const password = document.getElementById('adminPassword').value.trim();
    const errorDiv = document.getElementById('adminLoginError');
    
    // Demo credentials
    if (username === 'admin' && password === 'admin123') {
        const admin = {
            id: 1,
            username: username,
            role: 'Super Admin',
            loginTime: new Date().toLocaleString()
        };
        
        adminState.currentAdmin = admin;
        localStorage.setItem('ecoquest_admin', JSON.stringify(admin));
        
        showAdminDashboard();
    } else {
        errorDiv.textContent = 'Invalid username or password';
        errorDiv.classList.add('show');
        setTimeout(() => {
            errorDiv.classList.remove('show');
        }, 4000);
    }
}

function showAdminDashboard() {
    document.getElementById('adminLoginPage').classList.remove('active');
    document.getElementById('adminDashboard').classList.add('active');
    
    initializeAdminDashboard();
    displayAdminInfo();
    loadDashboardData();
}

function displayAdminInfo() {
    if (adminState.currentAdmin) {
        document.getElementById('adminUsername').textContent = adminState.currentAdmin.username;
    }
}

// ===========================
// ADMIN DASHBOARD
// ===========================

function initializeAdminDashboard() {
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function() {
            // when navigating via sidebar, push to history and navigate
            const page = this.dataset.page;
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            navigateAdmin(page, true);
        });
    });
    
    // initialize to dashboard and push initial state
    navigateAdmin('dashboard', true);
}

function navigateAdmin(page, addToHistory = true) {
    const pageMap = {
        'dashboard': 'dashboardPage',
        'users': 'usersPage',
        'tours': 'toursPage',
        'bookings': 'bookingsPage',
        'wildlife': 'wildlifePage',
        'events': 'eventsPage',
        'reports': 'reportsPage',
        'settings': 'settingsPage'
    };
    
    document.querySelectorAll('.admin-page').forEach(section => {
        section.classList.remove('active');
    });
    
    const pageId = pageMap[page];
    if (pageId) {
        // Update current page in state
        adminState.currentPage = page;

        // push state to history so browser back works
        if (addToHistory) {
            const nextDepth = (adminState.historyDepth || 0) + 1;
            try {
                history.pushState({ page, depth: nextDepth }, '', `#admin-${page}`);
            } catch (e) {
                // ignore
            }
            adminState.historyDepth = nextDepth;
        }

        document.getElementById(pageId).classList.add('active');
        updatePageTitle(page);
        showAdminBackButton();
    }
}

function showAdminBackButton() {
    const btn = document.getElementById('adminBackBtn');
    if (!btn) return;

    // FIX: Logic changed to rely on the current page name.
    // If we are on the dashboard, HIDE the button.
    // If we are on any other page, SHOW the button.
    if (adminState.currentPage === 'dashboard') {
        btn.style.display = 'none';
    } else {
        btn.style.display = 'inline-flex';
    }
}

function showBackButton() {
    const btn = document.getElementById('userBackBtn');
    if (!btn) return;
    
    // Always hide back button when on home page
    if (appState.currentPage === 'home') {
        btn.style.display = 'none';
        return;
    }
    
    const shouldShow = (appState.historyDepth && appState.historyDepth > 0) || (appState.homeBackActive && appState.currentPage && appState.currentPage !== 'home');
    btn.style.display = shouldShow ? 'inline-flex' : 'none';

}

// Browser history to 
function adminGoBack() {
    // FIX: Removed 'appState' references which are not defined in the admin panel
    // If we have history depth, go back in browser history
    if (adminState.historyDepth && adminState.historyDepth > 0) {
        window.history.back();
    } else {
        // Fallback: If no history, just force navigation to dashboard
        navigateAdmin('dashboard', false);
    }
}

// popstate handler for admin pages
window.addEventListener('popstate', (event) => {
    // ignore states that are not admin-related
    const state = event.state || { page: 'dashboard', depth: 0 };
    const page = state.page || 'dashboard';
    
    adminState.historyDepth = state.depth || 0;
    
    // This sets the state without pushing a new history entry (avoiding loops)
    navigateAdmin(page, false); 
    
    // Ensure the button visibility updates immediately
    showAdminBackButton();
});

function updatePageTitle(page) {
    const titles = {
        'dashboard': adminState.currentLanguage === 'ms' ? 'Papan Pemuka' : 'Dashboard',
        'users': adminState.currentLanguage === 'ms' ? 'Uruskan Pengguna' : 'Manage Users',
        'tours': adminState.currentLanguage === 'ms' ? 'Uruskan Perjalanan' : 'Manage Tours',
        'bookings': adminState.currentLanguage === 'ms' ? 'Uruskan Tempahan' : 'Manage Bookings',
        'wildlife': adminState.currentLanguage === 'ms' ? 'Kemas Kini Hidupan Liar' : 'Wildlife Updates',
        'events': adminState.currentLanguage === 'ms' ? 'Uruskan Acara' : 'Manage Events',
        'reports': adminState.currentLanguage === 'ms' ? 'Analitik & Laporan' : 'Analytics & Reports',
        'settings': adminState.currentLanguage === 'ms' ? 'Tetapan Pentadbir' : 'Admin Settings'
    };
    
    document.getElementById('pageTitle').textContent = titles[page];
}

// ===========================
// DASHBOARD DATA
// ===========================

function loadDashboardData() {
    // Load statistics
    document.getElementById('totalUsers').textContent = adminUsers.length;
    document.getElementById('activeBookings').textContent = adminBookings.filter(b => b.status === 'confirmed').length;
    document.getElementById('activeTours').textContent = adminTours.length;
    
    // Calculate total revenue
    const totalRevenue = adminBookings.reduce((sum, b) => sum + b.amount, 0);
    document.getElementById('totalRevenue').textContent = `RM${totalRevenue}`;
    
    // Load recent bookings
    loadRecentBookings();
}

function loadRecentBookings() {
    const list = document.getElementById('recentBookingsList');
    list.innerHTML = '';
    
    const recentBookings = adminBookings.slice(-3);
    recentBookings.forEach(booking => {
        const item = document.createElement('div');
        item.className = 'activity-item';
        item.innerHTML = `
            <p><strong>${booking.user}</strong> booked ${booking.tour}</p>
            <p>📅 ${booking.date} | 👥 ${booking.participants} people | RM${booking.amount}</p>
        `;
        list.appendChild(item);
    });
}

// ===========================
// USERS MANAGEMENT
// ===========================

function loadUsersList() {
    const list = document.getElementById('usersList');
    list.innerHTML = '';
    
    adminUsers.forEach(user => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${user.id}</td>
            <td>${user.username}</td>
            <td>${user.email}</td>
            <td>${user.joinDate}</td>
            <td>${user.ecoPoints}</td>
            <td><span style="padding:4px 8px;background:${user.status === 'active' ? '#c8e6c9' : '#ffcccc'};border-radius:4px;">${user.status}</span></td>
            <td>
                <button class="btn btn-small btn-secondary" onclick="editUser(${user.id})">Edit</button>
                <button class="btn btn-small btn-danger" onclick="deleteUser(${user.id})">Delete</button>
            </td>
        `;
        list.appendChild(row);
    });
}

function showAddUserModal() {
    openModal('addUserModal');
    document.getElementById('addUserForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const username = document.getElementById('newUsername').value;
        const email = document.getElementById('newEmail').value;
        
        adminUsers.push({
            id: adminUsers.length + 1,
            username: username,
            email: email,
            joinDate: new Date().toLocaleDateString(),
            ecoPoints: 0,
            status: 'active'
        });
        
        loadUsersList();
        closeModal('addUserModal');
        showNotification('User added successfully!', 'success');
    });
}

function editUser(userId) {
    showNotification('Edit user ' + userId, 'info');
}

function deleteUser(userId) {
    if (confirm('Are you sure?')) {
        const index = adminUsers.findIndex(u => u.id === userId);
        if (index > -1) {
            adminUsers.splice(index, 1);
            loadUsersList();
            showNotification('User deleted successfully!', 'success');
        }
    }
}

function searchUsers() {
    const searchTerm = document.getElementById('userSearch').value.toLowerCase();
    const filtered = adminUsers.filter(u => 
        u.username.toLowerCase().includes(searchTerm) || 
        u.email.toLowerCase().includes(searchTerm)
    );
    
    const list = document.getElementById('usersList');
    list.innerHTML = '';
    
    filtered.forEach(user => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${user.id}</td>
            <td>${user.username}</td>
            <td>${user.email}</td>
            <td>${user.joinDate}</td>
            <td>${user.ecoPoints}</td>
            <td><span style="padding:4px 8px;background:${user.status === 'active' ? '#c8e6c9' : '#ffcccc'};border-radius:4px;">${user.status}</span></td>
            <td>
                <button class="btn btn-small btn-secondary" onclick="editUser(${user.id})">Edit</button>
                <button class="btn btn-small btn-danger" onclick="deleteUser(${user.id})">Delete</button>
            </td>
        `;
        list.appendChild(row);
    });
}

// ===========================
// TOURS MANAGEMENT
// ===========================

function loadToursList() {
    const list = document.getElementById('toursList');
    list.innerHTML = '';
    
    adminTours.forEach(tour => {
        const occupancy = Math.round((tour.bookings / tour.capacity) * 100);
        const card = document.createElement('div');
        card.className = 'admin-card';
        card.innerHTML = `
            <h3>${tour.icon} ${tour.title}</h3>
            <p>Price: <strong> RM${tour.price}</strong></p>
            <p>Occupancy: ${tour.bookings}/${tour.capacity} (${occupancy}%)</p>
            <div style="background:#e0e0e0;height:8px;border-radius:4px;margin:10px 0;overflow:hidden;">
                <div style="background:#4caf50;height:100%;width:${occupancy}%;"></div>
            </div>
            <button class="btn btn-small btn-secondary" onclick="editTour(${tour.id})">Edit</button>
            <button class="btn btn-small btn-danger" onclick="deleteTour(${tour.id})">Delete</button>
        `;
        list.appendChild(card);
    });
}

function showAddTourModal() {
    openModal('addTourModal');
    document.getElementById('addTourForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const title = document.getElementById('tourTitle').value;
        const price = document.getElementById('tourPrice').value;
        const capacity = document.getElementById('tourCapacity').value;
        
        adminTours.push({
            id: adminTours.length + 1,
            title: title,
            price: parseInt(price),
            capacity: parseInt(capacity),
            bookings: 0,
            icon: '🎯'
        });
        
        loadToursList();
        closeModal('addTourModal');
        showNotification('Tour added successfully!', 'success');
    });
}

function editTour(tourId) {
    showNotification('Edit tour ' + tourId, 'info');
}

function deleteTour(tourId) {
    if (confirm('Are you sure?')) {
        const index = adminTours.findIndex(t => t.id === tourId);
        if (index > -1) {
            adminTours.splice(index, 1);
            loadToursList();
            showNotification('Tour deleted successfully!', 'success');
        }
    }
}

// ===========================
// BOOKINGS MANAGEMENT
// ===========================

function loadBookingsList() {
    const list = document.getElementById('bookingsList');
    list.innerHTML = '';
    
    adminBookings.forEach(booking => {
        const row = document.createElement('tr');
        const statusColor = booking.status === 'confirmed' ? '#c8e6c9' : '#fff9c4';
        row.innerHTML = `
            <td>${booking.id}</td>
            <td>${booking.user}</td>
            <td>${booking.tour}</td>
            <td>${booking.date}</td>
            <td>${booking.participants}</td>
            <td>RM${booking.amount}</td>
            <td><span style="padding:4px 8px;background:${statusColor};border-radius:4px;">${booking.status}</span></td>
            <td>
                <button class="btn btn-small btn-success" onclick="confirmBooking('${booking.id}')">Confirm</button>
                <button class="btn btn-small btn-danger" onclick="cancelBooking('${booking.id}')">Cancel</button>
            </td>
        `;
        list.appendChild(row);
    });
}

function confirmBooking(bookingId) {
    const booking = adminBookings.find(b => b.id === bookingId);
    if (booking) {
        booking.status = 'confirmed';
        loadBookingsList();
        showNotification('Booking confirmed!', 'success');
    }
}

function cancelBooking(bookingId) {
    if (confirm('Are you sure?')) {
        const index = adminBookings.findIndex(b => b.id === bookingId);
        if (index > -1) {
            adminBookings[index].status = 'cancelled';
            loadBookingsList();
            showNotification('Booking cancelled!', 'success');
        }
    }
}

// ===========================
// WILDLIFE UPDATES MANAGEMENT
// ===========================

function loadWildlifeList() {
    const list = document.getElementById('wildlifeList');
    list.innerHTML = '';
    
    adminWildlifeUpdates.forEach(update => {
        const card = document.createElement('div');
        card.className = 'update-card';
        card.innerHTML = `
            <h4>${update.title}</h4>
            <p>${update.content}</p>
            <div class="update-meta">
                <span>🕐 ${update.timestamp}</span>
                <span>${update.ranger}</span>
                <button class="btn btn-small btn-danger" onclick="deleteWildlifeUpdate(${update.id})">Delete</button>
            </div>
        `;
        list.appendChild(card);
    });
}

function showAddWildlifeModal() {
    openModal('addWildlifeModal');
    document.getElementById('addWildlifeForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const title = document.getElementById('wildlifeTitle').value;
        const content = document.getElementById('wildlifeContent').value;
        const ranger = document.getElementById('wildlifeRanger').value;
        
        adminWildlifeUpdates.unshift({
            id: Math.max(...adminWildlifeUpdates.map(u => u.id), 0) + 1,
            title: title,
            content: content,
            ranger: ranger,
            timestamp: 'just now'
        });
        
        loadWildlifeList();
        closeModal('addWildlifeModal');
        showNotification('Wildlife update posted!', 'success');
    });
}

function deleteWildlifeUpdate(updateId) {
    if (confirm('Are you sure?')) {
        const index = adminWildlifeUpdates.findIndex(u => u.id === updateId);
        if (index > -1) {
            adminWildlifeUpdates.splice(index, 1);
            loadWildlifeList();
            showNotification('Update deleted!', 'success');
        }
    }
}

// ===========================
// EVENTS MANAGEMENT
// ===========================

function loadEventsList() {
    const list = document.getElementById('eventsList');
    list.innerHTML = '';
    
    adminEvents.forEach(event => {
        const card = document.createElement('div');
        card.className = 'admin-card';
        card.innerHTML = `
            <h3>${event.title}</h3>
            <p>📅 ${event.date}</p>
            <p>📍 ${event.location}</p>
            <button class="btn btn-small btn-secondary" onclick="editEvent(${event.id})">Edit</button>
            <button class="btn btn-small btn-danger" onclick="deleteEvent(${event.id})">Delete</button>
        `;
        list.appendChild(card);
    });
}

function showAddEventModal() {
    openModal('addEventModal');
    document.getElementById('addEventForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const title = document.getElementById('eventTitle').value;
        const date = document.getElementById('eventDate').value;
        const location = document.getElementById('eventLocation').value;
        
        adminEvents.push({
            id: adminEvents.length + 1,
            title: title,
            date: date,
            location: location
        });
        
        loadEventsList();
        closeModal('addEventModal');
        showNotification('Event created successfully!', 'success');
    });
}

function editEvent(eventId) {
    showNotification('Edit event ' + eventId, 'info');
}

function deleteEvent(eventId) {
    if (confirm('Are you sure?')) {
        const index = adminEvents.findIndex(e => e.id === eventId);
        if (index > -1) {
            adminEvents.splice(index, 1);
            loadEventsList();
            showNotification('Event deleted!', 'success');
        }
    }
}

// ===========================
// SETTINGS
// ===========================

function saveSettings() {
    const appName = document.getElementById('appName').value;
    const appVersion = document.getElementById('appVersion').value;
    const parkName = document.getElementById('parkName').value;
    
    localStorage.setItem('ecoquest_settings', JSON.stringify({
        appName: appName,
        appVersion: appVersion,
        parkName: parkName
    }));
    
    showNotification('Settings saved successfully!', 'success');
}

// ===========================
// MODAL FUNCTIONS
// ===========================

function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

// ===========================
// SIDEBAR TOGGLE
// ===========================

function toggleSidebar() {
    const sidebar = document.querySelector('.admin-sidebar');
    sidebar.classList.toggle('active');
    adminState.sidebarOpen = !adminState.sidebarOpen;
}

// ===========================
// PROFILE
// ===========================

function showAdminProfile() {
    alert(`Admin: ${adminState.currentAdmin.username}\nRole: ${adminState.currentAdmin.role}\nLogin: ${adminState.currentAdmin.loginTime}`);
}

// ===========================
// LOGOUT
// ===========================

function adminLogout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('ecoquest_admin');
        adminState.currentAdmin = null;
        document.getElementById('adminDashboard').classList.remove('active');
        document.getElementById('adminLoginPage').classList.add('active');
        document.getElementById('adminLoginForm').reset();
        showNotification('Logged out successfully!', 'info');
    }
}

// ===========================
// NOTIFICATIONS
// ===========================

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        background: ${type === 'success' ? '#4caf50' : type === 'error' ? '#f44336' : '#2196f3'};
        color: white;
        border-radius: 4px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.2);
        z-index: 9999;
        animation: slideInRight 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ===========================
// INITIALIZATION
// ===========================

document.addEventListener('DOMContentLoaded', () => {
    initializeAdminLanguage();
    initializeAdminLogin();
    initializeAdminEnvironment();
    
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            setAdminLanguage(btn.dataset.lang);
        });
    });
});

// Page load handlers
document.addEventListener('DOMContentLoaded', () => {
    // When users page is shown
    const observerUsers = new MutationObserver(() => {
        const usersPage = document.getElementById('usersPage');
        if (usersPage && usersPage.classList.contains('active')) {
            loadUsersList();
        }
    });
    observerUsers.observe(document.getElementById('usersPage'), { attributes: true });
    
    // When tours page is shown
    const observerTours = new MutationObserver(() => {
        const toursPage = document.getElementById('toursPage');
        if (toursPage && toursPage.classList.contains('active')) {
            loadToursList();
        }
    });
    observerTours.observe(document.getElementById('toursPage'), { attributes: true });
    
    // When bookings page is shown
    const observerBookings = new MutationObserver(() => {
        const bookingsPage = document.getElementById('bookingsPage');
        if (bookingsPage && bookingsPage.classList.contains('active')) {
            loadBookingsList();
        }
    });
    observerBookings.observe(document.getElementById('bookingsPage'), { attributes: true });
    
    // When wildlife page is shown
    const observerWildlife = new MutationObserver(() => {
        const wildlifePage = document.getElementById('wildlifePage');
        if (wildlifePage && wildlifePage.classList.contains('active')) {
            loadWildlifeList();
        }
    });
    observerWildlife.observe(document.getElementById('wildlifePage'), { attributes: true });
    
    // When events page is shown
    const observerEvents = new MutationObserver(() => {
        const eventsPage = document.getElementById('eventsPage');
        if (eventsPage && eventsPage.classList.contains('active')) {
            loadEventsList();
        }
    });
    observerEvents.observe(document.getElementById('eventsPage'), { attributes: true });
});

// ===========================
// ENVIRONMENT CONTROLS (Soil Monitoring & Lighting)
// ===========================
let adminEnvironment = {
    lightingAuto: false
};

function initializeAdminEnvironment() {
    const saved = localStorage.getItem('eco_lighting_auto');
    adminEnvironment.lightingAuto = saved === 'true';
    updateLightingUI();
    // initial soil data fetch (simulated)
    refreshSoilData();
}

function refreshSoilData() {
    // Simulate sensor readings for demo purposes
    const moisture = (30 + Math.random() * 50).toFixed(0); // 30-80%
    const temp = (15 + Math.random() * 15).toFixed(1); // 15-30°C

    const mEl = document.getElementById('soilMoisture');
    const tEl = document.getElementById('soilTemp');
    const uEl = document.getElementById('soilUpdated');

    if (mEl) mEl.textContent = `${moisture}%`;
    if (tEl) tEl.textContent = `${temp}°C`;
    if (uEl) uEl.textContent = new Date().toLocaleString();
}

function toggleAutoLighting() {
    adminEnvironment.lightingAuto = !adminEnvironment.lightingAuto;
    localStorage.setItem('eco_lighting_auto', adminEnvironment.lightingAuto);
    updateLightingUI();
    showNotification(`Automatic lighting turned ${adminEnvironment.lightingAuto ? 'On' : 'Off'}`, 'info');
}

function updateLightingUI() {
    const btn = document.getElementById('lightingToggleBtn');
    const status = document.getElementById('lightingStatus');
    if (!btn || !status) return;

    const lang = adminState.currentLanguage || 'en';
    const onLabel = lang === 'ms' ? 'Hidupkan' : 'Turn On';
    const offLabel = lang === 'ms' ? 'Matikan' : 'Turn Off';

    btn.textContent = adminEnvironment.lightingAuto ? offLabel : onLabel;
    status.textContent = adminEnvironment.lightingAuto ? (lang === 'ms' ? 'Hidup' : 'On') : (lang === 'ms' ? 'Mati' : 'Off');
    status.style.color = adminEnvironment.lightingAuto ? 'var(--admin-primary)' : '#666';
}
