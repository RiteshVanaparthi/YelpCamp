const getLocationCategory = require('./locationCategory');

const descriptionDetails = {
    coast: {
        openings: [
            'The shoreline sets the pace',
            'Salt air and open water make an easy reset',
            'The best plans here start with the tide',
            'A little distance from the everyday goes a long way',
            'There is room to slow down by the water',
            'The coast feels close, quiet, and wonderfully far away',
            'Every day starts with a fresh horizon',
            'This is a soft landing between land and sea'
        ],
        scenery: [
            'sea-swept trails and wide ocean views',
            'hidden coves, tide pools, and driftwood beaches',
            'coastal forest and the sound of the surf',
            'headlands, clear water, and quiet sand',
            'breezy overlooks and a shoreline worth wandering',
            'dunes, salt grass, and open sky',
            'island paths and uncrowded beaches',
            'long sunsets over the water'
        ],
        activities: [
            'Spend the daylight beachcombing, paddling, or walking the headland.',
            'Bring a thermos for an early shoreline walk and leave the afternoon open.',
            'Look for seabirds, explore the coves, and take the scenic route back.',
            'Swim when the weather is kind, then find a quiet spot above the water.',
            'The best itinerary is a slow morning and a long walk by the sea.',
            'Pack light, follow the coastal trail, and let the tide set your schedule.',
            'Nearby paths make it easy to trade screen time for salt air.',
            'Catch the changing light, then settle in for a calm evening outdoors.'
        ]
    },
    desert: {
        openings: [
            'The open country invites you to take it slow',
            'Big skies and quiet miles make this an easy escape',
            'A night under the desert stars is hard to forget',
            'The landscape changes color with every passing hour',
            'This is a place to wander without watching the clock',
            'Warm days give way to clear, cool evenings',
            'Out here, the horizon feels almost endless',
            'Find a quieter side of the wild in this wide-open country'
        ],
        scenery: [
            'red-rock trails winding through sculpted stone',
            'sunlit mesas, dry washes, and distant mountain silhouettes',
            'high-desert colors beneath a sky full of stars',
            'ancient canyons, open plateaus, and quiet backroads',
            'rugged cliffs and wide-open views',
            'sandy tracks and dramatic desert ridgelines',
            'golden rock in the last light of day',
            'sparse trails and expansive quiet terrain'
        ],
        activities: [
            'Start early for a cool trail walk and save the evening for stargazing.',
            'Bring plenty of water, explore at an easy pace, and watch the sunset.',
            'The nearby overlooks reward a slow drive and a little time on foot.',
            'Spend the day on the trail, then look for the first stars after dusk.',
            'Pack layers for the temperature change and keep the evening unplanned.',
            'Follow marked paths through the rock and leave time for the wide views.',
            'A sunrise walk and a quiet campfire make a simple, memorable day.',
            'Take the scenic route and pause often; the landscape is the main event.'
        ]
    },
    mountain: {
        openings: [
            'A little altitude makes everything feel more spacious',
            'Mountain mornings arrive with crisp air and clear views',
            'Find your own pace among the high country trails',
            'This is the kind of place that makes an early start worthwhile',
            'The mountains offer a welcome reason to unplug',
            'Tucked into the high country, this escape feels a world away',
            'Trade busy days for ridgelines and a slower rhythm',
            'The trail begins close, and the everyday feels far off'
        ],
        scenery: [
            'forested slopes, alpine lakes, and far-reaching peaks',
            'glacier-carved valleys and trails for every kind of wanderer',
            'pine-scented air and dramatic mountain views',
            'wildflower meadows opening onto rugged ridgelines',
            'clear streams, quiet woods, and high-country skies',
            'rocky summits and deep-green hillsides',
            'winding passes, reflective lakes, and scenic overlooks',
            'wooded trails opening onto alpine ground'
        ],
        activities: [
            'Pick a trail that suits the day, then leave time to linger by the water.',
            'Bring layers and good shoes for a relaxed walk with a view.',
            'The nearby paths are made for unhurried hikes and photo stops.',
            'Start with a short hike, find a lookout, and let the afternoon unfold.',
            'Look for wildlife from a respectful distance and stick to marked trails.',
            'A thermos, a map, and an early start are all you need for a good day.',
            'Explore the valley by day and enjoy the quiet mountain air after dusk.',
            'Take the scenic route; every bend seems to reveal another great view.'
        ]
    },
    forest: {
        openings: [
            'A quiet patch of green makes a welcome change of pace',
            'The woods are an easy place to leave the noise behind',
            'Settle into a slower rhythm beneath the trees',
            'Fresh air and a little shade are waiting just off the trail',
            'This woodland hideaway is made for unhurried days',
            'Find room to breathe among the trees and open sky',
            'A good walk and a quiet night are close at hand',
            'The forest feels wonderfully still once you arrive'
        ],
        scenery: [
            'shaded paths, mossy ground, and birdsong through the canopy',
            'tall trees, clear streams, and pockets of sunlight',
            'quiet woodland trails and peaceful stretches of wild country',
            'fern-lined paths winding through old-growth woodland',
            'leafy clearings, gentle trails, and cool evening air',
            'pine-scented woods and open meadows',
            'freshwater pools near forest paths made for exploring',
            'a lush canopy and pockets of changing light'
        ],
        activities: [
            'Take a slow walk, bring a book, and let the day stay simple.',
            'Follow the nearby trail, look out for local wildlife, and tread lightly.',
            'Mornings are perfect for a nature walk; evenings are made for unwinding.',
            'Pack a picnic and explore the shaded paths at your own pace.',
            'Bring comfortable shoes and leave room in the schedule for a longer walk.',
            'Listen for birds along the trail and enjoy the quiet when you return.',
            'The best plan is fresh air by day and a peaceful night under the trees.',
            'Wander the forest paths, pause by the water, and take the long way back.'
        ]
    }
};

const endings = [
    'It is a lovely base for a few days outside.',
    'Come ready to explore, and leave the place as you found it.',
    'There is no need to rush the good parts.',
    'Bring what you need, travel thoughtfully, and enjoy the quiet.',
    'A simple stay here can turn into a favorite story.',
    'The best souvenir is a little more time outdoors.',
    'Settle in, look around, and let the landscape do the rest.',
    'It is a memorable escape for anyone who loves the open air.'
];

const hash = value => {
    let result = 2166136261;
    for (const character of String(value)) {
        result ^= character.charCodeAt(0);
        result = Math.imul(result, 16777619);
    }
    return result >>> 0;
};

const descriptionPatterns = [
    ({ opening, location, scenery, activity, ending }) =>
        `${opening} near ${location}, where you will find ${scenery}. ${activity} ${ending}`,
    ({ opening, location, scenery, activity, ending }) =>
        `${location} is a handy base for ${scenery}. ${activity} ${ending} ${opening}.`,
    ({ opening, location, scenery, activity, ending }) =>
        `For a change of pace, head to ${location}. The area is known for ${scenery}. ${activity} ${ending}`,
    ({ opening, location, scenery, activity, ending }) =>
        `${activity} Near ${location}, explore ${scenery}. ${ending} ${opening}.`,
    ({ opening, location, scenery, activity, ending }) =>
        `${opening}. Around ${location}, the landscape opens onto ${scenery}. ${activity} ${ending}`,
    ({ opening, location, scenery, activity, ending }) =>
        `Make ${location} your base for ${scenery}. ${opening}. ${activity} ${ending}`,
    ({ opening, location, scenery, activity, ending }) =>
        `The draw at ${location} is simple: ${scenery}. ${activity} ${ending} ${opening}.`,
    ({ opening, location, scenery, activity, ending }) =>
        `${ending} ${location} brings you close to ${scenery}. ${activity} ${opening.toLowerCase()}.`
];

const createRandom = key => {
    let state = hash(key) || 0x6d2b79f5;
    return items => {
        state ^= state << 13;
        state ^= state >>> 17;
        state ^= state << 5;
        return items[(state >>> 0) % items.length];
    };
};

module.exports = (location, uniqueKey = '') => {
    const normalizedLocation = String(location || 'the outdoors').trim();
    const key = `${uniqueKey}|${normalizedLocation}`;
    const details = descriptionDetails[getLocationCategory(normalizedLocation)];
    const choose = createRandom(key);
    const opening = choose(details.openings);
    const scenery = choose(details.scenery);
    const activity = choose(details.activities);
    const ending = choose(endings);
    const pattern = choose(descriptionPatterns);

    return pattern({ opening, location: normalizedLocation, scenery, activity, ending });
};
