const zoom = 8;
const maxLatitude = 85.05112878;

module.exports = geometry => {
    const coordinates = geometry && geometry.coordinates;
    if (!Array.isArray(coordinates) || coordinates.length < 2) {
        return null;
    }

    const longitude = Number(coordinates[0]);
    const latitude = Number(coordinates[1]);
    if (!Number.isFinite(longitude) || !Number.isFinite(latitude) ||
        longitude < -180 || longitude > 180 || latitude < -90 || latitude > 90) {
        return null;
    }

    const clampedLatitude = Math.max(-maxLatitude, Math.min(maxLatitude, latitude));
    const scale = 2 ** zoom;
    const tilePositionX = ((longitude + 180) / 360) * scale;
    const latitudeRadians = clampedLatitude * Math.PI / 180;
    const tilePositionY = ((1 - Math.asinh(Math.tan(latitudeRadians)) / Math.PI) / 2) * scale;
    const tileX = Math.floor(tilePositionX);
    const tileY = Math.max(0, Math.min(scale - 1, Math.floor(tilePositionY)));

    return {
        url: `https://tile.openstreetmap.org/${zoom}/${tileX}/${tileY}.png`,
        markerLeft: `${((tilePositionX - tileX) * 100).toFixed(2)}%`,
        markerTop: `${((tilePositionY - tileY) * 100).toFixed(2)}%`,
        latitude: clampedLatitude.toFixed(3),
        longitude: longitude.toFixed(3)
    };
};
