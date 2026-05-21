const API_KEY = 'https://api.geoapify.com/v1/geocode/reverse?lat=46.73917926727481&lon=2.3276588684885837&format=json&apiKey=YOUR_API_KEY'

async function fetchTimeZone(lat, lon, elementId) {
    if (!API_KEY || API_KEY.includes('YOUR_')) {
        document.getElementById(elementId).innerHTML = `<p class="error">Missing Geoapify API key. Set API_KEY in script.js.</p>`;
        return;
    }

    const url = `https://api.geoapify.com/v1/timezone?lat=${lat}&lon=${lon}&apiKey=${API_KEY}`;
    try {
        const response = await fetch(url);
        if (!response.ok) {
            const body = await response.text();
            console.error('Timezone API error', response.status, body);
            document.getElementById(elementId).innerHTML = `<p class="error">Timezone API error ${response.status}: ${body}</p>`;
            return;
        }
        const data = await response.json();

        if (data.features && data.features.length > 0) {
            const tz = data.features[0].properties;

            document.getElementById(elementId).innerHTML = `
                    <p><span class="label">Name:</span> ${tz.timezone_name}</p>
                    <p><span class="label">Offset STD:</span> ${tz.offset_std}</p>
                    <p><span class="label">Offset DST:</span> ${tz.offset_dst}</p>
                    <p><span class="label">Current Time:</span> ${tz.time_24}</p>`;
        } else {
            throw new Error("Timezone data not found")
        }
    } catch (error) {
        console.error("Error fetching timezone data:", error);
        document.getElementById(elementId).innerHTML = `<p class="error">Error fetching timezone data</p>`;
    }
}

function requestGeolocation() {
    const displayEl = document.getElementById('current-timezone-display');
    if (!navigator.geolocation) {
        displayEl.innerHTML = "Geolocation is not supported by this browser.";
        return;
    }

    navigator.geolocation.getCurrentPosition((position) => {
        fetchTimeZone(position.coords.latitude, position.coords.longitude, 'current-timezone-display');
    }, (error) => {
        if (error && error.code === error.PERMISSION_DENIED) {
            displayEl.innerHTML = `
                <p class="error">Location access was blocked. To enable: click the lock icon in your browser address bar, allow Location for this site, then click Retry.</p>
                <p><button id="retry-geolocation">Retry</button></p>`;
            const btn = document.getElementById('retry-geolocation');
            if (btn) btn.addEventListener('click', () => {
                // Attempt to open the permission prompt again by re-requesting
                requestGeolocation();
            });
        } else {
            displayEl.innerHTML = `<p class="error">Geolocation failed: ${error ? error.message : 'Unknown error'}</p>`;
        }
    });
}

window.onload = requestGeolocation;

async function getTimeZoneByAddress(){
const address = document.getElementById('address-input').value;
const display = document.getElementById('address-timezone-display');

if(!address.trim()){
display.innerHTML = '<p class="error"> please enter valid address</p>';
return;
}
display.innerHTML =  "searching";

try{
    if (!API_KEY || API_KEY.includes('YOUR_')) {
        display.innerHTML = `<p class="error">Missing Geoapify API key. Set API_KEY in script.js.</p>`;
        return;
    }

    const geocodeUrl = `https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(address)}&apiKey=${API_KEY}`;
    const geoRes = await fetch(geocodeUrl);
    if (!geoRes.ok) {
        const body = await geoRes.text();
        console.error('Geocoding API error', geoRes.status, body);
        display.innerHTML = `<p class="error">Geocoding API error ${geoRes.status}: ${body}</p>`;
        return;
    }
    const geodata = await geoRes.json();

    if (geodata.features && geodata.features.length > 0) {
        const feature = geodata.features[0];
        const props = feature.properties || {};
        const lat = props.lat ?? (feature.geometry && feature.geometry.coordinates ? feature.geometry.coordinates[1] : null);
        const lon = props.lon ?? (feature.geometry && feature.geometry.coordinates ? feature.geometry.coordinates[0] : null);

        if (lat == null || lon == null) {
            display.innerHTML = '<p class="error">Could not determine coordinates for that address.</p>';
            return;
        }

        fetchTimeZone(lat, lon, 'address-timezone-display');
    }else{
        display.innerHTML = '<p class="error"> address not found please try a more specific location</p>';


    }
}catch(error){
            display.innerHTML = '<p class="error"> Error fetching address Data</p>';

}


}

// Wrapper to match the button's onclick in index.html
function getTimezoneByAddress() {
    getTimeZoneByAddress();
}