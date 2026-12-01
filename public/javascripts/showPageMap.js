mapboxgl.accessToken = mapToken;
const map = new mapboxgl.Map({
    container: 'map',
    style: 'mapbox://styles/mapbox/light-v10', // stylesheet location
    center: campground.geometry.coordinates, // starting position [lng, lat]
    zoom: 10 // starting zoom
});

map.addControl(new mapboxgl.NavigationControl());


const popupContent = document.createElement('div');
const popupTitle = document.createElement('h3');
const popupLocation = document.createElement('p');
popupTitle.textContent = campground.title;
popupLocation.textContent = campground.location;
popupContent.append(popupTitle, popupLocation);

new mapboxgl.Marker()
    .setLngLat(campground.geometry.coordinates)
    .setPopup(
        new mapboxgl.Popup({ offset: 25 })
            .setDOMContent(popupContent)
    )
    .addTo(map)

