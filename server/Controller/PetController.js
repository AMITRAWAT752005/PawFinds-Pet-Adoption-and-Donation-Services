const Pet = require('../Model/PetModel');
const fs = require('fs');
const path = require('path');

// Breed mappings for validation
const BREED_MAP = {
  Dog: ['Labrador', 'German Shepherd', 'Golden Retriever', 'Bulldog', 'Poodle', 'Beagle', 'Yorkshire Terrier', 'Dachshund', 'Boxer', 'Siberian Husky', 'Other'],
  Cat: ['Persian', 'Siamese', 'Bengal', 'Maine Coon', 'Ragdoll', 'British Shorthair', 'Scottish Fold', 'Sphynx', 'Russian Blue', 'Abyssinian', 'Other'],
  Rabbit: ['Holland Lop', 'Flemish Giant', 'Dwarf', 'Angora', 'Rex', 'Lionhead', 'Mini Lop', 'Other'],
  Bird: ['Parrot', 'Canary', 'Cockatiel', 'Finch', 'Macaw', 'Budgie', 'Other'],
  Fish: ['Goldfish', 'Betta', 'Guppy', 'Tetra', 'Angelfish', 'Catfish', 'Other'],
  Other: ['Unknown', 'Other']
};

// Validate breed against species
const isValidBreed = (species, breed) => {
  if (!breed || !species) return true; // Allow empty breed/species
  const validBreeds = BREED_MAP[species] || BREED_MAP['Other'];
  return validBreeds.includes(breed);
};

const axios = require('axios');
const nodemailer = require('nodemailer');
const postPetRequest = async (req, res) => {
  try {
    const { name, age, area, justification, email, phone, type, breed } = req.body;
    const { filename } = req.file;

    // Call ML microservice to get likelihood
    let adoptionLikelihood = null;
    try {
      const mlRes = await axios.post(
        process.env.PREDICTOR_URL || 'http://localhost:8000/predict',
        {
          type,
          breed,
          AgeMonths: parseInt(age) || 0,
          status: 'Pending'
        },
        { timeout: 5000 }
      );
      adoptionLikelihood = mlRes.data.likelihood_percentage || null;
    } catch (mlErr) {
      // Log detailed ML error and allow creation to proceed with null likelihood
      if (mlErr && mlErr.response) {
        console.error('ML prediction error response:', mlErr.response.status, mlErr.response.data);
      } else {
        console.error('ML prediction error:', mlErr && mlErr.message ? mlErr.message : mlErr);
      }
    }

    const pet = await Pet.create({
      name,
      age,
      area,
      justification,
      email,
      phone,
      type,
      breed,
      filename,
      status: 'Pending',
      adoptionLikelihood
    });

    res.status(200).json(pet);

    // Send confirmation email asynchronously (do not block response)
    (async () => {
      try {
        const smtpHost = process.env.SMTP_HOST;
        const smtpPort = process.env.SMTP_PORT;
        const smtpUser = process.env.SMTP_USER;
        const smtpPass = process.env.SMTP_PASS;
        const mailFrom = process.env.MAIL_FROM || (smtpUser || 'no-reply@pawfinds.local');

        // Prepare transporter. If SMTP isn't configured, fall back to an
        // Ethereal test account so developers can preview emails locally.
        let transporter;
        let usingTestAccount = false;

        if (!smtpHost || !smtpPort) {
          try {
            console.log('SMTP not configured - creating Ethereal test account for local email preview.');
            const testAccount = await nodemailer.createTestAccount();
            transporter = nodemailer.createTransport({
              host: 'smtp.ethereal.email',
              port: 587,
              secure: false,
              auth: { user: testAccount.user, pass: testAccount.pass }
            });
            usingTestAccount = true;
          } catch (ethErr) {
            console.error('Failed to create Ethereal test account - skipping confirmation email:', ethErr && ethErr.message ? ethErr.message : ethErr);
            return;
          }
        } else {
          transporter = nodemailer.createTransport({
            host: smtpHost,
            port: parseInt(smtpPort, 10),
            secure: String(smtpPort) === '465', // true for 465, false for other ports
            auth: smtpUser && smtpPass ? { user: smtpUser, pass: smtpPass } : undefined
          });
        }

        // Verify transporter so we surface connection/auth errors early
        try {
          await transporter.verify();
          console.log('SMTP transporter verified' + (usingTestAccount ? ' (Ethereal)' : ''));
        } catch (verifyErr) {
          console.error('SMTP transporter verify failed:', verifyErr && verifyErr.message ? verifyErr.message : verifyErr);
          // If verify fails and we're not using Ethereal, skip sending to avoid silent failures
          if (!usingTestAccount) {
            return;
          }
        }

        const mailOptions = {
          from: mailFrom,
          to: email,
          subject: 'Pet submission received - PawFinds',
          text: `Hi ${name || 'there'},\n\nThank you for submitting your pet to PawFinds. We received your submission and it is currently under review.\n\nSubmission details:\n- Name: ${name || '-'}\n- Type: ${type || '-'}\n- Breed: ${breed || '-'}\n- Age: ${age || '-'} months\n${adoptionLikelihood !== null && adoptionLikelihood !== undefined ? `- Estimated adoption likelihood: ${adoptionLikelihood}%\n` : ''}\nWe will contact you at ${email || phone || 'the contact you provided'} with updates.\n\nThank you,\nPawFinds Team`,
          html: `<p>Hi ${name || 'there'},</p><p>Thank you for submitting your pet to <strong>PawFinds</strong>. We received your submission and it is currently under review.</p><p><strong>Submission details:</strong><br/>Name: ${name || '-'}<br/>Type: ${type || '-'}<br/>Breed: ${breed || '-'}<br/>Age: ${age || '-'} months<br/>${adoptionLikelihood !== null && adoptionLikelihood !== undefined ? `<br/><strong>Estimated adoption likelihood:</strong> ${adoptionLikelihood}%` : ''}</p><p>We will contact you at ${email || phone || 'the contact you provided'} with updates.</p><p>Thank you,<br/>PawFinds Team</p>`
        };

        transporter.sendMail(mailOptions)
          .then(info => {
            if (usingTestAccount) {
              // When using Ethereal, a preview URL is available
              const previewUrl = nodemailer.getTestMessageUrl(info);
              console.log('Confirmation email sent (Ethereal). Preview URL:', previewUrl);
            } else {
              console.log('Confirmation email sent:', info && info.messageId ? info.messageId : info);
            }
          })
          .catch(err => {
            console.error('Error sending confirmation email:', err && err.message ? err.message : err);
          });
      } catch (mailErr) {
        console.error('Unexpected error while preparing confirmation email:', mailErr && mailErr.message ? mailErr.message : mailErr);
      }
    })();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const approveRequest = async (req, res) => {
  try {
    const id = req.params.id;
    const { email, phone, status } = req.body;
    const pet = await Pet.findByIdAndUpdate(id, { email, phone, status }, { new: true });

    if (!pet) {
      return res.status(404).json({ error: 'Pet not found' });
    }

    res.status(200).json(pet);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const allPets = async (reqStatus, req, res) => {
  try {
    const data = await Pet.find({ status: reqStatus }).sort({ updatedAt: -1 });
    if (data.length > 0) {
      res.status(200).json(data);
    } else {
      res.status(404).json({ error: 'No data found' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Advanced filter function with AND logic
const filterPets = async (req, res) => {
  try {
    const { type = 'all', location = '', age = '', breed = '' } = req.query;
    
    // Build filter query
    const query = { status: 'Approved' };

    // Type filter
    if (type && type !== 'all' && type !== 'All Pets') {
      query.type = type;
    }

    // Location filter (case-insensitive, partial match)
    if (location && location.trim()) {
      query.area = { $regex: location.trim(), $options: 'i' };
    }

    // Age filter (exact match or numeric range)
    if (age && age.trim()) {
      query.age = { $regex: age.trim(), $options: 'i' };
    }

    // Breed filter with validation
    if (breed && breed.trim()) {
      // Only apply breed filter if type is specified and breed is valid
      if (type && type !== 'all' && type !== 'All Pets') {
        if (!isValidBreed(type, breed)) {
          return res.status(400).json({
            error: `Invalid breed for species "${type}"`,
            message: `"${breed}" is not a valid ${type} breed. Please select a valid breed.`,
            validBreeds: BREED_MAP[type] || []
          });
        }
      }
      query.breed = { $regex: breed.trim(), $options: 'i' };
    }

    // Execute query with all filters (AND logic)
    const data = await Pet.find(query).sort({ updatedAt: -1 });

    if (data.length > 0) {
      res.status(200).json(data);
    } else {
      res.status(200).json([]);
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const deletePost = async (req, res) => {
  try {
    const id = req.params.id;
    const pet = await Pet.findByIdAndDelete(id);
    if (!pet) {
      return res.status(404).json({ error: 'Pet not found' });
    }
    const filePath = path.join(__dirname, '../images', pet.filename);

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    res.status(200).json({ message: 'Pet deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  postPetRequest,
  approveRequest,
  deletePost,
  allPets,
  filterPets
};
