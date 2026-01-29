// Lost & Found Management System - JavaScript

// Global State
let lostItems = [];
let foundItems = [];
let currentUser = generateUserId();

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    loadDataFromStorage();
    setupEventListeners();
    updateDashboard();
    setMaxDate();
}

// Generate unique user ID
function generateUserId() {
    let userId = localStorage.getItem('userId');
    if (!userId) {
        userId = 'user_' + Math.random().toString(36).substr(2, 9);
        localStorage.setItem('userId', userId);
    }
    return userId;
}

// Setup Event Listeners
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

// View Management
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

// Tab Management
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

// Form Handlers
function handleLostItemSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const item = {
        id: generateItemId(),
        type: 'lost',
        itemName: formData.get('itemName'),
        category: formData.get('category'),
        location: formData.get('location'),
        date: formData.get('dateLost'),
        description: formData.get('description'),
        contactName: formData.get('contactName'),
        contactEmail: formData.get('contactEmail'),
        contactPhone: formData.get('contactPhone'),
        userId: currentUser,
        createdAt: new Date().toISOString(),
        status: 'active',
        image: null
    };

    // Handle image upload
    const imageFile = formData.get('itemImage');
    if (imageFile && imageFile.size > 0) {
        const reader = new FileReader();
        reader.onload = function(e) {
            item.image = e.target.result;
            saveLostItem(item);
        };
        reader.readAsDataURL(imageFile);
    } else {
        saveLostItem(item);
    }
}

function handleFoundItemSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const item = {
        id: generateItemId(),
        type: 'found',
        itemName: formData.get('itemName'),
        category: formData.get('category'),
        location: formData.get('location'),
        date: formData.get('dateFound'),
        description: formData.get('description'),
        contactName: formData.get('contactName'),
        contactEmail: formData.get('contactEmail'),
        contactPhone: formData.get('contactPhone'),
        userId: currentUser,
        createdAt: new Date().toISOString(),
        status: 'active',
        image: null
    };

    // Handle image upload
    const imageFile = formData.get('itemImage');
    if (imageFile && imageFile.size > 0) {
        const reader = new FileReader();
        reader.onload = function(e) {
            item.image = e.target.result;
            saveFoundItem(item);
        };
        reader.readAsDataURL(imageFile);
    } else {
        saveFoundItem(item);
    }
}

function saveLostItem(item) {
    lostItems.push(item);
    saveDataToStorage();
    showToast('Lost item posted successfully!', 'success');
    document.getElementById('lost-item-form').reset();
    updateDashboard();
    findMatches(item);
}

function saveFoundItem(item) {
    foundItems.push(item);
    saveDataToStorage();
    showToast('Found item posted successfully!', 'success');
    document.getElementById('found-item-form').reset();
    updateDashboard();
    findMatches(item);
}

// Item ID Generator
function generateItemId() {
    return 'item_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// Dashboard Updates
function updateDashboard() {
    updateStats();
    displayRecentLostItems();
    displayRecentFoundItems();
    displayPotentialMatches();
}

function updateStats() {
    const activeLost = lostItems.filter(item => item.status === 'active').length;
    const activeFound = foundItems.filter(item => item.status === 'active').length;
    const matches = calculateTotalMatches();
    const totalActive = activeLost + activeFound;

    document.getElementById('lost-count').textContent = activeLost;
    document.getElementById('found-count').textContent = activeFound;
    document.getElementById('match-count').textContent = matches;
    document.getElementById('active-count').textContent = totalActive;
}

function displayRecentLostItems() {
    const container = document.getElementById('recent-lost-items');
    const recent = lostItems
        .filter(item => item.status === 'active')
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);

    if (recent.length === 0) {
        container.innerHTML = '<div class="empty-state">No lost items posted yet</div>';
        return;
    }

    container.innerHTML = recent.map(item => createItemCard(item)).join('');
}

function displayRecentFoundItems() {
    const container = document.getElementById('recent-found-items');
    const recent = foundItems
        .filter(item => item.status === 'active')
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);

    if (recent.length === 0) {
        container.innerHTML = '<div class="empty-state">No found items posted yet</div>';
        return;
    }

    container.innerHTML = recent.map(item => createItemCard(item)).join('');
}

function displayPotentialMatches() {
    const container = document.getElementById('potential-matches');
    const matches = findAllMatches();
    
    if (matches.length === 0) {
        container.innerHTML = '<div class="empty-state">No potential matches found</div>';
        return;
    }

    container.innerHTML = matches.slice(0, 5).map(match => createMatchCard(match)).join('');
}

// Matching Algorithm
function findMatches(newItem) {
    const compareItems = newItem.type === 'lost' ? foundItems : lostItems;
    const matches = [];

    compareItems.forEach(item => {
        if (item.status !== 'active') return;

        let score = 0;
        
        // Category match (40 points)
        if (item.category === newItem.category) score += 40;
        
        // Location match (30 points)
        if (item.location === newItem.location) score += 30;
        
        // Date proximity (20 points)
        const dateDiff = Math.abs(new Date(item.date) - new Date(newItem.date));
        const daysDiff = dateDiff / (1000 * 60 * 60 * 24);
        if (daysDiff <= 7) score += 20;
        else if (daysDiff <= 14) score += 10;
        
        // Description similarity (10 points)
        const similarity = calculateTextSimilarity(item.description, newItem.description);
        score += similarity * 10;

        if (score >= 50) {
            matches.push({
                score: score,
                lostItem: newItem.type === 'lost' ? newItem : item,
                foundItem: newItem.type === 'found' ? newItem : item
            });
        }
    });

    return matches;
}

function findAllMatches() {
    const matches = [];

    lostItems.forEach(lostItem => {
        if (lostItem.status !== 'active') return;

        foundItems.forEach(foundItem => {
            if (foundItem.status !== 'active') return;

            let score = 0;
            
            if (foundItem.category === lostItem.category) score += 40;
            if (foundItem.location === lostItem.location) score += 30;
            
            const dateDiff = Math.abs(new Date(foundItem.date) - new Date(lostItem.date));
            const daysDiff = dateDiff / (1000 * 60 * 60 * 24);
            if (daysDiff <= 7) score += 20;
            else if (daysDiff <= 14) score += 10;
            
            const similarity = calculateTextSimilarity(foundItem.description, lostItem.description);
            score += similarity * 10;

            if (score >= 50) {
                matches.push({
                    score: score,
                    lostItem: lostItem,
                    foundItem: foundItem
                });
            }
        });
    });

    return matches.sort((a, b) => b.score - a.score);
}

function calculateTextSimilarity(text1, text2) {
    const words1 = text1.toLowerCase().split(/\s+/);
    const words2 = text2.toLowerCase().split(/\s+/);
    
    const commonWords = words1.filter(word => words2.includes(word));
    const totalWords = new Set([...words1, ...words2]).size;
    
    return commonWords.length / totalWords;
}

function calculateTotalMatches() {
    return findAllMatches().length;
}

// UI Components
function createItemCard(item) {
    const formattedDate = formatDate(item.date);
    const imageHtml = item.image 
        ? `<img src="${item.image}" alt="${item.itemName}" class="item-image">`
        : `<div class="item-placeholder">
             <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                 <rect x="6" y="6" width="20" height="20" rx="2" stroke="currentColor" stroke-width="2"/>
                 <circle cx="12" cy="12" r="2" fill="currentColor"/>
                 <path d="M6 22L12 16L16 20L26 10" stroke="currentColor" stroke-width="2"/>
             </svg>
           </div>`;

    return `
        <div class="item-card" onclick="showItemDetails('${item.id}', '${item.type}')">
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
            <span class="match-score">${Math.round(match.score)}% Match</span>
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
        <div class="item-card" onclick="showItemDetails('${item.id}', '${item.type}')">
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

// Search and Filter
function applyFilters() {
    const category = document.getElementById('filter-category').value;
    const location = document.getElementById('filter-location').value;
    const dateRange = document.getElementById('filter-date').value;
    const type = document.getElementById('filter-type').value;

    let allItems = [];
    
    if (type === 'all' || type === 'lost') {
        allItems = allItems.concat(lostItems.filter(item => item.status === 'active'));
    }
    if (type === 'all' || type === 'found') {
        allItems = allItems.concat(foundItems.filter(item => item.status === 'active'));
    }

    // Apply filters
    let filtered = allItems.filter(item => {
        if (category && item.category !== category) return false;
        if (location && item.location !== location) return false;
        if (dateRange && !isInDateRange(item.date, dateRange)) return false;
        return true;
    });

    displaySearchResults(filtered);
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

// My Items
function loadMyItems() {
    const myLostItems = lostItems.filter(item => item.userId === currentUser);
    const myFoundItems = foundItems.filter(item => item.userId === currentUser);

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

// Item Details Modal
function showItemDetails(itemId, itemType) {
    const item = itemType === 'lost' 
        ? lostItems.find(i => i.id === itemId)
        : foundItems.find(i => i.id === itemId);

    if (!item) return;

    const modal = document.getElementById('item-modal');
    const modalBody = document.getElementById('modal-body');

    const imageHtml = item.image 
        ? `<img src="${item.image}" alt="${item.itemName}" class="modal-item-image">`
        : '';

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
}

function closeModal() {
    document.getElementById('item-modal').classList.remove('active');
}

function contactOwner(email) {
    window.location.href = `mailto:${email}`;
}

// Utility Functions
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

// Toast Notifications
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Local Storage
function saveDataToStorage() {
    localStorage.setItem('lostItems', JSON.stringify(lostItems));
    localStorage.setItem('foundItems', JSON.stringify(foundItems));
}

function loadDataFromStorage() {
    const savedLost = localStorage.getItem('lostItems');
    const savedFound = localStorage.getItem('foundItems');

    if (savedLost) {
        lostItems = JSON.parse(savedLost);
    }
    if (savedFound) {
        foundItems = JSON.parse(savedFound);
    }

    // Add sample data if empty (for demo purposes)
    if (lostItems.length === 0 && foundItems.length === 0) {
        addSampleData();
    }
}

// Sample Data (for demonstration)
function addSampleData() {
    const sampleLost = [
        {
            id: generateItemId(),
            type: 'lost',
            itemName: 'iPhone 13 Pro',
            category: 'Electronics',
            location: 'Library',
            date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            description: 'Black iPhone 13 Pro with a blue case. Has a crack on the screen.',
            contactName: 'John Doe',
            contactEmail: 'john.doe@example.com',
            contactPhone: '+1 (555) 123-4567',
            userId: 'sample_user_1',
            createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
            status: 'active',
            image: null
        },
        {
            id: generateItemId(),
            type: 'lost',
            itemName: 'Blue Backpack',
            category: 'Bags',
            location: 'City Bus',
            date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            description: 'Nike blue backpack with laptop compartment. Contains textbooks.',
            contactName: 'Jane Smith',
            contactEmail: 'jane.smith@example.com',
            contactPhone: '+1 (555) 234-5678',
            userId: 'sample_user_2',
            createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
            status: 'active',
            image: null
        }
    ];

    const sampleFound = [
        {
            id: generateItemId(),
            type: 'found',
            itemName: 'Black iPhone',
            category: 'Electronics',
            location: 'Library',
            date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            description: 'Found a black iPhone with blue case near the study area.',
            contactName: 'Mike Johnson',
            contactEmail: 'mike.johnson@example.com',
            contactPhone: '+1 (555) 345-6789',
            userId: 'sample_user_3',
            createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
            status: 'active',
            image: null
        },
        {
            id: generateItemId(),
            type: 'found',
            itemName: 'Wallet',
            category: 'Wallets',
            location: 'Mall',
            date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            description: 'Brown leather wallet found in the food court. Contains ID cards.',
            contactName: 'Sarah Williams',
            contactEmail: 'sarah.williams@example.com',
            contactPhone: '+1 (555) 456-7890',
            userId: 'sample_user_4',
            createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
            status: 'active',
            image: null
        }
    ];

    lostItems = sampleLost;
    foundItems = sampleFound;
    saveDataToStorage();
}
