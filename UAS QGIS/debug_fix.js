// Debug fix untuk mengatasi masalah add location
// Jalankan di browser console untuk troubleshooting

// 1. Cek apakah app instance ada
console.log('App instance:', window.app);

// 2. Cek status adding location
if (window.app) {
    console.log('Is adding location:', window.app.isAddingLocation);
    console.log('Current layers:', Object.keys(window.app.layers));
    console.log('Data markers:', Object.keys(window.app.data.markers));
}

// 3. Test manual add location
function testAddLocation() {
    if (window.app) {
        // Set mode adding
        window.app.isAddingLocation = true;
        
        // Test coordinates
        const testCoords = { lat: -6.5891, lng: 110.6783 };
        
        // Call showLocationModal
        window.app.showLocationModal(testCoords);
        
        console.log('Test add location called');
    }
}

// 4. Test form submission
function testFormSubmit() {
    // Fill form
    document.getElementById('locationName').value = 'Test Location';
    document.getElementById('locationCategory').value = 'kantor';
    document.getElementById('locationDescription').value = 'Test description';
    
    // Submit
    if (window.app) {
        window.app.saveLocation();
    }
}

// Export functions to global
window.testAddLocation = testAddLocation;
window.testFormSubmit = testFormSubmit;

console.log('Debug functions loaded. Use testAddLocation() and testFormSubmit() to test.');