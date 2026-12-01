const mongoose = require('mongoose');
if (process.env.NODE_ENV !== 'production') {
    require('dotenv').config();
}

const Campground = require('../models/campground');
const getLocationImages = require('../utils/campgroundImages');
const getCampgroundDescription = require('../utils/campgroundDescriptions');

const dbUrl = process.env.DB_URL || 'mongodb://localhost:27017/yelp-camp';

const run = async () => {
    await mongoose.connect(dbUrl, {
        useNewUrlParser: true,
        useCreateIndex: true,
        useUnifiedTopology: true
    });

    const campgrounds = await Campground.find({ author: { $exists: false } })
        .select('_id title location')
        .lean();
    if (!campgrounds.length) {
        console.log('No unowned sample campgrounds need updating.');
        return;
    }

    if (process.argv.includes('--dry-run')) {
        console.log(`Dry run: would refresh location-based descriptions and varied photos for ${campgrounds.length} sample campgrounds.`);
        return;
    }

    const operations = campgrounds.map(campground => ({
        updateOne: {
            filter: { _id: campground._id, author: { $exists: false } },
            update: {
                $set: {
                    description: getCampgroundDescription(campground.location, campground._id),
                    images: getLocationImages(campground.location, campground._id)
                }
            }
        }
    }));

    await Campground.bulkWrite(operations, { ordered: false });
    console.log(`Updated location-based descriptions and photo pairs for ${operations.length} sample campgrounds.`);
};

run()
    .catch(error => {
        console.error('Unable to refresh campground descriptions and photos:', error);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
