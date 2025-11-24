
const birthDateInput = document.getElementById('birthDate');
const predictButton = document.getElementById('predictButton');
const validationMessage = document.getElementById('validationMessage');
const videoModal = document.getElementById('videoModal');
const modalContent = document.getElementById('modalContent');
const predictionMessage = document.getElementById('predictionMessage');
const futureVideo = document.getElementById('futureVideo');
const playPauseButton = document.getElementById('playPauseButton');
const progressBar = document.getElementById('progressBar');
const volumeControl = document.getElementById('volumeControl');
const closeButton = document.querySelector('.modal-content .close-button');
const loadingSpinner = document.getElementById('loadingSpinner');

let currentFocusedElement = null;

// --- Date Validation and Button State Management (MODIFIED) ---
// birthDateInput.addEventListener('input', validateDate); // Removed event listener

function validateDate() {
    // Removed validation logic, always enable the button
    validationMessage.textContent = '';
    predictButton.disabled = false;
}

// Initialize validation state - Now always enables the button
validateDate();

// --- 'Predict Future Life' Button Click Handling (MODIFIED) ---
document.getElementById('predictionForm').addEventListener('submit', function(event) {
    event.preventDefault(); // Prevent default form submission
    // Removed the 'if (!predictButton.disabled)' check
    const birthDateValue = birthDateInput.value;
    let age = 0; // Default age if no date or invalid date
    let formattedDate = 'an unknown date';

    if (birthDateValue) {
        const birthDate = new Date(birthDateValue);
        age = calculateAge(birthDate);
        // Format date for display
        formattedDate = new Date(birthDateValue).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    }

    displayPrediction(age, formattedDate);
    openModal();
});

function calculateAge(birthDate) {
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return age;
}

function displayPrediction(age, formattedDate) {
    let message = `Based on your chosen path, here's a glimpse into your future life!`;
    if (formattedDate !== 'an unknown date') {
        message = `Your journey (born on ${formattedDate}) begins now! Here's a glimpse into your future life!`;
    } else {
        message = `Your journey begins now! Here's a glimpse into your future life!`;
    }
    
    // Retaining age-based messages if a valid age is calculated, otherwise using generic
    if (age > 0) {
        if (age < 18) {
            message = `At your age of ${age}, the future is full of potential! Let's see what's in store.`;
        } else if (age >= 18 && age < 30) {
            message = `Entering adulthood at ${age}! Your future is bright and full of opportunities.`;
        } else if (age >= 30 && age < 60) {
            message = `At ${age}, you're in the prime of your life! Discover what your future holds.`;
        } else {
            message = `With ${age} years of wisdom, your future continues to unfold beautifully.`;
        }
    }
    predictionMessage.textContent = message;
}

// --- Modal Display and Video Playback ---
function openModal() {
    currentFocusedElement = document.activeElement; // Save reference to the element that was focused before opening the modal
    videoModal.classList.add('active');
    videoModal.setAttribute('aria-hidden', 'false');
    modalContent.focus(); // Set focus to the modal content for accessibility
    futureVideo.load(); // Load the video to reset its state
    futureVideo.play(); // AUTOPLAY VIDEO
    playPauseButton.classList.add('paused'); // Update button state
    playPauseButton.setAttribute('aria-label', 'Pause');
    showLoadingSpinner();
}

function closeModal() {
    videoModal.classList.remove('active');
    videoModal.setAttribute('aria-hidden', 'true');
    futureVideo.pause();
    futureVideo.currentTime = 0;
    playPauseButton.classList.remove('paused');
    playPauseButton.setAttribute('aria-label', 'Play');
    hideLoadingSpinner();
    if (currentFocusedElement) {
        currentFocusedElement.focus(); // Return focus to the element that was focused before opening the modal
    }
}

closeButton.addEventListener('click', closeModal);

// Close modal on ESC key
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape' && videoModal.classList.contains('active')) {
        closeModal();
    }
});

// Close modal on outside click
videoModal.addEventListener('click', function(event) {
    if (event.target === videoModal) {
        closeModal();
    }
});

// Focus trap inside modal for accessibility
modalContent.addEventListener('keydown', function(event) {
    const focusableElements = modalContent.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    const firstFocusableElement = focusableElements[0];
    const lastFocusableElement = focusableElements[focusableElements.length - 1];

    if (event.key === 'Tab') {
        if (event.shiftKey) { // Shift + Tab
            if (document.activeElement === firstFocusableElement) {
                lastFocusableElement.focus();
                event.preventDefault();
            }
        } else { // Tab
            if (document.activeElement === lastFocusableElement) {
                firstFocusableElement.focus();
                event.preventDefault();
            }
        }
    }
});

// --- Video Controls ---
playPauseButton.addEventListener('click', togglePlayPause);
futureVideo.addEventListener('timeupdate', updateProgressBar);
futureVideo.addEventListener('ended', onVideoEnded);
progressBar.addEventListener('input', seekVideo);
volumeControl.addEventListener('input', changeVolume);

futureVideo.addEventListener('waiting', showLoadingSpinner);
futureVideo.addEventListener('playing', hideLoadingSpinner);
futureVideo.addEventListener('seeking', showLoadingSpinner);
futureVideo.addEventListener('seeked', hideLoadingSpinner);
futureVideo.addEventListener('canplaythrough', hideLoadingSpinner); // Ensure spinner hides when enough data is buffered

function togglePlayPause() {
    if (futureVideo.paused || futureVideo.ended) {
        futureVideo.play();
        playPauseButton.classList.add('paused');
        playPauseButton.setAttribute('aria-label', 'Pause');
    } else {
        futureVideo.pause();
        playPauseButton.classList.remove('paused');
        playPauseButton.setAttribute('aria-label', 'Play');
    }
}

function updateProgressBar() {
    const value = (futureVideo.currentTime / futureVideo.duration) * 100;
    progressBar.value = value || 0; // Handle NaN if duration is not available yet
    progressBar.style.backgroundSize = value + '% 100%';
}

function seekVideo() {
    const seekTime = (progressBar.value / 100) * futureVideo.duration;
    futureVideo.currentTime = seekTime;
}

function changeVolume() {
    futureVideo.volume = volumeControl.value / 100;
}

function onVideoEnded() {
    playPauseButton.classList.remove('paused');
    playPauseButton.setAttribute('aria-label', 'Play');
    progressBar.value = 0;
    progressBar.style.backgroundSize = '0% 100%';
}

// --- Loading Spinner ---
function showLoadingSpinner() {
    loadingSpinner.style.display = 'block';
}

function hideLoadingSpinner() {
    loadingSpinner.style.display = 'none';
}

// Set initial volume
futureVideo.volume = volumeControl.value / 100;

// Set initial play/pause button state
playPauseButton.classList.remove('paused');
playPauseButton.setAttribute('aria-label', 'Play');

// Set initial progress bar background
progressBar.style.backgroundSize = '0% 100%';

