document.addEventListener('DOMContentLoaded', () => {
    const checkboxes = document.querySelectorAll('.test-checkbox');
    const progressPercent = document.getElementById('progress-percent');

    // Load progress from localStorage
    const loadProgress = () => {
        const savedProgress = JSON.parse(localStorage.getItem('sansu_progress') || '{}');
        checkboxes.forEach((checkbox) => {
            const itemId = checkbox.closest('.test-item').dataset.id;
            if (savedProgress[itemId]) {
                checkbox.checked = true;
            }
        });
        updateProgress();
    };

    // Update progress stats
    const updateProgress = () => {
        const total = checkboxes.length;
        const checked = document.querySelectorAll('.test-checkbox:checked').length;
        const percent = Math.round((checked / total) * 100);

        progressPercent.textContent = `${percent}%`;

        // Save to localStorage
        const progressObj = {};
        checkboxes.forEach((checkbox) => {
            const itemId = checkbox.closest('.test-item').dataset.id;
            if (checkbox.checked) {
                progressObj[itemId] = true;
            }
        });
        localStorage.setItem('sansu_progress', JSON.stringify(progressObj));
    };

    // Add event listeners
    checkboxes.forEach((checkbox) => {
        checkbox.addEventListener('change', updateProgress);
    });

    loadProgress();
});
