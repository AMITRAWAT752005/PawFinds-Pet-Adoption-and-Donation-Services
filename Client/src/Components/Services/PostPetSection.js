import React, { useState, useEffect } from "react";
import postPet from "./images/postPet.png";

const PostPetSection = () => {
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [area, setArea] = useState("");
  const [breed, setBreed] = useState("");
  const [justification, setJustification] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [formError, setFormError] = useState(false);
  const [emailError, setEmailError] = useState(false);
  const [ageError, setAgeError] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [type, setType] = useState("None");
  const [picture, setPicture] = useState(null);
  const [fileName, setFileName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [likelihood, setLikelihood] = useState(null);
  const [isCalculatingLikelihood, setIsCalculatingLikelihood] = useState(false);
  const [likelihoodError, setLikelihoodError] = useState(null); 

  useEffect(() => {
    if (!isSubmitting) {
      setEmailError(false);
      setAgeError(false);
      setFormError(false);
    }
  }, [isSubmitting]);

  const togglePopup = () => {
    setShowPopup(!showPopup);
  };

  const isEmailValid = (email) => {
    // Allow most common valid email formats (not fully RFC but practical for forms)
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailPattern.test(email);
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setPicture(selectedFile);
      setFileName(selectedFile.name);
    }
  };

  const handleCalculateLikelihood = async () => {
    setIsCalculatingLikelihood(true);
    setLikelihood(null);
    setLikelihoodError(null);

    // Parse age to months
    const ageRaw = age || '';
    let ageMonths = 0;
    const m = String(ageRaw).match(/(\d+)/);
    if (m) ageMonths = parseInt(m[1], 10);

    const payload = {
      PetType: type !== "None" ? type : "Unknown",
      Breed: breed,
      AgeMonths: ageMonths,
      Color: "",
      Vaccinated: false,
      HealthCondition: "Unknown",
      AdoptionFee: 0,
      PreviousOwner: false
    };

    try {
      const response = await fetch('http://localhost:4000/calculate-likelihood', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(`Prediction failed: ${response.status} ${text}`);
      }

      const data = await response.json();
      setLikelihood(data.likelihood_percentage ?? Math.round((data.probability || 0) * 100));
      setLikelihoodError(null);
    } catch (error) {
      console.error('Error calculating likelihood:', error);
      setLikelihoodError('Unable to calculate likelihood. Please check your inputs and try again.');
      setLikelihood(null);
    } finally {
      setIsCalculatingLikelihood(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !name ||
      !age ||
      !breed ||
      !area ||
      !justification ||
      !email ||
      !phone ||
      !fileName ||
      type === "None" ||
      ageError
    ) {
      setFormError(true);
      return;
    }

    if (!isEmailValid(email)) {
      setEmailError(true);
      return;
    }

    setIsSubmitting(true);

    const formData = new FormData();
    formData.append("name", name);
    formData.append("age", age);
    formData.append("area", area);
    formData.append("justification", justification);
    formData.append("email", email);
    formData.append("phone", phone);
    formData.append("type", type);
  formData.append("breed", breed);

    if (picture) {
      formData.append("picture", picture);
    }

    try {
      const response = await fetch("http://localhost:4000/services", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Network response was not ok");
      }

      console.log("Form submitted successfully");

      setEmailError(false);
      setFormError(false);
      setName("");
      setAge("");
      setArea("");
      setJustification("");
      setEmail("");
      setPhone("");
      setPicture(null);
      setFileName("");
      togglePopup();
    } catch (error) {
      console.error("Error submitting form:", error);
    } finally {
      setIsSubmitting(false);
    }
  };


  return (
    <section className="post-pet-section">
      <h2>Post a Pet for Adoption</h2>
      <img src={postPet} alt="Pet Looking for a Home" />

      <form onSubmit={handleSubmit} encType="multipart/form-data">
        <div className="input-box">
          <label>Name:</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="input-box">
          <label>Pet Age:</label>
          <input
            type="text"
            value={age}
            onChange={(e) => {setAge(e.target.value);}}
          />
        </div>

        <div className="input-box">
          <label>Breed:</label>
          <input
            type="text"
            value={breed}
            onChange={(e) => setBreed(e.target.value)}
          />
        </div>

        <div className="input-box">
          <button type="button" onClick={handleCalculateLikelihood} disabled={isCalculatingLikelihood || !name || !breed || !type || type === "None"} style={{marginTop: '10px'}}>
            {isCalculatingLikelihood ? "Calculating..." : "Calculate Adoption Likelihood"}
          </button>
          {likelihood !== null && (
            <div style={{marginTop: '12px', padding: '10px', backgroundColor: '#e8f5e9', borderRadius: '4px'}}>
              <h4 style={{margin: '0 0 6px 0', color: '#2e7d32'}}>Adoption Likelihood: {likelihood}%</h4>
              <div style={{width: '100%', height: '20px', backgroundColor: '#ccc', borderRadius: '4px', overflow: 'hidden'}}>
                <div style={{width: `${likelihood}%`, height: '100%', backgroundColor: '#4caf50', transition: 'width 0.3s'}}></div>
              </div>
              <p style={{fontSize: '12px', margin: '6px 0 0 0', color: '#555'}}>This is an estimate based on historical data and is not a guarantee of adoption.</p>
            </div>
          )}
          {likelihoodError && (
            <div style={{marginTop: '12px', padding: '10px', backgroundColor: '#ffebee', borderRadius: '4px'}}>
              <p style={{margin: '0', color: '#c62828', fontSize: '13px'}}>{likelihoodError}</p>
            </div>
          )}
        </div>

        <div className="input-box">
          <label>Picture:</label>
          <label className="file-input-label">
            <span className="file-input-text">
              {fileName || "Choose a Picture"}
            </span>
            <input
              className="file-input"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
            />
          </label>
        </div>

        <div className="input-box">
          <label>Location:</label>
          <input
            type="text"
            value={area}
            onChange={(e) => setArea(e.target.value)}
          />
        </div>

        <div className="filter-selection-service">
          <label>Type:</label>
          <select
            value={type}
            onChange={(event) => setType(event.target.value)}
          >
            <option value="None">None</option>
            <option value="Dog">Dog</option>
            <option value="Cat">Cat</option>
            <option value="Rabbit">Rabbit</option>
            <option value="Bird">Bird</option>
            <option value="Fish">Fish</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="input-box">
          <h3>Justification for giving a pet</h3>
          <textarea
            rows="4"
            value={justification}
            onChange={(e) => setJustification(e.target.value)}
          ></textarea>
        </div>

        <h3>Contact Information</h3>

        <div className="input-box">
          <label>Email:</label>
          <input
            type="text"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="input-box">
          <label>Ph.No:</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>

        {emailError && (
          <p className="error-message">Please provide a valid email address.</p>
        )}
        {formError && (
          <p className="error-message">Please fill out all fields correctly.</p>
        )}

        <button type="submit" className="cta-button" disabled={isSubmitting}>
          {isSubmitting ? "Submitting..." : "Submit Your Pet"}
        </button>

        {showPopup && (
          <div className="popup">
            <div className="popup-content">
              <h4>Application Submitted; we'll get in touch with you soon.</h4>
            </div>
            <button onClick={togglePopup} className="close-btn">
              Close <i className="fa fa-times"></i>
            </button>
          </div>
        )}
      </form>
    </section>
  );
};

export default PostPetSection;
