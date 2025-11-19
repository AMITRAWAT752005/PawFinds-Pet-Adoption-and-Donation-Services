import React, { useState, useMemo } from 'react';

// Breed mappings by species
const BREED_MAP = {
  Dog: ['Labrador', 'German Shepherd', 'Golden Retriever', 'Bulldog', 'Poodle', 'Beagle', 'Yorkshire Terrier', 'Dachshund', 'Boxer', 'Siberian Husky', 'Other'],
  Cat: ['Persian', 'Siamese', 'Bengal', 'Maine Coon', 'Ragdoll', 'British Shorthair', 'Scottish Fold', 'Sphynx', 'Russian Blue', 'Abyssinian', 'Other'],
  Rabbit: ['Holland Lop', 'Flemish Giant', 'Dwarf', 'Angora', 'Rex', 'Lionhead', 'Mini Lop', 'Other'],
  Bird: ['Parrot', 'Canary', 'Cockatiel', 'Finch', 'Macaw', 'Budgie', 'Other'],
  Fish: ['Goldfish', 'Betta', 'Guppy', 'Tetra', 'Angelfish', 'Catfish', 'Other'],
  Other: ['Unknown', 'Other']
};

const MissingFieldsModal = ({ isOpen, onClose, onSubmit, missingFields, petType = 'Unknown' }) => {
  const [formData, setFormData] = useState({});
  const [validationErrors, setValidationErrors] = useState({});

  const availableBreeds = useMemo(() => {
    return BREED_MAP[petType] || BREED_MAP['Other'];
  }, [petType]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear validation error when user changes the field
    if (validationErrors[name]) {
      setValidationErrors(prev => {
        const updated = { ...prev };
        delete updated[name];
        return updated;
      });
    }
  };

  const validateData = () => {
    const errors = {};
    
    // Validate breed if it's in missing fields
    if (missingFields.includes('Breed') && formData.Breed) {
      const isValidBreed = availableBreeds.includes(formData.Breed);
      if (!isValidBreed) {
        errors.Breed = `"${formData.Breed}" is not a valid ${petType} breed. Please select from the list or choose "Other".`;
      }
    }
    
    // Check required fields are filled
    missingFields.forEach(field => {
      if (!formData[field] || formData[field].trim() === '') {
        errors[field] = `${field} is required`;
      }
    });

    return errors;
  };

  const handleSubmit = () => {
    const errors = validateData();
    
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }
    
    onSubmit(formData);
    setFormData({});
    setValidationErrors({});
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000
    }}>
      <div style={{
        backgroundColor: '#fff',
        borderRadius: '8px',
        padding: '24px',
        maxWidth: '500px',
        width: '90%',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        maxHeight: '80vh',
        overflowY: 'auto'
      }}>
        <h3 style={{ marginTop: 0, marginBottom: '16px', color: '#333' }}>
          Missing Information
        </h3>
        <p style={{ color: '#666', marginBottom: '20px', fontSize: '14px' }}>
          Please provide the following information to calculate adoption likelihood:
        </p>
        
        {petType !== 'Unknown' && petType !== 'None' && (
          <p style={{ color: '#2196F3', fontSize: '13px', marginBottom: '16px', backgroundColor: '#e3f2fd', padding: '8px', borderRadius: '4px' }}>
            ℹ️ Pet Type: <strong>{petType}</strong>
          </p>
        )}

        {missingFields && missingFields.map(field => (
          <div key={field} style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '6px', color: '#333', fontWeight: '500', fontSize: '14px' }}>
              {field}: <span style={{ color: '#d32f2f' }}>*</span>
            </label>
            
            {field === 'Breed' && availableBreeds ? (
              <select
                name={field}
                value={formData[field] || ''}
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: validationErrors[field] ? '2px solid #d32f2f' : '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px',
                  boxSizing: 'border-box',
                  backgroundColor: '#fff',
                  cursor: 'pointer'
                }}
              >
                <option value="">-- Select {field} --</option>
                {availableBreeds.map((breed, idx) => (
                  <option key={idx} value={breed}>{breed}</option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                name={field}
                value={formData[field] || ''}
                onChange={handleChange}
                placeholder={`Enter ${field.toLowerCase()}`}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: validationErrors[field] ? '2px solid #d32f2f' : '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }}
              />
            )}
            
            {validationErrors[field] && (
              <p style={{ color: '#d32f2f', fontSize: '12px', margin: '6px 0 0 0' }}>
                ⚠️ {validationErrors[field]}
              </p>
            )}
          </div>
        ))}

        <div style={{ display: 'flex', gap: '10px', marginTop: '24px' }}>
          <button
            onClick={onClose}
            style={{
              flex: 1,
              padding: '10px',
              backgroundColor: '#f0f0f0',
              border: '1px solid #ddd',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              color: '#333',
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => e.target.style.backgroundColor = '#e0e0e0'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#f0f0f0'}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            style={{
              flex: 1,
              padding: '10px',
              backgroundColor: '#4caf50',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => e.target.style.backgroundColor = '#45a049'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#4caf50'}
          >
            Calculate
          </button>
        </div>
      </div>
    </div>
  );
};

export default MissingFieldsModal;
