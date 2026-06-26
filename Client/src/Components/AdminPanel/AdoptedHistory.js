import React, { useState, useEffect, useCallback } from 'react';
import AdoptedCards from './AdoptedCards';
import { useAuthContext } from '../../hooks/UseAuthContext';

const AdoptedHistory = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthContext();
  const token = user?.token;

  const fetchAdoptedPets = useCallback(async () => {
    if (!token) return;
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/adoptedPets`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) {
        throw new Error('An error occurred while fetching adopted pets');
      }
      const data = await response.json();
      setRequests(data);
    } catch (error) {
      console.error('Error fetching adopted pets:', error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    fetchAdoptedPets();
  }, [fetchAdoptedPets, token]);

  return (
    <div className='pet-container'>
      {loading ? (
        <p>Loading...</p>
      ) :
        requests.length > 0 ? (
          requests.map((request) => (
            <AdoptedCards
              key={request._id}
              pet={request}
              updateCards={fetchAdoptedPets}
              deleteBtnText="Delete History"
              approveBtn={false}
            />
          ))
        ) : (
          <p>No Adopted Pets available</p>
        )}
    </div>
  );
};

export default AdoptedHistory;
