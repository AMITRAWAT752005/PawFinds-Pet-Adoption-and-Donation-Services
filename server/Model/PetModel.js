const mongoose = require('mongoose')
const schema = mongoose.Schema;

const PetSchema = new schema({
    name: {
        type: String,
        required: true
    },
    age: {
        type: String,
        required: true
    },
    area: {
        type: String,
        required: true
    },
    justification: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        required: true
    },
    type: {
        type: String,
        required: true
    },
    breed: {
        type: String,
        default: ''
    },
    filename: {
        type: String,
        required: true
    },
    status: {
        type: String,
        required: true
    },
    adoptionLikelihood: {
        type: Number,
        default: null
    }
}, {timestamps: true})

module.exports = mongoose.model('Pet', PetSchema);