const mongoose = require('mongoose');
if (process.env.NODE_ENV !== 'production') {
    require('dotenv').config();
}

const cities = require('./cities');
const { places, descriptors } = require('./seedHelpers');
const Campground = require('../models/campground');
const getLocationImages = require('../utils/campgroundImages');
const getCampgroundDescription = require('../utils/campgroundDescriptions');

const dbUrl = process.env.DB_URL || 'mongodb://localhost:27017/yelp-camp';

const connectOptions = {
    useNewUrlParser: true,
    useCreateIndex: true,
    useUnifiedTopology: true
};

const sample = array => array[Math.floor(Math.random() * array.length)];


const seedDB = async () => {
    await mongoose.connect(dbUrl, connectOptions);
    const existingCount = await Campground.countDocuments();
    if (existingCount > 0) {
        console.log(`Seed skipped: database already contains ${existingCount} campgrounds.`);
        return;
    }

    const sampleCampgrounds = [];
    for (let i = 0; i < 300; i++) {
        const randomCity = Math.floor(Math.random() * cities.length);
        const price = Math.floor(Math.random() * 20) + 10;
        const title = `${sample(descriptors)} ${sample(places)}`;
        const location = `${cities[randomCity].city}, ${cities[randomCity].state}`;
        sampleCampgrounds.push({
            location,
            title,
            description: getCampgroundDescription(location, title),
            price,
            geometry: {
                type: "Point",
                coordinates: [
                    cities[randomCity].longitude,
                    cities[randomCity].latitude,
                ]
            },
            images: getLocationImages(location, title)
        });
    }
    await Campground.insertMany(sampleCampgrounds);
    console.log(`Added ${sampleCampgrounds.length} sample campgrounds.`);
};

seedDB()
    .catch(error => {
        console.error('Unable to seed campgrounds:', error);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());