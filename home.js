// Home page specific functionality
document.addEventListener('DOMContentLoaded', function() {
    initTimelineInteractions();
    initCaseCards();
    initSolverCards();
});

function initTimelineInteractions() {
    const timelineSteps = document.querySelectorAll('.timeline-step');
    
    timelineSteps.forEach((step, index) => {
        // Mouse events
        step.addEventListener('mouseenter', () => {
            showTooltip(step);
        });
        
        step.addEventListener('mouseleave', () => {
            hideTooltip(step);
        });
        
        // Focus events for accessibility
        step.addEventListener('focus', () => {
            showTooltip(step);
        });
        
        step.addEventListener('blur', () => {
            hideTooltip(step);
        });
        
        // Click/Enter key events
        step.addEventListener('click', () => {
            handleStepClick(step, index);
        });
        
        step.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleStepClick(step, index);
            }
        });
    });
}

function showTooltip(step) {
    const tooltip = step.querySelector('.step-tooltip');
    if (tooltip) {
        tooltip.style.opacity = '1';
        tooltip.style.visibility = 'visible';
    }
}

function hideTooltip(step) {
    const tooltip = step.querySelector('.step-tooltip');
    if (tooltip) {
        tooltip.style.opacity = '0';
        tooltip.style.visibility = 'hidden';
    }
}

function handleStepClick(step, index) {
    // Add subtle animation feedback
    step.style.transform = 'translateY(-12px) scale(1.02)';
    
    setTimeout(() => {
        step.style.transform = 'translateY(-8px)';
    }, 150);
    
    // Navigate to appropriate page based on step
    setTimeout(() => {
        switch(index) {
            case 0: // Upload
                window.location.href = 'analyzer.html';
                break;
            case 1: // Results
                window.location.href = 'analyzer.html';
                break;
            case 2: // Trials
                window.location.href = 'analyzer.html';
                break;
            case 3: // Collaborate
                window.location.href = 'challenges.html';
                break;
        }
    }, 300);
}

function initCaseCards() {
    const caseCards = document.querySelectorAll('.case-card');
    
    caseCards.forEach(card => {
        card.addEventListener('click', () => {
            handleCaseCardClick(card);
        });
        
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleCaseCardClick(card);
            }
        });
    });
}

function handleCaseCardClick(card) {
    // Add animation feedback
    card.style.transform = 'translateY(-8px) scale(1.02)';
    
    setTimeout(() => {
        card.style.transform = 'translateY(-4px)';
    }, 150);
    
    // Navigate to analyzer with sample case
    setTimeout(() => {
        window.location.href = 'analyzer.html?sample=true';
    }, 300);
}

function initSolverCards() {
    const solverCards = document.querySelectorAll('.solver-card');
    
    solverCards.forEach(card => {
        card.addEventListener('click', () => {
            handleSolverCardClick(card);
        });
        
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleSolverCardClick(card);
            }
        });
    });
}

function handleSolverCardClick(card) {
    // Add animation feedback
    card.style.transform = 'translateX(12px) scale(1.02)';
    
    setTimeout(() => {
        card.style.transform = 'translateX(8px)';
    }, 150);
    
    // Navigate to challenges page
    setTimeout(() => {
        window.location.href = 'challenges.html';
    }, 300);
}

// Add some dynamic behavior to confidence scores
function animateConfidenceScores() {
    const scoreValues = document.querySelectorAll('.score-value');
    
    scoreValues.forEach(score => {
        const targetValue = parseFloat(score.textContent);
        const isHigh = targetValue >= 90;
        
        // Animate from 0 to target value
        let currentValue = 0;
        const increment = targetValue / 30; // 30 frames
        
        const animate = () => {
            currentValue += increment;
            if (currentValue >= targetValue) {
                currentValue = targetValue;
            }
            
            score.textContent = currentValue.toFixed(1) + '%';
            
            if (currentValue < targetValue) {
                requestAnimationFrame(animate);
            }
        };
        
        // Start animation when element is visible
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    setTimeout(animate, Math.random() * 500); // Stagger animations
                    observer.unobserve(entry.target);
                }
            });
        });
        
        observer.observe(score);
    });
}

// Initialize score animations
setTimeout(animateConfidenceScores, 1000);