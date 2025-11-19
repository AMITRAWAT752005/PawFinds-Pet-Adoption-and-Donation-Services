import React, { useEffect, useState } from "react";
import PetsViewer from "./PetsViewer";

const Pets = () => {
  const [filter, setFilter] = useState("all");
  const [location, setLocation] = useState("");
  const [age, setAge] = useState("");
  const [breed, setBreed] = useState("");
  const [petsData, setPetsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [validationError, setValidationError] = useState(null);
  const [availableBreeds, setAvailableBreeds] = useState([]);

  const BREED_MAP = {
    Dog: ['Labrador', 'German Shepherd', 'Golden Retriever', 'Bulldog', 'Poodle', 'Beagle', 'Yorkshire Terrier', 'Dachshund', 'Boxer', 'Siberian Husky', 'Other'],
    Cat: ['Persian', 'Siamese', 'Bengal', 'Maine Coon', 'Ragdoll', 'British Shorthair', 'Scottish Fold', 'Sphynx', 'Russian Blue', 'Abyssinian', 'Other'],
    Rabbit: ['Holland Lop', 'Flemish Giant', 'Dwarf', 'Angora', 'Rex', 'Lionhead', 'Mini Lop', 'Other'],
    Bird: ['Parrot', 'Canary', 'Cockatiel', 'Finch', 'Macaw', 'Budgie', 'Other'],
    Fish: ['Goldfish', 'Betta', 'Guppy', 'Tetra', 'Angelfish', 'Catfish', 'Other'],
    Other: ['Unknown', 'Other']
  };

  // Fetch pets with advanced filters
  useEffect(() => {
    const fetchPets = async () => {
      try {
        setLoading(true);
        setError(null);
        setValidationError(null);

        // Build query parameters
        const params = new URLSearchParams();
        if (filter && filter !== 'all') {
          params.append('type', filter);
        }
        if (location.trim()) {
          params.append('location', location);
        }
        if (age.trim()) {
          params.append('age', age);
        }
        if (breed.trim()) {
          params.append('breed', breed);
        }

        const response = await fetch(`http://localhost:4000/approvedPets/filter?${params.toString()}`);
        
        if (!response.ok) {
          const errorData = await response.json();
          if (errorData.error) {
            setValidationError(errorData.message || errorData.error);
            setPetsData([]);
          } else {
            throw new Error('Failed to fetch pets');
          }
        } else {
          const data = await response.json();
          setPetsData(data || []);
          setValidationError(null);
        }
      } catch (err) {
        setError(err.message);
        setPetsData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPets();
  }, [filter, location, age, breed]);

  // Update available breeds when filter changes
  useEffect(() => {
    if (filter && filter !== 'all') {
      setAvailableBreeds(BREED_MAP[filter] || []);
    } else {
      setAvailableBreeds([]);
    }
    setBreed(''); // Reset breed when type changes
  }, [filter]);

  const handleTypeChange = (e) => {
    setFilter(e.target.value);
  };

  const handleLocationChange = (e) => {
    setLocation(e.target.value);
  };

  const handleAgeChange = (e) => {
    setAge(e.target.value);
  };

  const handleBreedChange = (e) => {
    setBreed(e.target.value);
  };

  const handleResetFilters = () => {
    setFilter('all');
    setLocation('');
    setAge('');
    setBreed('');
  };

  return (
    <>
      <div className="filter-controls" style={{ marginBottom: '24px' }}>
        <div style={{
          backgroundColor: '#f9f9f9',
          padding: '20px',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ marginTop: 0, marginBottom: '16px', color: '#333' }}>
            Filter Pets
          </h3>

          {validationError && (
            <div style={{
              backgroundColor: '#ffebee',
              color: '#c62828',
              padding: '12px',
              borderRadius: '4px',
              marginBottom: '16px',
              fontSize: '14px'
            }}>
              ⚠️ {validationError}
            </div>
          )}

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px',
            marginBottom: '16px'
          }}>
            {/* Type Filter */}
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#333' }}>
                Pet Type:
              </label>
              <select
                value={filter}
                onChange={handleTypeChange}
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '4px',
                  border: '1px solid #ddd',
                  fontSize: '14px',
                  backgroundColor: '#fff',
                  cursor: 'pointer'
                }}
              >
                <option value="all">All Pets</option>
                <option value="Dog">Dogs</option>
                <option value="Cat">Cats</option>
                <option value="Rabbit">Rabbits</option>
                <option value="Bird">Birds</option>
                <option value="Fish">Fishs</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Location Filter */}
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#333' }}>
                Location:
              </label>
              <input
                type="text"
                placeholder="e.g., ddn, Mumbai, NYC..."
                value={location}
                onChange={handleLocationChange}
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '4px',
                  border: '1px solid #ddd',
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {/* Age Filter */}
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#333' }}>
                Age:
              </label>
              <input
                type="text"
                placeholder="e.g., 2 years, 4 months..."
                value={age}
                onChange={handleAgeChange}
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '4px',
                  border: '1px solid #ddd',
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {/* Breed Filter */}
            {filter && filter !== 'all' && (
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#333' }}>
                  Breed:
                </label>
                {availableBreeds.length > 0 ? (
                  <select
                    value={breed}
                    onChange={handleBreedChange}
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: '4px',
                      border: '1px solid #ddd',
                      fontSize: '14px',
                      backgroundColor: '#fff',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="">-- Any Breed --</option>
                    {availableBreeds.map((b, idx) => (
                      <option key={idx} value={b}>{b}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    placeholder="Enter breed..."
                    value={breed}
                    onChange={handleBreedChange}
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: '4px',
                      border: '1px solid #ddd',
                      fontSize: '14px',
                      boxSizing: 'border-box'
                    }}
                  />
                )}
              </div>
            )}
          </div>

          {/* Reset button */}
          {(filter !== 'all' || location || age || breed) && (
            <button
              onClick={handleResetFilters}
              style={{
                padding: '10px 16px',
                backgroundColor: '#f44336',
                color: '#fff',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '500',
                transition: 'all 0.2s'
              }}
              onMouseOver={(e) => e.target.style.backgroundColor = '#d32f2f'}
              onMouseOut={(e) => e.target.style.backgroundColor = '#f44336'}
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      <div className="pet-container">
        {loading ? (
          <p>Loading pets...</p>
        ) : error ? (
          <p className="oops-msg">Error: {error}</p>
        ) : petsData.length > 0 ? (
          petsData.map((petDetail, index) => (
            <PetsViewer pet={petDetail} key={index} />
          ))
        ) : (
          <p className="oops-msg">
            {validationError ? 'No matching pets found.' : 'No pets available'}
          </p>
        )}
      </div>
    </>
  );
};

export default Pets;
