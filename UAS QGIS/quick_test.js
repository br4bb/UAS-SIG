// QUICK TEST SCRIPT - Paste di browser console untuk test
console.log('=== QUICK TEST SCRIPT ===');

// Test 1: Check app instance
if (window.app) {
    console.log('✅ App instance found');
    console.log('Available layers:', Object.keys(window.app.layers));
    console.log('Current data:', Object.keys(window.app.data.markers).length, 'markers');
} else {
    console.log('❌ App instance not found');
}

// Test 2: Manual add location
function quickAddTest() {
    console.log('=== MANUAL ADD TEST ===');
    
    if (!window.app) {
        console.log('❌ No app instance');
        return;
    }
    
    // Enable add mode
    window.app.isAddingLocation = true;
    console.log('✅ Add mode enabled');
    
    // Test coordinates (center of Jepara)
    const testCoords = { lat: -6.5891, lng: 110.6783 };
    
    // Call showLocationModal directly
    window.app.showLocationModal(testCoords);
    
    console.log('✅ Modal should be open now');
}

// Test 3: Direct marker add
function directAddTest() {
    console.log('=== DIRECT ADD TEST ===');
    
    if (!window.app) {
        console.log('❌ No app instance');
        return;
    }
    
    const result = window.app.addMarker(-6.5891, 110.6783, 'Test Location', 'kantor', 'Test description');
    
    if (result) {
        console.log('✅ Marker added successfully');
        window.app.saveData();
        window.app.updateStatistics();
    } else {
        console.log('❌ Failed to add marker');
    }
}

// Export to global
window.quickAddTest = quickAddTest;
window.directAddTest = directAddTest;

console.log('=== TEST FUNCTIONS READY ===');
console.log('Run: quickAddTest() - to test modal');
console.log('Run: directAddTest() - to add marker directly');