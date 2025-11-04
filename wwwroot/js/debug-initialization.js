/**
 * Debug Initialization Script
 * Use this to diagnose and fix initialization issues
 */

// Debug helper functions
const PaginationDebug = {

    // Check if all required elements exist
    checkElements: function (config = {}) {
        const elements = {
            container: config.containerId || 'pagination-container',
            leftArrow: config.leftArrowId || 'left-arrow-events',
            rightArrow: config.rightArrowId || 'right-arrow-events',
            eventsList: config.eventContainerId || 'events-list',
            paginationInfo: config.paginationInfoId || 'pagination-info'
        };

        console.log('=== Element Check ===');
        let allFound = true;

        Object.keys(elements).forEach(key => {
            const elementId = elements[key];
            const element = document.getElementById(elementId);
            const found = element !== null;

            console.log(`${key} (${elementId}):`, found ? '✓ Found' : '✗ Missing');

            if (!found) {
                allFound = false;
                console.warn(`Missing element: ${elementId}`);
            }
        });

        console.log('All elements found:', allFound);
        return allFound;
    },

    // Validate event data structure
    validateEvents: function (events) {
        console.log('=== Event Data Validation ===');

        if (!Array.isArray(events)) {
            console.error('Events is not an array:', typeof events);
            return false;
        }

        console.log('Total events:', events.length);

        if (events.length === 0) {
            console.warn('Events array is empty');
            return true; // Empty is valid
        }

        // Check first few events structure
        const sampleSize = Math.min(3, events.length);
        console.log(`Checking first ${sampleSize} events:`);

        for (let i = 0; i < sampleSize; i++) {
            const event = events[i];
            console.log(`Event ${i}:`, {
                hasId: 'id' in event,
                hasTitle: 'title' in event,
                hasDate: 'date' in event,
                hasDescription: 'description' in event,
                structure: Object.keys(event)
            });
        }

        return true;
    },

    // Safe initialization with comprehensive error handling
    safeInitialize: function (events, config = {}) {
        console.log('=== Safe Initialization Started ===');

        try {
            // Step 1: Check elements
            if (!this.checkElements(config)) {
                throw new Error('Required DOM elements not found');
            }

            // Step 2: Validate events
            if (!this.validateEvents(events)) {
                throw new Error('Invalid event data');
            }

            // Step 3: Create controller with error handling
            console.log('Creating PaginationUIController...');

            const controller = new PaginationUIController(
                config.containerId || 'pagination-container',
                {
                    leftArrowId: config.leftArrowId || 'left-arrow-events',
                    rightArrowId: config.rightArrowId || 'right-arrow-events',
                    eventContainerId: config.eventContainerId || 'events-list',
                    paginationInfoId: config.paginationInfoId || 'pagination-info',
                    eventCardClass: config.eventCardClass || 'event-card mb-3',
                    disabledClass: config.disabledClass || 'disabled',
                    onUIUpdate: function (paginationInfo, direction) {
                        console.log('UI Updated:', direction, 'Page:', paginationInfo.currentPage + 1);
                    }
                }
            );

            if (!controller.container) {
                throw new Error('Controller failed to initialize - container not found');
            }

            // Step 4: Initialize pagination
            console.log('Initializing pagination...');
            controller.initialize(events, 0, 3);

            // Step 5: Verify initialization
            const state = controller.getState();
            if (!state) {
                throw new Error('Pagination failed to initialize properly');
            }

            console.log('Initial state:', state);
            console.log('=== Initialization Successful ===');

            return controller;

        } catch (error) {
            console.error('=== Initialization Failed ===');
            console.error('Error:', error.message);
            console.error('Stack:', error.stack);

            // Show user-friendly error message
            this.showError('Failed to load events. Please refresh the page.');

            return null;
        }
    },

    // Show error message to user
    showError: function (message) {
        const container = document.getElementById('events-list') ||
            document.getElementById('pagination-container');

        if (container) {
            container.innerHTML = `
                <div class="alert alert-danger" role="alert">
                    <i class="fas fa-exclamation-triangle"></i>
                    <strong>Error:</strong> ${message}
                    <br>
                    <button class="btn btn-outline-danger btn-sm mt-2" onclick="location.reload()">
                        Refresh Page
                    </button>
                </div>
            `;
        }
    },

    // Test with sample data
    testWithSampleData: function () {
        const sampleEvents = [
            { id: 1, title: "Test Event 1", date: "2025-09-01", description: "Test description 1" },
            { id: 2, title: "Test Event 2", date: "2025-09-02", description: "Test description 2" },
            { id: 3, title: "Test Event 3", date: "2025-09-03", description: "Test description 3" },
            { id: 4, title: "Test Event 4", date: "2025-09-04", description: "Test description 4" },
            { id: 5, title: "Test Event 5", date: "2025-09-05", description: "Test description 5" }
        ];

        return this.safeInitialize(sampleEvents);
    },

    // Monitor for memory leaks and performance issues
    monitorPerformance: function (controller) {
        if (!controller) return;

        let clickCount = 0;
        const startTime = Date.now();

        // Monitor click performance
        ['left-arrow-events', 'right-arrow-events'].forEach(id => {
            const button = document.getElementById(id);
            if (button) {
                button.addEventListener('click', () => {
                    clickCount++;
                    const timeSinceStart = Date.now() - startTime;
                    console.log(`Click ${clickCount} at ${timeSinceStart}ms`);

                    // Check for performance issues
                    if (clickCount > 10 && timeSinceStart > 30000) {
                        console.warn('High click rate detected - possible UI issue');
                    }
                });
            }
        });

        // Memory usage monitoring (if available)
        if (performance && performance.memory) {
            setInterval(() => {
                const memory = performance.memory;
                console.log('Memory usage:', {
                    used: Math.round(memory.usedJSHeapSize / 1024 / 1024) + 'MB',
                    total: Math.round(memory.totalJSHeapSize / 1024 / 1024) + 'MB'
                });
            }, 30000); // Every 30 seconds
        }
    }
};

// Global error handler for unhandled errors
window.addEventListener('error', function (event) {
    if (event.error && event.error.message && event.error.message.includes('pagination')) {
        console.error('Pagination-related error caught:', event.error);
        PaginationDebug.showError('A pagination error occurred. Please refresh the page.');
    }
});

// Global promise rejection handler
window.addEventListener('unhandledrejection', function (event) {
    if (event.reason && event.reason.message && event.reason.message.includes('pagination')) {
        console.error('Pagination-related promise rejection:', event.reason);
        event.preventDefault();
    }
});

// Export for use
if (typeof window !== 'undefined') {
    window.PaginationDebug = PaginationDebug;
}

// Usage example:
/*
// Instead of direct initialization, use:
document.addEventListener('DOMContentLoaded', function() {
    const events = [...]; // your events data
    
    const controller = PaginationDebug.safeInitialize(events, {
        containerId: 'pagination-container',
        leftArrowId: 'left-arrow-events',
        rightArrowId: 'right-arrow-events',
        eventContainerId: 'events-list',
        paginationInfoId: 'pagination-info'
    });
    
    if (controller) {
        // Store globally for debugging
        window.paginationController = controller;
        
        // Monitor performance
        PaginationDebug.monitorPerformance(controller);
    }
});
*/