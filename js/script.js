/**
 * Job Portal Presentation - JavaScript
 * Handles slide navigation, keyboard shortcuts, theme toggle, and language switching
 */

// DOM Elements
const slideContainer = document.getElementById('slideContainer');
const slides = document.querySelectorAll('.slide');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const slideIndicators = document.getElementById('slideIndicators');
const currentSlideEl = document.getElementById('currentSlide');
const totalSlidesEl = document.getElementById('totalSlides');
const progressFill = document.getElementById('progressFill');
const fullscreenBtn = document.getElementById('fullscreenBtn');
const themeToggle = document.getElementById('themeToggle');
const langToggle = document.getElementById('langToggle');

// State
let currentSlide = 0;
const totalSlides = slides.length;
let currentTheme = localStorage.getItem('theme') || 'dark';
let currentLang = localStorage.getItem('lang') || 'en';

// Initialize
function init() {
    // Set total slides
    totalSlidesEl.textContent = totalSlides;
    
    // Create indicators
    createIndicators();
    
    // Update initial state
    updateSlide();
    
    // Apply saved theme and language
    applyTheme(currentTheme);
    applyLanguage(currentLang);
    
    // Event listeners
    prevBtn.addEventListener('click', goToPrevSlide);
    nextBtn.addEventListener('click', goToNextSlide);
    fullscreenBtn.addEventListener('click', toggleFullscreen);
    themeToggle.addEventListener('click', toggleTheme);
    langToggle.addEventListener('click', toggleLanguage);
    
    // Keyboard navigation
    document.addEventListener('keydown', handleKeyboard);
    
    // Touch/swipe support
    setupTouchSupport();
    
    // Update progress bar on scroll (for slide content)
    document.querySelectorAll('.slide-content').forEach(content => {
        content.addEventListener('scroll', handleContentScroll);
    });
}

// Create slide indicators
function createIndicators() {
    for (let i = 0; i < totalSlides; i++) {
        const indicator = document.createElement('div');
        indicator.className = 'indicator' + (i === 0 ? ' active' : '');
        indicator.addEventListener('click', () => goToSlide(i));
        slideIndicators.appendChild(indicator);
    }
}

// Update slide display
function updateSlide() {
    slides.forEach((slide, index) => {
        slide.classList.remove('active', 'prev');
        
        if (index === currentSlide) {
            slide.classList.add('active');
        } else if (index < currentSlide) {
            slide.classList.add('prev');
        }
    });
    
    // Update indicators
    const indicators = slideIndicators.querySelectorAll('.indicator');
    indicators.forEach((indicator, index) => {
        indicator.classList.toggle('active', index === currentSlide);
    });
    
    // Update counter
    currentSlideEl.textContent = currentSlide + 1;
    
    // Update progress bar
    const progress = ((currentSlide + 1) / totalSlides) * 100;
    progressFill.style.width = `${progress}%`;
    
    // Update navigation buttons
    prevBtn.disabled = currentSlide === 0;
    nextBtn.disabled = currentSlide === totalSlides - 1;
}

// Go to specific slide
function goToSlide(index) {
    if (index >= 0 && index < totalSlides) {
        currentSlide = index;
        updateSlide();
    }
}

// Go to next slide
function goToNextSlide() {
    if (currentSlide < totalSlides - 1) {
        currentSlide++;
        updateSlide();
    }
}

// Go to previous slide
function goToPrevSlide() {
    if (currentSlide > 0) {
        currentSlide--;
        updateSlide();
    }
}

// Handle keyboard navigation
function handleKeyboard(e) {
    switch(e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
        case ' ':
        case 'PageDown':
            e.preventDefault();
            goToNextSlide();
            break;
        case 'ArrowLeft':
        case 'ArrowUp':
        case 'PageUp':
            e.preventDefault();
            goToPrevSlide();
            break;
        case 'Home':
            e.preventDefault();
            goToSlide(0);
            break;
        case 'End':
            e.preventDefault();
            goToSlide(totalSlides - 1);
            break;
        case 'f':
        case 'F':
            e.preventDefault();
            toggleFullscreen();
            break;
        case 'Escape':
            if (document.fullscreenElement) {
                document.exitFullscreen();
            }
            break;
    }
}

// Toggle fullscreen mode
function toggleFullscreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
            console.log('Fullscreen error:', err);
        });
        fullscreenBtn.innerHTML = '<i class="fas fa-compress"></i>';
    } else {
        document.exitFullscreen();
        fullscreenBtn.innerHTML = '<i class="fas fa-expand"></i>';
    }
}

// Setup touch/swipe support
function setupTouchSupport() {
    let touchStartX = 0;
    let touchEndX = 0;
    const minSwipeDistance = 50;
    
    slideContainer.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    
    slideContainer.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });
    
    function handleSwipe() {
        const swipeDistance = touchEndX - touchStartX;
        
        if (Math.abs(swipeDistance) > minSwipeDistance) {
            if (swipeDistance < 0) {
                // Swipe left - next slide
                goToNextSlide();
            } else {
                // Swipe right - previous slide
                goToPrevSlide();
            }
        }
    }
}

// Handle content scroll (for slides with scrollable content)
function handleContentScroll(e) {
    // This can be used for additional scroll-based animations
    // Currently just preventing event propagation
}

// Theme Toggle Functions
function toggleTheme() {
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(currentTheme);
    localStorage.setItem('theme', currentTheme);
}

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const icon = themeToggle.querySelector('i');
    const textSpan = themeToggle.querySelector('.lang-en');
    
    if (theme === 'light') {
        icon.className = 'fas fa-sun';
        if (textSpan) textSpan.textContent = 'Light';
    } else {
        icon.className = 'fas fa-moon';
        if (textSpan) textSpan.textContent = 'Dark';
    }
}

// Language Toggle Functions
function toggleLanguage() {
    currentLang = currentLang === 'en' ? 'km' : 'en';
    applyLanguage(currentLang);
    localStorage.setItem('lang', currentLang);
}

function applyLanguage(lang) {
    document.documentElement.setAttribute('data-lang', lang);
}

// Auto-play functionality (optional)
let autoPlayInterval = null;

function startAutoPlay(interval = 5000) {
    stopAutoPlay();
    autoPlayInterval = setInterval(() => {
        if (currentSlide < totalSlides - 1) {
            goToNextSlide();
        } else {
            goToSlide(0); // Loop back to start
        }
    }, interval);
}

function stopAutoPlay() {
    if (autoPlayInterval) {
        clearInterval(autoPlayInterval);
        autoPlayInterval = null;
    }
}

// Presentation mode - shows overview of all slides
function toggleOverviewMode() {
    slideContainer.classList.toggle('overview-mode');
    
    if (slideContainer.classList.contains('overview-mode')) {
        // Show all slides in a grid
        slides.forEach((slide, index) => {
            slide.style.transform = `translate(${(index % 4) * 25}%, ${Math.floor(index / 4) * 50}%) scale(0.25)`;
            slide.style.opacity = '1';
            slide.style.visibility = 'visible';
            slide.style.position = 'absolute';
            slide.style.cursor = 'pointer';
            
            slide.onclick = () => {
                slideContainer.classList.remove('overview-mode');
                goToSlide(index);
                resetSlideStyles();
            };
        });
    } else {
        resetSlideStyles();
    }
}

function resetSlideStyles() {
    slides.forEach((slide, index) => {
        slide.style.transform = '';
        slide.style.opacity = '';
        slide.style.visibility = '';
        slide.style.position = '';
        slide.style.cursor = '';
        slide.onclick = null;
    });
    updateSlide();
}

// Animation helpers
function animateElement(element, animationClass) {
    element.classList.add(animationClass);
    element.addEventListener('animationend', () => {
        element.classList.remove(animationClass);
    }, { once: true });
}

// Print functionality
function printPresentation() {
    window.print();
}

// Get current slide info
function getCurrentSlideInfo() {
    const slide = slides[currentSlide];
    return {
        index: currentSlide,
        id: slide.id,
        title: slide.querySelector('.slide-title')?.textContent || 'Untitled'
    };
}

// Navigation by slide ID
function goToSlideById(id) {
    const index = Array.from(slides).findIndex(slide => slide.id === id);
    if (index !== -1) {
        goToSlide(index);
    }
}

// Expose functions globally for console access
window.presentation = {
    goToSlide,
    goToNextSlide,
    goToPrevSlide,
    startAutoPlay,
    stopAutoPlay,
    toggleOverviewMode,
    printPresentation,
    getCurrentSlideInfo,
    goToSlideById,
    toggleTheme,
    toggleLanguage,
    setTheme: applyTheme,
    setLanguage: applyLanguage
};

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', init);

// Handle visibility change (pause auto-play when tab is hidden)
document.addEventListener('visibilitychange', () => {
    if (document.hidden && autoPlayInterval) {
        stopAutoPlay();
    }
});

// Handle window resize
window.addEventListener('resize', () => {
    // Recalculate any size-dependent elements
    updateSlide();
});

// Console welcome message
console.log(`
%c Job Portal Presentation
%c Use arrow keys or buttons to navigate
%c Press 'F' for fullscreen
%c Type 'presentation.startAutoPlay()' for auto-play

Keyboard shortcuts:
→ or ↓ or Space: Next slide
← or ↑: Previous slide
Home: First slide
End: Last slide
F: Toggle fullscreen
Esc: Exit fullscreen
`, 
'font-size: 20px; font-weight: bold; color: #2196F3;',
'font-size: 14px; color: #4CAF50;',
'font-size: 14px; color: #FF9800;',
'font-size: 12px; color: #888;'
);
