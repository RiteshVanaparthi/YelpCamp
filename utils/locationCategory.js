const locationCategories = [
    { category: 'coast', pattern: /\b(beach|coast|coastal|ocean|shore|island|tofin[o]?|acadia|palawan|galapagos|tayrona|bazaruto|seychelles|tulum|fiji|raja ampat|great ocean road|ha long|ubud|el nido|florida|maine|california|oregon|washington|hawaii)\b/i },
    { category: 'desert', pattern: /\b(desert|canyon|mesa|arizona|new mexico|nevada|sahara|atacama|uyuni|wadi rum|namib|sossusvlei|merzouga|serengeti|maasai mara|okavango)\b/i },
    { category: 'mountain', pattern: /\b(mountain|alaska|colorado|montana|wyoming|idaho|utah|appalachian|banff|jasper|yosemite|zion|glacier|patagonia|torres del paine|bariloche|machu picchu|sacred valley|chapada|dolomites|chamonix|lauterbrunnen|zermatt|tyrol|black forest|lake bled|plitvice|lofoten|geiranger|skye|snowdonia|highlands|kilimanjaro|drakensberg|annapurna|everest|ladakh|fuji|alishan|kinabalu|bromo|cappadocia|milford sound|aoraki|blue mountains|simien|nepal|bhutan|himalaya|switzerland|alps|austria|kyrgyzstan|tajikistan)\b/i }
];

module.exports = location => {
    const normalizedLocation = String(location || '').trim();
    const match = locationCategories.find(({ pattern }) => pattern.test(normalizedLocation));
    return match ? match.category : 'forest';
};
