const express = require('express');
const router = express.Router();
const { User, Report, MunicipalData, Statistics } = require('../models/associations');

// Voir tous les utilisateurs
router.get('/users', async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] }
    });
    res.json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Voir tous les signalements
router.get('/reports', async (req, res) => {
  try {
    const reports = await Report.findAll({
      include: [{
        model: User,
        as: 'reportedBy',
        attributes: ['id', 'name', 'governorate']
      }]
    });
    res.json({ success: true, data: reports });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Voir les données municipales
router.get('/municipal-data', async (req, res) => {
  try {
    const data = await MunicipalData.findAll();
    res.json({ success: true, data: data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Voir les statistiques
router.get('/statistics', async (req, res) => {
  try {
    const stats = await Statistics.findAll();
    res.json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;