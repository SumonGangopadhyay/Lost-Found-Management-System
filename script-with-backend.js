// script-with-backend.js - Frontend JavaScript with Backend Integration

// API Configuration
const API_BASE_URL = 'http://localhost:3000/api';

// Global State
let currentUser = null;
let lostItems = [];
let foundItems = [];

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

async function initializeApp() {
    await initializeUser();
    setupEventListeners();
    await loadDataFromServer();
    updateDashboard();
    setMaxDate();
}

// =============================================
// USER MANAGEMENT
// =============================================

async function initializeUser() {
    let userId = localStorage.getItem('userId');
    
    if (!userId) {
        userId = 'user_' + Math.random().toString(36).substr(2, 9);
        localStorage.setItem('userId', userId);
        
        // Create user on server
        try {
            const response = await fetch(`${API_BASE_URL}/users`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId })
            });
            const data = await response.json();
            currentUser = data.user;
        } catch (error) {
            console.error('Error creating user:', error);
            currentUser = { userId };
        }
    } else {
        currentUser = { userId };
    }
}

// =============================================
// EVENT LISTENERS
// =============================================

function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function() {
            const viewName = this.dataset.view;
            switchView(viewName);
        });
    });

    // Forms
    document.getElementById('lost-item-form').addEventListener('submit', handleLostItemSubmit);
    document.getElementById('found-item-form').addEventListener('submit', handleFoundItemSubmit);

    // Search Filters
    document.getElementById('apply-filters').addEventListener('click', applyFilters);

    // Tabs
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', function() {
            switchTab(this.dataset.tab);
        });
    });

    // Modal
    document.querySelector('.close-modal').addEventListener('click', closeModal);
    document.getElementById('item-modal').addEventListener('click', function(e) {
        if (e.target === this) closeModal();
    });
}

// =============================================
// VIEW MANAGEMENT
// =============================================

function switchView(viewName) {
    // Update navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    event.target.closest('.nav-item').classList.add('active');

    // Update views
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
    });
    document.getElementById(`${viewName}-view`).classList.add('active');

    // Update header
    const titles = {
        'dashboard': { title: 'Dashboard', subtitle: 'Welcome to your Lost & Found hub' },
        'post-lost': { title: 'Post Lost Item', subtitle: 'Help us find your lost item' },
        'post-found': { title: 'Post Found Item', subtitle: 'Help return found items to their owners' },
        'search': { title: 'Search & Match', subtitle: 'Find potential matches for items' },
        'my-items': { title: 'My Items', subtitle: 'View and manage your posted items' }
    };

    const titleInfo = titles[viewName];
    document.getElementById('page-title').textContent = titleInfo.title;
    document.getElementById('page-subtitle').textContent = titleInfo.subtitle;

    // Load view-specific data
    if (viewName === 'search') {
        applyFilters();
    } else if (viewName === 'my-items') {
        loadMyItems();
    }
}

function switchTab(tabName) {
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });
    event.target.classList.add('active');

    document.querySelectorAll('.tab-pane').forEach(pane => {
        pane.classList.remove('active');
    });
    document.getElementById(`${tabName}-tab`).classList.add('active');
}

// =============================================
// FORM HANDLERS
// =============================================

async function handleLostItemSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    formData.append('userId', currentUser.userId);
    
    try {
        const response = await fetch(`${API_BASE_URL}/items/lost`, {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            showToast('Lost item posted successfully!', 'success');
            document.getElementById('lost-item-form').reset();
            await loadDataFromServer();
            updateDashboard();
            
            if (data.matches > 0) {
                showToast(`Found ${data.matches} potential matches!`, 'info');
            }
        } else {
            showToast('Error posting item: ' + data.error, 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showToast('Error connecting to server', 'error');
    }
}

async function handleFoundItemSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    formData.append('userId', currentUser.userId);
    
    try {
        const response = await fetch(`${API_BASE_URL}/items/found`, {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            showToast('Found item posted successfully!', 'success');
            document.getElementById('found-item-form').reset();
            await loadDataFromServer();
            updateDashboard();
            
            if (data.matches > 0) {
                showToast(`Found ${data.matches} potential matches!`, 'info');
            }
        } else {
            showToast('Error posting item: ' + data.error, 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showToast('Error connecting to server', 'error');
    }
}

// =============================================
// DATA LOADING
// =============================================

async function loadDataFromServer() {
    try {
        // Load lost items
        const lostResponse = await fetch(`${API_BASE_URL}/items?type=lost&status=active`);
        const lostData = await lostResponse.json();
        lostItems = lostData.success ? lostData.items : [];
        
        // Load found items
        const foundResponse = await fetch(`${API_BASE_URL}/items?type=found&status=active`);
        const foundData = await foundResponse.json();
        foundItems = foundData.success ? foundData.items : [];
        
    } catch (error) {
        console.error('Error loading data:', error);
        showToast('Error loading data from server', 'error');
    }
}

// =============================================
// DASHBOARD
// =============================================

function updateDashboard() {
    updateStats();
    displayRecentLostItems();
    displayRecentFoundItems();
    displayPotentialMatches();
}

async function updateStats() {
    try {
        const response = await fetch(`${API_BASE_URL}/stats`);
        const data = await response.json();
        
        if (data.success) {
            document.getElementById('lost-count').textContent = data.stats.lostItems;
            document.getElementById('found-count').textContent = data.stats.foundItems;
            document.getElementById('match-count').textContent = data.stats.potentialMatches;
            document.getElementById('active-count').textContent = data.stats.totalActive;
        }
    } catch (error) {
        console.error('Error loading stats:', error);
        // Fallback to local counts
        document.getElementById('lost-count').textContent = lostItems.length;
        document.getElementById('found-count').textContent = foundItems.length;
        document.getElementById('active-count').textContent = lostItems.length + foundItems.length;
    }
}

function displayRecentLostItems() {
    const container = document.getElementById('recent-lost-items');
    const recent = lostItems.slice(0, 5);

    if (recent.length === 0) {
        container.innerHTML = '<div class="empty-state">No lost items posted yet</div>';
        return;
    }

    container.innerHTML = recent.map(item => createItemCard(item)).join('');
}

function displayRecentFoundItems() {
    const container = document.getElementById('recent-found-items');
    const recent = foundItems.slice(0, 5);

    if (recent.length === 0) {
        container.innerHTML = '<div class="empty-state">No found items posted yet</div>';
        return;
    }

    container.innerHTML = recent.map(item => createItemCard(item)).join('');
}

async function displayPotentialMatches() {
    const container = document.getElementById('potential-matches');
    
    try {
        const response = await fetch(`${API_BASE_URL}/matches`);
        const data = await response.json();
        
        if (data.success && data.matches.length > 0) {
            const topMatches = data.matches.slice(0, 5);
            container.innerHTML = topMatches.map(match => createMatchCard(match)).join('');
        } else {
            container.innerHTML = '<div class="empty-state">No potential matches found</div>';
        }
    } catch (error) {
        console.error('Error loading matches:', error);
        container.innerHTML = '<div class="empty-state">Error loading matches</div>';
    }
}

// =============================================
// SEARCH AND FILTER
// =============================================

async function applyFilters() {
    const category = document.getElementById('filter-category').value;
    const location = document.getElementById('filter-location').value;
    const dateRange = document.getElementById('filter-date').value;
    const type = document.getElementById('filter-type').value;

    try {
        let queryParams = new URLSearchParams();
        queryParams.append('status', 'active');
        
        if (type !== 'all') queryParams.append('type', type);
        if (category) queryParams.append('category', category);
        if (location) queryParams.append('location', location);
        
        const response = await fetch(`${API_BASE_URL}/items?${queryParams}`);
        const data = await response.json();
        
        if (data.success) {
            let filtered = data.items;
            
            // Apply date range filter client-side
            if (dateRange) {
                filtered = filtered.filter(item => isInDateRange(item.date, dateRange));
            }
            
            displaySearchResults(filtered);
        }
    } catch (error) {
        console.error('Error applying filters:', error);
        showToast('Error loading search results', 'error');
    }
}

function isInDateRange(itemDate, range) {
    const date = new Date(itemDate);
    const now = new Date();
    
    switch(range) {
        case 'today':
            return date.toDateString() === now.toDateString();
        case 'week':
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            return date >= weekAgo;
        case 'month':
            const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            return date >= monthAgo;
        default:
            return true;
    }
}

function displaySearchResults(items) {
    const container = document.getElementById('search-results-list');
    const countElement = document.getElementById('results-count');
    
    countElement.textContent = `${items.length} items found`;

    if (items.length === 0) {
        container.innerHTML = '<div class="empty-state">No items match your filters</div>';
        return;
    }

    container.innerHTML = items.map(item => createItemCard(item)).join('');
}

// =============================================
// MY ITEMS
// =============================================

async function loadMyItems() {
    try {
        const response = await fetch(`${API_BASE_URL}/items?userId=${currentUser.userId}`);
        const data = await response.json();
        
        if (data.success) {
            const myLostItems = data.items.filter(item => item.type === 'lost');
            const myFoundItems = data.items.filter(item => item.type === 'found');
            
            const lostContainer = document.getElementById('my-lost-items');
            const foundContainer = document.getElementById('my-found-items');

            if (myLostItems.length === 0) {
                lostContainer.innerHTML = '<div class="empty-state">You haven\'t posted any lost items</div>';
            } else {
                lostContainer.innerHTML = myLostItems.map(item => createItemCard(item)).join('');
            }

            if (myFoundItems.length === 0) {
                foundContainer.innerHTML = '<div class="empty-state">You haven\'t posted any found items</div>';
            } else {
                foundContainer.innerHTML = myFoundItems.map(item => createItemCard(item)).join('');
            }
        }
    } catch (error) {
        console.error('Error loading my items:', error);
        showToast('Error loading your items', 'error');
    }
}

// =============================================
// UI COMPONENTS
// =============================================

function createItemCard(item) {
    const formattedDate = formatDate(item.date);
    const imageUrl = item.imageUrl ? `${API_BASE_URL.replace('/api', '')}${item.imageUrl}` : null;
    
    const imageHtml = imageUrl 
        ? `<img src="${imageUrl}" alt="${item.itemName}" class="item-image">`
        : `<div class="item-placeholder">
             <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                 <rect x="6" y="6" width="20" height="20" rx="2" stroke="currentColor" stroke-width="2"/>
                 <circle cx="12" cy="12" r="2" fill="currentColor"/>
                 <path d="M6 22L12 16L16 20L26 10" stroke="currentColor" stroke-width="2"/>
             </svg>
           </div>`;

    return `
        <div class="item-card" onclick="showItemDetails('${item.itemId}', '${item.type}')">
            ${imageHtml}
            <div class="item-details">
                <div class="item-header">
                    <div>
                        <div class="item-name">${escapeHtml(item.itemName)}</div>
                        <div class="item-meta">
                            <span>📍 ${escapeHtml(item.location)}</span>
                            <span>📅 ${formattedDate}</span>
                            <span>🏷️ ${escapeHtml(item.category)}</span>
                        </div>
                    </div>
                    <span class="item-badge ${item.type}">${item.type}</span>
                </div>
                <div class="item-description">${escapeHtml(item.description)}</div>
            </div>
        </div>
    `;
}

function createMatchCard(match) {
    return `
        <div class="match-card">
            <span class="match-score">${Math.round(match.matchScore)}% Match</span>
            <div class="match-items">
                ${createMiniItemCard(match.lostItem)}
                <div class="match-arrow">↔</div>
                ${createMiniItemCard(match.foundItem)}
            </div>
        </div>
    `;
}

function createMiniItemCard(item) {
    const formattedDate = formatDate(item.date);
    return `
        <div class="item-card" onclick="showItemDetails('${item.itemId}', '${item.type}')">
            <div class="item-details">
                <div class="item-name">${escapeHtml(item.itemName)}</div>
                <div class="item-meta">
                    <span>${escapeHtml(item.location)}</span>
                    <span>${formattedDate}</span>
                </div>
            </div>
        </div>
    `;
}

// =============================================
// ITEM DETAILS MODAL
// =============================================

async function showItemDetails(itemId, itemType) {
    try {
        const response = await fetch(`${API_BASE_URL}/items/${itemId}`);
        const data = await response.json();
        
        if (!data.success) {
            showToast('Item not found', 'error');
            return;
        }
        
        const item = data.item;
        const modal = document.getElementById('item-modal');
        const modalBody = document.getElementById('modal-body');
        
        const imageUrl = item.imageUrl ? `${API_BASE_URL.replace('/api', '')}${item.imageUrl}` : null;
        const imageHtml = imageUrl ? `<img src="${imageUrl}" alt="${item.itemName}" class="modal-item-image">` : '';

        modalBody.innerHTML = `
            ${imageHtml}
            <div class="modal-item-info">
                <h2>${escapeHtml(item.itemName)}</h2>
                <span class="item-badge ${item.type}">${item.type}</span>
                
                <div class="modal-info-row">
                    <strong>Category:</strong>
                    <span>${escapeHtml(item.category)}</span>
                </div>
                
                <div class="modal-info-row">
                    <strong>Location:</strong>
                    <span>${escapeHtml(item.location)}</span>
                </div>
                
                <div class="modal-info-row">
                    <strong>Date:</strong>
                    <span>${formatDate(item.date)}</span>
                </div>
                
                <div class="modal-info-row">
                    <strong>Description:</strong>
                </div>
                <p>${escapeHtml(item.description)}</p>
                
                <div class="modal-info-row">
                    <strong>Contact Name:</strong>
                    <span>${escapeHtml(item.contactName)}</span>
                </div>
                
                <div class="modal-info-row">
                    <strong>Contact Email:</strong>
                    <span>${escapeHtml(item.contactEmail)}</span>
                </div>
                
                ${item.contactPhone ? `
                    <div class="modal-info-row">
                        <strong>Contact Phone:</strong>
                        <span>${escapeHtml(item.contactPhone)}</span>
                    </div>
                ` : ''}
                
                <button class="btn-primary contact-button" onclick="contactOwner('${escapeHtml(item.contactEmail)}')">
                    Contact Owner
                </button>
            </div>
        `;

        modal.classList.add('active');
    } catch (error) {
        console.error('Error loading item details:', error);
        showToast('Error loading item details', 'error');
    }
}

function closeModal() {
    document.getElementById('item-modal').classList.remove('active');
}

function contactOwner(email) {
    window.location.href = `mailto:${email}`;
}

// =============================================
// UTILITY FUNCTIONS
// =============================================

function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function setMaxDate() {
    const today = new Date().toISOString().split('T')[0];
    document.querySelectorAll('input[type="date"]').forEach(input => {
        input.max = today;
    });
}

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}
