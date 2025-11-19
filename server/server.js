require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const petRouter = require('./Routes/PetRoute')
const AdoptFormRoute = require('./Routes/AdoptFormRoute')
const AdminRoute = require('./Routes/AdminRoute')
const cors = require('cors');
const path = require('path');

const app = express();

app.use(cors());

app.use('/images', express.static(path.join(__dirname, 'images')));

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use(petRouter)
app.use('/form', AdoptFormRoute)
app.use('/admin', AdminRoute)


app.get('/health', (req, res) => {
    const state = mongoose.connection.readyState; 
    const states = {0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting'};
    res.json({
        status: 'ok',
        db_connected: state === 1,
        db_state: states[state] || state,
        db_url_set: !!process.env.dburl
    });
});

const PORT = process.env.PORT || 4000;


mongoose.connect(process.env.dburl)
    .then(() => {
        console.log('Connected to DB');
    })
    .catch((err) => {
        console.error('DB connection error:', err && err.message ? err.message : err);
    })

app.listen(PORT, () => {
    console.log(`Listening on port ${PORT}`);
});


 