// إعداد الستايل الهجين (Satellite + Labels)
const STYLE = {
    version: 8,
    sources: {
        'satellite': {
            type: 'raster',
            tiles: ['https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
            tileSize: 256,
            attribution: 'Esri, Maxar'
        },
        'labels': {
            type: 'raster',
            tiles: ['https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}'],
            tileSize: 256
        }
    },
    layers: [
        { id: 'satellite-layer', type: 'raster', source: 'satellite' },
        { id: 'labels-layer', type: 'raster', source: 'labels', minzoom: 2 }
    ]
};

// تهيئة الخريطة بظام Globe المنفوخ
const map = new maplibregl.Map({
    container: 'map',
    style: STYLE,
    center: [0, 20],
    zoom: 1.5, // عرض الكرة الأرضية من الفضاء
    projection: 'globe', // أهم خاصية لجعلها كرة
    antialias: true
});

// إضافة النجوم في الخلفية لمحاكاة الفضاء
map.on('style.load', () => {
    map.setPaintProperty('background', 'background-color', '#000814');
});

// وظائف الأزرار
document.getElementById('btn-home').addEventListener('click', () => {
    map.flyTo({ center: [0, 20], zoom: 1.5, pitch: 0, bearing: 0 });
});

document.getElementById('btn-3d').addEventListener('click', () => {
    const currentPitch = map.getPitch();
    map.easeTo({ pitch: currentPitch === 0 ? 60 : 0 });
});

document.getElementById('btn-location').addEventListener('click', () => {
    navigator.geolocation.getCurrentPosition(pos => {
        map.flyTo({
            center: [pos.coords.longitude, pos.coords.latitude],
            zoom: 14,
            essential: true
        });
    });
});

// البحث (محاكاة بسيطة)
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');

async function doSearch() {
    const query = searchInput.value;
    if (!query) return;

    try {
        const response = await fetch(`https://nominatim.openstreetmap.org/search?q=${query}&format=json&limit=1`);
        const data = await response.json();
        if (data.length > 0) {
            const result = data[0];
            map.flyTo({
                center: [parseFloat(result.lon), parseFloat(result.lat)],
                zoom: 13,
                essential: true,
                speed: 1.2
            });
            document.getElementById('loc-title').textContent = result.display_name.split(',')[0];
            document.getElementById('loc-desc').textContent = result.display_name;
        }
    } catch (e) {
        console.error("Search error", e);
    }
}

searchBtn.addEventListener('click', doSearch);
searchInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') doSearch(); });

// تدوير الكرة الأرضية ببطء عند البدء
function rotateGlobe() {
    if (map.getZoom() < 3) {
        const center = map.getCenter();
        center.lng += 0.1;
        map.setCenter(center);
    }
    requestAnimationFrame(rotateGlobe);
}
rotateGlobe();
