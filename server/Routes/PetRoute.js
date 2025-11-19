const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { postPetRequest, approveRequest, deletePost, allPets, filterPets } = require('../Controller/PetController');
const axios = require('axios');

// Prediction microservice URL (configure via env var)
const PREDICTOR_URL = process.env.PREDICTOR_URL || 'http://localhost:8000/predict';

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../images'));
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

router.get('/requests', (req, res) => allPets('Pending', req, res));
router.get('/approvedPets', (req, res) => allPets('Approved', req, res));
router.get('/adoptedPets', (req, res) => allPets('Adopted', req, res));

// Advanced filter route for approved pets
router.get('/approvedPets/filter', (req, res) => filterPets(req, res));

router.post('/services', upload.single('picture'), postPetRequest);
router.put('/approving/:id', approveRequest);
router.delete('/delete/:id', deletePost);

// Proxy route: calculate adoption likelihood via ML microservice
router.post('/calculate-likelihood', async (req, res) => {
  const petData = req.body || {};
  try {
    // increase timeout to allow model/preprocessing time
    const response = await axios.post(PREDICTOR_URL, petData, { timeout: 5000 });
    return res.json(response.data);
  } catch (error) {
    // forward useful error information to client when available
    console.error('Error calling prediction service:', error && error.message ? error.message : error);
    if (error.code === 'ECONNABORTED') {
      return res.status(504).json({ message: 'Prediction service timeout' });
    }
    if (error.response) {
      // ML service returned an error status; forward status and data
      try {
        return res.status(error.response.status).json(error.response.data);
      } catch (e) {
        return res.status(502).json({ message: 'Prediction service error', detail: String(error.response.data) });
      }
    }
    return res.status(502).json({ message: 'Prediction service unavailable', detail: String(error.message) });
  }
});

module.exports = router;
