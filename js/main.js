// Main JavaScript - Initialization
$(document).ready(function() {
    console.log("Main.js loaded");
    
    // Ensure data is loaded before initializing components
    if (typeof window.schedulerData === 'undefined') {
        console.error("Scheduler data not loaded properly");
    } else {
        console.log("Data loaded successfully");
    }

    // Show scheduler container by default
    $("#scheduler-container").show();

    console.log("DevExtreme Scheduler Demo initialized");
});