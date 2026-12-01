const mongoose = require('mongoose');
if (process.env.NODE_ENV !== 'production') {
    require('dotenv').config();
}

const Campground = require('../models/campground');
const { createWorldCampgrounds, seedBatch, targetTotal } = require('./refreshWorldCampgrounds');

const dbUrl = process.env.DB_URL || 'mongodb://localhost:27017/yelp-camp';
const connectOptions = {
    useNewUrlParser: true,
    useCreateIndex: true,
    useUnifiedTopology: true
};

const run = async () => {
    const campgrounds = createWorldCampgrounds(targetTotal);
    if (process.argv.includes('--dry-run')) {
        console.log(`Dry run: prepared ${campgrounds.length} world demo campgrounds.`);
        return;
    }

    if (process.env.NODE_ENV === 'production' && !process.env.DB_URL) {
        throw new Error('DB_URL must be configured before seeding in production.');
    }

    await mongoose.connect(dbUrl, connectOptions);
    const existingCount = await Campground.countDocuments();
    if (existingCount > 0) {
        console.log(`Seed skipped: database already contains ${existingCount} campgrounds; no data was changed.`);
        return;
    }

    try {
        await Campground.insertMany(campgrounds);
    } catch (error) {
        await Campground.deleteMany({ seedBatch });
        throw error;
    }

    const finalCount = await Campground.countDocuments();
    if (finalCount !== targetTotal) {
        throw new Error(`Expected ${targetTotal} campgrounds after seeding; found ${finalCount}.`);
    }
    console.log(`Added ${finalCount} world demo campgrounds.`);
};

run()
    .catch(error => {
        console.error('Unable to seed world campgrounds:', error);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
