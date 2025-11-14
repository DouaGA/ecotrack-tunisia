const express = require('express');
const router = express.Router();
const mapController = require('../controllers/mapController');
const auth = require('../middleware/auth');

// @route   GET api/map/data
// @desc    Get combined map data from both citizen reports and municipal data
// @access  Public
router.get('/data', mapController.getCombinedMapData);

// @route   POST api/map/import-municipal
// @desc    Import municipal data from Markez E7sa2
// @access  Private (Government/Admin)
router.post('/import-municipal', auth, mapController.importMunicipalData);

module.exports = router;