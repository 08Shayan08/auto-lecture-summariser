document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const browseBtn = document.getElementById('browseBtn');
    const uploadBtn = document.getElementById('uploadBtn');
    const removeFileBtn = document.getElementById('removeFile');
    const fileInfo = document.getElementById('fileInfo');
    const fileName = document.getElementById('fileName');
    const fileSize = document.getElementById('fileSize');
    const uploadSection = document.getElementById('uploadSection');
    const progressSection = document.getElementById('progressSection');
    const resultsSection = document.getElementById('resultsSection');
    const progressBar = document.getElementById('progressBar');
    const progressText = document.getElementById('progressText');
    const timeRemaining = document.getElementById('timeRemaining');
    const copyTextBtn = document.getElementById('copyText');
    const downloadTextBtn = document.getElementById('downloadText');
    const transcriptionText = document.getElementById('transcriptionText');
    const summaryText = document.getElementById('summaryText');
    const statusMessage = document.getElementById('statusMessage');
    const saveToNotionBtn = document.getElementById('saveToNotion');
    const statusDot = document.getElementById('statusDot');
    const statusText = document.getElementById('statusText');
    
    let selectedFile = null;
    let currentTaskId = null;
    const supportedFormats = ['audio/mp3', 'audio/m4a', 'audio/wav', 'audio/mpeg', 'video/mp4'];

    // Configuration
    const API_BASE_URL = 'http://localhost:5001';
    const CHECK_INTERVAL = 30000; // 30 seconds

    // Stage mapping for stepper
    const stageOrder = ['upload', 'setup', 'split', 'transcribe', 'summarize', 'finalize'];
    function stepForStage(stage) {
        if (!stage) return 1;
        const idx = stageOrder.indexOf(stage);
        if (idx <= 1) return 1;           // upload/setup
        if (idx <= 3) return 2;           // split/transcribe
        return 3;                          // summarize/finalize
    }
    
    // Check API connection status
    async function checkApiStatus() {
        try {
            const response = await fetch(`${API_BASE_URL}/api/health`, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                }
            });
            
            if (response.ok) {
                const data = await response.json();
                updateConnectionStatus('connected', 'Connected to API server');
                return true;
            } else {
                throw new Error('API server returned an error');
            }
        } catch (error) {
            console.error('API connection error:', error);
            updateConnectionStatus('disconnected', 'Disconnected from API server');
            return false;
        }
    }
    
    function updateConnectionStatus(status, message) {
        // Update status dot
        statusDot.className = 'status-dot';
        statusDot.classList.add(status);
        
        // Update status text
        statusText.className = 'status-text';
        statusText.classList.add(status);
        statusText.textContent = message;
        
        console.log(`API Status: ${status} - ${message}`);
    }
    
    // Initial API status check
    checkApiStatus();
    
    // Periodically check API status
    setInterval(checkApiStatus, CHECK_INTERVAL);

    // Event Listeners
    browseBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', handleFileSelect);
    removeFileBtn.addEventListener('click', resetFileSelection);
    uploadBtn.addEventListener('click', startUpload);
    copyTextBtn.addEventListener('click', copyToClipboard);
    downloadTextBtn.addEventListener('click', downloadText);
    
    if (saveToNotionBtn) {
        saveToNotionBtn.addEventListener('click', saveToNotion);
    }
    
    // Drag and drop handlers
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('drag-over');
    });
    
    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('drag-over');
    });
    
    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        if (e.dataTransfer.files.length) {
            handleFileSelect({ target: { files: e.dataTransfer.files } });
        }
    });

    // File handling functions
    function handleFileSelect(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        // Validate file type
        if (!supportedFormats.includes(file.type) && !file.name.match(/\.(mp3|m4a|wav|mp4)$/i)) {
            showStatus('Invalid file format. Please upload an audio file (MP3, M4A, WAV) or video (MP4).', 'error');
            return;
        }
        
        // Validate file size (50MB max)
        const maxSize = 50 * 1024 * 1024;
        if (file.size > maxSize) {
            showStatus('File is too large. Maximum size is 50MB.', 'error');
            return;
        }
        
        selectedFile = file;
        updateFileInfo(file);
        uploadBtn.disabled = false;
    }
    
    function updateFileInfo(file) {
        fileName.textContent = file.name;
        fileSize.textContent = formatFileSize(file.size);
        fileInfo.style.display = 'flex';
        dropZone.classList.add('file-selected');
    }
    
    function resetFileSelection() {
        selectedFile = null;
        fileInput.value = '';
        fileInfo.style.display = 'none';
        uploadBtn.disabled = true;
        dropZone.classList.remove('file-selected');
    }
    
    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    
    // Toggle functionality
    function setupToggle(toggleBtn, content) {
        if (!toggleBtn || !content) return;

        toggleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
            const newState = !isExpanded;
            
            // Update ARIA attribute
            toggleBtn.setAttribute('aria-expanded', newState);
            
            // Toggle the expanded class
            content.classList.toggle('expanded', newState);
        });
    }

    // Initialize toggles
    const toggleTranscription = document.getElementById('toggleTranscription');
    const transcriptionContent = document.querySelector('.collapsible-content');
    const toggleNotes = document.getElementById('toggleNotes');
    const notesContent = document.querySelector('.notes-content');
    
    if (toggleTranscription && transcriptionContent) {
        setupToggle(toggleTranscription, transcriptionContent);
    }
    
    if (toggleNotes && notesContent) {
        setupToggle(toggleNotes, notesContent);
    }

    // Results handling
    function displayResults(transcription, summary) {
        // Update the content
        transcriptionText.textContent = transcription;
        if (typeof summary === 'string') {
            summaryText.textContent = summary;
        } else if (summary && typeof summary === 'object') {
            const title = summary.title ? `${summary.title}\n\n` : '';
            const notes = summary.notes || '';
            summaryText.textContent = `${title}${notes}`.trim() || 'No summary available';
        } else {
            summaryText.textContent = 'No summary available';
        }
        
        // Show the results section with a smooth scroll
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        
        // Expand both sections by default when results are loaded
        if (toggleTranscription && transcriptionContent) {
            toggleTranscription.setAttribute('aria-expanded', 'true');
            transcriptionContent.classList.add('expanded');
        }
        
        if (toggleNotes && notesContent) {
            toggleNotes.setAttribute('aria-expanded', 'true');
            notesContent.classList.add('expanded');
        }
    }
    
    async function copyToClipboard() {
        try {
            await navigator.clipboard.writeText(transcriptionText.textContent);
            showStatus('Transcription copied to clipboard!', 'success');
        } catch (err) {
            console.error('Failed to copy:', err);
            showStatus('Failed to copy to clipboard', 'error');
        }
    }
    
    function downloadText() {
        const element = document.createElement('a');
        const file = new Blob([transcriptionText.textContent], { type: 'text/plain' });
        element.href = URL.createObjectURL(file);
        element.download = 'transcription.txt';
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
        showStatus('Download started!', 'success');
    }
    
    // Save to Notion function
    async function saveToNotion() {
        const saveBtn = document.getElementById('saveToNotion');
        if (!saveBtn) return;
        
        // Get the transcription and notes content
        const transcription = transcriptionText.textContent;
        const notes = summaryText.textContent;
        
        try {
            // Show loading state
            const originalText = saveBtn.innerHTML;
            saveBtn.disabled = true;
            saveBtn.innerHTML = `
                <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Saving...
            `;
            
            // Here you would typically make an API call to your backend
            // For now, we'll simulate a successful save
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // Show success state with inline styles
            saveBtn.innerHTML = '✓ Saved to Notion!';
            saveBtn.style.backgroundColor = '#10b981';
            saveBtn.style.color = 'white';
            
            // Reset button after 3 seconds
            setTimeout(() => {
                saveBtn.innerHTML = originalText;
                saveBtn.disabled = false;
                saveBtn.style.backgroundColor = '#2563eb';
                saveBtn.style.color = 'white';
                // Restore hover event handlers
                saveBtn.onmouseover = function() { this.style.backgroundColor = '#1d4ed8'; };
                saveBtn.onmouseout = function() { this.style.backgroundColor = '#2563eb'; };
            }, 3000);
            
            showStatus('Successfully saved to Notion!', 'success');
        } catch (error) {
            console.error('Error saving to Notion:', error);
            saveBtn.disabled = false;
            saveBtn.innerHTML = 'Try Again';
            showStatus('Failed to save to Notion. Please try again.', 'error');
        }
    }
    
    // UI Helpers
    function showStatus(message, type = 'info') {
        statusMessage.textContent = message;
        statusMessage.className = `status ${type}`;
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            if (statusMessage.textContent === message) {
                statusMessage.textContent = '';
                statusMessage.className = 'status';
            }
        }, 5000);
    }
    
    function resetUI() {
        uploadSection.classList.remove('hidden');
        progressSection.classList.add('hidden');
        resultsSection.classList.add('hidden');
        progressBar.style.width = '0%';
        progressText.textContent = '0% complete';
        timeRemaining.textContent = 'Just a moment...';
        resetFileSelection();
    }
});
