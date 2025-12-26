// Menu Toggle Functionality
let isMenuOpen = false;
const menuPane = document.getElementById('menuPane');
const menuButton = document.getElementById('menuButton');
const contentWrapper = document.querySelector('.content-wrapper');
const tabElements = document.querySelectorAll('.tab');
const tabDivs = document.querySelectorAll('.tab-div');

// Toggle menu open/close
menuButton.addEventListener('click', function() {
    isMenuOpen = !isMenuOpen;
    menuPane.classList.toggle('open', isMenuOpen);
    menuButton.textContent = isMenuOpen ? '✕' : '☰';
});

// Close menu when clicking outside on mobile
document.addEventListener('click', function(event) {
    if (window.innerWidth <= 768) {
        if (!menuPane.contains(event.target) && !menuButton.contains(event.target) && isMenuOpen) {
            isMenuOpen = false;
            menuPane.classList.remove('open');
            menuButton.textContent = '☰';
        }
    }
});

// Tab Navigation Function
function openTab(index) {
    // Hide all tab divs and stop videos
    tabDivs.forEach((div, i) => {
        div.classList.remove('active');
        const videos = div.querySelectorAll('video');
        videos.forEach(video => {
            video.pause();
            video.currentTime = 0;
        });
    });

    // Remove active class from all tabs
    tabElements.forEach(tab => tab.classList.remove('active-tab'));

    // Show the selected tab div
    const targetDiv = tabDivs[index];
    if (targetDiv) {
        targetDiv.classList.add('active');
        tabElements[index].classList.add('active-tab');

        // Auto-play videos in the active div
        const videos = targetDiv.querySelectorAll('video');
        videos.forEach(video => {
            video.play().catch(err => console.log('Video autoplay prevented:', err));
            video.loop = true;
        });
    }

    // Close menu on mobile after selection
    if (window.innerWidth <= 768) {
        isMenuOpen = false;
        menuPane.classList.remove('open');
        menuButton.textContent = '☰';
    }

    // Scroll to top of content
    window.scrollTo({ top: 80, behavior: 'smooth' });
}

// Video Control Functions (backward compatibility)
function playBothVideos0() {
    const videos = ['video2', 'video11', 'video12', 'video13', 'video14'];
    playVideos(videos);
}

function playBothVideos() {
    const videos = ['video3', 'video22', 'video33'];
    playVideos(videos);
}

function playBothVideos1() {
    const videos = ['video21', 'video24', 'video25'];
    playVideos(videos);
}

function playBothVideos2() {
    const videos = ['video4', 'video5'];
    playVideos(videos);
}

function playBothVideos3() {
    const videos = ['video7', 'video8', 'video9', 'video10'];
    playVideos(videos);
}

function playVideos(videoIds) {
    videoIds.forEach(id => {
        const video = document.getElementById(id);
        if (video) {
            video.play().catch(err => console.log('Video play error:', err));
            video.loop = true;
        }
    });
}

// Enlarge Video Function
function enlargeVideo(videoId, title) {
    const video = document.getElementById(videoId);
    const modal = document.getElementById('videoModal');
    const modalVideo = document.getElementById('modalVideo');
    const modalVideoSource = document.getElementById('modalVideoSource');
    const modalTitle = document.getElementById('modalTitle');

    if (video && modal && modalVideo) {
        // Get the video source
        const videoSource = video.querySelector('source').src;
        
        // Set modal video source
        modalVideoSource.src = videoSource;
        modalVideo.load();
        
        // Set title
        modalTitle.textContent = title;
        
        // Show modal
        modal.classList.add('active');
        
        // Play the modal video
        modalVideo.play().catch(err => console.log('Modal video play error:', err));
        modalVideo.loop = true;
        
        // Pause the original video
        video.pause();
    }
}

// Close Modal Function
function closeModal() {
    const modal = document.getElementById('videoModal');
    const modalVideo = document.getElementById('modalVideo');
    
    if (modal && modalVideo) {
        // Hide modal
        modal.classList.remove('active');
        
        // Stop video
        modalVideo.pause();
        modalVideo.currentTime = 0;
    }
}

// Close modal on Escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeModal();
        
        // Also close menu if open
        if (isMenuOpen) {
            isMenuOpen = false;
            menuPane.classList.remove('open');
            menuButton.textContent = '☰';
        }
    }
    
    // Press 'M' to toggle menu
    if (e.key === 'm' || e.key === 'M') {
        if (!document.getElementById('videoModal').classList.contains('active')) {
            menuButton.click();
        }
    }
});

// Close modal when clicking outside the video
document.getElementById('videoModal').addEventListener('click', function(e) {
    if (e.target === this) {
        closeModal();
    }
});

// Pause all videos when page loads
document.addEventListener('DOMContentLoaded', function() {
    const allVideos = document.querySelectorAll('video');
    allVideos.forEach(video => {
        video.pause();
        video.currentTime = 0;
    });
    
    // Hide all tab divs initially
    tabDivs.forEach(div => {
        div.classList.remove('active');
    });
});

// Responsive Video Handling
function handleVideoResize() {
    const videos = document.querySelectorAll('.video-container video');
    videos.forEach(video => {
        if (window.innerWidth <= 768) {
            video.controls = true; // Show controls on mobile
        } else {
            video.controls = false;
        }
    });
}

// Call on load and resize
window.addEventListener('load', handleVideoResize);
window.addEventListener('resize', handleVideoResize);

// Handle window resize for menu
let resizeTimer;
window.addEventListener('resize', function() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function() {
        if (window.innerWidth > 768) {
            // Reset menu state on desktop
            if (!isMenuOpen) {
                menuPane.classList.remove('open');
            }
        }
    }, 250);
});

// Performance: Pause videos when tab is not visible
document.addEventListener('visibilitychange', function() {
    const videos = document.querySelectorAll('video');
    const modal = document.getElementById('videoModal');
    
    if (document.hidden) {
        videos.forEach(video => {
            if (!video.paused) {
                video.dataset.wasPlaying = 'true';
                video.pause();
            }
        });
    } else {
        videos.forEach(video => {
            if (video.dataset.wasPlaying === 'true' && !modal.classList.contains('active')) {
                video.play().catch(err => console.log('Resume play error:', err));
                delete video.dataset.wasPlaying;
            }
        });
    }
});

// Touch Swipe for Menu (Mobile)
let touchStartX = 0;
let touchEndX = 0;

document.addEventListener('touchstart', function(e) {
    touchStartX = e.changedTouches[0].screenX;
}, false);

document.addEventListener('touchend', function(e) {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
}, false);

function handleSwipe() {
    if (window.innerWidth <= 768) {
        const swipeThreshold = 50;
        
        // Swipe right to open menu
        if (touchEndX > touchStartX + swipeThreshold && touchStartX < 50 && !isMenuOpen) {
            isMenuOpen = true;
            menuPane.classList.add('open');
            menuButton.textContent = '✕';
        }
        
        // Swipe left to close menu
        if (touchStartX > touchEndX + swipeThreshold && isMenuOpen) {
            isMenuOpen = false;
            menuPane.classList.remove('open');
            menuButton.textContent = '☰';
        }
    }
}

// Video Error Handling
document.querySelectorAll('video').forEach(video => {
    video.addEventListener('error', function(e) {
        console.error('Video loading error:', this.id, e);
        const container = this.closest('.video-container');
        if (container) {
            container.style.background = 'rgba(255, 0, 0, 0.1)';
            container.classList.remove('loading');
        }
    });
    
    // Add loading state
    video.addEventListener('loadstart', function() {
        const container = this.closest('.video-container');
        if (container) {
            container.classList.add('loading');
        }
    });
    
    video.addEventListener('loadeddata', function() {
        const container = this.closest('.video-container');
        if (container) {
            container.classList.remove('loading');
        }
    });
});

// Modal Video Controls
const modalVideo = document.getElementById('modalVideo');
if (modalVideo) {
    modalVideo.controls = true; // Always show controls in modal
    
    // Prevent video from closing modal when clicked
    modalVideo.addEventListener('click', function(e) {
        e.stopPropagation();
    });
}

// Fullscreen support for modal
function toggleFullscreen() {
    const modalVideo = document.getElementById('modalVideo');
    if (modalVideo) {
        if (modalVideo.requestFullscreen) {
            modalVideo.requestFullscreen();
        } else if (modalVideo.webkitRequestFullscreen) {
            modalVideo.webkitRequestFullscreen();
        } else if (modalVideo.msRequestFullscreen) {
            modalVideo.msRequestFullscreen();
        }
    }
}

// Double-click video to fullscreen
document.getElementById('modalVideo')?.addEventListener('dblclick', toggleFullscreen);

// Smooth scroll for better UX
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

console.log('Global Conveyor Belt Monitoring System Initialized');
console.log('Press M to toggle menu, Escape to close menu or modal');
console.log('Click enlarge button (⛶) on any video to view in fullscreen mode');