// ====================================================
// OPTIONAL: Add your Google Maps Platform API key for 100% native Google Places data.
// Leave empty ('') to use the built-in multi-provider Worldwide Engine (ArcGIS + OSM + Photon) for free!
const GOOGLE_MAPS_API_KEY = '';
// ====================================================

function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
    }
}
refreshIcons();

async function fetchWithTimeout(url, options = {}, timeoutMs = 4500) {
    const controller = new AbortController();
    const externalSignal = options.signal;
    if (externalSignal) {
        if (externalSignal.aborted) controller.abort();
        else externalSignal.addEventListener('abort', () => controller.abort(), { once: true });
    }
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        return await fetch(url, { ...options, signal: controller.signal });
    } finally {
        clearTimeout(timer);
    }
}

// ----------------------------------------------------
// 1. LOCAL MUNICIPALITY & BARANGAY INDEX (ANTIQUE HUBS)
// ----------------------------------------------------
const antiqueMunicipalities = {
    "Anini-y": {
        name: "Anini-y", region: "south", capital: false,
        center: { lat: 10.4316, lng: 121.9269 },
        bounds: { minLat: 10.39, maxLat: 10.495, minLng: 121.91, maxLng: 121.98 },
        barangays: [{ id: "aniniy_poblacion", name: "Poblacion", lat: 10.4316, lng: 121.9269 }]
    },
    "Tobias Fornier": {
        name: "Tobias Fornier", region: "south", capital: false,
        center: { lat: 10.5174, lng: 121.9386 },
        bounds: { minLat: 10.49, maxLat: 10.61, minLng: 121.92, maxLng: 122.04 },
        barangays: [{ id: "tf_poblacionnorte", name: "Poblacion Norte", lat: 10.5174, lng: 121.9386 }]
    },
    "Hamtic": {
        name: "Hamtic", region: "south", capital: false,
        center: { lat: 10.7019, lng: 121.9826 },
        bounds: { minLat: 10.60, maxLat: 10.74, minLng: 121.94, maxLng: 122.07 },
        barangays: [{ id: "hamtic_poblacion1", name: "Poblacion 1", lat: 10.7019, lng: 121.9826 }]
    },
    "San Jose de Buenavista": {
        name: "San Jose de Buenavista", region: "capital", capital: true,
        center: { lat: 10.7448, lng: 121.9372 },
        bounds: { minLat: 10.73, maxLat: 10.82, minLng: 121.93, maxLng: 121.995 },
        barangays: [{ id: "sj_brgy1", name: "Barangay 1 (Poblacion)", lat: 10.7448, lng: 121.9372 }]
    },
    "Sibalom": {
        name: "Sibalom", region: "south", capital: false,
        center: { lat: 10.7885, lng: 122.0142 },
        bounds: { minLat: 10.73, maxLat: 10.87, minLng: 121.97, maxLng: 122.15 },
        barangays: [{ id: "sib_district1", name: "District I (Poblacion)", lat: 10.7885, lng: 122.0142 }]
    },
    "San Remigio": {
        name: "San Remigio", region: "south", capital: false,
        center: { lat: 10.8338, lng: 122.0888 },
        bounds: { minLat: 10.78, maxLat: 10.96, minLng: 122.04, maxLng: 122.24 },
        barangays: [{ id: "sanrem_poblacion", name: "Poblacion", lat: 10.8338, lng: 122.0888 }]
    },
    "Belison": {
        name: "Belison", region: "south", capital: false,
        center: { lat: 10.8418, lng: 121.9618 },
        bounds: { minLat: 10.815, maxLat: 10.875, minLng: 121.95, maxLng: 121.995 },
        barangays: [{ id: "belison_poblacion", name: "Poblacion", lat: 10.8418, lng: 121.9618 }]
    },
    "Patnongon": {
        name: "Patnongon", region: "central", capital: false,
        center: { lat: 10.9145, lng: 121.9928 },
        bounds: { minLat: 10.865, maxLat: 10.99, minLng: 121.96, maxLng: 122.10 },
        barangays: [{ id: "pat_poblacion", name: "Poblacion", lat: 10.9145, lng: 121.9928 }]
    },
    "Valderrama": {
        name: "Valderrama", region: "central", capital: false,
        center: { lat: 10.9988, lng: 122.1332 },
        bounds: { minLat: 10.93, maxLat: 11.12, minLng: 122.06, maxLng: 122.26 },
        barangays: [{ id: "val_takas", name: "Takas (Poblacion)", lat: 10.9988, lng: 122.1332 }]
    },
    "Bugasong": {
        name: "Bugasong", region: "central", capital: false,
        center: { lat: 11.0425, lng: 122.0632 },
        bounds: { minLat: 10.985, maxLat: 11.11, minLng: 122.02, maxLng: 122.18 },
        barangays: [{ id: "bug_centroilawod", name: "Centro Ilawod (Poblacion)", lat: 11.0425, lng: 122.0632 }]
    },
    "Laua-an": {
        name: "Laua-an", region: "central", capital: false,
        center: { lat: 11.1448, lng: 122.0438 },
        bounds: { minLat: 11.105, maxLat: 11.175, minLng: 122.02, maxLng: 122.18 },
        barangays: [{ id: "lau_poblacion", name: "Poblacion (Centro)", lat: 11.1448, lng: 122.0438 }]
    },
    "Barbaza": {
        name: "Barbaza", region: "central", capital: false,
        center: { lat: 11.1988, lng: 122.0388 },
        bounds: { minLat: 11.168, maxLat: 11.255, minLng: 122.02, maxLng: 122.18 },
        barangays: [{ id: "bar_poblacion", name: "Poblacion", lat: 11.1988, lng: 122.0388 }]
    },
    "Tibiao": {
        name: "Tibiao", region: "north", capital: false,
        center: { lat: 11.2915, lng: 122.0358 },
        bounds: { minLat: 11.25, maxLat: 11.355, minLng: 122.02, maxLng: 122.18 },
        barangays: [{ id: "tib_poblacion", name: "Poblacion", lat: 11.2915, lng: 122.0358 }]
    },
    "Culasi": {
        name: "Culasi", region: "north", capital: false,
        center: { lat: 11.4268, lng: 122.0572 },
        bounds: { minLat: 11.35, maxLat: 11.535, minLng: 121.65, maxLng: 122.18 },
        barangays: [{ id: "cul_poblacion", name: "Centro Poblacion", lat: 11.4268, lng: 122.0572 }]
    },
    "Sebaste": {
        name: "Sebaste", region: "north", capital: false,
        center: { lat: 11.5898, lng: 122.0932 },
        bounds: { minLat: 11.535, maxLat: 11.66, minLng: 122.06, maxLng: 122.16 },
        barangays: [{ id: "seb_poblacion", name: "Poblacion", lat: 11.5898, lng: 122.0932 }]
    },
    "Pandan": {
        name: "Pandan", region: "north", capital: false,
        center: { lat: 11.7195, lng: 122.0968 },
        bounds: { minLat: 11.66, maxLat: 11.775, minLng: 122.00, maxLng: 122.16 },
        barangays: [{ id: "pan_poblacion", name: "Centro Poblacion", lat: 11.7195, lng: 122.0968 }]
    },
    "Libertad": {
        name: "Libertad", region: "north", capital: false,
        center: { lat: 11.7692, lng: 121.9175 },
        bounds: { minLat: 11.73, maxLat: 11.83, minLng: 121.86, maxLng: 122.00 },
        barangays: [{ id: "lib_poblacion", name: "Centro Poblacion", lat: 11.7692, lng: 121.9175 }]
    },
    "Caluya": {
        name: "Caluya", region: "north", capital: false,
        center: { lat: 11.9065, lng: 121.5652 },
        bounds: { minLat: 11.80, maxLat: 12.15, minLng: 121.30, maxLng: 121.62 },
        barangays: [{ id: "cal_poblacion", name: "Poblacion", lat: 11.9065, lng: 121.5652 }]
    }
};

const REAL_GIS_CACHE_KEY = 'antique_gis_fast_v13';
const allLocations = {};
let searchCatalog = [];
let baseGraphCache = { land: null, boat: null };

function rebuildAllLocationsIndex() {
    Object.keys(allLocations).forEach(k => delete allLocations[k]);
    searchCatalog = [];
    baseGraphCache = { land: null, boat: null };

    Object.values(antiqueMunicipalities).forEach(muni => {
        muni.barangays.forEach((brgy, index) => {
            const locObj = {
                ...brgy,
                isMuniCenter: index === 0,
                muniName: muni.name,
                region: muni.region,
                capital: muni.capital,
                displayLabel: index === 0
                    ? `${muni.name} (${brgy.name}), Antique, Philippines`
                    : `${brgy.name}, ${muni.name}, Antique, Philippines`
            };
            allLocations[brgy.id] = locObj;

            searchCatalog.push({
                id: brgy.id,
                title: index === 0 ? muni.name : brgy.name,
                subtitle: index === 0 ? `Municipality • ${muni.barangays.length} places` : `${muni.name}, Antique`,
                searchKey: `${muni.name} ${brgy.name} ${muni.region}`.toLowerCase(),
                lat: brgy.lat,
                lng: brgy.lng,
                muniName: muni.name,
                isMuniCenter: index === 0
            });
        });
    });
}

function assignPointToMunicipality(lat, lng) {
    const candidates = Object.values(antiqueMunicipalities).filter(m =>
        lat >= m.bounds.minLat && lat <= m.bounds.maxLat &&
        lng >= m.bounds.minLng && lng <= m.bounds.maxLng
    );
    const pool = candidates.length > 0 ? candidates : Object.values(antiqueMunicipalities);

    let closest = null;
    let minKm = Infinity;
    pool.forEach(m => {
        const dKm = getHaversineDistanceKm({ lat, lng }, m.center);
        if (dKm < minKm) {
            minKm = dKm;
            closest = m;
        }
    });

    if (minKm > 38 && closest.name !== "Caluya" && closest.name !== "Culasi") return null;
    return closest;
}

function mergeOverpassElements(elements) {
    const seenPlaceKeys = new Set();

    elements.forEach(el => {
        const tags = el.tags || {};
        const lat = el.lat !== undefined ? el.lat : el.center?.lat;
        const lng = el.lon !== undefined ? el.lon : el.center?.lon;
        if (lat === undefined || lng === undefined) return;

        const muni = assignPointToMunicipality(lat, lng);
        if (!muni) return;

        const rawName = (tags.name || "").trim();
        if (!rawName) return;

        const cleanLower = rawName.toLowerCase().replace(/^barangay\s+/i, '').trim();
        if (Object.keys(antiqueMunicipalities).some(m => m.toLowerCase() === cleanLower)) return;

        if (tags.place) {
            const dedupKey = `${muni.name}::${cleanLower}`;
            if (seenPlaceKeys.has(dedupKey)) return;
            seenPlaceKeys.add(dedupKey);

            if (getHaversineDistanceKm({ lat, lng }, muni.center) < 0.08) return;
            const exists = muni.barangays.some(b => b.name.toLowerCase() === rawName.toLowerCase());
            if (!exists) {
                const id = `${muni.name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_${cleanLower.replace(/[^a-z0-9]+/g, '_')}_${el.id}`;
                muni.barangays.push({
                    id,
                    name: rawName,
                    lat: Number(lat.toFixed(6)),
                    lng: Number(lng.toFixed(6))
                });
            }
        }
    });

    rebuildAllLocationsIndex();
}

async function syncRealAntiqueBarangays() {
    rebuildAllLocationsIndex();
    const cached = localStorage.getItem(REAL_GIS_CACHE_KEY);
    if (cached) {
        try {
            const parsed = JSON.parse(cached);
            if (parsed && parsed.municipalities && Object.keys(parsed.municipalities).length === 18) {
                Object.keys(parsed.municipalities).forEach(muniName => {
                    if (antiqueMunicipalities[muniName] && parsed.municipalities[muniName].length > 0) {
                        antiqueMunicipalities[muniName].barangays = parsed.municipalities[muniName];
                    }
                });
                rebuildAllLocationsIndex();
                renderMunicipalityMarkers();
                return;
            }
        } catch (e) {}
    }

    const overpassQuery = `
        [out:json][timeout:8];
        node["place"~"village|suburb|quarter"](10.39,121.30,12.15,122.26);
        out tags;
    `;

    try {
        const response = await fetchWithTimeout("https://overpass-api.de/api/interpreter", {
            method: "POST",
            body: "data=" + encodeURIComponent(overpassQuery)
        }, 7000);
        if (!response.ok) return;
        const data = await response.json();
        if (!data || !data.elements) return;

        mergeOverpassElements(data.elements);

        const muniPayload = {};
        Object.values(antiqueMunicipalities).forEach(muni => {
            const head = muni.barangays[0];
            const rest = muni.barangays.slice(1).sort((a, b) => a.name.localeCompare(b.name));
            muni.barangays = [head, ...rest];
            muniPayload[muni.name] = muni.barangays;
        });

        renderMunicipalityMarkers();

        try {
            localStorage.setItem(REAL_GIS_CACHE_KEY, JSON.stringify({
                municipalities: muniPayload
            }));
        } catch (storageErr) {}
    } catch (err) {}
}

// ----------------------------------------------------
// 2. WORLDWIDE MULTI-SOURCE PLACE & POI RESOLVER
//    (Google Places if key set + ArcGIS World + Overpass + Nominatim + Photon)
// ----------------------------------------------------
const reverseGeoCache = new Map();

function cleanPlacePart(value) {
    if (!value || typeof value !== 'string') return '';
    return value.trim();
}

function findNearestKnownBarangay(lat, lng, maxKm = 1.2) {
    let best = null;
    let bestKm = Infinity;
    Object.values(allLocations).forEach(loc => {
        if (loc.isMuniCenter) return;
        const d = getHaversineDistanceKm({ lat, lng }, loc);
        if (d < bestKm && d <= maxKm) {
            bestKm = d;
            best = loc;
        }
    });
    return best;
}

function buildFullHierarchyLabel({ exactPlace, street, barangay, town, province, country }) {
    const orderedParts = [];
    const seen = new Set();

    const addUnique = (val) => {
        const clean = cleanPlacePart(val);
        if (!clean) return;
        const norm = clean.toLowerCase();
        for (const existing of seen) {
            if (existing === norm || existing.includes(norm)) return;
        }
        seen.add(norm);
        orderedParts.push(clean);
    };

    addUnique(exactPlace);
    addUnique(street);
    addUnique(barangay);
    addUnique(town);
    addUnique(province);
    addUnique(country);

    return orderedParts.join(', ');
}

async function resolveActualPlaceName(lat, lng, fallbackMuni) {
    const cacheKey = `${lat.toFixed(5)},${lng.toFixed(5)}`;
    if (reverseGeoCache.has(cacheKey)) {
        return reverseGeoCache.get(cacheKey);
    }

    const nearestBrgy = findNearestKnownBarangay(lat, lng, 1.2);
    const localBrgyName = nearestBrgy ? nearestBrgy.name : '';
    const defaultTown = cleanPlacePart(fallbackMuni);

    // 1. ArcGIS World Reverse Geocoder (Global commercial POI & address coverage, free for client lookups)
    const arcgisTask = (async () => {
        const url = `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/reverseGeocode?f=json&location=${encodeURIComponent(lng)},${encodeURIComponent(lat)}&featureTypes=POI,PointAddress,StreetAddress,StreetName,Locality`;
        const res = await fetchWithTimeout(url, {}, 3500);
        if (!res.ok) return null;
        const data = await res.json();
        const a = data?.address;
        if (!a) return null;

        const isPoi = a.Addr_type === 'POI' || a.Type;
        const poi = isPoi ? cleanPlacePart(a.PlaceName || a.ShortLabel || a.Match_addr?.split(',')[0]) : '';
        const road = cleanPlacePart(a.Address || a.Street);
        const brgy = cleanPlacePart(a.Neighborhood || a.District);
        const town = cleanPlacePart(a.City || a.Subregion);
        const province = cleanPlacePart(a.Region);
        const country = cleanPlacePart(a.CntryName || a.CountryCode);
        return { poi, road, brgy, town, province, country, category: cleanPlacePart(a.Type) };
    })().catch(() => null);

    // 2. Overpass 110m radius for any named store/brand/building/amenity/road
    const overpassTask = (async () => {
        const q = `[out:json][timeout:3];(nwr(around:110,${lat},${lng})["name"~"."];way(around:70,${lat},${lng})["highway"]["name"];);out center tags 12;`;
        const res = await fetchWithTimeout("https://overpass-api.de/api/interpreter", {
            method: "POST",
            body: "data=" + encodeURIComponent(q)
        }, 3500);
        if (!res.ok) return null;
        const data = await res.json();
        const elements = data?.elements || [];

        let bestPoi = '';
        let bestPoiDist = Infinity;
        let bestRoad = '';

        for (const el of elements) {
            const tags = el.tags || {};
            const name = cleanPlacePart(tags.name || tags.brand || tags.operator);
            if (!name || tags.place || tags.boundary) continue;

            const elLat = el.lat !== undefined ? el.lat : el.center?.lat;
            const elLng = el.lon !== undefined ? el.lon : el.center?.lon;
            const dKm = (elLat !== undefined && elLng !== undefined)
                ? getHaversineDistanceKm({ lat, lng }, { lat: elLat, lng: elLng })
                : 0.05;

            if (tags.highway) {
                if (!bestRoad) bestRoad = name;
            } else {
                if (dKm < bestPoiDist) {
                    bestPoiDist = dKm;
                    bestPoi = name;
                }
            }
        }
        return { poi: bestPoi, road: bestRoad };
    })().catch(() => null);

    // 3. Nominatim Global Reverse Geocoder
    const nominatimTask = (async () => {
        const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}&zoom=18&addressdetails=1`;
        const res = await fetchWithTimeout(url, { headers: { 'Accept': 'application/json' } }, 3500);
        if (!res.ok) return null;
        const data = await res.json();
        const addr = data?.address || {};
        const poi = cleanPlacePart(data.name)
            || cleanPlacePart(addr.amenity)
            || cleanPlacePart(addr.shop)
            || cleanPlacePart(addr.building)
            || cleanPlacePart(addr.tourism)
            || cleanPlacePart(addr.office);
        const road = cleanPlacePart(addr.road) || cleanPlacePart(addr.pedestrian) || cleanPlacePart(addr.footway);
        const brgy = cleanPlacePart(addr.quarter)
            || cleanPlacePart(addr.suburb)
            || cleanPlacePart(addr.village)
            || cleanPlacePart(addr.neighbourhood)
            || cleanPlacePart(addr.hamlet);
        const town = cleanPlacePart(addr.city) || cleanPlacePart(addr.town) || cleanPlacePart(addr.municipality) || cleanPlacePart(addr.county);
        const province = cleanPlacePart(addr.province) || cleanPlacePart(addr.state);
        const country = cleanPlacePart(addr.country);
        return { poi, road, brgy, town, province, country };
    })().catch(() => null);

    // 4. Photon Komoot Global Geocoder
    const photonTask = (async () => {
        const url = `https://photon.komoot.io/reverse?lon=${encodeURIComponent(lng)}&lat=${encodeURIComponent(lat)}`;
        const res = await fetchWithTimeout(url, { headers: { 'Accept': 'application/json' } }, 3200);
        if (!res.ok) return null;
        const data = await res.json();
        const props = data?.features?.[0]?.properties;
        if (!props) return null;
        return {
            poi: cleanPlacePart(props.name),
            road: cleanPlacePart(props.street),
            brgy: cleanPlacePart(props.district) || cleanPlacePart(props.suburb) || cleanPlacePart(props.locality),
            town: cleanPlacePart(props.city) || cleanPlacePart(props.town) || cleanPlacePart(props.municipality),
            province: cleanPlacePart(props.state) || cleanPlacePart(props.county),
            country: cleanPlacePart(props.country)
        };
    })().catch(() => null);

    const [arcData, opData, nomData, phoData] = await Promise.all([arcgisTask, overpassTask, nominatimTask, photonTask]);

    const exactPlace = opData?.poi || arcData?.poi || nomData?.poi || phoData?.poi || '';
    const street = opData?.road || arcData?.road || nomData?.road || phoData?.road || '';
    const barangay = nomData?.brgy || phoData?.brgy || arcData?.brgy || localBrgyName || '';
    const town = nomData?.town || arcData?.town || phoData?.town || defaultTown || '';
    const province = nomData?.province || arcData?.province || phoData?.province || (defaultTown ? 'Antique' : '');
    const country = nomData?.country || phoData?.country || arcData?.country || '';

    const fullResolved = buildFullHierarchyLabel({
        exactPlace,
        street,
        barangay,
        town,
        province,
        country
    }) || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;

    const resultObj = {
        fullLabel: fullResolved,
        shortTitle: exactPlace || street || barangay || town || fullResolved,
        subtitle: buildFullHierarchyLabel({ street, barangay, town, province, country }) || 'Map Location',
        category: arcData?.category || (exactPlace ? 'Place' : 'Location'),
        lat,
        lng
    };

    reverseGeoCache.set(cacheKey, resultObj);
    return resultObj;
}

// ----------------------------------------------------
// 3. LIVE MAP POI LAYER (CLICKS & LABELS LIKE GOOGLE MAPS)
// ----------------------------------------------------
let livePoiLayerGroup;
let poiFetchTimer = null;
const loadedPoiIds = new Set();

function scheduleLivePoiScan() {
    if (!map || !livePoiLayerGroup) return;
    clearTimeout(poiFetchTimer);
    if (map.getZoom() < 15) {
        livePoiLayerGroup.clearLayers();
        loadedPoiIds.clear();
        return;
    }
    poiFetchTimer = setTimeout(fetchVisibleWorldPois, 450);
}

async function fetchVisibleWorldPois() {
    if (!map || map.getZoom() < 15) return;
    const b = map.getBounds();
    const s = b.getSouth().toFixed(4);
    const w = b.getWest().toFixed(4);
    const n = b.getNorth().toFixed(4);
    const e = b.getEast().toFixed(4);

    const q = `
        [out:json][timeout:5];
        (
          node["name"]["shop"](${s},${w},${n},${e});
          node["name"]["amenity"~"restaurant|cafe|fast_food|bank|atm|pharmacy|hospital|clinic|school|college|university|fuel|marketplace|townhall|police|bus_station"](${s},${w},${n},${e});
          way["name"]["shop"](${s},${w},${n},${e});
          way["name"]["amenity"~"restaurant|cafe|fast_food|bank|pharmacy|hospital|school|marketplace|townhall"](${s},${w},${n},${e});
        );
        out center tags 80;
    `;

    try {
        const res = await fetchWithTimeout("https://overpass-api.de/api/interpreter", {
            method: "POST",
            body: "data=" + encodeURIComponent(q)
        }, 5000);
        if (!res.ok) return;
        const data = await res.json();
        const elements = data?.elements || [];

        elements.forEach(el => {
            const uid = `${el.type}_${el.id}`;
            if (loadedPoiIds.has(uid)) return;

            const tags = el.tags || {};
            const name = cleanPlacePart(tags.name);
            const lat = el.lat !== undefined ? el.lat : el.center?.lat;
            const lng = el.lon !== undefined ? el.lon : el.center?.lon;
            if (!name || lat === undefined || lng === undefined) return;

            loadedPoiIds.add(uid);
            const cat = capitalize((tags.shop || tags.amenity || 'Place').replace(/_/g, ' '));
            const muni = assignPointToMunicipality(lat, lng);
            const townName = muni ? muni.name : '';

            const poiMarker = L.marker([lat, lng], {
                icon: createPinIcon('#f97316', 10, name, 'poi'),
                title: `${name} (${cat}) — Click to select`,
                riseOnHover: true
            });

            poiMarker.on('click', (ev) => {
                L.DomEvent.stopPropagation(ev);
                const poiNode = {
                    id: uid,
                    name,
                    displayLabel: townName ? `${name}, ${townName}` : name,
                    muniName: townName || 'World',
                    lat: Number(lat.toFixed(6)),
                    lng: Number(lng.toFixed(6)),
                    isCustom: true
                };
                selectLocationAndEnrich(poiNode, true);
            });

            livePoiLayerGroup.addLayer(poiMarker);
        });
    } catch (err) {}
}

// ----------------------------------------------------
// 4. HAVERSINE + GRAPH + DIJKSTRA
// ----------------------------------------------------
function getHaversineDistanceKm(locA, locB) {
    const R = 6371;
    const dLat = (locB.lat - locA.lat) * Math.PI / 180;
    const dLng = (locB.lng - locA.lng) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(locA.lat * Math.PI / 180) * Math.cos(locB.lat * Math.PI / 180) *
              Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function getBaseAntiqueGraph(isBoatMode = false) {
    const modeKey = isBoatMode ? 'boat' : 'land';
    if (baseGraphCache[modeKey]) return baseGraphCache[modeKey];

    const graph = {};
    const nodes = Object.values(allLocations);
    nodes.forEach(n => { graph[n.id] = []; });

    function addEdge(idA, idB, weight) {
        if (idA === idB || weight <= 0) return;
        if (!graph[idA].some(e => e.to === idB)) {
            graph[idA].push({ to: idB, weight });
            graph[idB].push({ to: idA, weight });
        }
    }

    Object.values(antiqueMunicipalities).forEach(muni => {
        const brgys = muni.barangays;
        for (let i = 0; i < brgys.length; i++) {
            for (let j = i + 1; j < brgys.length; j++) {
                const a = allLocations[brgys[i].id];
                const b = allLocations[brgys[j].id];
                if (!a || !b) continue;
                const dist = getHaversineDistanceKm(a, b);
                if (dist <= 12 || i === 0 || j === 0) {
                    const roadFactor = isBoatMode ? 1.05 : 1.18;
                    addEdge(a.id, b.id, Number((dist * roadFactor).toFixed(4)));
                }
            }
        }
    });

    nodes.forEach(src => {
        const candidates = nodes
            .filter(dst => dst.id !== src.id)
            .map(dst => {
                const rawKm = getHaversineDistanceKm(src, dst);
                const isSea = src.muniName === "Caluya" || dst.muniName === "Caluya";
                const factor = isBoatMode ? 1.06 : (isSea ? 1.45 : 1.22);
                return { dst, weight: rawKm * factor, rawKm };
            })
            .sort((a, b) => a.weight - b.weight);

        let added = 0;
        for (const item of candidates) {
            if (item.rawKm <= 45 || added < 3) {
                addEdge(src.id, item.dst.id, Number(item.weight.toFixed(4)));
                added++;
                if (added >= 5) break;
            }
        }
    });

    baseGraphCache[modeKey] = graph;
    return graph;
}

function buildAntiqueGraph(extraNodes = [], isBoatMode = false) {
    const base = getBaseAntiqueGraph(isBoatMode);
    if (extraNodes.length === 0) return base;

    const graph = {};
    for (const id in base) {
        graph[id] = base[id].slice();
    }

    const allNodes = [...Object.values(allLocations), ...extraNodes];
    extraNodes.forEach(src => {
        graph[src.id] = [];
        const nearest = allNodes
            .filter(dst => dst.id !== src.id)
            .map(dst => {
                const rawKm = getHaversineDistanceKm(src, dst);
                const isSea = src.muniName === "Caluya" || dst.muniName === "Caluya";
                const factor = isBoatMode ? 1.06 : (isSea ? 1.45 : 1.22);
                return { dst, weight: Number((rawKm * factor).toFixed(4)) };
            })
            .sort((a, b) => a.weight - b.weight)
            .slice(0, 5);

        nearest.forEach(({ dst, weight }) => {
            if (weight <= 0) return;
            graph[src.id].push({ to: dst.id, weight });
            if (graph[dst.id]) graph[dst.id].push({ to: src.id, weight });
        });
    });

    return graph;
}

function dijkstraShortestPath(graph, startId, endId) {
    if (!graph[startId] || !graph[endId]) {
        return { pathIds: [], totalDistanceKm: Infinity, visitedCount: 0 };
    }

    const dist = {};
    const prev = {};
    const visited = new Set();

    Object.keys(graph).forEach(id => {
        dist[id] = Infinity;
        prev[id] = null;
    });
    dist[startId] = 0;

    while (visited.size < Object.keys(graph).length) {
        let currentId = null;
        let smallestDist = Infinity;

        for (const nodeId in dist) {
            if (!visited.has(nodeId) && dist[nodeId] < smallestDist) {
                smallestDist = dist[nodeId];
                currentId = nodeId;
            }
        }

        if (currentId === null || smallestDist === Infinity) break;
        if (currentId === endId) break;

        visited.add(currentId);

        for (const edge of graph[currentId]) {
            if (visited.has(edge.to)) continue;
            const candidateDist = dist[currentId] + edge.weight;
            if (candidateDist < dist[edge.to]) {
                dist[edge.to] = candidateDist;
                prev[edge.to] = currentId;
            }
        }
    }

    if (dist[endId] === Infinity) {
        return { pathIds: [], totalDistanceKm: Infinity, visitedCount: visited.size };
    }

    const pathIds = [];
    let step = endId;
    while (step !== null) {
        pathIds.unshift(step);
        step = prev[step];
    }

    return {
        pathIds,
        totalDistanceKm: dist[endId],
        visitedCount: visited.size
    };
}

// ----------------------------------------------------
// 5. TRANSPORT MODES
// ----------------------------------------------------
let currentTransportMode = 'car';

const transportConfigs = {
    car:  { label: 'Car',  speedKmh: 55, osrmProfile: 'driving', color: '#1a73e8' },
    van:  { label: 'Van',  speedKmh: 50, osrmProfile: 'driving', color: '#0284c7' },
    bus:  { label: 'Bus',  speedKmh: 40, osrmProfile: 'driving', color: '#7c3aed' },
    bike: { label: 'Bike', speedKmh: 35, osrmProfile: 'cycling', color: '#059669' },
    run:  { label: 'Run',  speedKmh: 10, osrmProfile: 'foot',    color: '#ea580c' },
    walk: { label: 'Walk', speedKmh: 5,  osrmProfile: 'foot',    color: '#d97706' },
    boat: { label: 'Boat', speedKmh: 28, osrmProfile: 'marine',  color: '#0891b2' }
};

function setMode(mode) {
    if (!transportConfigs[mode]) return;
    currentTransportMode = mode;

    Object.keys(transportConfigs).forEach(m => {
        const btn = document.getElementById(`btn-${m}`);
        if (btn) btn.classList.toggle('active', m === mode);
    });

    const cfg = transportConfigs[mode];
    document.getElementById('speed-badge').innerText = `${cfg.label} • ${cfg.speedKmh} km/h`;

    if (selectedOrigin && selectedDest) {
        calculateRoute();
    }
}

// ----------------------------------------------------
// 6. MAP INITIALIZATION & GOOGLE-STYLE PLACE POPUP CARD
// ----------------------------------------------------
let map;
let activeTileLayer;
let muniMarkersGroup;
let activeRouteLayerGroup;
let activeRoutePolylineRef = null;
let exploreMarkerRef = null;
let startMarkerRef = null;
let endMarkerRef = null;
let isDarkMode = false;
let isSatelliteMode = false;

let selectedOrigin = null;
let selectedDest = null;

const googleRoadmapTiles = 'https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}';
const googleHybridTiles  = 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}';

function applyResolvedPlaceNameToUI(role, node, realPlaceName) {
    node.name = realPlaceName;
    node.displayLabel = realPlaceName;

    if (role === 'origin' && selectedOrigin?.id === node.id) {
        document.getElementById('origin-input').value = realPlaceName;
        if (startMarkerRef) startMarkerRef.setTooltipContent(`Start: ${realPlaceName}`);
        const firstStepEl = document.querySelector('#directions-list > div:first-child .step-label-text');
        if (firstStepEl) firstStepEl.innerText = `Depart from ${realPlaceName}`;
    } else if (role === 'dest' && selectedDest?.id === node.id) {
        document.getElementById('dest-input').value = realPlaceName;
        if (endMarkerRef) endMarkerRef.setTooltipContent(`Destination: ${realPlaceName}`);
        const lastStepEl = document.querySelector('#directions-list > div:last-child .step-label-text');
        if (lastStepEl) lastStepEl.innerText = `Arrive at ${realPlaceName}`;
    }
}

function showGoogleStylePlaceCard(locObj, infoObj) {
    if (!map) return;
    if (exploreMarkerRef) map.removeLayer(exploreMarkerRef);

    const enrichedNode = {
        ...locObj,
        name: infoObj.fullLabel || locObj.displayLabel || locObj.name,
        displayLabel: infoObj.fullLabel || locObj.displayLabel || locObj.name
    };
    const encodedLoc = encodeURIComponent(JSON.stringify(enrichedNode));

    exploreMarkerRef = L.marker([locObj.lat, locObj.lng])
        .addTo(map)
        .bindPopup(`
            <div class="p-1.5 min-w-[215px] max-w-[270px] text-xs">
                <div class="flex items-center justify-between gap-2 mb-1">
                    <span class="px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-600 dark:text-blue-400 font-extrabold text-[9px] uppercase">${escapeHtml(infoObj.category || 'Place')}</span>
                    <span class="text-[10px] text-slate-400 font-mono">${locObj.lat.toFixed(5)}, ${locObj.lng.toFixed(5)}</span>
                </div>
                <div class="font-extrabold text-sm text-slate-900 dark:text-white leading-snug mb-0.5">${escapeHtml(infoObj.shortTitle || enrichedNode.displayLabel)}</div>
                <div class="text-[11px] text-slate-500 dark:text-slate-300 leading-snug mb-2.5">${escapeHtml(infoObj.fullLabel || enrichedNode.displayLabel)}</div>
                <div class="flex gap-1.5">
                    <button onclick="setExploredAs('origin', '${encodedLoc}')" class="flex-1 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] transition-colors">Set Start</button>
                    <button onclick="setExploredAs('dest', '${encodedLoc}')" class="flex-1 px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-[11px] transition-colors">Set Destination</button>
                </div>
            </div>
        `)
        .openPopup();
}

async function selectLocationAndEnrich(baseNode, openInfoPopup = false) {
    const nodeCopy = { ...baseNode };
    const assignedRole = handleLocationSelection(nodeCopy);
    if (!assignedRole) return;

    const fallbackMuni = nodeCopy.muniName && !['Custom', 'World', 'GPS Location'].includes(nodeCopy.muniName)
        ? nodeCopy.muniName
        : '';

    const resolvedInfo = await resolveActualPlaceName(nodeCopy.lat, nodeCopy.lng, fallbackMuni);

    let finalLabel = resolvedInfo.fullLabel;
    if (!nodeCopy.isCustom && nodeCopy.displayLabel) {
        const existingParts = nodeCopy.displayLabel.split(',').map(s => s.trim());
        const resolvedParts = resolvedInfo.fullLabel.split(',').map(s => s.trim());
        const merged = [];
        [...resolvedParts, ...existingParts].forEach(part => {
            if (part && !merged.some(m => m.toLowerCase() === part.toLowerCase() || m.toLowerCase().includes(part.toLowerCase()))) {
                merged.push(part);
            }
        });
        finalLabel = merged.join(', ');
    }

    applyResolvedPlaceNameToUI(assignedRole, nodeCopy, finalLabel);
    if (openInfoPopup) {
        showGoogleStylePlaceCard(nodeCopy, { ...resolvedInfo, fullLabel: finalLabel });
    }
}

function initMap() {
    map = L.map('map', {
        center: [10.7465, 121.9415],
        zoom: 15,
        zoomControl: false
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    activeTileLayer = L.tileLayer(googleRoadmapTiles, {
        attribution: '&copy; Google Maps | Worldwide Interactive Route Finder',
        maxZoom: 20
    }).addTo(map);

    muniMarkersGroup = L.layerGroup().addTo(map);
    livePoiLayerGroup = L.layerGroup().addTo(map);
    activeRouteLayerGroup = L.layerGroup().addTo(map);

    map.on('zoomend moveend', () => {
        updateLabelVisibility();
        updateAutoZoomOutButton();
        scheduleLivePoiScan();
    });
    updateLabelVisibility();
    updateAutoZoomOutButton();
    scheduleLivePoiScan();

    map.on('click', async (e) => {
        const { lat, lng } = e.latlng;
        const nearestMuni = assignPointToMunicipality(lat, lng);
        const muniName = nearestMuni ? nearestMuni.name : "";
        const nearestBrgy = findNearestKnownBarangay(lat, lng, 1.2);
        const instantLabel = buildFullHierarchyLabel({
            barangay: nearestBrgy ? nearestBrgy.name : '',
            town: muniName,
            province: muniName ? 'Antique' : ''
        }) || "Finding exact place...";

        const clickedNode = {
            id: `place_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
            name: instantLabel,
            displayLabel: instantLabel,
            muniName: muniName || "World",
            lat: Number(lat.toFixed(6)),
            lng: Number(lng.toFixed(6)),
            isCustom: true
        };

        await selectLocationAndEnrich(clickedNode, true);
    });
}

function updateAutoZoomOutButton() {
    if (!map) return;
    const btn = document.getElementById('auto-zoom-out-btn');
    const label = document.getElementById('auto-zoom-out-label');
    if (!btn) return;

    const currentZoom = map.getZoom();
    if (currentZoom > 11) {
        btn.classList.remove('hidden');
        if (label) {
            label.innerText = activeRoutePolylineRef ? 'Zoom Out to Full Route' : 'Auto Zoom Out';
        }
    } else {
        btn.classList.add('hidden');
    }
}

function autoZoomOut() {
    if (!map) return;
    if (activeRoutePolylineRef) {
        map.fitBounds(activeRoutePolylineRef.getBounds(), { padding: [70, 70], maxZoom: 12 });
    } else {
        map.flyTo([11.1500, 122.0200], 9, { duration: 0.7 });
    }
}

function updateLabelVisibility() {
    if (!map) return;
    const zoom = map.getZoom();
    const mapContainer = document.getElementById('map');
    mapContainer.classList.toggle('show-muni-labels', zoom >= 9);
    mapContainer.classList.toggle('show-brgy-labels', zoom >= 13);
    mapContainer.classList.toggle('show-poi-labels', zoom >= 15);
}

function createPinIcon(color, size, labelText, labelType = 'muni') {
    const labelClass = labelType === 'muni'
        ? 'gis-muni-label'
        : labelType === 'poi'
        ? 'gis-poi-label'
        : 'gis-brgy-label';

    return L.divIcon({
        className: 'custom-gis-pin-wrapper',
        html: `
            <div class="gis-pin-container" title="Click '${escapeHtml(labelText)}' to select">
                <div class="gis-pin-dot" style="background:${color};"></div>
                <span class="${labelClass}">${escapeHtml(labelText)}</span>
            </div>
        `,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2]
    });
}

function renderMunicipalityMarkers() {
    if (!muniMarkersGroup) return;
    muniMarkersGroup.clearLayers();

    Object.values(antiqueMunicipalities).forEach(muni => {
        const mainBrgy = muni.barangays[0];
        const markerColor = muni.capital ? "#f59e0b" : "#0284c7";
        const size = muni.capital ? 15 : 12;

        const marker = L.marker([mainBrgy.lat, mainBrgy.lng], {
            icon: createPinIcon(markerColor, size, muni.name, 'muni'),
            title: `${muni.name}, Antique — Click name or pin to select`,
            riseOnHover: true
        });

        marker.on('click', (e) => {
            L.DomEvent.stopPropagation(e);
            selectLocationAndEnrich(allLocations[mainBrgy.id], true);
        });

        muniMarkersGroup.addLayer(marker);

        muni.barangays.slice(1).forEach(subBrgy => {
            const subMarker = L.marker([subBrgy.lat, subBrgy.lng], {
                icon: createPinIcon("#10b981", 9, subBrgy.name, 'brgy'),
                title: `${subBrgy.name}, ${muni.name}, Antique — Click name or pin to select`,
                riseOnHover: true
            });

            subMarker.on('click', (e) => {
                L.DomEvent.stopPropagation(e);
                selectLocationAndEnrich(allLocations[subBrgy.id], true);
            });

            muniMarkersGroup.addLayer(subMarker);
        });
    });
}

function handleLocationSelection(locNode) {
    if (!locNode) return null;

    if (!selectedOrigin || (selectedOrigin && selectedDest)) {
        selectedOrigin = locNode;
        selectedDest = null;
        activeRoutePolylineRef = null;

        document.getElementById('origin-input').value = locNode.displayLabel || locNode.name;
        document.getElementById('clear-origin-btn').classList.remove('hidden');

        document.getElementById('dest-input').value = '';
        document.getElementById('clear-dest-btn').classList.add('hidden');
        document.getElementById('stats-card').classList.add('hidden');

        activeRouteLayerGroup.clearLayers();
        endMarkerRef = null;
        startMarkerRef = L.circleMarker([locNode.lat, locNode.lng], {
            radius: 8,
            fillColor: "#1a73e8",
            color: "#ffffff",
            weight: 3,
            fillOpacity: 1
        }).bindTooltip(`Start: ${locNode.displayLabel || locNode.name}`, { permanent: true, direction: 'top' })
          .addTo(activeRouteLayerGroup);

        updateClickGuide('dest');
        updateAutoZoomOutButton();
        return 'origin';
    } else {
        if (locNode.id === selectedOrigin.id) {
            showMessage("Destination must be different from Starting Point.");
            return null;
        }
        selectedDest = locNode;
        document.getElementById('dest-input').value = locNode.displayLabel || locNode.name;
        document.getElementById('clear-dest-btn').classList.remove('hidden');
        updateClickGuide('origin');
        calculateRoute();
        return 'dest';
    }
}

function updateClickGuide(nextRole) {
    const el = document.getElementById('click-guide-text');
    if (nextRole === 'dest') {
        el.innerHTML = `<span class="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span> Click any place, pin, or map spot for <strong>Destination</strong>`;
    } else {
        el.innerHTML = `<span class="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span> Click any place, pin, or map spot for <strong>Start</strong>`;
    }
}

// ----------------------------------------------------
// 7. WORLDWIDE AUTOCOMPLETE (7-ELEVEN, SHOPS, CITIES, LANDMARKS GLOBALLY)
// ----------------------------------------------------
let geocodeTimers = { origin: null, dest: null, explore: null };
let latestSearchResults = { origin: [], dest: [], explore: [] };
let searchAbortControllers = { origin: null, dest: null, explore: null };
const searchQueryCache = new Map();

function scorePlaceMatch(item, lowerQuery, mapCenter) {
    const titleLower = item.title.toLowerCase();
    const subLower = (item.subtitle || '').toLowerCase();
    const tokens = lowerQuery.split(/\s+/).filter(Boolean);
    let score = 0;

    if (titleLower === lowerQuery) score += 130;
    else if (titleLower.startsWith(lowerQuery)) score += 95;
    else if (titleLower.includes(lowerQuery)) score += 75;

    // Reward multi-word matches like "7-eleven barbaza"
    const combinedText = `${titleLower} ${subLower}`;
    const matchedTokens = tokens.filter(t => combinedText.includes(t)).length;
    score += matchedTokens * 22;

    if (item.isArcgis) score += 25;
    else if (item.isExternal) score += 15;

    if (mapCenter) {
        const distKm = getHaversineDistanceKm(mapCenter, { lat: item.lat, lng: item.lng });
        if (distKm <= 5) score += 45;
        else if (distKm <= 30) score += 30;
        else if (distKm <= 150) score += 15;
    }

    return score;
}

function setupAutocompleteInput(role) {
    const inputEl = document.getElementById(`${role}-input`);
    const dropdownEl = document.getElementById(`${role}-dropdown`);
    const clearBtn = document.getElementById(`clear-${role}-btn`);
    if (!inputEl || !dropdownEl) return;

    inputEl.addEventListener('input', (e) => {
        const query = e.target.value.trim();
        if (clearBtn) clearBtn.classList.toggle('hidden', !query);

        if (!query) {
            dropdownEl.classList.add('hidden');
            latestSearchResults[role] = [];
            if (role === 'origin') selectedOrigin = null;
            else if (role === 'dest') selectedDest = null;
            return;
        }

        const lower = query.toLowerCase();
        const center = map ? map.getCenter() : { lat: 10.7465, lng: 121.9415 };

        const matches = searchCatalog
            .filter(item => item.searchKey.includes(lower))
            .sort((a, b) => scorePlaceMatch(b, lower, center) - scorePlaceMatch(a, lower, center))
            .slice(0, 10);

        latestSearchResults[role] = matches;
        renderAutocompleteDropdown(role, matches, query, true);

        clearTimeout(geocodeTimers[role]);
        if (query.length >= 2) {
            geocodeTimers[role] = setTimeout(() => {
                fetchGlobalPlaces(role, query, matches);
            }, 180);
        }
    });

    inputEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const topItem = latestSearchResults[role]?.[0];
            if (topItem) {
                chooseAutocompleteItem(role, encodeURIComponent(JSON.stringify(topItem)));
            } else if (inputEl.value.trim().length >= 2) {
                fetchGlobalPlaces(role, inputEl.value.trim(), [], true);
            }
        }
    });

    inputEl.addEventListener('focus', () => {
        if (inputEl.value.trim()) {
            inputEl.dispatchEvent(new Event('input'));
        }
    });

    document.addEventListener('click', (e) => {
        if (!inputEl.contains(e.target) && !dropdownEl.contains(e.target)) {
            dropdownEl.classList.add('hidden');
        }
    });
}

function renderAutocompleteDropdown(role, items, rawQuery, isSearchingMore = false) {
    const dropdownEl = document.getElementById(`${role}-dropdown`);
    latestSearchResults[role] = items;

    if (items.length === 0) {
        dropdownEl.innerHTML = `
            <div class="p-3 text-xs text-slate-500 dark:text-slate-400 text-center">
                ${isSearchingMore
                    ? `Searching worldwide places for "<span class="font-bold">${escapeHtml(rawQuery)}</span>"...`
                    : `No exact match found for "<span class="font-bold">${escapeHtml(rawQuery)}</span>"`}
            </div>
        `;
        dropdownEl.classList.remove('hidden');
        return;
    }

    const center = map ? map.getCenter() : null;

    const rowsHtml = items.map((item) => {
        const tag = item.isMuniCenter
            ? `<span class="px-1.5 py-0.5 text-[9px] font-extrabold rounded bg-blue-500/15 text-blue-600 dark:text-blue-400">TOWN</span>`
            : item.isExternal
            ? `<span class="px-1.5 py-0.5 text-[9px] font-extrabold rounded bg-amber-500/15 text-amber-600 dark:text-amber-400">${escapeHtml((item.category || 'PLACE').toUpperCase().slice(0, 14))}</span>`
            : `<span class="px-1.5 py-0.5 text-[9px] font-extrabold rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">BRGY</span>`;

        const distKm = center ? getHaversineDistanceKm(center, { lat: item.lat, lng: item.lng }) : null;
        const distBadge = distKm !== null
            ? `<span class="text-[9px] font-semibold text-slate-400">${distKm < 1 ? `${Math.round(distKm * 1000)} m` : `${distKm.toFixed(1)} km`}</span>`
            : '';

        const payload = encodeURIComponent(JSON.stringify(item));
        return `
            <button
                type="button"
                onclick="chooseAutocompleteItem('${role}', '${payload}')"
                class="w-full text-left px-3 py-2 hover:bg-amber-50 dark:hover:bg-slate-800 transition-colors flex items-center justify-between gap-2 border-b border-slate-100/80 dark:border-slate-800/80 last:border-0"
            >
                <div class="min-w-0">
                    <div class="font-bold text-xs text-slate-800 dark:text-slate-100 truncate">${escapeHtml(item.title)}</div>
                    <div class="text-[10px] text-slate-500 dark:text-slate-400 truncate">${escapeHtml(item.subtitle)}</div>
                </div>
                <div class="flex flex-col items-end gap-0.5 shrink-0">
                    ${tag}
                    ${distBadge}
                </div>
            </button>
        `;
    }).join('');

    const footerHtml = isSearchingMore
        ? `<div class="px-3 py-1 text-[10px] text-slate-400 text-center bg-slate-50/70 dark:bg-slate-800/50">Searching worldwide businesses & places...</div>`
        : '';

    dropdownEl.innerHTML = rowsHtml + footerHtml;
    dropdownEl.classList.remove('hidden');
}

async function fetchGlobalPlaces(role, query, existingLocalMatches, autoSelectFirst = false) {
    if (searchAbortControllers[role]) {
        searchAbortControllers[role].abort();
    }
    const controller = new AbortController();
    searchAbortControllers[role] = controller;

    const lower = query.toLowerCase();
    const center = map ? map.getCenter() : { lat: 10.7465, lng: 121.9415 };

    if (searchQueryCache.has(lower)) {
        const cachedResults = searchQueryCache.get(lower);
        renderAutocompleteDropdown(role, cachedResults, query, false);
        if (autoSelectFirst && cachedResults.length > 0) {
            chooseAutocompleteItem(role, encodeURIComponent(JSON.stringify(cachedResults[0])));
        }
        return;
    }

    // 1. ArcGIS World FindAddressCandidates (Global commercial POI index: 7-Eleven, Jollibee, banks, landmarks worldwide)
    const arcgisUrl = `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?f=json&SingleLine=${encodeURIComponent(query)}&location=${center.lng},${center.lat}&maxLocations=15&outFields=PlaceName,Place_addr,Type,City,Region,Country`;

    // 2. Photon Global Search
    const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&lat=${center.lat}&lon=${center.lng}&limit=15`;

    // 3. Nominatim Global Search
    const nominatimUrl = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(query)}&addressdetails=1&limit=12`;

    try {
        const [arcRes, phoRes, nomRes] = await Promise.allSettled([
            fetchWithTimeout(arcgisUrl, { signal: controller.signal }, 3200),
            fetchWithTimeout(photonUrl, { headers: { 'Accept': 'application/json' }, signal: controller.signal }, 3200),
            fetchWithTimeout(nominatimUrl, { headers: { 'Accept': 'application/json' }, signal: controller.signal }, 3200)
        ]);

        const externalItems = [];

        // Parse ArcGIS World POIs
        if (arcRes.status === 'fulfilled' && arcRes.value.ok) {
            const data = await arcRes.value.json();
            (data?.candidates || []).forEach((cand, idx) => {
                const attr = cand.attributes || {};
                const loc = cand.location;
                if (!loc) return;
                const title = cleanPlacePart(attr.PlaceName) || cleanPlacePart(cand.address?.split(',')[0]);
                if (!title) return;
                const subtitle = cleanPlacePart(attr.Place_addr) || cleanPlacePart(cand.address) || 'World Place';
                const townName = cleanPlacePart(attr.City) || cleanPlacePart(attr.Region) || title;

                externalItems.push({
                    id: `arc_${idx}_${loc.y.toFixed(5)}_${loc.x.toFixed(5)}`,
                    title,
                    subtitle,
                    category: cleanPlacePart(attr.Type) || 'Place',
                    lat: Number(loc.y),
                    lng: Number(loc.x),
                    muniName: townName,
                    isExternal: true,
                    isArcgis: true
                });
            });
        }

        // Parse Photon
        if (phoRes.status === 'fulfilled' && phoRes.value.ok) {
            const data = await phoRes.value.json();
            (data?.features || []).forEach((feat, idx) => {
                const props = feat.properties || {};
                const coords = feat.geometry?.coordinates || [];
                if (coords.length < 2) return;

                const shortTitle = props.name || props.street || props.city;
                if (!shortTitle) return;

                const townName = props.city || props.town || props.municipality || props.county || shortTitle;
                const subParts = [props.street, props.district || props.suburb, townName, props.state, props.country].filter(Boolean);
                const shortSub = subParts.length > 0 ? subParts.join(', ') : 'World Place';
                const rawCat = props.osm_value && props.osm_value !== 'yes'
                    ? capitalize(props.osm_value.replace(/_/g, ' '))
                    : 'Place';

                externalItems.push({
                    id: `pho_${props.osm_id || idx}_${coords[1].toFixed(5)}`,
                    title: shortTitle,
                    subtitle: shortSub,
                    category: rawCat,
                    lat: parseFloat(coords[1]),
                    lng: parseFloat(coords[0]),
                    muniName: townName,
                    isExternal: true
                });
            });
        }

        // Parse Nominatim
        if (nomRes.status === 'fulfilled' && nomRes.value.ok) {
            const list = await nomRes.value.json();
            if (Array.isArray(list)) {
                list.forEach((item, idx) => {
                    const addr = item.address || {};
                    const title = cleanPlacePart(item.name) || cleanPlacePart(item.display_name?.split(',')[0]);
                    if (!title) return;
                    const townName = addr.city || addr.town || addr.municipality || addr.state || title;
                    externalItems.push({
                        id: `nom_${item.place_id || idx}`,
                        title,
                        subtitle: item.display_name || townName,
                        category: capitalize((item.type || 'Place').replace(/_/g, ' ')),
                        lat: parseFloat(item.lat),
                        lng: parseFloat(item.lon),
                        muniName: townName,
                        isExternal: true
                    });
                });
            }
        }

        const combined = [...existingLocalMatches];
        externalItems.forEach(ext => {
            const alreadyInList = combined.some(loc =>
                Math.abs(loc.lat - ext.lat) < 0.0008 && Math.abs(loc.lng - ext.lng) < 0.0008 &&
                loc.title.toLowerCase() === ext.title.toLowerCase()
            );
            if (!alreadyInList) combined.push(ext);
        });

        combined.sort((a, b) => scorePlaceMatch(b, lower, center) - scorePlaceMatch(a, lower, center));
        const finalResults = combined.slice(0, 20);
        searchQueryCache.set(lower, finalResults);

        renderAutocompleteDropdown(role, finalResults, query, false);

        if (autoSelectFirst && finalResults.length > 0) {
            chooseAutocompleteItem(role, encodeURIComponent(JSON.stringify(finalResults[0])));
        }
    } catch (e) {
        if (e.name !== 'AbortError') {
            renderAutocompleteDropdown(role, existingLocalMatches, query, false);
        }
    }
}

function chooseAutocompleteItem(role, encodedItem) {
    const item = JSON.parse(decodeURIComponent(encodedItem));
    const displayTitle = buildFullHierarchyLabel({
        exactPlace: item.title,
        barangay: item.subtitle && !item.subtitle.startsWith('Municipality') ? item.subtitle : '',
        town: item.muniName || item.title
    }) || item.title;

    const locObj = allLocations[item.id] || {
        id: item.id,
        name: displayTitle,
        muniName: item.muniName || item.title,
        lat: item.lat,
        lng: item.lng,
        displayLabel: displayTitle,
        isCustom: true
    };

    document.getElementById(`${role}-input`).value = locObj.displayLabel || locObj.name;
    document.getElementById(`${role}-dropdown`).classList.add('hidden');
    const clearBtn = document.getElementById(`clear-${role}-btn`);
    if (clearBtn) clearBtn.classList.remove('hidden');

    if (map) map.flyTo([locObj.lat, locObj.lng], 17, { duration: 0.7 });

    if (role === 'explore') {
        showGoogleStylePlaceCard(locObj, {
            shortTitle: item.title,
            fullLabel: displayTitle,
            category: item.category || 'Place'
        });
        return;
    }

    if (role === 'origin') {
        selectedOrigin = locObj;
        updateClickGuide('dest');
    } else {
        selectedDest = locObj;
        updateClickGuide('origin');
    }

    if (!selectedOrigin || !selectedDest) {
        activeRouteLayerGroup.clearLayers();
        activeRoutePolylineRef = null;
        L.circleMarker([locObj.lat, locObj.lng], {
            radius: 8,
            fillColor: role === 'origin' ? "#1a73e8" : "#e11d48",
            color: "#ffffff",
            weight: 3,
            fillOpacity: 1
        }).bindTooltip(`${role === 'origin' ? 'Start' : 'Destination'}: ${locObj.displayLabel || locObj.name}`, { permanent: true, direction: 'top' })
          .addTo(activeRouteLayerGroup);
    }

    if (selectedOrigin && selectedDest) {
        calculateRoute();
    }
}

function setExploredAs(targetRole, encodedLoc) {
    const locObj = JSON.parse(decodeURIComponent(encodedLoc));
    if (exploreMarkerRef) {
        map.removeLayer(exploreMarkerRef);
        exploreMarkerRef = null;
    }
    document.getElementById(`${targetRole}-input`).value = locObj.displayLabel || locObj.name;
    document.getElementById(`clear-${targetRole}-btn`).classList.remove('hidden');

    if (targetRole === 'origin') {
        selectedOrigin = locObj;
        updateClickGuide('dest');
    } else {
        selectedDest = locObj;
        updateClickGuide('origin');
    }

    if (selectedOrigin && selectedDest) {
        calculateRoute();
    }
}

function clearSingleField(role) {
    const inputEl = document.getElementById(`${role}-input`);
    const clearBtn = document.getElementById(`clear-${role}-btn`);
    const dropdownEl = document.getElementById(`${role}-dropdown`);
    if (inputEl) inputEl.value = '';
    if (clearBtn) clearBtn.classList.add('hidden');
    if (dropdownEl) dropdownEl.classList.add('hidden');

    if (role === 'explore') {
        if (exploreMarkerRef) {
            map.removeLayer(exploreMarkerRef);
            exploreMarkerRef = null;
        }
        return;
    }

    if (role === 'origin') {
        selectedOrigin = null;
        updateClickGuide('origin');
    } else {
        selectedDest = null;
        updateClickGuide('dest');
    }
    activeRoutePolylineRef = null;
    updateAutoZoomOutButton();
    document.getElementById('stats-card').classList.add('hidden');
    if (activeRouteLayerGroup) activeRouteLayerGroup.clearLayers();
}

function swapLocations() {
    const temp = selectedOrigin;
    selectedOrigin = selectedDest;
    selectedDest = temp;

    const originInput = document.getElementById('origin-input');
    const destInput = document.getElementById('dest-input');

    originInput.value = selectedOrigin ? (selectedOrigin.displayLabel || selectedOrigin.name) : '';
    destInput.value = selectedDest ? (selectedDest.displayLabel || selectedDest.name) : '';

    document.getElementById('clear-origin-btn').classList.toggle('hidden', !selectedOrigin);
    document.getElementById('clear-dest-btn').classList.toggle('hidden', !selectedDest);

    if (selectedOrigin && selectedDest) {
        calculateRoute();
    }
}

function useMyLocation() {
    if (!navigator.geolocation) {
        showMessage("GPS Geolocation is not supported by your browser.");
        return;
    }
    showMessage("Locating your GPS position...");
    navigator.geolocation.getCurrentPosition(
        async (pos) => {
            const { latitude, longitude } = pos.coords;
            const nearest = assignPointToMunicipality(latitude, longitude);
            const muniName = nearest ? nearest.name : "";
            const nearestBrgy = findNearestKnownBarangay(latitude, longitude, 1.2);
            const instantLabel = buildFullHierarchyLabel({
                barangay: nearestBrgy ? nearestBrgy.name : '',
                town: muniName,
                province: muniName ? 'Antique' : ''
            }) || "My GPS Location";

            const gpsNode = {
                id: `gps_${Date.now()}`,
                name: instantLabel,
                displayLabel: instantLabel,
                muniName: muniName || "GPS Location",
                lat: Number(latitude.toFixed(6)),
                lng: Number(longitude.toFixed(6)),
                isCustom: true
            };
            selectedOrigin = null;
            if (map) map.flyTo([latitude, longitude], 16, { duration: 0.7 });
            await selectLocationAndEnrich(gpsNode, true);
        },
        () => showMessage("Unable to access GPS. Please allow location permission."),
        { enableHighAccuracy: false, timeout: 5000, maximumAge: 30000 }
    );
}

// ----------------------------------------------------
// 8. WORLDWIDE SHORTEST PATH ROUTING (DIJKSTRA + GLOBAL OSRM)
// ----------------------------------------------------
function isInsideAntiqueBounds(loc) {
    return loc.lat >= 10.35 && loc.lat <= 12.20 && loc.lng >= 121.25 && loc.lng <= 122.30;
}

async function calculateRoute() {
    if (!selectedOrigin || !selectedDest) return;

    const cfg = transportConfigs[currentTransportMode];
    const isBoat = currentTransportMode === 'boat';

    const bothInAntique = isInsideAntiqueBounds(selectedOrigin) && isInsideAntiqueBounds(selectedDest);
    let dijkstraWaypoints = [selectedOrigin, selectedDest];
    let finalDistanceKm = getHaversineDistanceKm(selectedOrigin, selectedDest) * (isBoat ? 1.06 : 1.22);
    let visitedNodesCount = 2;

    if (bothInAntique) {
        const extraNodes = [];
        if (!allLocations[selectedOrigin.id]) extraNodes.push(selectedOrigin);
        if (!allLocations[selectedDest.id]) extraNodes.push(selectedDest);

        const graph = buildAntiqueGraph(extraNodes, isBoat);
        const dijkstraResult = dijkstraShortestPath(graph, selectedOrigin.id, selectedDest.id);

        if (dijkstraResult.pathIds && dijkstraResult.pathIds.length > 0) {
            const nodeLookup = { ...allLocations };
            extraNodes.forEach(n => { nodeLookup[n.id] = n; });
            dijkstraWaypoints = dijkstraResult.pathIds.map(id => nodeLookup[id]);
            finalDistanceKm = dijkstraResult.totalDistanceKm;
            visitedNodesCount = dijkstraResult.visitedCount;
        }
    }

    let drawCoords = dijkstraWaypoints.map(n => [n.lat, n.lng]);
    let routeSteps = [];

    for (let i = 0; i < dijkstraWaypoints.length; i++) {
        const curr = dijkstraWaypoints[i];
        if (i === 0) {
            routeSteps.push({
                instruction: `Depart from ${curr.displayLabel || curr.name}`,
                distanceM: 0,
                latlng: [curr.lat, curr.lng]
            });
        } else {
            const prev = dijkstraWaypoints[i - 1];
            const segKm = getHaversineDistanceKm(prev, curr) * (isBoat ? 1.06 : 1.22);
            routeSteps.push({
                instruction: i === dijkstraWaypoints.length - 1
                    ? `Arrive at ${curr.displayLabel || curr.name}`
                    : `Via ${curr.name} (${curr.muniName})`,
                distanceM: segKm * 1000,
                latlng: [curr.lat, curr.lng]
            });
        }
    }

    drawRouteOnMap(drawCoords, cfg.color, isBoat);
    renderRouteSummary(finalDistanceKm, cfg, { pathIds: dijkstraWaypoints, visitedCount: visitedNodesCount }, routeSteps);

    const involvesIsland = selectedOrigin.muniName === "Caluya" || selectedDest.muniName === "Caluya";
    if (!isBoat && !involvesIsland) {
        try {
            const sampledNodes = sampleWaypoints(dijkstraWaypoints, 8);
            const coordStr = sampledNodes.map(n => `${n.lng},${n.lat}`).join(';');
            const osrmUrl = `https://router.project-osrm.org/route/v1/${cfg.osrmProfile}/${coordStr}?overview=full&geometries=geojson&steps=true`;

            const res = await fetchWithTimeout(osrmUrl, {}, 3500);
            const data = await res.json();

            if (data.code === 'Ok' && data.routes && data.routes.length > 0) {
                const bestRoute = data.routes[0];
                drawCoords = bestRoute.geometry.coordinates.map(c => [c[1], c[0]]);
                finalDistanceKm = bestRoute.distance / 1000;

                const realTurns = [];
                bestRoute.legs.forEach(leg => {
                    leg.steps.forEach(st => {
                        if (st.distance > 15) {
                            const roadName = st.name ? ` onto ${st.name}` : '';
                            const action = st.maneuver?.type ? capitalize(st.maneuver.type.replace('_', ' ')) : 'Continue';
                            realTurns.push({
                                instruction: `${action}${roadName}`,
                                distanceM: st.distance,
                                latlng: [st.maneuver.location[1], st.maneuver.location[0]]
                            });
                        }
                    });
                });
                if (realTurns.length > 0) {
                    realTurns.push({
                        instruction: `Arrive at ${selectedDest.displayLabel || selectedDest.name}`,
                        distanceM: 0,
                        latlng: [selectedDest.lat, selectedDest.lng]
                    });
                    routeSteps = realTurns;
                }

                drawRouteOnMap(drawCoords, cfg.color, isBoat);
                renderRouteSummary(finalDistanceKm, cfg, { pathIds: dijkstraWaypoints, visitedCount: visitedNodesCount }, routeSteps);
            }
        } catch (err) {}
    }
}

function sampleWaypoints(nodes, maxPoints) {
    if (nodes.length <= maxPoints) return nodes;
    const result = [nodes[0]];
    const step = (nodes.length - 1) / (maxPoints - 1);
    for (let i = 1; i < maxPoints - 1; i++) {
        result.push(nodes[Math.round(i * step)]);
    }
    result.push(nodes[nodes.length - 1]);
    return result;
}

function drawRouteOnMap(latlngs, strokeColor, isDashedSeaRoute) {
    if (!map || !activeRouteLayerGroup) return;
    activeRouteLayerGroup.clearLayers();

    const outerGlow = L.polyline(latlngs, {
        color: strokeColor,
        weight: 11,
        opacity: 0.25
    });

    const coreLine = L.polyline(latlngs, {
        color: strokeColor,
        weight: 5,
        opacity: 0.95,
        className: isDashedSeaRoute ? 'animated-polyline' : ''
    });

    activeRoutePolylineRef = coreLine;
    activeRouteLayerGroup.addLayer(outerGlow);
    activeRouteLayerGroup.addLayer(coreLine);

    startMarkerRef = L.circleMarker(latlngs[0], {
        radius: 8,
        fillColor: "#1a73e8",
        color: "#ffffff",
        weight: 3,
        fillOpacity: 1
    }).bindTooltip(`Start: ${selectedOrigin.displayLabel || selectedOrigin.name}`, { direction: 'top' });

    endMarkerRef = L.circleMarker(latlngs[latlngs.length - 1], {
        radius: 9,
        fillColor: "#e11d48",
        color: "#ffffff",
        weight: 3,
        fillOpacity: 1
    }).bindTooltip(`Destination: ${selectedDest.displayLabel || selectedDest.name}`, { direction: 'top' });

    activeRouteLayerGroup.addLayer(startMarkerRef);
    activeRouteLayerGroup.addLayer(endMarkerRef);

    map.fitBounds(coreLine.getBounds(), { padding: [65, 65] });
    updateAutoZoomOutButton();
}

function renderRouteSummary(distanceKm, cfg, dijkstraResult, steps) {
    const statsCard = document.getElementById('stats-card');
    statsCard.classList.remove('hidden');

    const totalHours = distanceKm / cfg.speedKmh;
    const hours = Math.floor(totalHours);
    const minutes = Math.max(1, Math.round((totalHours - hours) * 60));

    const timeText = hours > 0 ? `${hours} hr ${minutes} min` : `${minutes} min`;
    document.getElementById('stat-time').innerText = timeText;
    document.getElementById('stat-distance').innerText = `(${distanceKm.toFixed(2)} km)`;
    document.getElementById('dijkstra-meta').innerText =
        `${dijkstraResult.pathIds.length} waypoints • ${dijkstraResult.visitedCount} nodes evaluated`;
    document.getElementById('calc-formula').innerText =
        `Formula: ${distanceKm.toFixed(2)} km ÷ ${cfg.speedKmh} km/h (${cfg.label}) = ${timeText}`;

    const listEl = document.getElementById('directions-list');
    listEl.innerHTML = steps.map((st, idx) => {
        const distLabel = st.distanceM >= 1000
            ? `${(st.distanceM / 1000).toFixed(2)} km`
            : st.distanceM > 0 ? `${Math.round(st.distanceM)} m` : 'Arrival';

        return `
            <div onclick="map.flyTo([${st.latlng[0]}, ${st.latlng[1]}], 16)"
                 class="px-3.5 py-2.5 flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/80 cursor-pointer transition-colors text-xs">
                <div class="flex items-center gap-2.5 min-w-0">
                    <span class="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-[10px] flex items-center justify-center shrink-0">
                        ${idx + 1}
                    </span>
                    <span class="step-label-text font-semibold text-slate-800 dark:text-slate-100 truncate">${escapeHtml(st.instruction)}</span>
                </div>
                <span class="text-[11px] font-bold text-slate-500 dark:text-slate-400 shrink-0">${distLabel}</span>
            </div>
        `;
    }).join('');
}

function toggleStepsDrawer() {
    const wrapper = document.getElementById('directions-wrapper');
    const chevron = document.getElementById('steps-chevron');
    wrapper.classList.toggle('hidden');
    chevron.classList.toggle('rotate-180');
}

function resetRoute() {
    selectedOrigin = null;
    selectedDest = null;
    startMarkerRef = null;
    endMarkerRef = null;
    activeRoutePolylineRef = null;

    document.getElementById('origin-input').value = '';
    document.getElementById('dest-input').value = '';
    document.getElementById('clear-origin-btn').classList.add('hidden');
    document.getElementById('clear-dest-btn').classList.add('hidden');
    document.getElementById('stats-card').classList.add('hidden');
    document.getElementById('directions-wrapper').classList.add('hidden');

    updateClickGuide('origin');
    updateAutoZoomOutButton();
    if (activeRouteLayerGroup) activeRouteLayerGroup.clearLayers();
}

// ----------------------------------------------------
// 9. INTERACTIVE MAP RESIZING & THEME CONTROLS
// ----------------------------------------------------
function initMapResizer() {
    const mapShell = document.getElementById('map-shell');
    const handle = document.getElementById('map-resize-handle');
    const sizeBadge = document.getElementById('resize-size-badge');
    if (!mapShell || !handle) return;

    let isResizing = false;
    let startX = 0;
    let startY = 0;
    let startWidth = 0;
    let startHeight = 0;

    handle.addEventListener('mousedown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        isResizing = true;
        startX = e.clientX;
        startY = e.clientY;
        const rect = mapShell.getBoundingClientRect();
        startWidth = rect.width;
        startHeight = rect.height;
        mapShell.classList.add('is-framed');
        sizeBadge.classList.remove('hidden');
    });

    window.addEventListener('mousemove', (e) => {
        if (!isResizing) return;
        const deltaX = (e.clientX - startX) * 2;
        const deltaY = (e.clientY - startY) * 2;

        const nextW = Math.min(window.innerWidth, Math.max(340, startWidth + deltaX));
        const nextH = Math.min(window.innerHeight, Math.max(300, startHeight + deltaY));

        mapShell.style.width = `${Math.round(nextW)}px`;
        mapShell.style.height = `${Math.round(nextH)}px`;
        sizeBadge.innerText = `${Math.round(nextW)}px × ${Math.round(nextH)}px`;

        if (map) map.invalidateSize();
    });

    window.addEventListener('mouseup', () => {
        if (!isResizing) return;
        isResizing = false;
        sizeBadge.classList.add('hidden');
        if (map) map.invalidateSize();
    });

    window.addEventListener('resize', () => {
        if (map) map.invalidateSize();
    });
}

function setMapPresetSize(preset) {
    const mapShell = document.getElementById('map-shell');
    if (!mapShell) return;

    if (preset === 'full') {
        mapShell.style.width = '100%';
        mapShell.style.height = '100%';
        mapShell.classList.remove('is-framed');
    } else if (preset === 'medium') {
        mapShell.style.width = '82vw';
        mapShell.style.height = '82vh';
        mapShell.classList.add('is-framed');
    } else if (preset === 'compact') {
        mapShell.style.width = '62vw';
        mapShell.style.height = '65vh';
        mapShell.classList.add('is-framed');
    }

    setTimeout(() => {
        if (map) map.invalidateSize();
    }, 60);
}

function toggleMapStyle() {
    if (!map) return;
    isSatelliteMode = !isSatelliteMode;
    map.removeLayer(activeTileLayer);

    const styleLabel = document.getElementById('map-style-label');
    if (isSatelliteMode) {
        activeTileLayer = L.tileLayer(googleHybridTiles, {
            attribution: '&copy; Google Maps Satellite',
            maxZoom: 20
        }).addTo(map);
        styleLabel.innerText = "Map";
        document.getElementById('map').classList.add('satellite-active');
    } else {
        activeTileLayer = L.tileLayer(googleRoadmapTiles, {
            attribution: '&copy; Google Maps',
            maxZoom: 20
        }).addTo(map);
        styleLabel.innerText = "Satellite";
        document.getElementById('map').classList.remove('satellite-active');
    }
}

function toggleTheme() {
    isDarkMode = !isDarkMode;
    document.documentElement.classList.toggle('dark', isDarkMode);
    const themeIcon = document.getElementById('theme-icon');
    themeIcon.setAttribute('data-lucide', isDarkMode ? 'sun' : 'moon');
    refreshIcons();
}

function showMessage(text) {
    const box = document.getElementById('message-box');
    document.getElementById('message-text').innerText = text;
    box.classList.remove('hidden');
    clearTimeout(box._timer);
    box._timer = setTimeout(() => box.classList.add('hidden'), 4000);
}

function capitalize(str) {
    return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

window.onload = function () {
    rebuildAllLocationsIndex();
    initMap();
    initMapResizer();
    setupAutocompleteInput('origin');
    setupAutocompleteInput('dest');
    setupAutocompleteInput('explore');
    renderMunicipalityMarkers();

    syncRealAntiqueBarangays();
};