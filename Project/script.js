// DOM Elements
const fileInput = document.getElementById('fileInput');
const uploadBtn = document.getElementById('uploadBtn');
const gallery = document.getElementById('gallery');
const emptyState = document.getElementById('emptyState');
const dropZone = document.getElementById('dropZone');
const searchInput = document.getElementById('searchInput');
const themeToggle = document.getElementById('themeToggle');
const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightboxImage');
const lightboxVideo = document.getElementById('lightboxVideo');
const lightboxCaption = document.getElementById('lightboxCaption');
const toast = document.getElementById('toast');
const mediaViewerSection = document.getElementById('mediaViewerSection');
const mediaViewerVideo = document.getElementById('mediaViewerVideo');
const mediaViewerAudio = document.getElementById('mediaViewerAudio');
const subtitleTrack = document.getElementById('subtitleTrack');
const subtitleFileInput = document.getElementById('subtitleFileInput');
const subtitleStatus = document.getElementById('subtitleStatus');
const clearSubtitlesBtn = document.getElementById('clearSubtitles');
const closeViewerBtn = document.getElementById('closeViewer');
const viewerTitle = document.getElementById('viewerTitle');
const viewerFileName = document.getElementById('viewerFileName');
const viewerTimestamp = document.getElementById('viewerTimestamp');

// State
let mediaFiles = [];
let currentLightboxIndex = 0;
let filteredFiles = [];
let currentViewedFileId = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadMediaFiles();
    setupEventListeners();
    applyTheme();
});

// Event Listeners
function setupEventListeners() {
    // Upload
    uploadBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', handleFileSelect);

    // Drag and Drop
    dropZone.addEventListener('dragover', handleDragOver);
    dropZone.addEventListener('dragleave', handleDragLeave);
    dropZone.addEventListener('drop', handleDrop);
    dropZone.addEventListener('click', () => fileInput.click());

    // Search
    searchInput.addEventListener('input', filterMedia);

    // Theme Toggle
    themeToggle.addEventListener('click', toggleTheme);

    // Lightbox
    document.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
    document.querySelector('.lightbox-prev').addEventListener('click', prevLightbox);
    document.querySelector('.lightbox-next').addEventListener('click', nextLightbox);
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
    });

    // Media Viewer
    closeViewerBtn.addEventListener('click', closeMediaViewer);
    subtitleFileInput.addEventListener('change', handleSubtitleUpload);
    clearSubtitlesBtn.addEventListener('click', clearSubtitles);

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (!lightbox.hidden) {
            if (e.key === 'ArrowLeft') prevLightbox();
            if (e.key === 'ArrowRight') nextLightbox();
            if (e.key === 'Escape') closeLightbox();
        }
    });
}

// File Handling
function handleFileSelect(e) {
    const files = Array.from(e.target.files);
    uploadFiles(files);
}

function handleDragOver(e) {
    e.preventDefault();
    dropZone.classList.add('drag-over');
}

function handleDragLeave() {
    dropZone.classList.remove('drag-over');
}

function handleDrop(e) {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    const files = Array.from(e.dataTransfer.files);
    uploadFiles(files);
}

function uploadFiles(files) {
    const validFiles = files.filter(file => {
        const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'video/mp4', 'video/webm', 'video/ogg', 'audio/mpeg', 'audio/wav', 'audio/m4a', 'audio/ogg'];
        return validTypes.includes(file.type);
    });

    if (validFiles.length === 0) {
        showToast('⚠️ No valid files selected');
        return;
    }

    uploadBtn.disabled = true;
    uploadBtn.textContent = 'Processing...';

    const uploadPromises = validFiles.map(file => {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const id = Date.now() + Math.random();
                const mediaFile = {
                    id,
                    name: file.name,
                    type: file.type,
                    data: e.target.result,
                    timestamp: new Date().toLocaleString()
                };
                mediaFiles.push(mediaFile);
                resolve();
            };
            reader.readAsDataURL(file);
        });
    });

    Promise.all(uploadPromises).then(() => {
        saveMediaFiles();
        loadGallery();
        showToast(`✅ ${validFiles.length} file(s) uploaded successfully`);
        uploadBtn.disabled = false;
        uploadBtn.textContent = 'Choose Files';
        fileInput.value = '';
    });
}

// Storage
function saveMediaFiles() {
    localStorage.setItem('mediaGallery', JSON.stringify(mediaFiles));
}

function loadMediaFiles() {
    const stored = localStorage.getItem('mediaGallery');
    mediaFiles = stored ? JSON.parse(stored) : [];
    loadGallery();
}

// Gallery Management
function loadGallery() {
    filteredFiles = mediaFiles;
    renderGallery();
}

function filterMedia() {
    const searchTerm = searchInput.value.toLowerCase();
    filteredFiles = mediaFiles.filter(file => 
        file.name.toLowerCase().includes(searchTerm)
    );
    renderGallery();
}

function renderGallery() {
    gallery.innerHTML = '';

    if (filteredFiles.length === 0) {
        emptyState.hidden = false;
        return;
    }

    emptyState.hidden = true;

    filteredFiles.forEach((file, index) => {
        const card = document.createElement('div');
        card.className = 'media-card';
        card.style.animationDelay = `${index * 50}ms`;

        const ext = file.name.split('.').pop().toLowerCase();
        const isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext);
        const isVideo = ['mp4', 'webm', 'ogg'].includes(ext);
        const isAudio = ['mp3', 'wav', 'm4a'].includes(ext);

        let mediaElement;
        if (isImage) {
            mediaElement = document.createElement('img');
            mediaElement.src = file.data;
            mediaElement.alt = file.name;
        } else if (isVideo) {
            mediaElement = document.createElement('video');
            mediaElement.src = file.data;
            mediaElement.poster = '📹';
        } else if (isAudio) {
            mediaElement = document.createElement('div');
            mediaElement.className = 'file-placeholder';
            mediaElement.textContent = '🎵';
        } else {
            mediaElement = document.createElement('div');
            mediaElement.className = 'file-placeholder';
            mediaElement.textContent = '📄';
        }

        mediaElement.className = 'media-item';
        mediaElement.addEventListener('click', () => openLightbox(index));
        card.appendChild(mediaElement);

        // File info
        const info = document.createElement('div');
        info.className = 'media-info';
        const name = document.createElement('p');
        name.className = 'media-name';
        name.textContent = file.name;
        info.appendChild(name);

        // Actions
        const actions = document.createElement('div');
        actions.className = 'media-actions';

        // Add View button for videos and audio
        if (isVideo || isAudio) {
            const viewBtn = document.createElement('button');
            viewBtn.className = 'view-btn';
            viewBtn.textContent = isVideo ? '▶️ View' : '🎵 Play';
            viewBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                openMediaViewer(file);
            });
            actions.appendChild(viewBtn);
        }

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.textContent = '🗑️ Delete';
        deleteBtn.addEventListener('click', () => deleteMedia(file.id));
        actions.appendChild(deleteBtn);

        const downloadBtn = document.createElement('button');
        downloadBtn.className = 'download-btn';
        downloadBtn.textContent = '⬇️ Download';
        downloadBtn.addEventListener('click', () => downloadMedia(file));
        actions.appendChild(downloadBtn);

        info.appendChild(actions);
        card.appendChild(info);
        gallery.appendChild(card);
    });
}

// Lightbox Functions
function openLightbox(index) {
    currentLightboxIndex = index;
    const file = filteredFiles[index];
    const ext = file.name.split('.').pop().toLowerCase();
    const isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext);

    lightboxImage.hidden = !isImage;
    lightboxVideo.hidden = isImage;

    if (isImage) {
        lightboxImage.src = file.data;
    } else {
        lightboxVideo.src = file.data;
    }

    lightboxCaption.textContent = file.name;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
}

function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = 'auto';
    lightboxVideo.pause();
}

function nextLightbox() {
    currentLightboxIndex = (currentLightboxIndex + 1) % filteredFiles.length;
    openLightbox(currentLightboxIndex);
}

function prevLightbox() {
    currentLightboxIndex = (currentLightboxIndex - 1 + filteredFiles.length) % filteredFiles.length;
    openLightbox(currentLightboxIndex);
}

// Delete Media
function deleteMedia(id) {
    if (confirm('Are you sure you want to delete this file?')) {
        mediaFiles = mediaFiles.filter(f => f.id !== id);
        saveMediaFiles();
        filterMedia();
        showToast('🗑️ File deleted');
    }
}

// Download Media
function downloadMedia(file) {
    const link = document.createElement('a');
    link.href = file.data;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('⬇️ Download started');
}

// Media Viewer Functions
function openMediaViewer(file) {
    currentViewedFileId = file.id;
    
    const ext = file.name.split('.').pop().toLowerCase();
    const isVideo = ['mp4', 'webm', 'ogg'].includes(ext);
    const isAudio = ['mp3', 'wav', 'm4a'].includes(ext);
    
    // Show/hide appropriate player
    if (isVideo) {
        mediaViewerVideo.hidden = false;
        mediaViewerAudio.hidden = true;
        mediaViewerVideo.src = file.data;
        viewerTitle.textContent = `▶️ ${file.name.split('.')[0]}`;
        // Show subtitles for video
        document.querySelector('.subtitle-controls').hidden = false;
    } else if (isAudio) {
        mediaViewerVideo.hidden = true;
        mediaViewerAudio.hidden = false;
        mediaViewerAudio.src = file.data;
        viewerTitle.textContent = `🎵 ${file.name.split('.')[0]}`;
        // Hide subtitles for audio
        document.querySelector('.subtitle-controls').hidden = true;
    }
    
    viewerFileName.textContent = file.name;
    viewerTimestamp.textContent = file.timestamp;
    
    // Clear previous subtitles (only for video)
    if (isVideo) {
        clearSubtitles();
    }
    
    mediaViewerSection.hidden = false;
    document.body.style.overflow = 'hidden';
    
    // Scroll to viewer
    mediaViewerSection.scrollIntoView({ behavior: 'smooth' });
}

function closeMediaViewer() {
    mediaViewerSection.hidden = true;
    document.body.style.overflow = 'auto';
    mediaViewerVideo.pause();
    mediaViewerAudio.pause();
    mediaViewerVideo.src = '';
    mediaViewerAudio.src = '';
    currentViewedFileId = null;
}

function handleSubtitleUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        let subtitleContent = event.target.result;
        
        // Convert SRT to VTT if needed
        if (file.name.endsWith('.srt')) {
            subtitleContent = convertSRTtoVTT(subtitleContent);
        }
        
        // Create blob and data URL
        const blob = new Blob([subtitleContent], { type: 'text/vtt' });
        const url = URL.createObjectURL(blob);
        
        // Set subtitle track
        subtitleTrack.src = url;
        subtitleStatus.textContent = `✅ Loaded: ${file.name}`;
        subtitleStatus.style.color = 'var(--primary)';
        
        // Store in current file
        if (currentViewedFileId) {
            const currentFile = mediaFiles.find(f => f.id === currentViewedFileId);
            if (currentFile) {
                currentFile.subtitle = {
                    name: file.name,
                    data: subtitleContent
                };
                saveMediaFiles();
            }
        }
        
        showToast('✅ Subtitles loaded');
    };
    
    reader.readAsText(file);
    subtitleFileInput.value = '';
}

function clearSubtitles() {
    subtitleTrack.src = '';
    subtitleStatus.textContent = '❌ No subtitles loaded';
    subtitleStatus.style.color = 'var(--text-light)';
    
    if (currentViewedFileId) {
        const currentFile = mediaFiles.find(f => f.id === currentViewedFileId);
        if (currentFile && currentFile.subtitle) {
            delete currentFile.subtitle;
            saveMediaFiles();
        }
    }
    
    showToast('Subtitles cleared');
}

// Convert SRT to VTT format
function convertSRTtoVTT(srtContent) {
    let vttContent = 'WEBVTT\n\n';
    
    // Replace SRT timing format (00:00:00,000 --> 00:00:00,000) with VTT format (00:00:00.000 --> 00:00:00.000)
    vttContent += srtContent
        .replace(/(\d{2}):(\d{2}):(\d{2}),(\d{3})/g, '$1:$2:$3.$4')
        .replace(/^\d+\n/gm, ''); // Remove sequence numbers
    
    return vttContent;
}

// Theme Management
function toggleTheme() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const newTheme = isDark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    themeToggle.textContent = isDark ? '🌙' : '☀️';
}

function applyTheme() {
    const theme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', theme);
    themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
}

// Toast Notification
function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Handle hidden attribute CSS
const style = document.createElement('style');
style.textContent = '[hidden] { display: none !important; }';
document.head.appendChild(style);