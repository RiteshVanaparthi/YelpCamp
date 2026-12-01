const maxLatitude = 85.05112878;

const createRandom = seed => {
    let value = seed >>> 0;
    return () => {
        value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
        return value / 4294967296;
    };
};

const createMapSvg = random => {
    const number = (min, max) => (min + random() * (max - min)).toFixed(1);
    const horizontalRoad = `M -20 ${number(35, 145)} C ${number(45, 115)} ${number(25, 155)}, ${number(175, 270)} ${number(15, 165)}, 340 ${number(35, 145)}`;
    const diagonalRoad = `M ${number(25, 295)} -20 C ${number(15, 120)} ${number(25, 90)}, ${number(180, 305)} ${number(65, 130)}, ${number(15, 165)} 200`;
    const river = `M -20 ${number(25, 155)} C ${number(70, 125)} ${number(20, 160)}, ${number(155, 285)} ${number(10, 170)}, 340 ${number(20, 160)}`;
    const greenPatches = Array.from({ length: 4 }, () =>
        `<ellipse cx="${number(20, 300)}" cy="${number(15, 165)}" rx="${number(18, 54)}" ry="${number(8, 24)}" />`
    ).join('');
    const localRoad = `M ${number(15, 300)} 190 C ${number(25, 285)} ${number(15, 150)}, ${number(75, 265)} ${number(30, 165)}, ${number(35, 300)} -10`;

    return `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180" viewBox="0 0 320 180">
<defs>
<linearGradient id="land" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#dce8d3"/><stop offset="1" stop-color="#c9ddc9"/></linearGradient>
<pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#718a78" stroke-opacity=".12" stroke-width="1"/></pattern>
</defs>
<rect width="320" height="180" fill="url(#land)"/>
<g fill="#a9c5a2" fill-opacity=".72">${greenPatches}</g>
<path d="${river}" fill="none" stroke="#a9cbd0" stroke-width="21" stroke-linecap="round"/>
<path d="${river}" fill="none" stroke="#d7e8df" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 5"/>
<g fill="none" stroke="#c6b48f" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="${horizontalRoad}"/><path d="${diagonalRoad}"/><path d="${localRoad}"/></g>
<g fill="none" stroke="#fff9e9" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="${horizontalRoad}"/><path d="${diagonalRoad}"/><path d="${localRoad}"/></g>
<path d="M0 0H320V180H0Z" fill="url(#grid)"/>
<rect x="10" y="10" width="82" height="19" rx="9.5" fill="#243b31" fill-opacity=".78"/>
<text x="20" y="23" fill="#f3f5e9" font-family="Arial,sans-serif" font-size="8" letter-spacing="1.1">LOCATION SKETCH</text>
</svg>`;
};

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
    const coordinateKey = `${clampedLatitude.toFixed(3)},${longitude.toFixed(3)}`;
    let seed = 2166136261;
    for (let index = 0; index < coordinateKey.length; index++) {
        seed = Math.imul(seed ^ coordinateKey.charCodeAt(index), 16777619);
    }

    const random = createRandom(seed);
    const markerLeft = `${(44 + random() * 12).toFixed(2)}%`;
    const markerTop = `${(42 + random() * 16).toFixed(2)}%`;
    const svg = createMapSvg(random);

    return {
        url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`,
        markerLeft,
        markerTop,
        latitude: clampedLatitude.toFixed(3),
        longitude: longitude.toFixed(3)
    };
};
