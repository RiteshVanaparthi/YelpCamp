const Campground = require('../models/campground');
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const mapBoxToken = process.env.MAPBOX_TOKEN;
const geocoder = mapBoxToken ? mbxGeocoding({ accessToken: mapBoxToken }) : null;
const { cloudinary } = require("../cloudinary");
const ExpressError = require('../utils/ExpressError');
const getLocationImages = require('../utils/campgroundImages');
const getMapPreview = require('../utils/mapPreview');

const shuffle = items => {
    for (let index = items.length - 1; index > 0; index--) {
        const randomIndex = Math.floor(Math.random() * (index + 1));
        [items[index], items[randomIndex]] = [items[randomIndex], items[index]];
    }
    return items;
};

module.exports.index = async (req, res) => {
    const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 100) : '';
    const sort = typeof req.query.sort === 'string' ? req.query.sort : 'random';
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const filter = search ? {
        $or: ['title', 'location', 'description'].map(field => ({
            [field]: { $regex: escapedSearch, $options: 'i' }
        }))
    } : {};
    const sortOptions = {
        newest: { _id: -1 },
        priceAsc: { price: 1, _id: -1 },
        priceDesc: { price: -1, _id: -1 },
        name: { title: 1 }
    };
    const selectedSort = sort === 'random' || Object.prototype.hasOwnProperty.call(sortOptions, sort) ? sort : 'random';
    let campgrounds = selectedSort === 'random'
        ? await Campground.find(filter)
        : await Campground.find(filter).sort(sortOptions[selectedSort]);
    if (selectedSort === 'random') campgrounds = shuffle(campgrounds);
    const campgroundCards = campgrounds.map(campground => ({
        campground,
        image: campground.images.length
            ? campground.images[0]
            : getLocationImages(campground.location, campground._id)[0],
        mapPreview: getMapPreview(campground.geometry)
    }));
    const mapFeatures = campgrounds.map(campground => ({
        type: 'Feature',
        geometry: campground.geometry,
        properties: { popUpMarkup: campground.properties.popUpMarkup }
    }));
    const campgroundsJson = JSON.stringify({
        type: 'FeatureCollection',
        features: mapFeatures
    }).replace(/</g, '\\u003c');
    res.set('Cache-Control', 'no-store');
    res.render('campgrounds/index', { campgrounds, campgroundCards, campgroundsJson, search, sort: selectedSort })
}

module.exports.renderNewForm = (req, res) => {
    res.render('campgrounds/new');
}

module.exports.createCampground = async (req, res, next) => {
    if (!geocoder) {
        throw new ExpressError('Location lookup is unavailable. Please configure MAPBOX_TOKEN and try again.', 503);
    }
    const geoData = await geocoder.forwardGeocode({
        query: req.body.campground.location,
        limit: 1
    }).send()
    if (!geoData.body.features || !geoData.body.features.length) {
        throw new ExpressError('We could not find that location. Try a more specific place name.', 400);
    }
    const campground = new Campground(req.body.campground);
    campground.geometry = geoData.body.features[0].geometry;
    campground.images = req.files.map(f => ({ url: f.path, filename: f.filename }));
    campground.author = req.user._id;
    await campground.save();
    req.flash('success', 'Successfully made a new campground!');
    res.redirect(`/campgrounds/${campground._id}`)
}

module.exports.showCampground = async (req, res,) => {
    const campground = await Campground.findById(req.params.id).populate({
        path: 'reviews',
        populate: {
            path: 'author'
        }
    }).populate('author');
    if (!campground) {
        req.flash('error', 'Cannot find that campground!');
        return res.redirect('/campgrounds');
    }
    const displayImages = campground.images.length
        ? campground.images
        : getLocationImages(campground.location, campground._id);
    const campgroundJson = JSON.stringify(campground).replace(/</g, '\\u003c');
    res.render('campgrounds/show', {
        campground,
        campgroundJson,
        displayImages,
        mapPreview: getMapPreview(campground.geometry)
    });
}

module.exports.renderEditForm = async (req, res) => {
    const { id } = req.params;
    const campground = await Campground.findById(id)
    if (!campground) {
        req.flash('error', 'Cannot find that campground!');
        return res.redirect('/campgrounds');
    }
    res.render('campgrounds/edit', { campground });
}

module.exports.updateCampground = async (req, res) => {
    const { id } = req.params;
    const campground = await Campground.findByIdAndUpdate(id, { ...req.body.campground });
    const imgs = req.files.map(f => ({ url: f.path, filename: f.filename }));
    campground.images.push(...imgs);
    await campground.save();
    if (req.body.deleteImages) {
        for (let filename of req.body.deleteImages) {
            await cloudinary.uploader.destroy(filename);
        }
        await campground.updateOne({ $pull: { images: { filename: { $in: req.body.deleteImages } } } })
    }
    req.flash('success', 'Successfully updated campground!');
    res.redirect(`/campgrounds/${campground._id}`)
}

module.exports.deleteCampground = async (req, res) => {
    const { id } = req.params;
    await Campground.findByIdAndDelete(id);
    req.flash('success', 'Successfully deleted campground')
    res.redirect('/campgrounds');
}