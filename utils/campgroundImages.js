const getLocationCategory = require('./locationCategory');

const photoCollections = {
    coast: [
        'photo-1500375592092-40eb2168fd21',
        'photo-1473116763249-2faaef81ccda',
        'photo-1500534623283-312aade485b7',
        'photo-1507525428034-b723cf961d3e',
        'photo-1519046904884-53103b34b206',
        'photo-1518837695005-2083093ee35b',
        'photo-1506953823976-52e1fdc0149a',
        'photo-1510414842594-a61c69b5ae57',
        'photo-1520250497591-112f2f40a3f4',
        'photo-1540541338287-41700207dee6',
        'photo-1530789253388-582c481c54b0'
    ],
    desert: [
        'photo-1509316785289-025f5b846b35',
        'photo-1473580044384-7ba9967e16a0',
        'photo-1500534314209-a25ddb2bd429',
        'photo-1469854523086-cc02fe5d8800',
        'photo-1547234935-80c7145ec969',
        'photo-1533158307587-828f0a76ef46'
    ],
    mountain: [
        'photo-1464822759023-fed622ff2c3b',
        'photo-1470770841072-f978cf4d019e',
        'photo-1500530855697-b586d89ba3ee',
        'photo-1464278533981-50106e6176b1',
        'photo-1519681393784-d120267933ba',
        'photo-1501785888041-af3ef285b470',
        'photo-1531366936337-7c912a4589a7'
    ],
    forest: [
        'photo-1448375240586-882707db888b',
        'photo-1473448912268-2022ce9509d8',
        'photo-1441974231531-c6227db76b6e',
        'photo-1511497584788-876760111969',
        'photo-1425913397330-cf8af2ff40a1',
        'photo-1513836279014-a89f7a76ae86',
        'photo-1472396961693-142e6e269027'
    ]
};

const hash = value => {
    let result = 2166136261;
    for (const character of String(value)) {
        result ^= character.charCodeAt(0);
        result = Math.imul(result, 16777619);
    }
    return result >>> 0;
};

module.exports = (location, uniqueKey = '') => {
    const category = getLocationCategory(location);
    const photos = photoCollections[category];
    const seed = hash(`${location}|${uniqueKey}`);
    const firstIndex = seed % photos.length;
    const secondIndex = (firstIndex + 1 + ((seed >>> 8) % (photos.length - 1))) % photos.length;

    return [firstIndex, secondIndex].map(index => ({
        url: `https://images.unsplash.com/${photos[index]}?auto=format&fit=crop&w=1200&q=80`,
        filename: `unsplash-${category}-${photos[index]}`
    }));
};
