const mongoose = require('mongoose');
if (process.env.NODE_ENV !== 'production') {
    require('dotenv').config();
}

const Campground = require('../models/campground');
const getLocationImages = require('../utils/campgroundImages');
const getCampgroundDescription = require('../utils/campgroundDescriptions');
const { places, descriptors } = require('./seedHelpers');

const dbUrl = process.env.DB_URL || 'mongodb://localhost:27017/yelp-camp';
const seedBatch = 'world-locations-2026-12';
const targetTotal = 500;
const removeCount = 200;
const addCount = 400;

const worldLocations = [
    { site: 'Banff', city: 'Banff', country: 'Canada', latitude: 51.1784, longitude: -115.5708 },
    { site: 'Jasper', city: 'Jasper', country: 'Canada', latitude: 52.8734, longitude: -118.0814 },
    { site: 'Tofino', city: 'Tofino', country: 'Canada', latitude: 49.1529, longitude: -125.9066 },
    { site: 'Yosemite', city: 'Yosemite Valley', country: 'United States', latitude: 37.7459, longitude: -119.5936 },
    { site: 'Zion', city: 'Springdale', country: 'United States', latitude: 37.2982, longitude: -113.0263 },
    { site: 'Grand Canyon', city: 'Grand Canyon Village', country: 'United States', latitude: 36.0544, longitude: -112.1401 },
    { site: 'Olympic', city: 'Port Angeles', country: 'United States', latitude: 47.8021, longitude: -123.6044 },
    { site: 'Denali', city: 'Healy', country: 'United States', latitude: 63.8609, longitude: -149.0179 },
    { site: 'Acadia', city: 'Bar Harbor', country: 'United States', latitude: 44.3386, longitude: -68.2733 },
    { site: 'Glacier', city: 'Whitefish', country: 'United States', latitude: 48.6966, longitude: -113.7183 },
    { site: 'Torres del Paine', city: 'Puerto Natales', country: 'Chile', latitude: -50.9423, longitude: -73.4068 },
    { site: 'Atacama', city: 'San Pedro de Atacama', country: 'Chile', latitude: -22.9087, longitude: -68.1997 },
    { site: 'Patagonia', city: 'El Chalten', country: 'Argentina', latitude: -49.3315, longitude: -72.8863 },
    { site: 'Bariloche', city: 'San Carlos de Bariloche', country: 'Argentina', latitude: -41.1335, longitude: -71.3103 },
    { site: 'Machu Picchu', city: 'Aguas Calientes', country: 'Peru', latitude: -13.1548, longitude: -72.5259 },
    { site: 'Sacred Valley', city: 'Ollantaytambo', country: 'Peru', latitude: -13.2588, longitude: -72.2633 },
    { site: 'Uyuni', city: 'Uyuni', country: 'Bolivia', latitude: -20.4603, longitude: -66.8267 },
    { site: 'Chapada', city: 'Alto Paraiso', country: 'Brazil', latitude: -14.1306, longitude: -47.5101 },
    { site: 'Dolomites', city: 'Cortina d’Ampezzo', country: 'Italy', latitude: 46.5405, longitude: 12.1357 },
    { site: 'Chamonix', city: 'Chamonix', country: 'France', latitude: 45.9237, longitude: 6.8694 },
    { site: 'Lauterbrunnen', city: 'Lauterbrunnen', country: 'Switzerland', latitude: 46.5935, longitude: 7.9091 },
    { site: 'Zermatt', city: 'Zermatt', country: 'Switzerland', latitude: 46.0207, longitude: 7.7491 },
    { site: 'Tyrol', city: 'Innsbruck', country: 'Austria', latitude: 47.2692, longitude: 11.4041 },
    { site: 'Black Forest', city: 'Triberg', country: 'Germany', latitude: 48.1317, longitude: 8.2336 },
    { site: 'Lake Bled', city: 'Bled', country: 'Slovenia', latitude: 46.3683, longitude: 14.1146 },
    { site: 'Plitvice', city: 'Plitvice Lakes', country: 'Croatia', latitude: 44.8654, longitude: 15.582 },
    { site: 'Lofoten', city: 'Reine', country: 'Norway', latitude: 67.9325, longitude: 13.0896 },
    { site: 'Geiranger', city: 'Geiranger', country: 'Norway', latitude: 62.1015, longitude: 7.2059 },
    { site: 'Skye', city: 'Portree', country: 'Scotland', latitude: 57.4126, longitude: -6.1942 },
    { site: 'Snowdonia', city: 'Betws-y-Coed', country: 'Wales', latitude: 53.093, longitude: -3.8017 },
    { site: 'Iceland Highlands', city: 'Vik', country: 'Iceland', latitude: 63.4186, longitude: -19.006 },
    { site: 'Atlas', city: 'Imlil', country: 'Morocco', latitude: 31.1376, longitude: -7.9189 },
    { site: 'Sahara', city: 'Merzouga', country: 'Morocco', latitude: 31.0802, longitude: -4.0134 },
    { site: 'Serengeti', city: 'Arusha', country: 'Tanzania', latitude: -2.3333, longitude: 34.8333 },
    { site: 'Kilimanjaro', city: 'Moshi', country: 'Tanzania', latitude: -3.0674, longitude: 37.3556 },
    { site: 'Maasai Mara', city: 'Narok', country: 'Kenya', latitude: -1.4061, longitude: 35.0084 },
    { site: 'Okavango', city: 'Maun', country: 'Botswana', latitude: -19.9212, longitude: 23.4898 },
    { site: 'Namib', city: 'Sesriem', country: 'Namibia', latitude: -24.4833, longitude: 15.8 },
    { site: 'Table Mountain', city: 'Cape Town', country: 'South Africa', latitude: -33.9628, longitude: 18.4098 },
    { site: 'Annapurna', city: 'Pokhara', country: 'Nepal', latitude: 28.2096, longitude: 83.9856 },
    { site: 'Everest', city: 'Namche Bazaar', country: 'Nepal', latitude: 27.8047, longitude: 86.7109 },
    { site: 'Paro Valley', city: 'Paro', country: 'Bhutan', latitude: 27.4287, longitude: 89.4162 },
    { site: 'Ladakh', city: 'Leh', country: 'India', latitude: 34.1526, longitude: 77.5771 },
    { site: 'Rishikesh', city: 'Rishikesh', country: 'India', latitude: 30.0869, longitude: 78.2676 },
    { site: 'Fuji', city: 'Fujikawaguchiko', country: 'Japan', latitude: 35.4982, longitude: 138.767 },
    { site: 'Yakushima', city: 'Yakushima', country: 'Japan', latitude: 30.358, longitude: 130.528 },
    { site: 'Alishan', city: 'Alishan', country: 'Taiwan', latitude: 23.508, longitude: 120.8036 },
    { site: 'Mount Kinabalu', city: 'Kundasang', country: 'Malaysia', latitude: 5.977, longitude: 116.573 },
    { site: 'Bromo', city: 'Malang', country: 'Indonesia', latitude: -7.9425, longitude: 112.953 },
    { site: 'Ubud', city: 'Ubud', country: 'Indonesia', latitude: -8.5069, longitude: 115.2625 },
    { site: 'Ha Long', city: 'Ha Long', country: 'Vietnam', latitude: 20.9101, longitude: 107.1839 },
    { site: 'Chiang Mai', city: 'Chiang Mai', country: 'Thailand', latitude: 18.7883, longitude: 98.9853 },
    { site: 'Palawan', city: 'El Nido', country: 'Philippines', latitude: 11.1956, longitude: 119.4113 },
    { site: 'Cappadocia', city: 'Goreme', country: 'Turkey', latitude: 38.6431, longitude: 34.8289 },
    { site: 'Wadi Rum', city: 'Wadi Rum', country: 'Jordan', latitude: 29.5321, longitude: 35.4201 },
    { site: 'Himalaya', city: 'Paro', country: 'Bhutan', latitude: 27.4287, longitude: 89.4162 },
    { site: 'Great Ocean Road', city: 'Apollo Bay', country: 'Australia', latitude: -38.7594, longitude: 143.672 },
    { site: 'Blue Mountains', city: 'Katoomba', country: 'Australia', latitude: -33.7128, longitude: 150.3119 },
    { site: 'Daintree', city: 'Cape Tribulation', country: 'Australia', latitude: -16.085, longitude: 145.463 },
    { site: 'Milford Sound', city: 'Te Anau', country: 'New Zealand', latitude: -44.6414, longitude: 167.8974 },
    { site: 'Aoraki', city: 'Mount Cook Village', country: 'New Zealand', latitude: -43.595, longitude: 170.141 },
    { site: 'Rotorua', city: 'Rotorua', country: 'New Zealand', latitude: -38.1368, longitude: 176.2497 },
    { site: 'Fiji Islands', city: 'Nadi', country: 'Fiji', latitude: -17.7765, longitude: 177.4356 },
    { site: 'Raja Ampat', city: 'Waisai', country: 'Indonesia', latitude: -0.4232, longitude: 130.8169 },
    { site: 'Sossusvlei', city: 'Sesriem', country: 'Namibia', latitude: -24.7271, longitude: 15.3411 },
    { site: 'Tulum', city: 'Tulum', country: 'Mexico', latitude: 20.2114, longitude: -87.4654 },
    { site: 'Oaxaca', city: 'Oaxaca', country: 'Mexico', latitude: 17.0732, longitude: -96.7266 },
    { site: 'Monteverde', city: 'Monteverde', country: 'Costa Rica', latitude: 10.3, longitude: -84.8167 },
    { site: 'Arenal', city: 'La Fortuna', country: 'Costa Rica', latitude: 10.467, longitude: -84.6427 },
    { site: 'Tayrona', city: 'Santa Marta', country: 'Colombia', latitude: 11.2815, longitude: -74.095 },
    { site: 'Coffee Highlands', city: 'Salento', country: 'Colombia', latitude: 4.637, longitude: -75.5703 },
    { site: 'Galapagos', city: 'Puerto Ayora', country: 'Ecuador', latitude: -0.7402, longitude: -90.3138 },
    { site: 'Iguazu', city: 'Puerto Iguazu', country: 'Argentina', latitude: -25.6953, longitude: -54.4367 },
    { site: 'Lake Atitlan', city: 'Panajachel', country: 'Guatemala', latitude: 14.7417, longitude: -91.1565 },
    { site: 'Bazaruto', city: 'Vilanculos', country: 'Mozambique', latitude: -21.9997, longitude: 35.3166 },
    { site: 'Drakensberg', city: 'Winterton', country: 'South Africa', latitude: -28.8, longitude: 29.0 },
    { site: 'Simien Mountains', city: 'Debark', country: 'Ethiopia', latitude: 13.1561, longitude: 38.0401 },
    { site: 'Seychelles', city: 'Victoria', country: 'Seychelles', latitude: -4.6191, longitude: 55.4513 },
    { site: 'Lencois', city: 'Barreirinhas', country: 'Brazil', latitude: -2.7566, longitude: -42.8232 }
];

if (worldLocations.length < 50) {
    throw new Error('World location list must cover at least 50 distinct destinations.');
}

const shuffle = items => {
    for (let index = items.length - 1; index > 0; index--) {
        const randomIndex = Math.floor(Math.random() * (index + 1));
        [items[index], items[randomIndex]] = [items[randomIndex], items[index]];
    }
    return items;
};

const sample = items => items[Math.floor(Math.random() * items.length)];

const createWorldCampgrounds = (count = addCount) => {
    const locations = shuffle([...worldLocations]);
    return Array.from({ length: count }, (_, index) => {
        const location = locations[index % locations.length];
        const latitudeOffset = (Math.random() - 0.5) * 0.12;
        const longitudeOffset = (Math.random() - 0.5) * 0.12;
        const place = `${location.site} area, ${location.city}, ${location.country}`;
        const title = `${sample(descriptors)} ${sample(places)} ${index + 1}`;

        return {
            title,
            location: place,
            description: getCampgroundDescription(place, title),
            price: Math.floor(Math.random() * 90) + 25,
            geometry: {
                type: 'Point',
                coordinates: [
                    Math.max(-180, Math.min(180, location.longitude + longitudeOffset)),
                    Math.max(-90, Math.min(90, location.latitude + latitudeOffset))
                ]
            },
            images: getLocationImages(place, title),
            seedBatch
        };
    });
};

const run = async () => {
    await mongoose.connect(dbUrl, {
        useNewUrlParser: true,
        useCreateIndex: true,
        useUnifiedTopology: true
    });

    const total = await Campground.countDocuments();
    const existingBatch = await Campground.countDocuments({ seedBatch });
    if (existingBatch === addCount && total === targetTotal) {
        console.log('World campground expansion already applied; database still contains 500 campgrounds.');
        return;
    }
    if (existingBatch !== 0 || total !== 300) {
        throw new Error(`Expected 300 existing campgrounds and no world batch; found ${total} campgrounds and ${existingBatch} in the world batch. No data was changed.`);
    }

    const legacyDemo = await Campground.find({
        author: { $exists: false },
        seedBatch: { $exists: false },
        reviews: { $size: 0 }
    }).lean();
    if (legacyDemo.length !== 300) {
        throw new Error(`Expected 300 unowned demo campgrounds without reviews; found ${legacyDemo.length}. No data was changed.`);
    }
    if (process.argv.includes('--dry-run')) {
        console.log(`Dry run: would randomly remove ${removeCount} of ${legacyDemo.length} unowned demo camps and add ${addCount} camps across ${worldLocations.length} world destinations, for ${targetTotal} total.`);
        return;
    }

    shuffle(legacyDemo);
    const deletedCampgrounds = legacyDemo.slice(0, removeCount);
    const deletedIds = deletedCampgrounds.map(campground => campground._id);
    const result = await Campground.deleteMany({
        _id: { $in: deletedIds },
        author: { $exists: false },
        seedBatch: { $exists: false },
        reviews: { $size: 0 }
    });
    if (result.deletedCount !== removeCount) {
        throw new Error(`Expected to remove ${removeCount} unchanged demo camps; removed ${result.deletedCount}. No sample camps were added.`);
    }

    try {
        await Campground.insertMany(createWorldCampgrounds());
    } catch (error) {
        await Campground.deleteMany({ seedBatch });
        await Campground.insertMany(deletedCampgrounds);
        throw error;
    }

    const finalCount = await Campground.countDocuments();
    if (finalCount !== targetTotal) {
        throw new Error(`Expected ${targetTotal} campgrounds after expansion; found ${finalCount}.`);
    }
    console.log(`Removed ${result.deletedCount} random unowned demo camps and added ${addCount} world locations. Total: ${finalCount}.`);
};

if (require.main === module) {
    run()
        .catch(error => {
            console.error('Unable to expand campground locations:', error);
            process.exitCode = 1;
        })
        .finally(() => mongoose.disconnect());
}

module.exports = { createWorldCampgrounds, seedBatch, targetTotal };
