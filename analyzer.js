// Analyzer page functionality
document.addEventListener('DOMContentLoaded', function() {
    initUpload();
    initAnalysis();
    initResults();
    initCreateChallengeModal();
    
    // Check if we should load a sample case
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('sample') === 'true') {
        loadSampleCase();
    }
});

// Upload functionality
function initUpload() {
    const uploadZone = document.getElementById('uploadZone');
    const fileInput = document.getElementById('fileInput');
    const filePreview = document.getElementById('filePreview');
    const analyzeBtn = document.getElementById('analyzeBtn');
    const removeFileBtn = document.getElementById('removeFile');

    // Click to upload
    uploadZone.addEventListener('click', () => {
        fileInput.click();
    });

    // File input change
    fileInput.addEventListener('change', handleFileSelect);

    // Drag and drop
    uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadZone.classList.add('drag-over');
    });

    uploadZone.addEventListener('dragleave', (e) => {
        e.preventDefault();
        uploadZone.classList.remove('drag-over');
    });

    uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadZone.classList.remove('drag-over');
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFileSelect({ target: { files } });
        }
    });

    // Remove file
    removeFileBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        clearFile();
    });

    // Analyze button
    analyzeBtn.addEventListener('click', startAnalysis);

    function handleFileSelect(e) {
        const file = e.target.files[0];
        if (!file) return;

        // Validate file type
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/tiff'];
        if (!validTypes.includes(file.type)) {
            window.oncoConnect.showToast('Please upload a valid image file (JPG, PNG, TIFF)', 'error');
            return;
        }

        // Validate file size (max 50MB)
        if (file.size > 50 * 1024 * 1024) {
            window.oncoConnect.showToast('File size must be less than 50MB', 'error');
            return;
        }

        // Show file preview
        document.getElementById('fileName').textContent = file.name;
        document.getElementById('fileSize').textContent = window.oncoConnect.formatFileSize(file.size);
        
        filePreview.style.display = 'block';
        analyzeBtn.disabled = false;
        
        // Store file reference
        uploadZone.selectedFile = file;
    }

    function clearFile() {
        fileInput.value = '';
        filePreview.style.display = 'none';
        analyzeBtn.disabled = true;
        uploadZone.selectedFile = null;
    }
}

// Analysis functionality
function initAnalysis() {
    // Already initialized in initUpload
}

function startAnalysis() {
    const uploadSection = document.getElementById('uploadSection');
    const loadingSection = document.getElementById('loadingSection');
    const resultsSection = document.getElementById('resultsSection');

    // Hide upload, show loading
    uploadSection.style.display = 'none';
    loadingSection.style.display = 'block';
    resultsSection.style.display = 'none';

    // Simulate analysis steps
    const steps = ['step1', 'step2', 'step3', 'step4'];
    let currentStep = 0;

    const progressInterval = setInterval(() => {
        if (currentStep > 0) {
            document.getElementById(steps[currentStep - 1]).classList.remove('active');
        }
        
        if (currentStep < steps.length) {
            document.getElementById(steps[currentStep]).classList.add('active');
            currentStep++;
        } else {
            clearInterval(progressInterval);
            showResults();
        }
    }, 800);
}

function showResults() {
    const loadingSection = document.getElementById('loadingSection');
    const resultsSection = document.getElementById('resultsSection');

    loadingSection.style.display = 'none';
    resultsSection.style.display = 'block';

    // Load sample results
    loadResultsData();
    
    // Scroll to results
    resultsSection.scrollIntoView({ behavior: 'smooth' });
}

function loadSampleCase() {
    // Auto-load a sample case for demo
    const filePreview = document.getElementById('filePreview');
    const analyzeBtn = document.getElementById('analyzeBtn');
    
    document.getElementById('fileName').textContent = 'sample_breast_wsi.jpg';
    document.getElementById('fileSize').textContent = '2.4 MB';
    
    filePreview.style.display = 'block';
    analyzeBtn.disabled = false;
    
    // Auto-start analysis after a delay
    setTimeout(() => {
        startAnalysis();
    }, 1000);
}

// Results functionality
function initResults() {
    // Save case button
    document.getElementById('saveCase').addEventListener('click', saveCase);
    
    // Create challenge button
    document.getElementById('createChallenge').addEventListener('click', () => {
        window.oncoConnect.openModal('createChallengeModal');
    });
    
    // Analyze another button
    document.getElementById('analyzeAnother').addEventListener('click', resetAnalyzer);
    
    // Heatmap controls
    initHeatmapControls();
    
    // Trial filters
    initTrialFilters();
}

function loadResultsData() {
    // Load analyzed image - use uploaded file if available
    const analyzedImage = document.getElementById('analyzedImage');
    const uploadZone = document.getElementById('uploadZone');
    
    if (uploadZone.selectedFile) {
        // Use the actual uploaded file
        const reader = new FileReader();
        reader.onload = function(e) {
            analyzedImage.src = e.target.result;
        };
        reader.readAsDataURL(uploadZone.selectedFile);
    } else {
        // Use placeholder for demo
        analyzedImage.src = createPlaceholderImage(400, 400, '#f8fafc', '🔬 Pathology Image');
    }
    
    // Create heatmap overlay
    createHeatmapOverlay();
    
    // Set diagnosis results
    document.getElementById('cancerStatus').textContent = 'Yes';
    document.getElementById('confidenceValue').textContent = '94.2%';
    document.getElementById('diagnosisExplanation').textContent = 
        'Analysis indicates invasive ductal carcinoma with well-defined tumor boundaries. High cellular density and irregular nuclear morphology support malignant classification.';
    
    // Set chemo response
    document.getElementById('chemoResponse').textContent = 'Likely Responsive';
    document.getElementById('chemoExplanation').textContent = 
        'Tumor characteristics suggest good response to standard chemotherapy protocols. High proliferation markers and hormone receptor status indicate favorable treatment outcomes.';
    
    // Load clinical trials
    loadClinicalTrials();
}

function createPlaceholderImage(width, height, color, text) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, width, height);
    
    // Add some pattern to simulate pathology image
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    
    // Create a grid pattern
    for (let i = 0; i < width; i += 20) {
        for (let j = 0; j < height; j += 20) {
            if (Math.random() > 0.7) {
                ctx.fillStyle = '#e2e8f0';
                ctx.fillRect(i, j, 15, 15);
            }
        }
    }
    
    // Add text
    ctx.fillStyle = '#9ca3af';
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, width/2, height/2);
    
    return canvas.toDataURL();
}

function createHeatmapOverlay() {
    const canvas = document.getElementById('heatmapOverlay');
    const ctx = canvas.getContext('2d');
    
    canvas.width = 400;
    canvas.height = 400;
    
    // Create random heatmap pattern
    const gradient = ctx.createRadialGradient(200, 200, 0, 200, 200, 150);
    gradient.addColorStop(0, 'rgba(255, 0, 0, 0.8)');
    gradient.addColorStop(0.5, 'rgba(255, 255, 0, 0.6)');
    gradient.addColorStop(1, 'rgba(255, 0, 0, 0)');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 400, 400);
    
    // Add some random hot spots
    for (let i = 0; i < 5; i++) {
        const x = Math.random() * 400;
        const y = Math.random() * 400;
        const radius = Math.random() * 30 + 20;
        
        const spotGradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        spotGradient.addColorStop(0, 'rgba(255, 0, 0, 0.9)');
        spotGradient.addColorStop(1, 'rgba(255, 0, 0, 0)');
        
        ctx.fillStyle = spotGradient;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, 2 * Math.PI);
        ctx.fill();
    }
}

function initHeatmapControls() {
    const heatmapToggle = document.getElementById('heatmapToggle');
    const opacitySlider = document.getElementById('opacitySlider');
    const opacityValue = document.getElementById('opacityValue');
    const heatmapOverlay = document.getElementById('heatmapOverlay');
    
    // Initialize heatmap visibility
    updateHeatmapVisibility();
    
    heatmapToggle.addEventListener('change', () => {
        updateHeatmapVisibility();
    });
    
    opacitySlider.addEventListener('input', () => {
        const opacity = opacitySlider.value / 100;
        heatmapOverlay.style.opacity = opacity;
        opacityValue.textContent = opacitySlider.value + '%';
    });
}

function updateHeatmapVisibility() {
    const heatmapToggle = document.getElementById('heatmapToggle');
    const heatmapOverlay = document.getElementById('heatmapOverlay');
    const analyzedImage = document.getElementById('analyzedImage');
    
    if (heatmapToggle.checked) {
        // Show both image and heatmap overlay
        analyzedImage.style.display = 'block';
        heatmapOverlay.style.display = 'block';
    } else {
        // Show only the uploaded image
        analyzedImage.style.display = 'block';
        heatmapOverlay.style.display = 'none';
    }
}

function initTrialFilters() {
    const filterChips = document.querySelectorAll('.filter-chip');
    
    filterChips.forEach(chip => {
        chip.addEventListener('click', () => {
            const group = chip.parentElement;
            const isPhaseFilter = chip.hasAttribute('data-phase');
            
            // Remove active from siblings
            group.querySelectorAll('.filter-chip').forEach(sibling => {
                sibling.classList.remove('active');
            });
            
            // Add active to clicked chip
            chip.classList.add('active');
            
            // Filter trials
            filterTrials();
        });
    });
}

function filterTrials() {
    const activePhase = document.querySelector('.filter-chip[data-phase].active').dataset.phase;
    const activeStatus = document.querySelector('.filter-chip[data-status].active').dataset.status;
    
    const trialCards = document.querySelectorAll('.trial-card');
    
    trialCards.forEach(card => {
        const phase = card.dataset.phase;
        const status = card.dataset.status;
        
        const phaseMatch = activePhase === 'all' || phase === activePhase;
        const statusMatch = activeStatus === 'all' || status === activeStatus;
        
        card.style.display = (phaseMatch && statusMatch) ? 'block' : 'none';
    });
}

function loadClinicalTrials() {
    const trialsList = document.getElementById('trialsList');
    const trials = window.oncoConnect.getClinicalTrials();
    
    trialsList.innerHTML = trials.map(trial => `
        <div class="trial-card" data-phase="${trial.phase.split(' ')[1]}" data-status="${trial.status.toLowerCase()}">
            <div class="trial-header">
                <h3 class="trial-title">${trial.title}</h3>
                <div class="trial-badges">
                    <span class="trial-badge phase">${trial.phase}</span>
                    <span class="trial-badge status ${trial.status.toLowerCase()}">${trial.status}</span>
                </div>
            </div>
            <div class="trial-description">${trial.description}</div>
            <div class="trial-details">
                <div class="trial-detail">
                    <span class="detail-label">Inclusion Criteria:</span>
                    <span class="detail-value">${trial.inclusion}</span>
                </div>
                <div class="trial-detail">
                    <span class="detail-label">Location:</span>
                    <span class="detail-value">${trial.location}</span>
                </div>
                <div class="trial-detail">
                    <span class="detail-label">Contact:</span>
                    <span class="detail-value">${trial.contact}</span>
                </div>
            </div>
        </div>
    `).join('');
}

function saveCase() {
    const caseData = {
        id: window.oncoConnect.generateId(),
        fileName: document.getElementById('fileName').textContent,
        diagnosis: document.getElementById('cancerStatus').textContent,
        confidence: document.getElementById('confidenceValue').textContent,
        timestamp: new Date().toISOString(),
        chemoResponse: document.getElementById('chemoResponse').textContent
    };
    
    // Save to localStorage
    const savedCases = window.oncoConnect.getSavedData('savedCases') || [];
    savedCases.push(caseData);
    window.oncoConnect.saveData('savedCases', savedCases);
    
    window.oncoConnect.showToast('Case saved successfully!');
}

function resetAnalyzer() {
    document.getElementById('uploadSection').style.display = 'block';
    document.getElementById('loadingSection').style.display = 'none';
    document.getElementById('resultsSection').style.display = 'none';
    
    // Clear file input
    document.getElementById('fileInput').value = '';
    document.getElementById('filePreview').style.display = 'none';
    document.getElementById('analyzeBtn').disabled = true;
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Create Challenge Modal functionality
function initCreateChallengeModal() {
    const modal = document.getElementById('createChallengeModal');
    const form = document.getElementById('challengeForm');
    const closeBtn = document.getElementById('closeChallengeModal');
    const cancelBtn = document.getElementById('cancelChallenge');
    
    closeBtn.addEventListener('click', () => {
        window.oncoConnect.closeModal(modal);
    });
    
    cancelBtn.addEventListener('click', () => {
        window.oncoConnect.closeModal(modal);
    });
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        createChallenge();
    });
}

function createChallenge() {
    const title = document.getElementById('challengeTitle').value;
    const description = document.getElementById('challengeDescription').value;
    const difficulty = document.getElementById('challengeDifficulty').value;
    
    const challengeData = {
        id: window.oncoConnect.generateId(),
        title,
        description,
        difficulty,
        solved: 0,
        enrolled: true,
        createdBy: 'user',
        timestamp: new Date().toISOString()
    };
    
    // Add to challenges
    const challenges = window.oncoConnect.getSavedData('challenges') || [];
    challenges.push(challengeData);
    window.oncoConnect.saveData('challenges', challenges);
    
    // Close modal and show success
    window.oncoConnect.closeModal('createChallengeModal');
    window.oncoConnect.showToast('Challenge created successfully!');
    
    // Reset form
    document.getElementById('challengeForm').reset();
}