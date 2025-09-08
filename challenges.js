// Challenges page functionality
document.addEventListener('DOMContentLoaded', function() {
    initChallenges();
    initLeaderboard();
    initConnectModal();
    initProfileDrawer();
    initFilters();
});

function initChallenges() {
    loadChallenges();
}

function loadChallenges() {
    const challengesGrid = document.getElementById('challengesGrid');
    const challenges = window.oncoConnect.data.challenges;
    
    challengesGrid.innerHTML = challenges.map(challenge => `
        <div class="challenge-card ${challenge.enrolled ? 'enrolled' : ''}" data-id="${challenge.id}">
            <div class="challenge-header">
                <h3 class="challenge-title">${challenge.title}</h3>
                <div class="challenge-meta">
                    <span class="difficulty-badge ${challenge.difficulty.toLowerCase()}">${challenge.difficulty}</span>
                    <span class="solved-count">${challenge.solved} solved</span>
                </div>
            </div>
            <div class="challenge-description">${challenge.description}</div>
            <div class="challenge-actions">
                <button class="btn btn-primary ${challenge.enrolled ? 'enrolled' : ''}" 
                        onclick="toggleEnrollment('${challenge.id}')">
                    ${challenge.enrolled ? 'Enrolled ✓' : 'Enroll'}
                </button>
                <button class="btn btn-secondary" onclick="openConnectModal('${challenge.id}')">
                    Connect
                </button>
            </div>
        </div>
    `).join('');
}

function initLeaderboard() {
    loadLeaderboard();
}

function loadLeaderboard() {
    const leaderboardBody = document.getElementById('leaderboardBody');
    const profiles = window.oncoConnect.getDefaultProfiles();
    
    // Sort by solved count
    profiles.sort((a, b) => b.solved - a.solved);
    
    leaderboardBody.innerHTML = profiles.map((profile, index) => {
        const rank = index + 1;
        let rankClass = '';
        if (rank === 1) rankClass = 'first';
        else if (rank === 2) rankClass = 'second';
        else if (rank === 3) rankClass = 'third';
        
        return `
            <div class="leaderboard-entry" data-profile="${profile.id}" onclick="openProfile('${profile.id}')">
                <div class="rank ${rankClass}">${rank}</div>
                <div class="name">${profile.name}</div>
                <div class="expertise">
                    ${profile.expertise.slice(0, 2).map(skill => `<span class="tag">${skill}</span>`).join('')}
                </div>
                <div class="solved">${profile.solved}</div>
            </div>
        `;
    }).join('');
}

function initFilters() {
    const enrollmentFilter = document.getElementById('enrollmentFilter');
    
    enrollmentFilter.addEventListener('click', () => {
        const isActive = enrollmentFilter.classList.contains('active');
        
        if (isActive) {
            enrollmentFilter.classList.remove('active');
            enrollmentFilter.setAttribute('aria-pressed', 'false');
            enrollmentFilter.textContent = 'Show My Enrollments Only';
        } else {
            enrollmentFilter.classList.add('active');
            enrollmentFilter.setAttribute('aria-pressed', 'true');
            enrollmentFilter.textContent = 'Show All Challenges';
        }
        
        filterChallenges();
    });
}

function filterChallenges() {
    const showEnrolledOnly = document.getElementById('enrollmentFilter').classList.contains('active');
    const challengeCards = document.querySelectorAll('.challenge-card');
    
    challengeCards.forEach(card => {
        const isEnrolled = card.classList.contains('enrolled');
        
        if (showEnrolledOnly) {
            card.style.display = isEnrolled ? 'block' : 'none';
        } else {
            card.style.display = 'block';
        }
    });
}

function toggleEnrollment(challengeId) {
    const challenges = window.oncoConnect.data.challenges;
    const challenge = challenges.find(c => c.id === challengeId);
    
    if (challenge) {
        challenge.enrolled = !challenge.enrolled;
        
        // Save to localStorage
        window.oncoConnect.saveData('challenges', challenges);
        
        // Update enrollments list
        const enrollments = window.oncoConnect.getSavedData('enrollments') || [];
        if (challenge.enrolled) {
            enrollments.push({
                challengeId: challengeId,
                enrolledAt: new Date().toISOString()
            });
            window.oncoConnect.showToast('Successfully enrolled in challenge!');
        } else {
            const index = enrollments.findIndex(e => e.challengeId === challengeId);
            if (index > -1) {
                enrollments.splice(index, 1);
            }
            window.oncoConnect.showToast('Enrollment cancelled');
        }
        
        window.oncoConnect.saveData('enrollments', enrollments);
        
        // Reload challenges display
        loadChallenges();
    }
}

// Connect Modal functionality
function initConnectModal() {
    const modal = document.getElementById('connectModal');
    const closeBtn = document.getElementById('closeConnectModal');
    const cancelBtn = document.getElementById('cancelConnect');
    const form = document.getElementById('connectForm');
    
    closeBtn.addEventListener('click', () => {
        window.oncoConnect.closeModal(modal);
    });
    
    cancelBtn.addEventListener('click', () => {
        window.oncoConnect.closeModal(modal);
    });
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        sendConnectionRequest();
    });
}

function openConnectModal(challengeId) {
    const challenge = window.oncoConnect.data.challenges.find(c => c.id === challengeId);
    if (!challenge) return;
    
    // Handle special case for rare disease challenge
    let challengeDescription = challenge.description;
    if (challenge.id === 'rare-disease-drug') {
        challengeDescription = `
            <div style="margin-bottom: 16px;">
                <strong>Challenge:</strong><br>
                Drug development for rare diseases is slowed by small patient populations and limited trial data. Students are tasked with building an ML model that predicts patient response to candidate compounds using pre-clinical and limited clinical datasets.
            </div>
            <div style="margin-bottom: 16px;">
                <strong>Datasets (Sample/Mock):</strong><br>
                • Genomic Data: Variant profiles (VCF files) for 1,000 patients<br>
                • Transcriptomic Data: RNA-Seq expression profiles pre- and post-treatment<br>
                • Clinical Outcomes: Limited Phase II trial data with response vs. non-response labels<br>
                • Commercial Layer: Cost of development, estimated patient pool size, and pricing benchmarks
            </div>
            <div>
                <strong>Expected Deliverable:</strong><br>
                A prototype ML pipeline that integrates omics and clinical data to predict drug response, with a secondary layer of cost-effectiveness analysis for commercialization feasibility.
            </div>
        `;
    }
    
    // Update challenge info
    const challengeInfo = document.getElementById('selectedChallengeInfo');
    challengeInfo.innerHTML = `
        <h3>${challenge.title}</h3>
        <div>${challengeDescription}</div>
    `;
    
    // Load collaborators
    loadCollaborators(challengeId);
    
    // Open modal
    window.oncoConnect.openModal('connectModal');
}

function loadCollaborators(challengeId) {
    const collaboratorsGrid = document.getElementById('collaboratorsGrid');
    const recipientSelect = document.getElementById('recipientSelect');
    const profiles = window.oncoConnect.getDefaultProfiles();
    
    // Get random 5 profiles
    const collaborators = profiles.sort(() => 0.5 - Math.random()).slice(0, 5);
    
    collaboratorsGrid.innerHTML = collaborators.map(profile => `
        <div class="collaborator-card" data-profile="${profile.id}" onclick="selectCollaborator('${profile.id}')">
            <div class="collaborator-avatar"></div>
            <div class="collaborator-name">${profile.name}</div>
            <div class="collaborator-stats">${profile.solved} solved</div>
            <div class="collaborator-expertise">
                ${profile.expertise.slice(0, 2).map(skill => `<span class="tag">${skill}</span>`).join('')}
            </div>
        </div>
    `).join('');
    
    // Populate select options
    recipientSelect.innerHTML = '<option value="">Select a collaborator</option>' +
        collaborators.map(profile => `<option value="${profile.id}">${profile.name}</option>`).join('');
    
    // Set default message
    const challenge = window.oncoConnect.data.challenges.find(c => c.id === challengeId);
    document.getElementById('connectionMessage').value = 
        `Hi there! I'm enrolling in "${challenge.title}". Your expertise would be valuable for this challenge. Want to team up and collaborate?`;
}

function selectCollaborator(profileId) {
    // Remove previous selections
    document.querySelectorAll('.collaborator-card').forEach(card => {
        card.classList.remove('selected');
    });
    
    // Select clicked card
    const card = document.querySelector(`[data-profile="${profileId}"]`);
    if (card) {
        card.classList.add('selected');
        
        // Update select
        document.getElementById('recipientSelect').value = profileId;
        
        // Update message
        const profile = window.oncoConnect.getDefaultProfiles().find(p => p.id === profileId);
        const challenge = document.querySelector('#selectedChallengeInfo h3').textContent;
        const expertiseText = profile.expertise[0]; // First expertise
        
        document.getElementById('connectionMessage').value = 
            `Hi ${profile.name.split(' ')[1]}, I'm enrolling in ${challenge}. Your ${expertiseText} expertise would be great—want to team up?`;
    }
}

function sendConnectionRequest() {
    const recipientId = document.getElementById('recipientSelect').value;
    const message = document.getElementById('connectionMessage').value;
    
    if (!recipientId) {
        window.oncoConnect.showToast('Please select a collaborator', 'error');
        return;
    }
    
    // Save connection request
    const connections = window.oncoConnect.getSavedData('connections') || [];
    connections.push({
        id: window.oncoConnect.generateId(),
        recipientId: recipientId,
        message: message,
        sentAt: new Date().toISOString(),
        status: 'pending'
    });
    
    window.oncoConnect.saveData('connections', connections);
    
    // Close modal
    window.oncoConnect.closeModal('connectModal');
    
    // Show success message
    const recipient = window.oncoConnect.getDefaultProfiles().find(p => p.id === recipientId);
    window.oncoConnect.showToast(`Connection request sent to ${recipient.name}!`);
    
    // Reset form
    document.getElementById('connectForm').reset();
    document.querySelectorAll('.collaborator-card').forEach(card => {
        card.classList.remove('selected');
    });
}

// Profile Drawer functionality
function initProfileDrawer() {
    const drawer = document.getElementById('profileDrawer');
    const closeBtn = document.getElementById('closeDrawer');
    
    closeBtn.addEventListener('click', () => {
        window.oncoConnect.closeDrawer(drawer);
    });
    
    // Close on backdrop click
    drawer.addEventListener('click', (e) => {
        if (e.target === drawer) {
            window.oncoConnect.closeDrawer(drawer);
        }
    });
}

function openProfile(profileId) {
    const profile = window.oncoConnect.getDefaultProfiles().find(p => p.id === profileId);
    if (!profile) return;
    
    const drawerBody = document.getElementById('drawerBody');
    drawerBody.innerHTML = `
        <div class="profile-content">
            <div class="profile-avatar"></div>
            <div class="profile-name">${profile.name}</div>
            <div class="profile-role">${profile.role}</div>
            
            <div class="profile-stats">
                <div class="stat-item">
                    <div class="stat-value">${profile.solved}</div>
                    <div class="stat-label">Solved</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value">${profile.expertise.length}</div>
                    <div class="stat-label">Skills</div>
                </div>
            </div>
            
            <div class="profile-expertise">
                <h4>Expertise</h4>
                <div class="expertise-tags">
                    ${profile.expertise.map(skill => `<span class="tag">${skill}</span>`).join('')}
                </div>
            </div>
            
            <div class="profile-bio">
                <h4>About</h4>
                <p>${profile.bio}</p>
            </div>
            
            <button class="btn btn-primary" onclick="quickConnect('${profile.id}')">
                Connect
            </button>
        </div>
    `;
    
    window.oncoConnect.openDrawer('profileDrawer');
}

function quickConnect(profileId) {
    // Simulate quick connection
    const profile = window.oncoConnect.getDefaultProfiles().find(p => p.id === profileId);
    
    // Save connection
    const connections = window.oncoConnect.getSavedData('connections') || [];
    connections.push({
        id: window.oncoConnect.generateId(),
        recipientId: profileId,
        message: `Hi ${profile.name}, I'd like to connect and collaborate!`,
        sentAt: new Date().toISOString(),
        status: 'pending'
    });
    
    window.oncoConnect.saveData('connections', connections);
    
    // Close drawer
    window.oncoConnect.closeDrawer('profileDrawer');
    
    // Show success
    window.oncoConnect.showToast(`Connection request sent to ${profile.name}!`);
}