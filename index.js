// Global Variables
let currentPage = 'home';
let currentTheme = localStorage.getItem('theme') || 'light';
let recognition = null;
let currentVoiceTarget = null;
let searchResults = [];
let liveTrackingData = [];
let allRoutes = [];

// Mock Data
const mockBusRoutes = [
    {
        id: "1",
        routeNumber: "45A",
        from: "Ultadanga",
        to: "Howrah Station",
        duration: "45 mins",
        nextBus: "3 mins",
        frequency: "5-8 mins",
        fare: "₹15",
        busType: "Non-AC",
        crowdLevel: "Medium",
        stops: ["Ultadanga", "Shyama Charan", "Sealdah", "BBD Bag", "Howrah Station"],
        distance: "18 km",
        operatingHours: "5:00 AM - 11:30 PM",
        totalStops: 25
    },
    {
        id: "2",
        routeNumber: "S12",
        from: "Ultadanga",
        to: "Howrah Station",
        duration: "38 mins",
        nextBus: "7 mins",
        frequency: "10-12 mins",
        fare: "₹25",
        busType: "AC",
        crowdLevel: "Low",
        stops: ["Ultadanga", "Sealdah", "Park Street", "Esplanade", "Howrah Station"],
        distance: "22 km",
        operatingHours: "6:00 AM - 10:00 PM",
        totalStops: 18
    },
    {
        id: "3",
        routeNumber: "30B",
        from: "Ultadanga",
        to: "Howrah Station",
        duration: "52 mins",
        nextBus: "12 mins",
        frequency: "8-10 mins",
        fare: "₹18",
        busType: "Non-AC",
        crowdLevel: "High",
        stops: ["Ultadanga", "Maniktala", "Shyambazar", "Burrabazar", "Howrah Station"],
        distance: "15 km",
        operatingHours: "5:30 AM - 11:00 PM",
        totalStops: 22
    }
];

const mockLiveBuses = [
    {
        id: "1",
        routeNumber: "45A",
        currentLocation: "Near Shyama Charan",
        nextStop: "Sealdah Station",
        eta: "3 mins",
        crowdLevel: "Medium",
        busType: "Non-AC",
        speed: "25 km/h",
        delay: "On time"
    },
    {
        id: "2",
        routeNumber: "S12",
        currentLocation: "Park Street",
        nextStop: "Esplanade",
        eta: "7 mins",
        crowdLevel: "Low",
        busType: "AC",
        speed: "30 km/h",
        delay: "2 mins late"
    },
    {
        id: "3",
        routeNumber: "30B",
        currentLocation: "Maniktala",
        nextStop: "Shyambazar",
        eta: "12 mins",
        crowdLevel: "High",
        busType: "Non-AC",
        speed: "20 km/h",
        delay: "5 mins late"
    }
];

const allBusRoutes = [
    ...mockBusRoutes,
    {
        id: "4",
        routeNumber: "AC-38",
        from: "Park Street",
        to: "Airport",
        duration: "50 mins",
        nextBus: "15 mins",
        frequency: "15-20 mins",
        fare: "₹35",
        busType: "AC",
        crowdLevel: "Low",
        stops: ["Park Street", "Esplanade", "Howrah Bridge", "Airport"],
        distance: "25 km",
        operatingHours: "5:00 AM - 12:00 AM",
        totalStops: 16
    },
    {
        id: "5",
        routeNumber: "12A",
        from: "Gariahat",
        to: "Howrah Station",
        duration: "35 mins",
        nextBus: "5 mins",
        frequency: "6-8 mins",
        fare: "₹12",
        busType: "Non-AC",
        crowdLevel: "Medium",
        stops: ["Gariahat", "Rashbehari", "Kalighat", "Howrah Station"],
        distance: "12 km",
        operatingHours: "5:00 AM - 11:30 PM",
        totalStops: 20
    },
    {
        id: "6",
        routeNumber: "S2",
        from: "Ruby",
        to: "Sealdah Station",
        duration: "25 mins",
        nextBus: "4 mins",
        frequency: "5-7 mins",
        fare: "₹20",
        busType: "AC",
        crowdLevel: "Low",
        stops: ["Ruby", "EM Bypass", "Park Circus", "Sealdah Station"],
        distance: "8 km",
        operatingHours: "6:00 AM - 10:30 PM",
        totalStops: 12
    }
];

// Chatbot responses
const chatbotResponses = {
    greetings: [
        "Hello! How can I help you with bus routes today?",
        "Hi there! Looking for bus information?",
        "Welcome! I'm here to help with your bus queries."
    ],
    routes: [
        "I can help you find routes between any two locations in Kolkata. Just tell me your source and destination!",
        "Which route are you looking for? I have information about all major bus routes in Kolkata.",
        "You can search for routes by telling me where you want to go from and to."
    ],
    timings: [
        "Most buses in Kolkata operate from 5:00 AM to 11:30 PM. AC buses usually have slightly different timings.",
        "Bus timings vary by route. Would you like to know about a specific route?",
        "Regular buses start early morning around 5 AM and run till late night."
    ],
    fares: [
        "Bus fares in Kolkata range from ₹8 to ₹35 depending on the route and bus type (AC/Non-AC).",
        "Non-AC buses are cheaper (₹8-₹20) while AC buses cost more (₹20-₹35).",
        "Fare depends on the distance and type of bus. Which route are you asking about?"
    ],
    default: [
        "I'm not sure about that. Can you ask me about bus routes, timings, or fares?",
        "Could you please rephrase your question? I can help with bus-related queries.",
        "I specialize in bus information. Try asking about routes, schedules, or fares!"
    ]
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Set initial theme
    setTheme(currentTheme);
    
    // Update current time
    updateCurrentTime();
    setInterval(updateCurrentTime, 1000);
    
    // Initialize event listeners
    initializeEventListeners();
    
    // Initialize voice recognition
    initializeVoiceRecognition();
    
    // Load initial data
    loadAllRoutes();
    
    // Show home page
    showPage('home');
}

function initializeEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = link.dataset.page;
            showPage(page);
        });
    });

    document.querySelectorAll('.back-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const page = btn.dataset.page;
            showPage(page);
        });
    });

    // Theme toggle
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);

    // Search functionality
    document.getElementById('searchBuses').addEventListener('click', performSearch);
    document.getElementById('swapLocations').addEventListener('click', swapLocations);

    // Popular destinations
    document.querySelectorAll('.destination-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const location = btn.dataset.location;
            selectDestination(location);
        });
    });

    // Voice search buttons
    document.querySelectorAll('.voice-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const target = btn.dataset.target;
            startVoiceRecognition(target);
        });
    });

    // Voice stop button
    document.getElementById('voiceStop').addEventListener('click', stopVoiceRecognition);

    // Chatbot
    document.getElementById('chatbotToggle').addEventListener('click', toggleChatbot);
    document.getElementById('chatbotClose').addEventListener('click', closeChatbot);
    document.getElementById('sendMessage').addEventListener('click', sendChatMessage);
    document.getElementById('chatInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendChatMessage();
        }
    });

    // Route search and filters
    document.getElementById('routeSearch').addEventListener('input', filterRoutes);
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const filter = btn.dataset.filter;
            setRouteFilter(filter);
        });
    });

    // Enter key for search
    document.getElementById('fromLocation').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') performSearch();
    });
    document.getElementById('toLocation').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') performSearch();
    });
}

// Theme Management
function setTheme(theme) {
    currentTheme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    
    const themeIcon = document.querySelector('#themeToggle i');
    if (theme === 'dark') {
        themeIcon.className = 'fas fa-sun';
    } else {
        themeIcon.className = 'fas fa-moon';
    }
}

function toggleTheme() {
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
}

// Time Management
function updateCurrentTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString();
    const timeElement = document.getElementById('currentTime');
    if (timeElement) {
        timeElement.textContent = timeString;
    }
    
    const lastUpdatedElement = document.getElementById('lastUpdated');
    if (lastUpdatedElement) {
        lastUpdatedElement.textContent = timeString;
    }
}

// Page Navigation
function showPage(pageId) {
    // Update navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.dataset.page === pageId) {
            link.classList.add('active');
        }
    });

    // Show page
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    document.getElementById(pageId).classList.add('active');

    currentPage = pageId;

    // Load page-specific data
    switch(pageId) {
        case 'search':
            // Search results are loaded when search is performed
            break;
        case 'live-tracking':
            loadLiveTracking();
            break;
        case 'routes':
            displayAllRoutes();
            break;
    }
}

// Search Functionality
function performSearch() {
    const fromLocation = document.getElementById('fromLocation').value.trim();
    const toLocation = document.getElementById('toLocation').value.trim();

    if (!fromLocation || !toLocation) {
        alert('Please enter both source and destination locations.');
        return;
    }

    // Update search title
    document.getElementById('searchTitle').textContent = `${fromLocation} → ${toLocation}`;
    document.getElementById('searchSubtitle').textContent = 'Loading routes...';

    // Show search page
    showPage('search');

    // Simulate API call
    setTimeout(() => {
        const results = findRoutes(fromLocation, toLocation);
        displaySearchResults(results);
    }, 1500);
}

function findRoutes(from, to) {
    // Simple mock search - in real app, this would be an API call
    return mockBusRoutes.filter(route => 
        route.from.toLowerCase().includes(from.toLowerCase()) ||
        route.to.toLowerCase().includes(to.toLowerCase()) ||
        route.stops.some(stop => 
            stop.toLowerCase().includes(from.toLowerCase()) ||
            stop.toLowerCase().includes(to.toLowerCase())
        )
    );
}

function displaySearchResults(results) {
    const container = document.getElementById('searchResults');
    const subtitle = document.getElementById('searchSubtitle');
    
    if (results.length === 0) {
        container.innerHTML = `
            <div class="loading-spinner">
                <i class="fas fa-bus loading-icon"></i>
                <h3>No routes found</h3>
                <p>Try searching for different locations</p>
            </div>
        `;
        subtitle.textContent = 'No routes found';
        return;
    }

    subtitle.textContent = `${results.length} routes found • Live tracking available`;
    
    container.innerHTML = results.map(route => `
        <div class="route-card">
            <div class="route-header">
                <div class="route-number">${route.routeNumber}</div>
                <div class="route-badges">
                    <span class="badge ${route.busType === 'AC' ? 'ac' : 'non-ac'}">
                        ${route.busType === 'AC' ? '<i class="fas fa-bolt"></i>' : ''} ${route.busType}
                    </span>
                    <span class="badge crowd-${route.crowdLevel.toLowerCase()}">
                        <i class="fas fa-users"></i> ${route.crowdLevel} Crowd
                    </span>
                </div>
            </div>
            
            <div class="route-info">
                <div class="info-item">
                    <i class="fas fa-clock"></i>
                    <div>
                        <div class="info-value" style="color: var(--success-color)">Next: ${route.nextBus}</div>
                        <div style="font-size: 0.875rem; color: var(--text-secondary)">Every ${route.frequency}</div>
                    </div>
                </div>
                <div class="info-item">
                    <i class="fas fa-bus"></i>
                    <div>
                        <div class="info-value">${route.duration}</div>
                        <div style="font-size: 0.875rem; color: var(--text-secondary)">Total journey</div>
                    </div>
                </div>
                <div class="info-item">
                    <i class="fas fa-map-marker-alt"></i>
                    <div>
                        <div class="info-value">${route.stops.length} stops</div>
                        <div style="font-size: 0.875rem; color: var(--text-secondary)">Including major stops</div>
                    </div>
                </div>
                <div class="info-item">
                    <i class="fas fa-rupee-sign"></i>
                    <div>
                        <div class="info-value" style="color: var(--success-color)">${route.fare}</div>
                        <div style="font-size: 0.875rem; color: var(--text-secondary)">per person</div>
                    </div>
                </div>
            </div>
            
            <div style="margin: 1rem 0; padding: 0.75rem; background: var(--bg-secondary); border-radius: 0.5rem;">
                <div style="font-size: 0.875rem; color: var(--text-secondary); margin-bottom: 0.25rem;">Route:</div>
                <div style="font-size: 0.875rem; color: var(--text-primary);">
                    ${route.stops.slice(0, 3).join(' → ')}${route.stops.length > 3 ? ` ... +${route.stops.length - 3} more` : ''}
                </div>
            </div>
            
            <div class="route-actions">
                <button class="btn btn-outline">
                    <i class="fas fa-route"></i> View Route
                </button>
                <button class="btn btn-primary" onclick="trackLiveBus('${route.id}')">
                    <i class="fas fa-map-marker-alt"></i> Track Live
                </button>
            </div>
        </div>
    `).join('');
}

function swapLocations() {
    const fromInput = document.getElementById('fromLocation');
    const toInput = document.getElementById('toLocation');
    
    const temp = fromInput.value;
    fromInput.value = toInput.value;
    toInput.value = temp;
}

function selectDestination(location) {
    const fromInput = document.getElementById('fromLocation');
    const toInput = document.getElementById('toLocation');
    
    if (!fromInput.value) {
        fromInput.value = location;
    } else if (!toInput.value) {
        toInput.value = location;
    } else {
        toInput.value = location;
    }
}

// Live Tracking
function loadLiveTracking() {
    const container = document.getElementById('liveTrackingResults');
    const countElement = document.getElementById('liveBusCount');
    
    // Show loading
    container.innerHTML = `
        <div class="loading-spinner">
            <i class="fas fa-bus loading-icon"></i>
            <p>Loading Live Tracking...</p>
        </div>
    `;
    
    setTimeout(() => {
        displayLiveTracking(mockLiveBuses);
        countElement.textContent = `${mockLiveBuses.length} buses are currently being tracked in real-time`;
        
        // Start live updates
        startLiveUpdates();
    }, 1000);
}

function displayLiveTracking(buses) {
    const container = document.getElementById('liveTrackingResults');
    
    container.innerHTML = buses.map(bus => `
        <div class="route-card" style="border-left: 4px solid var(--success-color);">
            <div class="route-header">
                <div class="route-number">${bus.routeNumber}</div>
                <div class="route-badges">
                    <span class="badge ${bus.busType === 'AC' ? 'ac' : 'non-ac'}">
                        ${bus.busType === 'AC' ? '<i class="fas fa-bolt"></i>' : ''} ${bus.busType}
                    </span>
                    <span class="badge crowd-${bus.crowdLevel.toLowerCase()}">
                        <i class="fas fa-users"></i> ${bus.crowdLevel}
                    </span>
                </div>
            </div>
            
            <div style="margin-bottom: 1rem;">
                <div style="font-size: 0.875rem; color: var(--text-secondary); margin-bottom: 0.25rem;">
                    Speed: ${bus.speed} • Status: <span style="color: ${bus.delay === 'On time' ? 'var(--success-color)' : 'var(--danger-color)'}">${bus.delay}</span>
                </div>
            </div>
            
            <div class="route-info">
                <div class="info-item">
                    <i class="fas fa-map-marker-alt" style="color: var(--primary-color);"></i>
                    <div>
                        <div class="info-value">Current Location</div>
                        <div style="font-size: 0.875rem; color: var(--text-secondary)">${bus.currentLocation}</div>
                    </div>
                </div>
                <div class="info-item">
                    <i class="fas fa-navigation" style="color: var(--success-color);"></i>
                    <div>
                        <div class="info-value">Next Stop</div>
                        <div style="font-size: 0.875rem; color: var(--text-secondary)">${bus.nextStop}</div>
                    </div>
                </div>
                <div class="info-item">
                    <i class="fas fa-clock"></i>
                    <div>
                        <div class="info-value" style="color: var(--success-color); font-size: 1.5rem;">${bus.eta}</div>
                        <div style="font-size: 0.875rem; color: var(--text-secondary)">ETA</div>
                    </div>
                </div>
            </div>
            
            <div style="display: flex; align-items: center; justify-content: space-between; margin-top: 1rem;">
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <div class="live-dot"></div>
                    <span style="font-size: 0.875rem; color: var(--success-color); font-weight: 600;">Live tracking active</span>
                </div>
                <div class="route-actions">
                    <button class="btn btn-outline">
                        <i class="fas fa-map"></i> View on Map
                    </button>
                    <button class="btn btn-primary">
                        <i class="fas fa-bell"></i> Set Alert
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function startLiveUpdates() {
    setInterval(() => {
        // Simulate live updates by reducing ETA
        mockLiveBuses.forEach(bus => {
            const currentEta = parseInt(bus.eta);
            if (currentEta > 1) {
                bus.eta = (currentEta - 1) + ' mins';
            } else {
                bus.eta = Math.floor(Math.random() * 15 + 1) + ' mins';
            }
        });
        
        if (currentPage === 'live-tracking') {
            displayLiveTracking(mockLiveBuses);
        }
    }, 10000); // Update every 10 seconds
}

function trackLiveBus(routeId) {
    showPage('live-tracking');
}

// All Routes
function loadAllRoutes() {
    allRoutes = [...allBusRoutes];
}

function displayAllRoutes(filteredRoutes = allRoutes) {
    const container = document.getElementById('routesGrid');
    const countElement = document.getElementById('routesCount');
    
    countElement.textContent = `${filteredRoutes.length} routes available across Kolkata`;
    
    if (filteredRoutes.length === 0) {
        container.innerHTML = `
            <div class="loading-spinner">
                <i class="fas fa-bus loading-icon"></i>
                <h3>No routes found</h3>
                <p>Try adjusting your search or filter criteria</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = filteredRoutes.map(route => `
        <div class="route-card">
            <div class="route-header">
                <div class="route-number" style="font-size: 1.125rem;">${route.routeNumber}</div>
                <span class="badge ${route.busType === 'AC' ? 'ac' : 'non-ac'}">
                    ${route.busType === 'AC' ? '<i class="fas fa-bolt"></i>' : ''} ${route.busType}
                </span>
            </div>
            
            <div style="margin-bottom: 1rem;">
                <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.75rem;">
                    <i class="fas fa-map-marker-alt" style="color: var(--text-secondary);"></i>
                    <div style="font-size: 0.875rem;">
                        <span style="font-weight: 600;">${route.from}</span>
                        <span style="color: var(--text-secondary); margin: 0 0.5rem;">→</span>
                        <span style="font-weight: 600;">${route.to}</span>
                    </div>
                </div>
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; margin-bottom: 1rem; font-size: 0.875rem;">
                <div>
                    <span style="color: var(--text-secondary);">Distance:</span>
                    <div style="font-weight: 600;">${route.distance}</div>
                </div>
                <div>
                    <span style="color: var(--text-secondary);">Duration:</span>
                    <div style="font-weight: 600;">${route.duration}</div>
                </div>
                <div>
                    <span style="color: var(--text-secondary);">Frequency:</span>
                    <div style="font-weight: 600;">${route.frequency}</div>
                </div>
                <div>
                    <span style="color: var(--text-secondary);">Fare:</span>
                    <div style="font-weight: 600; color: var(--success-color);">${route.fare}</div>
                </div>
            </div>
            
            <div style="margin-bottom: 1rem; font-size: 0.875rem;">
                <span style="color: var(--text-secondary);">Operating Hours:</span>
                <div style="font-weight: 600;">${route.operatingHours}</div>
            </div>
            
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 1rem; font-size: 0.875rem; color: var(--text-secondary);">
                <i class="fas fa-bus"></i>
                <span>${route.totalStops} stops</span>
            </div>
            
            <div class="route-actions">
                <button class="btn btn-outline">
                    <i class="fas fa-info-circle"></i> View Details
                </button>
                <button class="btn btn-primary" onclick="trackLiveBus('${route.id}')">
                    <i class="fas fa-map-marker-alt"></i> Track Live
                </button>
            </div>
        </div>
    `).join('');
}

function filterRoutes() {
    const searchTerm = document.getElementById('routeSearch').value.toLowerCase();
    const activeFilter = document.querySelector('.filter-btn.active').dataset.filter;
    
    let filtered = allRoutes;
    
    // Apply search filter
    if (searchTerm) {
        filtered = filtered.filter(route =>
            route.routeNumber.toLowerCase().includes(searchTerm) ||
            route.from.toLowerCase().includes(searchTerm) ||
            route.to.toLowerCase().includes(searchTerm)
        );
    }
    
    // Apply type filter
    if (activeFilter !== 'all') {
        const busType = activeFilter === 'ac' ? 'AC' : 'Non-AC';
        filtered = filtered.filter(route => route.busType === busType);
    }
    
    displayAllRoutes(filtered);
}

function setRouteFilter(filter) {
    // Update active filter button
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        }
    });
    
    filterRoutes();
}

// Voice Recognition
function initializeVoiceRecognition() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();
        
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-IN';
        
        recognition.onstart = function() {
            document.getElementById('voiceStatus').classList.add('active');
            if (currentVoiceTarget) {
                const btn = document.querySelector(`[data-target="${currentVoiceTarget}"]`);
                if (btn) btn.classList.add('listening');
            }
        };
        
        recognition.onresult = function(event) {
            const transcript = event.results[0][0].transcript;
            if (currentVoiceTarget) {
                document.getElementById(currentVoiceTarget).value = transcript;
            }
            stopVoiceRecognition();
        };
        
        recognition.onerror = function(event) {
            console.error('Speech recognition error:', event.error);
            stopVoiceRecognition();
        };
        
        recognition.onend = function() {
            stopVoiceRecognition();
        };
    } else {
        console.warn('Speech recognition not supported in this browser');
        // Hide voice buttons if not supported
        document.querySelectorAll('.voice-btn').forEach(btn => {
            btn.style.display = 'none';
        });
    }
}

function startVoiceRecognition(target) {
    if (!recognition) {
        alert('Voice recognition is not supported in your browser.');
        return;
    }
    
    currentVoiceTarget = target;
    recognition.start();
}

function stopVoiceRecognition() {
    if (recognition) {
        recognition.stop();
    }
    
    document.getElementById('voiceStatus').classList.remove('active');
    document.querySelectorAll('.voice-btn').forEach(btn => {
        btn.classList.remove('listening');
    });
    
    currentVoiceTarget = null;
}

// Chatbot Functionality
function toggleChatbot() {
    const container = document.getElementById('chatbotContainer');
    container.classList.toggle('active');
}

function closeChatbot() {
    document.getElementById('chatbotContainer').classList.remove('active');
}

function sendChatMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    
    if (!message) return;
    
    // Add user message
    addChatMessage(message, 'user');
    input.value = '';
    
    // Generate bot response
    setTimeout(() => {
        const response = generateChatbotResponse(message);
        addChatMessage(response, 'bot');
    }, 1000);
}

function addChatMessage(message, sender) {
    const messagesContainer = document.getElementById('chatbotMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;
    
    const icon = sender === 'bot' ? '<i class="fas fa-robot"></i>' : '<i class="fas fa-user"></i>';
    
    messageDiv.innerHTML = `
        <div class="message-content">
            ${icon}
            <p>${message}</p>
        </div>
    `;
    
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function generateChatbotResponse(message) {
    const lowerMessage = message.toLowerCase();
    
    // Simple keyword-based responses
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
        return getRandomResponse(chatbotResponses.greetings);
    } else if (lowerMessage.includes('route') || lowerMessage.includes('bus')) {
        return getRandomResponse(chatbotResponses.routes);
    } else if (lowerMessage.includes('time') || lowerMessage.includes('schedule') || lowerMessage.includes('timing')) {
        return getRandomResponse(chatbotResponses.timings);
    } else if (lowerMessage.includes('fare') || lowerMessage.includes('price') || lowerMessage.includes('cost')) {
        return getRandomResponse(chatbotResponses.fares);
    } else if (lowerMessage.includes('ultadanga') || lowerMessage.includes('howrah') || lowerMessage.includes('sealdah')) {
        return `I found several routes for ${extractLocation(message)}. You can use the search feature to find specific routes with timings and fares.`;
    } else if (lowerMessage.includes('ac') || lowerMessage.includes('air condition')) {
        return "AC buses are available on most major routes. They cost more but provide air conditioning. You can filter AC buses in the 'All Routes' section.";
    } else if (lowerMessage.includes('live') || lowerMessage.includes('track')) {
        return "You can track buses live in the 'Live Tracking' section. It shows real-time location, ETA, and crowd levels for all active buses.";
    } else {
        return getRandomResponse(chatbotResponses.default);
    }
}

function getRandomResponse(responses) {
    return responses[Math.floor(Math.random() * responses.length)];
}

function extractLocation(message) {
    const locations = ['ultadanga', 'howrah', 'sealdah', 'park street', 'gariahat', 'saltlake', 'ruby', 'new town'];
    const found = locations.find(loc => message.toLowerCase().includes(loc));
    return found ? found.charAt(0).toUpperCase() + found.slice(1) : 'that location';
}

// Utility Functions
function formatTime(date) {
    return date.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

function showNotification(message, type = 'info') {
    // Simple notification system
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: var(--bg-card);
        border: 1px solid var(--border-color);
        border-radius: 0.5rem;
        padding: 1rem;
        box-shadow: var(--shadow-lg);
        z-index: 1003;
        max-width: 300px;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Error Handling
window.addEventListener('error', function(e) {
    console.error('Application error:', e.error);
    showNotification('An error occurred. Please refresh the page.', 'error');
});

// Service Worker Registration (for offline support)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('/sw.js')
            .then(function(registration) {
                console.log('ServiceWorker registration successful');
            })
            .catch(function(err) {
                console.log('ServiceWorker registration failed');
            });
    });
}

// Performance Monitoring
window.addEventListener('load', function() {
    setTimeout(() => {
        if (window.performance && window.performance.timing) {
            const loadTime = window.performance.timing.loadEventEnd - window.performance.timing.navigationStart;
            console.log('Page load time:', loadTime + 'ms');
        }
    }, 0);
});