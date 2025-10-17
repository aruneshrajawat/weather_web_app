// Advanced Weather App JavaScript
class WeatherApp {
    constructor() {
        this.currentCity = '';
        this.refreshInterval = null;
        this.particleSystem = null;
        this.forecastIndex = 0;
        this.themes = ['theme-auto', 'theme-light', 'theme-dark'];
        this.currentTheme = 0;
        
        this.init();
    }

    init() {
        this.loadTheme();
        this.initParticleSystem();
        this.initAutoRefresh();
        this.updateCurrentTime();
        this.initKeyboardShortcuts();
        this.initIntersectionObserver();
        
        // Update time every second
        setInterval(() => this.updateCurrentTime(), 1000);
        
        // System theme detection
        if (window.matchMedia) {
            window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
                if (document.body.classList.contains('theme-auto')) {
                    this.applySystemTheme();
                }
            });
        }
    }

    // Theme Management
    cycleTheme() {
        const body = document.body;
        
        // Remove current theme
        this.themes.forEach(theme => body.classList.remove(theme));
        
        // Cycle to next theme
        this.currentTheme = (this.currentTheme + 1) % this.themes.length;
        const newTheme = this.themes[this.currentTheme];
        
        body.classList.add(newTheme);
        
        if (newTheme === 'theme-auto') {
            this.applySystemTheme();
        }
        
        localStorage.setItem('weatherTheme', this.currentTheme);
        this.showNotification(`Theme: ${newTheme.replace('theme-', '').toUpperCase()}`, 'info');
    }

    loadTheme() {
        const savedTheme = localStorage.getItem('weatherTheme');
        if (savedTheme !== null) {
            this.currentTheme = parseInt(savedTheme);
        }
        
        const body = document.body;
        this.themes.forEach(theme => body.classList.remove(theme));
        body.classList.add(this.themes[this.currentTheme]);
        
        if (this.themes[this.currentTheme] === 'theme-auto') {
            this.applySystemTheme();
        }
    }

    applySystemTheme() {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const body = document.body;
        
        if (prefersDark) {
            body.style.setProperty('--primary-gradient', 'linear-gradient(135deg, #2d3436 0%, #636e72 100%)');
            body.style.setProperty('--glass-bg', 'rgba(0, 0, 0, 0.3)');
            body.style.setProperty('--glass-border', 'rgba(255, 255, 255, 0.1)');
        } else {
            body.style.setProperty('--primary-gradient', 'linear-gradient(135deg, #74b9ff 0%, #0984e3 100%)');
            body.style.setProperty('--glass-bg', 'rgba(255, 255, 255, 0.2)');
            body.style.setProperty('--glass-border', 'rgba(255, 255, 255, 0.3)');
        }
    }

    // Particle System
    initParticleSystem() {
        const container = document.getElementById('particleSystem');
        if (!container) return;

        this.createParticles(container, 50);
        
        // Update particles based on weather
        const weather = document.body.getAttribute('data-weather');
        this.updateParticlesForWeather(weather);
    }

    createParticles(container, count) {
        for (let i = 0; i < count; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            
            // Random positioning and animation delay
            particle.style.left = Math.random() * 100 + '%';
            particle.style.animationDelay = Math.random() * 8 + 's';
            particle.style.animationDuration = (Math.random() * 4 + 6) + 's';
            
            container.appendChild(particle);
        }
    }

    updateParticlesForWeather(weather) {
        const particles = document.querySelectorAll('.particle');
        
        particles.forEach(particle => {
            switch(weather) {
                case 'rain':
                    particle.style.background = 'linear-gradient(180deg, #74b9ff, transparent)';
                    particle.style.borderRadius = '0';
                    particle.style.width = '2px';
                    particle.style.height = '10px';
                    break;
                case 'snow':
                    particle.style.background = '#ffffff';
                    particle.style.borderRadius = '50%';
                    particle.style.width = '6px';
                    particle.style.height = '6px';
                    break;
                case 'clear':
                    particle.style.background = '#ffd700';
                    particle.style.boxShadow = '0 0 10px #ffd700';
                    break;
                default:
                    particle.style.background = 'var(--accent)';
                    particle.style.borderRadius = '50%';
            }
        });
    }

    // AI-Enhanced City Search
    handleCitySearch(query) {
        clearTimeout(this.searchTimeout);
        const suggestions = document.getElementById('suggestions');
        
        if (query.length < 2) {
            suggestions.style.display = 'none';
            return;
        }
        
        this.searchTimeout = setTimeout(async () => {
            try {
                const response = await fetch(`/api/cities?q=${encodeURIComponent(query)}`);
                const cities = await response.json();
                
                if (cities.length > 0) {
                    suggestions.innerHTML = cities.map(city => 
                        `<div class="suggestion-item" onclick="weatherApp.selectCity('${city}')">${city}</div>`
                    ).join('');
                    suggestions.style.display = 'block';
                    
                    // Add smooth entrance animation
                    suggestions.style.opacity = '0';
                    suggestions.style.transform = 'translateY(-10px)';
                    
                    requestAnimationFrame(() => {
                        suggestions.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
                        suggestions.style.opacity = '1';
                        suggestions.style.transform = 'translateY(0)';
                    });
                } else {
                    suggestions.style.display = 'none';
                }
            } catch (error) {
                console.error('Search error:', error);
                suggestions.style.display = 'none';
            }
        }, 200);
    }

    selectCity(city) {
        const input = document.querySelector('.search-input');
        input.value = city;
        document.getElementById('suggestions').style.display = 'none';
        
        // Add selection animation
        input.style.transform = 'scale(1.02)';
        setTimeout(() => {
            input.style.transform = 'scale(1)';
        }, 200);
    }

    // Enhanced Search Handling
    handleSearch(event) {
        event.preventDefault();
        const city = event.target.city.value.trim();
        
        if (!city) return;
        
        this.currentCity = city;
        this.showAdvancedLoading();
        
        // Submit form after showing loading
        setTimeout(() => {
            event.target.submit();
        }, 500);
    }

    showAdvancedLoading() {
        const loading = document.getElementById('loadingContainer');
        const searchBtn = document.querySelector('.search-btn');
        
        if (loading) {
            loading.style.display = 'block';
            loading.style.opacity = '0';
            loading.style.transform = 'translateY(20px)';
            
            requestAnimationFrame(() => {
                loading.style.transition = 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
                loading.style.opacity = '1';
                loading.style.transform = 'translateY(0)';
            });
        }
        
        if (searchBtn) {
            const originalContent = searchBtn.innerHTML;
            searchBtn.innerHTML = `
                <span class="btn-content">
                    <i class="fas fa-spinner fa-spin btn-icon"></i>
                    <span class="btn-text">Searching...</span>
                </span>
                <div class="btn-glow"></div>
            `;
            searchBtn.disabled = true;
            
            // Reset after timeout
            setTimeout(() => {
                searchBtn.innerHTML = originalContent;
                searchBtn.disabled = false;
            }, 5000);
        }
    }

    // Geolocation with Enhanced UX
    async getCurrentLocation() {
        const locationBtn = document.querySelector('.location-btn');
        const originalIcon = locationBtn.innerHTML;
        
        locationBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        locationBtn.disabled = true;
        
        if (!navigator.geolocation) {
            this.showNotification('Geolocation not supported', 'error');
            this.resetLocationBtn(locationBtn, originalIcon);
            return;
        }
        
        try {
            const position = await this.getCurrentPosition();
            const { latitude, longitude } = position.coords;
            
            const response = await fetch(`/api/location?lat=${latitude}&lon=${longitude}`);
            const data = await response.json();
            
            if (data.city) {
                document.querySelector('.search-input').value = data.city;
                this.showNotification(`Location detected: ${data.city}`, 'success');
                document.querySelector('.search-form').submit();
            } else {
                this.showNotification('Could not detect location', 'error');
            }
        } catch (error) {
            this.showNotification(this.getLocationErrorMessage(error), 'error');
        } finally {
            this.resetLocationBtn(locationBtn, originalIcon);
        }
    }

    getCurrentPosition() {
        return new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
                timeout: 10000,
                enableHighAccuracy: true,
                maximumAge: 300000 // 5 minutes
            });
        });
    }

    getLocationErrorMessage(error) {
        switch(error.code) {
            case error.PERMISSION_DENIED:
                return 'Location access denied';
            case error.POSITION_UNAVAILABLE:
                return 'Location unavailable';
            case error.TIMEOUT:
                return 'Location request timeout';
            default:
                return 'Location error occurred';
        }
    }

    resetLocationBtn(btn, originalIcon) {
        btn.innerHTML = originalIcon;
        btn.disabled = false;
    }

    // Auto-refresh System
    initAutoRefresh() {
        let timeLeft = 15 * 60; // 15 minutes in seconds
        
        this.refreshInterval = setInterval(() => {
            timeLeft--;
            this.updateRefreshTimer(timeLeft);
            
            if (timeLeft <= 0) {
                this.autoRefreshWeather();
                timeLeft = 15 * 60; // Reset timer
            }
        }, 1000);
    }

    updateRefreshTimer(seconds) {
        const timer = document.getElementById('refreshTimer');
        if (timer) {
            const minutes = Math.floor(seconds / 60);
            const secs = seconds % 60;
            timer.textContent = `${minutes}:${secs.toString().padStart(2, '0')}`;
        }
    }

    async autoRefreshWeather() {
        if (!this.currentCity) return;
        
        try {
            const response = await fetch(`/api/refresh/${encodeURIComponent(this.currentCity)}`);
            if (response.ok) {
                this.showNotification('Weather data refreshed', 'success');
                // Optionally reload the page or update data dynamically
                setTimeout(() => location.reload(), 1000);
            }
        } catch (error) {
            console.error('Auto-refresh failed:', error);
        }
    }

    async refreshWeather() {
        const refreshBtn = document.querySelector('.refresh-btn');
        const originalIcon = refreshBtn.innerHTML;
        
        refreshBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        refreshBtn.disabled = true;
        
        if (this.currentCity) {
            try {
                await this.autoRefreshWeather();
            } catch (error) {
                this.showNotification('Refresh failed', 'error');
            }
        } else {
            this.showNotification('No city selected', 'warning');
        }
        
        setTimeout(() => {
            refreshBtn.innerHTML = originalIcon;
            refreshBtn.disabled = false;
        }, 2000);
    }

    // Forecast Carousel
    scrollForecast(direction) {
        const track = document.getElementById('forecastTrack');
        if (!track) return;
        
        const cardWidth = 220; // Card width + gap
        const maxScroll = (track.children.length - 3) * cardWidth;
        
        this.forecastIndex += direction;
        this.forecastIndex = Math.max(0, Math.min(this.forecastIndex, Math.floor(maxScroll / cardWidth)));
        
        track.style.transform = `translateX(-${this.forecastIndex * cardWidth}px)`;
        
        // Update button states
        const prevBtn = document.querySelector('.carousel-btn.prev');
        const nextBtn = document.querySelector('.carousel-btn.next');
        
        if (prevBtn) prevBtn.disabled = this.forecastIndex === 0;
        if (nextBtn) nextBtn.disabled = this.forecastIndex >= Math.floor(maxScroll / cardWidth);
    }

    // Time and Date Updates
    updateCurrentTime() {
        const timeElement = document.getElementById('currentTime');
        if (timeElement) {
            const now = new Date();
            const options = {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            };
            timeElement.textContent = now.toLocaleDateString('en-US', options);
        }
    }

    // Notification System
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        
        const icons = {
            info: 'fa-info-circle',
            success: 'fa-check-circle',
            warning: 'fa-exclamation-triangle',
            error: 'fa-times-circle'
        };
        
        const colors = {
            info: 'linear-gradient(135deg, #74b9ff, #0984e3)',
            success: 'linear-gradient(135deg, #00b894, #00cec9)',
            warning: 'linear-gradient(135deg, #fdcb6e, #e17055)',
            error: 'linear-gradient(135deg, #fd79a8, #e84393)'
        };
        
        notification.innerHTML = `
            <div class="notification-icon">
                <i class="fas ${icons[type]}"></i>
            </div>
            <div class="notification-content">
                <span>${message}</span>
            </div>
            <button class="notification-close" onclick="this.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: ${colors[type]};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 12px;
            display: flex;
            align-items: center;
            gap: 1rem;
            font-weight: 500;
            z-index: 10000;
            animation: slideInRight 0.5s cubic-bezier(0.4, 0, 0.2, 1);
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.2);
            max-width: 400px;
            min-width: 300px;
        `;
        
        document.body.appendChild(notification);
        
        // Auto remove
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
            setTimeout(() => notification.remove(), 500);
        }, 4000);
    }

    // Keyboard Shortcuts
    initKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + K for search focus
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                document.querySelector('.search-input').focus();
            }
            
            // Escape to close suggestions
            if (e.key === 'Escape') {
                document.getElementById('suggestions').style.display = 'none';
            }
            
            // Ctrl/Cmd + R for refresh
            if ((e.ctrlKey || e.metaKey) && e.key === 'r' && this.currentCity) {
                e.preventDefault();
                this.refreshWeather();
            }
            
            // T for theme toggle
            if (e.key === 't' || e.key === 'T') {
                if (!e.target.matches('input, textarea')) {
                    this.cycleTheme();
                }
            }
        });
    }

    // Intersection Observer for Animations
    initIntersectionObserver() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                    
                    // Stagger animation for metric cards
                    if (entry.target.classList.contains('metric-card')) {
                        const cards = document.querySelectorAll('.metric-card');
                        cards.forEach((card, index) => {
                            setTimeout(() => {
                                card.style.opacity = '1';
                                card.style.transform = 'translateY(0)';
                            }, index * 100);
                        });
                    }
                }
            });
        }, { threshold: 0.1 });
        
        // Observe elements
        document.querySelectorAll('.metric-card, .forecast-card').forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(20px)';
            el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            observer.observe(el);
        });
    }
}

// Global Functions (for onclick handlers)
function cycleTheme() {
    weatherApp.cycleTheme();
}

function getCurrentLocation() {
    weatherApp.getCurrentLocation();
}

function refreshWeather() {
    weatherApp.refreshWeather();
}

function handleSearch(event) {
    weatherApp.handleSearch(event);
}

function handleCitySearch(query) {
    weatherApp.handleCitySearch(query);
}

function scrollForecast(direction) {
    weatherApp.scrollForecast(direction);
}

// Initialize App
let weatherApp;
document.addEventListener('DOMContentLoaded', () => {
    weatherApp = new WeatherApp();
    
    // Hide suggestions when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-container')) {
            document.getElementById('suggestions').style.display = 'none';
        }
    });
    
    // Add ripple effects to buttons
    document.querySelectorAll('.search-btn, .control-btn, .carousel-btn').forEach(button => {
        button.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                left: ${x}px;
                top: ${y}px;
                background: rgba(255, 255, 255, 0.5);
                border-radius: 50%;
                transform: scale(0);
                animation: ripple 0.6s linear;
                pointer-events: none;
            `;
            
            this.style.position = 'relative';
            this.style.overflow = 'hidden';
            this.appendChild(ripple);
            
            setTimeout(() => ripple.remove(), 600);
        });
    });
});

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from { opacity: 0; transform: translateX(100%); }
        to { opacity: 1; transform: translateX(0); }
    }
    
    @keyframes slideOutRight {
        from { opacity: 1; transform: translateX(0); }
        to { opacity: 0; transform: translateX(100%); }
    }
    
    @keyframes ripple {
        to { transform: scale(4); opacity: 0; }
    }
    
    .notification-icon {
        width: 30px;
        height: 30px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.2rem;
        flex-shrink: 0;
    }
    
    .notification-content {
        flex: 1;
    }
    
    .notification-close {
        background: none;
        border: none;
        color: white;
        cursor: pointer;
        padding: 0;
        width: 20px;
        height: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0.8;
        transition: opacity 0.3s ease;
    }
    
    .notification-close:hover {
        opacity: 1;
    }
`;
document.head.appendChild(style);