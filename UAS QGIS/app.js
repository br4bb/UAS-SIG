// GeoDesa Jepara - Main Application
class GeoDesaApp {
    constructor() {
        this.map = null;
        this.layers = {};
        this.markers = {};
        this.polygons = {};
        this.polylines = {};
        this.data = this.loadData();
        this.isAddingLocation = false;
        this.editingMarker = null;
        
        console.log('GeoDesaApp initialized with data:', this.data);
        
        this.init();
    }

    init() {
        this.initMap();
        this.initLayers();
        this.initEventListeners();
        
        // Load existing data first
        this.loadExistingData();
        
        // Only add sample data if no existing data
        if (Object.keys(this.data.markers).length === 0) {
            this.addSampleData();
            this.saveData(); // Save sample data immediately
        }
        
        // Always add boundary data (not stored in markers)
        this.addBoundaryData();
        
        this.updateStatistics();
        
        // Initialize Lucide icons
        lucide.createIcons();
        
        // Test all required elements
        this.testRequiredElements();
    }

    testRequiredElements() {
        const requiredElements = [
            'addLocationBtn',
            'locationModal',
            'modalTitle',
            'locationName',
            'locationCategory',
            'locationDescription',
            'locationForm',
            'cancelBtn',
            'deleteBtn'
        ];

        const missingElements = [];
        requiredElements.forEach(id => {
            if (!document.getElementById(id)) {
                missingElements.push(id);
            }
        });

        if (missingElements.length > 0) {
            console.error('Missing required elements:', missingElements);
            this.showNotification(`Error: Elemen tidak ditemukan: ${missingElements.join(', ')}`, 'error');
        } else {
            console.log('All required elements found');
        }
    }

    initMap() {
        // Set koordinat awal ke pusat Jepara
        this.map = L.map('map').setView([-6.5891, 110.6783], 12);

        // Add OpenStreetMap tiles
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors'
        }).addTo(this.map);

        // Map click handler
        this.map.on('click', (e) => {
            console.log('=== MAP CLICKED ===');
            console.log('Coordinates:', e.latlng);
            console.log('Is adding location:', this.isAddingLocation);
            
            if (this.isAddingLocation) {
                console.log('Opening modal for new location...');
                this.showLocationModal(e.latlng);
            } else {
                console.log('Not in adding mode, ignoring click');
            }
        });
    }

    initLayers() {
        // Initialize layer groups
        this.layers = {
            'batas-kabupaten': L.layerGroup().addTo(this.map),
            'batas-kecamatan': L.layerGroup().addTo(this.map),
            kantor: L.layerGroup().addTo(this.map),
            sekolah: L.layerGroup().addTo(this.map),
            posyandu: L.layerGroup().addTo(this.map),
            masjid: L.layerGroup().addTo(this.map),
            jalan: L.layerGroup().addTo(this.map),
            jembatan: L.layerGroup().addTo(this.map),
            irigasi: L.layerGroup().addTo(this.map),
            pemukiman: L.layerGroup().addTo(this.map),
            sawah: L.layerGroup().addTo(this.map),
            hutan: L.layerGroup().addTo(this.map)
        };

        // Don't add sample data here - it will be handled in init()
    }

    addSampleData() {
        // Sample Fasilitas Umum
        const sampleFacilities = [
            { name: "Kantor Desa Jepara", category: "kantor", lat: -6.5891, lng: 110.6783 },
            { name: "SDN 1 Jepara", category: "sekolah", lat: -6.5901, lng: 110.6793 },
            { name: "SMPN 1 Jepara", category: "sekolah", lat: -6.5881, lng: 110.6773 },
            { name: "Posyandu Melati", category: "posyandu", lat: -6.5911, lng: 110.6803 },
            { name: "Masjid Agung Jepara", category: "masjid", lat: -6.5871, lng: 110.6763 }
        ];

        sampleFacilities.forEach(facility => {
            const markerId = `sample_${facility.category}_${facility.name.replace(/\s+/g, '_')}`;
            
            // Only add if not already exists in data
            if (!this.data.markers[markerId]) {
                this.addMarkerWithId(facility.lat, facility.lng, facility.name, facility.category, '', markerId);
            }
        });

        // Sample Jalan (Polylines) - only add if no roads exist
        if (!this.hasExistingRoads()) {
            const sampleRoads = [
                [[-6.5891, 110.6783], [-6.5901, 110.6793], [-6.5911, 110.6803]],
                [[-6.5881, 110.6773], [-6.5891, 110.6783], [-6.5871, 110.6763]]
            ];

            sampleRoads.forEach((road, index) => {
                const polyline = L.polyline(road, { color: '#374151', weight: 3 })
                    .bindPopup(`Jalan Utama ${index + 1}`)
                    .addTo(this.layers.jalan);
            });
        }

        // Sample Penggunaan Lahan (Polygons) - only add if no areas exist
        if (!this.hasExistingAreas()) {
            const sampleAreas = [
                {
                    name: "Area Pemukiman",
                    category: "pemukiman",
                    coords: [[-6.5881, 110.6773], [-6.5881, 110.6783], [-6.5891, 110.6783], [-6.5891, 110.6773]],
                    color: '#fbbf24'
                },
                {
                    name: "Area Persawahan",
                    category: "sawah", 
                    coords: [[-6.5901, 110.6793], [-6.5901, 110.6813], [-6.5921, 110.6813], [-6.5921, 110.6793]],
                    color: '#10b981'
                },
                {
                    name: "Area Hutan",
                    category: "hutan",
                    coords: [[-6.5851, 110.6743], [-6.5851, 110.6763], [-6.5871, 110.6763], [-6.5871, 110.6743]],
                    color: '#059669'
                }
            ];

            sampleAreas.forEach(area => {
                const polygon = L.polygon(area.coords, { 
                    color: area.color, 
                    fillColor: area.color, 
                    fillOpacity: 0.3 
                })
                    .bindPopup(area.name)
                    .addTo(this.layers[area.category]);
            });
        }
    }

    hasExistingRoads() {
        return this.layers.jalan.getLayers().length > 0;
    }

    hasExistingAreas() {
        return this.layers.pemukiman.getLayers().length > 0 || 
               this.layers.sawah.getLayers().length > 0 || 
               this.layers.hutan.getLayers().length > 0;
    }

    addMarkerWithId(lat, lng, name, category, description = '', markerId = null) {
        console.log('=== ADD MARKER WITH ID ===');
        console.log('Parameters:', { lat, lng, name, category, description, markerId });
        
        // Check if category layer exists
        if (!this.layers[category]) {
            console.error(`Layer category '${category}' does not exist`);
            console.log('Available layers:', Object.keys(this.layers));
            alert(`Error: Kategori '${category}' tidak valid!`);
            return null;
        }
        
        const icon = this.getMarkerIcon(category);
        const id = markerId || Date.now().toString();
        
        console.log('Creating marker with ID:', id);
        
        try {
            const marker = L.marker([lat, lng], { 
                icon: icon,
                title: name,
                category: category,
                description: description,
                markerId: id
            })
                .bindPopup(this.createPopupContent(name, category, description))
                .addTo(this.layers[category]);

            console.log('Marker created and added to layer');

            // Add click handler for editing
            marker.on('click', (e) => {
                // Stop event propagation to prevent map click
                L.DomEvent.stopPropagation(e);
                setTimeout(() => {
                    this.showLocationModal(null, marker);
                }, 100);
            });

            // Store in data
            this.data.markers[id] = {
                lat: lat,
                lng: lng,
                name: name,
                category: category,
                description: description
            };

            console.log('Marker data stored:', this.data.markers[id]);
            console.log('Total markers now:', Object.keys(this.data.markers).length);

            return marker;
            
        } catch (error) {
            console.error('Error creating marker:', error);
            alert('Error creating marker: ' + error.message);
            return null;
        }
    }

    addBoundaryData() {
        // Batas Kabupaten Jepara (koordinat perkiraan berdasarkan wilayah administratif)
        const batasKabupaten = [
            [-6.4500, 110.5500], // Utara
            [-6.4800, 110.7500], // Timur Laut
            [-6.5500, 110.8000], // Timur
            [-6.6500, 110.7800], // Tenggara
            [-6.7200, 110.7000], // Selatan
            [-6.7000, 110.6000], // Barat Daya
            [-6.6200, 110.5200], // Barat
            [-6.5000, 110.4800], // Barat Laut
            [-6.4500, 110.5500]  // Kembali ke titik awal
        ];

        // Tambahkan polygon batas kabupaten
        const kabupatenBoundary = L.polygon(batasKabupaten, {
            color: '#dc2626',        // Merah untuk batas kabupaten
            weight: 3,
            opacity: 0.8,
            fillColor: '#dc2626',
            fillOpacity: 0.1,
            dashArray: '10, 5'       // Garis putus-putus
        })
        .bindPopup('<div class="p-2"><h4 class="font-semibold text-red-600">Batas Kabupaten Jepara</h4><p class="text-sm text-gray-600">Wilayah Administratif Kabupaten Jepara</p></div>')
        .addTo(this.layers['batas-kabupaten']);

        // Batas Kecamatan (contoh beberapa kecamatan di Jepara)
        const kecamatanBoundaries = [
            {
                name: "Kecamatan Jepara",
                coords: [
                    [-6.5700, 110.6500],
                    [-6.5700, 110.7000],
                    [-6.6200, 110.7000],
                    [-6.6200, 110.6500],
                    [-6.5700, 110.6500]
                ]
            },
            {
                name: "Kecamatan Mlonggo",
                coords: [
                    [-6.5200, 110.6800],
                    [-6.5200, 110.7300],
                    [-6.5700, 110.7300],
                    [-6.5700, 110.6800],
                    [-6.5200, 110.6800]
                ]
            },
            {
                name: "Kecamatan Bangsri",
                coords: [
                    [-6.5700, 110.7000],
                    [-6.5700, 110.7500],
                    [-6.6200, 110.7500],
                    [-6.6200, 110.7000],
                    [-6.5700, 110.7000]
                ]
            }
        ];

        // Tambahkan polygon batas kecamatan
        kecamatanBoundaries.forEach(kecamatan => {
            const kecamatanBoundary = L.polygon(kecamatan.coords, {
                color: '#2563eb',        // Biru untuk batas kecamatan
                weight: 2,
                opacity: 0.7,
                fillColor: '#2563eb',
                fillOpacity: 0.05,
                dashArray: '5, 3'        // Garis putus-putus lebih kecil
            })
            .bindPopup(`<div class="p-2"><h4 class="font-semibold text-blue-600">${kecamatan.name}</h4><p class="text-sm text-gray-600">Batas Wilayah Kecamatan</p></div>`)
            .addTo(this.layers['batas-kecamatan']);
        });

        // Tambahkan legend untuk batas wilayah
        this.addBoundaryLegend();
    }

    addBoundaryLegend() {
        // Buat legend control
        const legend = L.control({ position: 'bottomright' });
        
        legend.onAdd = function(map) {
            const div = L.DomUtil.create('div', 'boundary-legend');
            div.style.backgroundColor = 'white';
            div.style.padding = '10px';
            div.style.borderRadius = '5px';
            div.style.boxShadow = '0 2px 4px rgba(0,0,0,0.2)';
            div.style.fontSize = '12px';
            div.style.lineHeight = '18px';
            
            div.innerHTML = `
                <div style="font-weight: bold; margin-bottom: 5px; color: #374151;">Batas Wilayah</div>
                <div style="margin-bottom: 3px;">
                    <span style="display: inline-block; width: 20px; height: 2px; background: #dc2626; border: 1px dashed #dc2626; margin-right: 5px; vertical-align: middle;"></span>
                    <span style="color: #dc2626; font-weight: 500;">Kabupaten Jepara</span>
                </div>
                <div>
                    <span style="display: inline-block; width: 20px; height: 2px; background: #2563eb; border: 1px dashed #2563eb; margin-right: 5px; vertical-align: middle;"></span>
                    <span style="color: #2563eb; font-weight: 500;">Kecamatan</span>
                </div>
            `;
            
            return div;
        };
        
        legend.addTo(this.map);
    }

    initEventListeners() {
        // Layer toggle controls
        Object.keys(this.layers).forEach(layerName => {
            const checkbox = document.getElementById(`layer-${layerName}`);
            if (checkbox) {
                checkbox.addEventListener('change', (e) => {
                    if (e.target.checked) {
                        this.map.addLayer(this.layers[layerName]);
                    } else {
                        this.map.removeLayer(this.layers[layerName]);
                    }
                });
            } else {
                // Log missing checkboxes for debugging
                console.log(`Checkbox for layer '${layerName}' not found in HTML`);
            }
        });

        // Add location button
        document.getElementById('addLocationBtn').addEventListener('click', () => {
            this.toggleAddLocationMode();
        });

        // Export button
        document.getElementById('exportBtn').addEventListener('click', () => {
            this.exportData();
        });

        // Clear data button
        document.getElementById('clearDataBtn').addEventListener('click', () => {
            this.clearAllData();
        });

        // Remove duplicates button
        document.getElementById('removeDuplicatesBtn').addEventListener('click', () => {
            this.removeDuplicates();
        });

        // Search functionality
        document.getElementById('searchInput').addEventListener('input', (e) => {
            this.searchLocations(e.target.value);
        });

        // Modal controls
        document.getElementById('cancelBtn').addEventListener('click', () => {
            this.hideLocationModal();
        });

        document.getElementById('deleteBtn').addEventListener('click', () => {
            this.deleteLocation();
        });

        document.getElementById('locationForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveLocation();
        });

        // Modal background click to close
        document.getElementById('locationModal').addEventListener('click', (e) => {
            if (e.target.id === 'locationModal') {
                this.hideLocationModal();
            }
        });

        // Detail modal controls
        document.getElementById('closeDetailModal').addEventListener('click', () => {
            this.hideDetailModal();
        });

        document.getElementById('locationDetailModal').addEventListener('click', (e) => {
            if (e.target.id === 'locationDetailModal') {
                this.hideDetailModal();
            }
        });

        // Toggle stats detail view
        document.getElementById('toggleStatsDetail').addEventListener('click', () => {
            this.toggleStatsDetail();
        });

        // Detail search functionality
        document.getElementById('detailSearchInput').addEventListener('input', (e) => {
            this.filterDetailLocations(e.target.value);
        });

        // ESC key to close modals
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.hideLocationModal();
                this.hideDetailModal();
            }
        });
    }

    toggleAddLocationMode() {
        console.log('=== TOGGLE ADD LOCATION MODE ===');
        console.log('Current state:', this.isAddingLocation);
        
        this.isAddingLocation = !this.isAddingLocation;
        
        console.log('New state:', this.isAddingLocation);
        
        const btn = document.getElementById('addLocationBtn');
        const instructions = document.getElementById('mapInstructions');
        const mapContainer = this.map.getContainer();
        
        if (this.isAddingLocation) {
            console.log('ENABLING add location mode...');
            
            btn.textContent = 'Batal Tambah';
            btn.className = 'w-full bg-red-500 text-white py-2 px-4 rounded-lg hover:bg-red-600 flex items-center justify-center';
            instructions.classList.remove('hidden');
            
            // Simple cursor change - no complex overrides
            mapContainer.style.cursor = 'crosshair';
            
            // Don't disable dragging - it might interfere with click events
            // this.map.dragging.disable();
            // this.map.doubleClickZoom.disable();
            
            console.log('Add location mode ENABLED');
        } else {
            console.log('DISABLING add location mode...');
            
            btn.innerHTML = '<i data-lucide="map-pin" class="mr-2 h-4 w-4"></i>Tambah Lokasi';
            btn.className = 'w-full bg-emerald text-white py-2 px-4 rounded-lg hover:bg-emerald-600 flex items-center justify-center';
            instructions.classList.add('hidden');
            
            // Restore normal cursor
            mapContainer.style.cursor = '';
            
            // Re-enable interactions
            this.map.dragging.enable();
            this.map.doubleClickZoom.enable();
            
            console.log('Add location mode DISABLED');
        }
        lucide.createIcons();
    }

    showLocationModal(latlng = null, marker = null) {
        console.log('=== SHOW LOCATION MODAL ===');
        console.log('Coordinates received:', latlng);
        console.log('Marker:', marker);
        
        const modal = document.getElementById('locationModal');
        const title = document.getElementById('modalTitle');
        const deleteBtn = document.getElementById('deleteBtn');
        
        if (!modal || !title || !deleteBtn) {
            console.error('Modal elements not found!');
            alert('Error: Modal tidak ditemukan!');
            return;
        }
        
        // Store coordinates immediately
        this.currentLatLng = latlng;
        console.log('Stored coordinates:', this.currentLatLng);
        
        if (marker) {
            // Edit mode
            console.log('Edit mode');
            title.textContent = 'Edit Lokasi';
            deleteBtn.classList.remove('hidden');
            this.editingMarker = marker;
            
            // Fill form with existing data
            document.getElementById('locationName').value = marker.options.title || '';
            document.getElementById('locationCategory').value = marker.options.category || '';
            document.getElementById('locationDescription').value = marker.options.description || '';
        } else {
            // Add mode
            console.log('Add mode');
            title.textContent = 'Tambah Lokasi Baru';
            deleteBtn.classList.add('hidden');
            this.editingMarker = null;
            
            // Clear form
            document.getElementById('locationForm').reset();
        }
        
        // Show modal
        modal.classList.remove('hidden');
        console.log('Modal should be visible now');
        
        // Focus on first input
        setTimeout(() => {
            const nameInput = document.getElementById('locationName');
            if (nameInput) {
                nameInput.focus();
                console.log('Focused on name input');
            }
        }, 100);
    }

    hideLocationModal() {
        const modal = document.getElementById('locationModal');
        modal.classList.add('hidden');
        
        // Re-enable body scroll
        document.body.style.overflow = '';
        
        // Re-enable map interaction
        this.map.dragging.enable();
        this.map.touchZoom.enable();
        this.map.doubleClickZoom.enable();
        this.map.scrollWheelZoom.enable();
        this.map.boxZoom.enable();
        this.map.keyboard.enable();
        
        this.editingMarker = null;
        this.currentLatLng = null;
        
        // If we were in adding mode, turn it off
        if (this.isAddingLocation) {
            this.toggleAddLocationMode();
        }
    }

    saveLocation() {
        console.log('=== SAVE LOCATION ===');
        
        const name = document.getElementById('locationName').value.trim();
        const category = document.getElementById('locationCategory').value;
        const description = document.getElementById('locationDescription').value.trim();

        console.log('Form data:', { name, category, description });
        console.log('Current coordinates:', this.currentLatLng);
        console.log('Editing marker:', this.editingMarker);

        // Simple validation
        if (!name) {
            alert('Nama lokasi harus diisi!');
            document.getElementById('locationName').focus();
            return;
        }

        if (!category) {
            alert('Kategori harus dipilih!');
            document.getElementById('locationCategory').focus();
            return;
        }

        try {
            if (this.editingMarker) {
                console.log('Updating existing marker...');
                // Update existing marker
                this.editingMarker.setPopupContent(this.createPopupContent(name, category, description));
                this.editingMarker.options.title = name;
                this.editingMarker.options.category = category;
                this.editingMarker.options.description = description;
                
                // Update in data storage
                const markerId = this.editingMarker.options.markerId;
                if (this.data.markers[markerId]) {
                    this.data.markers[markerId].name = name;
                    this.data.markers[markerId].category = category;
                    this.data.markers[markerId].description = description;
                }
                
                alert('Lokasi berhasil diperbarui!');
            } else {
                console.log('Adding new marker...');
                // Add new marker
                if (!this.currentLatLng) {
                    alert('Koordinat lokasi tidak valid!');
                    return;
                }
                
                console.log('Calling addMarker with:', this.currentLatLng.lat, this.currentLatLng.lng, name, category, description);
                
                const newMarker = this.addMarker(this.currentLatLng.lat, this.currentLatLng.lng, name, category, description);
                
                if (newMarker) {
                    console.log('New marker created successfully');
                    alert('Lokasi baru berhasil ditambahkan!');
                } else {
                    console.error('Failed to create marker');
                    alert('Gagal menambahkan lokasi!');
                    return;
                }
            }

            this.saveData();
            this.updateStatistics();
            this.hideLocationModal();
            
        } catch (error) {
            console.error('Error saving location:', error);
            alert('Terjadi kesalahan: ' + error.message);
        }
    }

    addMarker(lat, lng, name, category, description = '') {
        console.log('=== ADD MARKER ===');
        console.log('Parameters:', { lat, lng, name, category, description });
        
        try {
            const result = this.addMarkerWithId(lat, lng, name, category, description);
            console.log('addMarkerWithId result:', result);
            return result;
        } catch (error) {
            console.error('Error in addMarker:', error);
            return null;
        }
    }

    deleteLocation() {
        if (this.editingMarker) {
            const markerId = this.editingMarker.options.markerId;
            const category = this.editingMarker.options.category;
            
            // Remove from map layer
            this.layers[category].removeLayer(this.editingMarker);
            
            // Remove from data storage
            delete this.data.markers[markerId];
            
            // Save updated data immediately
            this.saveData();
            
            // Update UI
            this.updateStatistics();
            this.hideLocationModal();
            
            // Show success message
            this.showNotification('Lokasi berhasil dihapus!', 'success');
        }
    }

    getMarkerIcon(category) {
        const iconColors = {
            kantor: '#dc2626',      // red
            sekolah: '#2563eb',     // blue  
            posyandu: '#16a34a',    // green
            masjid: '#7c3aed',      // purple
            jembatan: '#ea580c'     // orange
        };

        const color = iconColors[category] || '#6b7280';
        
        return L.divIcon({
            html: `<div style="background-color: ${color}; width: 20px; height: 20px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
            iconSize: [20, 20],
            iconAnchor: [10, 10],
            popupAnchor: [0, -10],
            className: 'custom-marker'
        });
    }

    createPopupContent(name, category, description) {
        const categoryNames = {
            kantor: 'Kantor Desa',
            sekolah: 'Sekolah', 
            posyandu: 'Posyandu',
            masjid: 'Masjid',
            jembatan: 'Jembatan'
        };

        return `
            <div class="p-2">
                <h4 class="font-semibold text-gray-800">${name}</h4>
                <p class="text-sm text-gray-600">${categoryNames[category] || category}</p>
                ${description ? `<p class="text-sm text-gray-500 mt-1">${description}</p>` : ''}
            </div>
        `;
    }

    searchLocations(query) {
        if (!query.trim()) {
            // Show all markers
            Object.values(this.layers).forEach(layer => {
                layer.eachLayer(marker => {
                    if (marker.setOpacity) marker.setOpacity(1);
                });
            });
            return;
        }

        const searchTerm = query.toLowerCase();
        
        Object.values(this.layers).forEach(layer => {
            layer.eachLayer(marker => {
                if (marker.options && marker.options.title) {
                    const title = marker.options.title.toLowerCase();
                    if (title.includes(searchTerm)) {
                        marker.setOpacity(1);
                        // Optionally center map on first match
                        if (marker === layer.getLayers().find(m => m.options.title.toLowerCase().includes(searchTerm))) {
                            this.map.setView(marker.getLatLng(), 15);
                        }
                    } else {
                        marker.setOpacity(0.3);
                    }
                }
            });
        });
    }

    updateStatistics() {
        const stats = {};
        const categoryNames = {
            kantor: 'Kantor Desa',
            sekolah: 'Sekolah',
            posyandu: 'Posyandu', 
            masjid: 'Masjid',
            jembatan: 'Jembatan'
        };

        const categoryIcons = {
            kantor: 'building',
            sekolah: 'graduation-cap',
            posyandu: 'heart',
            masjid: 'home',
            jembatan: 'bridge'
        };

        // Count markers by category
        Object.keys(this.data.markers).forEach(markerId => {
            const marker = this.data.markers[markerId];
            stats[marker.category] = (stats[marker.category] || 0) + 1;
        });

        const statsContainer = document.getElementById('statistik');
        statsContainer.innerHTML = '';

        Object.keys(stats).forEach(category => {
            const div = document.createElement('div');
            div.className = 'stats-item flex justify-between items-center py-2 px-3 bg-gray-50 rounded cursor-pointer hover:bg-gray-100 transition-all duration-200';
            div.onclick = () => this.showCategoryDetail(category);
            div.innerHTML = `
                <span class="text-sm text-gray-700 flex items-center">
                    <i data-lucide="${categoryIcons[category] || 'map-pin'}" class="mr-2 h-4 w-4"></i>
                    ${categoryNames[category] || category}
                </span>
                <span class="text-sm font-semibold text-emerald bg-emerald bg-opacity-10 px-2 py-1 rounded">${stats[category]}</span>
            `;
            statsContainer.appendChild(div);
        });

        // Add total
        const total = Object.values(stats).reduce((sum, count) => sum + count, 0);
        if (total > 0) {
            const totalDiv = document.createElement('div');
            totalDiv.className = 'stats-item flex justify-between items-center py-2 px-3 bg-emerald text-white rounded font-semibold cursor-pointer hover:bg-emerald-600 transition-all duration-200';
            totalDiv.onclick = () => this.showAllLocationsDetail();
            totalDiv.innerHTML = `
                <span class="text-sm flex items-center">
                    <i data-lucide="map" class="mr-2 h-4 w-4"></i>
                    Total Lokasi
                </span>
                <span class="text-sm">${total}</span>
            `;
            statsContainer.appendChild(totalDiv);
        }

        // Update sidebar detail view
        this.updateSidebarDetail();
        
        // Recreate icons
        lucide.createIcons();
    }

    exportData() {
        const exportData = {
            timestamp: new Date().toISOString(),
            application: "GeoDesa Jepara",
            developer: "Muhammad Rajikh",
            totalLocations: Object.keys(this.data.markers).length,
            data: this.data
        };

        const dataStr = JSON.stringify(exportData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `geodesa-jepara-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        // Show success message
        this.showNotification(`Data berhasil diekspor! Total ${Object.keys(this.data.markers).length} lokasi.`, 'success');
    }

    loadData() {
        const saved = localStorage.getItem('geodesa-jepara-data');
        return saved ? JSON.parse(saved) : { markers: {} };
    }

    saveData() {
        localStorage.setItem('geodesa-jepara-data', JSON.stringify(this.data));
    }

    loadExistingData() {
        // Clear all existing markers first to prevent duplicates
        Object.values(this.layers).forEach(layer => {
            layer.clearLayers();
        });
        
        // Clear markers object
        this.markers = {};
        
        // Load markers from saved data
        Object.keys(this.data.markers).forEach(markerId => {
            const marker = this.data.markers[markerId];
            this.addMarkerWithId(marker.lat, marker.lng, marker.name, marker.category, marker.description, markerId);
        });
    }

    // New methods for dashboard interactivity
    toggleStatsDetail() {
        const detailView = document.getElementById('statsDetailView');
        const toggleBtn = document.getElementById('toggleStatsDetail');
        
        if (detailView.classList.contains('hidden')) {
            detailView.classList.remove('hidden');
            toggleBtn.innerHTML = '<i data-lucide="eye-off" class="h-3 w-3"></i>';
            this.updateSidebarDetail();
        } else {
            detailView.classList.add('hidden');
            toggleBtn.innerHTML = '<i data-lucide="eye" class="h-3 w-3"></i>';
        }
        lucide.createIcons();
    }

    updateSidebarDetail() {
        const locationsList = document.getElementById('locationsList');
        locationsList.innerHTML = '';

        const categoryNames = {
            kantor: 'Kantor Desa',
            sekolah: 'Sekolah',
            posyandu: 'Posyandu',
            masjid: 'Masjid',
            jembatan: 'Jembatan'
        };

        const categoryIcons = {
            kantor: 'building',
            sekolah: 'graduation-cap',
            posyandu: 'heart',
            masjid: 'home',
            jembatan: 'bridge'
        };

        // Group locations by category
        const groupedLocations = {};
        Object.keys(this.data.markers).forEach(markerId => {
            const marker = this.data.markers[markerId];
            if (!groupedLocations[marker.category]) {
                groupedLocations[marker.category] = [];
            }
            groupedLocations[marker.category].push({...marker, id: markerId});
        });

        // Display grouped locations
        Object.keys(groupedLocations).forEach(category => {
            const categoryDiv = document.createElement('div');
            categoryDiv.className = 'mb-2';
            
            const categoryHeader = document.createElement('div');
            categoryHeader.className = 'text-xs font-medium text-gray-600 mb-1 flex items-center';
            categoryHeader.innerHTML = `
                <i data-lucide="${categoryIcons[category] || 'map-pin'}" class="mr-1 h-3 w-3"></i>
                ${categoryNames[category] || category} (${groupedLocations[category].length})
            `;
            categoryDiv.appendChild(categoryHeader);

            groupedLocations[category].forEach(location => {
                const locationDiv = document.createElement('div');
                locationDiv.className = 'text-xs text-gray-500 ml-4 py-1 px-2 bg-white rounded cursor-pointer hover:bg-gray-50 flex items-center justify-between';
                locationDiv.onclick = () => this.focusOnLocation(location.lat, location.lng, location.name);
                locationDiv.innerHTML = `
                    <span class="truncate">${location.name}</span>
                    <i data-lucide="external-link" class="h-3 w-3 ml-1 flex-shrink-0"></i>
                `;
                categoryDiv.appendChild(locationDiv);
            });

            locationsList.appendChild(categoryDiv);
        });

        lucide.createIcons();
    }

    showCategoryDetail(category) {
        this.showDetailModal();
        this.filterDetailByCategory(category);
    }

    showAllLocationsDetail() {
        this.showDetailModal();
        this.populateDetailModal();
    }

    showDetailModal() {
        const modal = document.getElementById('locationDetailModal');
        modal.classList.remove('hidden');
        
        // Disable body scroll when modal is open
        document.body.style.overflow = 'hidden';
        
        this.populateDetailModal();
        
        // Focus on search input
        setTimeout(() => {
            document.getElementById('detailSearchInput').focus();
        }, 100);
    }

    hideDetailModal() {
        const modal = document.getElementById('locationDetailModal');
        modal.classList.add('hidden');
        
        // Re-enable body scroll
        document.body.style.overflow = '';
        
        document.getElementById('detailSearchInput').value = '';
    }

    populateDetailModal() {
        const detailContainer = document.getElementById('detailLocationsList');
        detailContainer.innerHTML = '';

        const categoryNames = {
            kantor: 'Kantor Desa',
            sekolah: 'Sekolah',
            posyandu: 'Posyandu',
            masjid: 'Masjid',
            jembatan: 'Jembatan'
        };

        const categoryIcons = {
            kantor: 'building',
            sekolah: 'graduation-cap',
            posyandu: 'heart',
            masjid: 'home',
            jembatan: 'bridge'
        };

        const categoryColors = {
            kantor: 'bg-red-50 border-red-200',
            sekolah: 'bg-blue-50 border-blue-200',
            posyandu: 'bg-green-50 border-green-200',
            masjid: 'bg-purple-50 border-purple-200',
            jembatan: 'bg-orange-50 border-orange-200'
        };

        Object.keys(this.data.markers).forEach(markerId => {
            const marker = this.data.markers[markerId];
            
            const locationCard = document.createElement('div');
            locationCard.className = `location-card border rounded-lg p-4 ${categoryColors[marker.category] || 'bg-gray-50 border-gray-200'} hover:shadow-md transition-all duration-200 cursor-pointer`;
            locationCard.onclick = () => this.focusOnLocationAndClose(marker.lat, marker.lng, marker.name);
            
            locationCard.innerHTML = `
                <div class="flex items-start justify-between">
                    <div class="flex-1">
                        <div class="flex items-center mb-2">
                            <i data-lucide="${categoryIcons[marker.category] || 'map-pin'}" class="mr-2 h-4 w-4 text-gray-600"></i>
                            <h4 class="font-semibold text-gray-800">${marker.name}</h4>
                        </div>
                        <p class="text-sm text-gray-600 mb-1">${categoryNames[marker.category] || marker.category}</p>
                        ${marker.description ? `<p class="text-sm text-gray-500">${marker.description}</p>` : ''}
                        <div class="flex items-center mt-2 text-xs text-gray-400">
                            <i data-lucide="map-pin" class="mr-1 h-3 w-3"></i>
                            <span>${marker.lat.toFixed(4)}, ${marker.lng.toFixed(4)}</span>
                        </div>
                    </div>
                    <div class="flex flex-col space-y-1 ml-3">
                        <button onclick="event.stopPropagation(); app.focusOnLocation(${marker.lat}, ${marker.lng}, '${marker.name}')" 
                                class="text-xs bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600">
                            <i data-lucide="eye" class="h-3 w-3"></i>
                        </button>
                        <button onclick="event.stopPropagation(); app.editLocationFromDetail('${markerId}')" 
                                class="text-xs bg-emerald text-white px-2 py-1 rounded hover:bg-emerald-600">
                            <i data-lucide="edit" class="h-3 w-3"></i>
                        </button>
                    </div>
                </div>
            `;
            
            detailContainer.appendChild(locationCard);
        });

        lucide.createIcons();
    }

    filterDetailByCategory(category) {
        const detailContainer = document.getElementById('detailLocationsList');
        const cards = detailContainer.children;
        
        for (let card of cards) {
            const categoryText = card.querySelector('p').textContent;
            const categoryNames = {
                kantor: 'Kantor Desa',
                sekolah: 'Sekolah',
                posyandu: 'Posyandu',
                masjid: 'Masjid',
                jembatan: 'Jembatan'
            };
            
            if (categoryText === (categoryNames[category] || category)) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        }
    }

    filterDetailLocations(query) {
        const detailContainer = document.getElementById('detailLocationsList');
        const cards = detailContainer.children;
        const searchTerm = query.toLowerCase();
        
        for (let card of cards) {
            const name = card.querySelector('h4').textContent.toLowerCase();
            const category = card.querySelector('p').textContent.toLowerCase();
            const description = card.querySelector('p:last-of-type') ? card.querySelector('p:last-of-type').textContent.toLowerCase() : '';
            
            if (name.includes(searchTerm) || category.includes(searchTerm) || description.includes(searchTerm)) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        }
    }

    focusOnLocation(lat, lng, name) {
        this.map.setView([lat, lng], 16);
        
        // Find and open popup for this location
        Object.values(this.layers).forEach(layer => {
            layer.eachLayer(marker => {
                if (marker.getLatLng && marker.getLatLng().lat === lat && marker.getLatLng().lng === lng) {
                    marker.openPopup();
                }
            });
        });
    }

    focusOnLocationAndClose(lat, lng, name) {
        this.focusOnLocation(lat, lng, name);
        this.hideDetailModal();
    }

    editLocationFromDetail(markerId) {
        // Find the marker object
        let targetMarker = null;
        Object.values(this.layers).forEach(layer => {
            layer.eachLayer(marker => {
                if (marker.options && marker.options.markerId === markerId) {
                    targetMarker = marker;
                }
            });
        });
        
        if (targetMarker) {
            this.hideDetailModal();
            this.showLocationModal(null, targetMarker);
        }
    }

    // Notification system
    showNotification(message, type = 'info') {
        const notification = document.getElementById('notification');
        const icon = document.getElementById('notificationIcon');
        const text = document.getElementById('notificationText');
        
        // Set icon and color based on type
        let iconName = 'info';
        let colorClass = 'text-blue-600';
        
        switch(type) {
            case 'success':
                iconName = 'check-circle';
                colorClass = 'text-green-600';
                break;
            case 'error':
                iconName = 'x-circle';
                colorClass = 'text-red-600';
                break;
            case 'warning':
                iconName = 'alert-triangle';
                colorClass = 'text-yellow-600';
                break;
        }
        
        icon.innerHTML = `<i data-lucide="${iconName}" class="h-4 w-4 ${colorClass}"></i>`;
        text.textContent = message;
        text.className = `text-sm font-medium ${colorClass}`;
        
        // Show notification
        notification.classList.remove('hidden');
        lucide.createIcons();
        
        // Auto hide after 3 seconds
        setTimeout(() => {
            notification.classList.add('hidden');
        }, 3000);
    }

    // Clear all data function (for debugging)
    clearAllData() {
        if (confirm('Apakah Anda yakin ingin menghapus semua data? Tindakan ini tidak dapat dibatalkan.')) {
            // Clear localStorage
            localStorage.removeItem('geodesa-jepara-data');
            
            // Clear in-memory data
            this.data = { markers: {} };
            
            // Clear all layers completely
            Object.values(this.layers).forEach(layer => {
                layer.clearLayers();
            });
            
            // Add fresh sample data and boundary data
            this.addSampleData();
            this.addBoundaryData();
            this.saveData();
            
            // Update UI
            this.updateStatistics();
            
            this.showNotification('Semua data berhasil dihapus dan direset!', 'success');
        }
    }

    // Function to remove duplicates (for fixing existing issues)
    removeDuplicates() {
        if (confirm('Apakah Anda ingin menghapus duplikat data? Ini akan membersihkan data yang sama.')) {
            const uniqueMarkers = {};
            const seenLocations = new Set();
            
            // Find unique markers based on name and coordinates
            Object.keys(this.data.markers).forEach(markerId => {
                const marker = this.data.markers[markerId];
                const locationKey = `${marker.name}_${marker.lat}_${marker.lng}_${marker.category}`;
                
                if (!seenLocations.has(locationKey)) {
                    seenLocations.add(locationKey);
                    uniqueMarkers[markerId] = marker;
                }
            });
            
            // Update data with unique markers only
            this.data.markers = uniqueMarkers;
            this.saveData();
            
            // Reload the map
            this.loadExistingData();
            this.updateStatistics();
            
            const removedCount = Object.keys(this.data.markers).length - Object.keys(uniqueMarkers).length;
            this.showNotification(`Duplikat berhasil dihapus! ${removedCount} duplikat ditemukan.`, 'success');
        }
    }
}

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new GeoDesaApp();
});