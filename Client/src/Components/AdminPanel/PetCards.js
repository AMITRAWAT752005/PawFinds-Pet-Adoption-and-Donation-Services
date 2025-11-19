import React, { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import MissingFieldsModal from './MissingFieldsModal';

const PetCards = (props) => {
  const [showJustificationPopup, setShowJustificationPopup] = useState(false);
  const [showErrorPopup, setShowErrorPopup] = useState(false);
  const [showApproved, setShowApproved] = useState(false);
  const [showDeletedSuccess, setshowDeletedSuccess] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isApproving, setIsApproving] = useState(false);
  const [likelihood, setLikelihood] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [showMissingFieldsModal, setShowMissingFieldsModal] = useState(false);
  const [missingFields, setMissingFields] = useState([]);

  const truncateText = (text, maxLength) => {
    if (text.length <= maxLength) {
      return text;
    }
    return text.substring(0, maxLength) + '...';
  };

  const maxLength = 40;

  const formatTimeAgo = (updatedAt) => {
    const date = new Date(updatedAt);
    return formatDistanceToNow(date, { addSuffix: true });
  };

  const handleApprove = async () => {
    setIsApproving(true);
    try {
      const response = await fetch(`http://localhost:4000/approving/${props.pet._id}`, {
        method: 'PUT',
        body: JSON.stringify({
          status: "Approved"
        }),
        headers: {
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        setShowErrorPopup(true);
      } else {
        setShowApproved(true);
      }
    } catch (err) {
      setShowErrorPopup(true);
    } finally {
      setIsApproving(false);
    }
  }

  const deleteFormsAdoptedPet = async () => {
    setIsDeleting(true)
    try {
      const deleteResponses = await fetch(`http://localhost:4000/form/delete/many/${props.pet._id}`, {
        method: 'DELETE'
      });
      if (!deleteResponses.ok) {
        throw new Error('Failed to delete forms');
      }
    } catch (err) {
    }finally{
      handleReject();
    }
  }

  const handleMissingFieldsSubmit = async (formData) => {
    setShowMissingFieldsModal(false);
    setIsCalculating(true);
    setLikelihood(null);

    try {
      const ageRaw = props.pet.age || props.pet.AgeMonths || '';
      let ageMonths = null;
      if (typeof ageRaw === 'number') ageMonths = ageRaw;
      else {
        const m = String(ageRaw).match(/(\d+)/);
        if (m) ageMonths = parseInt(m[1], 10);
      }

      const payload = {
        PetType: props.pet.type || props.pet.PetType || 'Unknown',
        Breed: formData['Breed'] || props.pet.breed || props.pet.Breed || '',
        AgeMonths: ageMonths !== null ? ageMonths : 0,
        Color: props.pet.color || props.pet.Color || '',
        Vaccinated: props.pet.vaccinated || props.pet.Vaccinated || false,
        HealthCondition: props.pet.health || props.pet.HealthCondition || 'Unknown',
        AdoptionFee: props.pet.adoptionFee || props.pet.AdoptionFee || 0,
        PreviousOwner: props.pet.previousOwner || props.pet.PreviousOwner || false
      };

      const resp = await fetch('http://localhost:4000/calculate-likelihood', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!resp.ok) {
        const text = await resp.text();
        throw new Error(`Prediction failed: ${resp.status} ${text}`);
      }
      const data = await resp.json();
      setLikelihood(data.likelihood_percentage ?? Math.round((data.probability || 0) * 100));
    } catch (err) {
      console.error('Error calculating likelihood:', err);
      alert('Unable to calculate likelihood. See console for details.');
      setLikelihood(null);
    } finally {
      setIsCalculating(false);
    }
  };

  const handleReject = async () => {
    try {
      const response = await fetch(`http://localhost:4000/delete/${props.pet._id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        setShowErrorPopup(true);
        throw new Error('Failed to delete pet');
      } else {
        setshowDeletedSuccess(true);
      }
    } catch (err) {
      setShowErrorPopup(true);
      console.error('Error deleting pet:', err);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className='req-containter'>
      <div className='pet-view-card'>
        <div className='pet-card-pic'>
          <img src={`http://localhost:4000/images/${props.pet.filename}`} alt={props.pet.name} />
        </div>
        <div className='pet-card-details'>
          <h2>{props.pet.name}</h2>
          <p><b>Type:</b> {props.pet.type}</p>
          <p><b>Age:</b> {props.pet.age}</p>
          <p><b>Location:</b> {props.pet.area}</p>
          {props.pet.breed && props.pet.breed.trim() && (
            <p><b>Breed:</b> {props.pet.breed}</p>
          )}
          <p><b>Owner Email:</b> {props.pet.email}</p>
          <p><b>Owner Phone:</b> {props.pet.phone}</p>
          {likelihood !== null && (
            <div className='likelihood-result' style={{marginTop: '8px'}}>
              <h3>Adoption Likelihood: {likelihood}%</h3>
              <p style={{fontSize: '12px'}}>(This is an estimate based on historical data and is not a guarantee.)</p>
            </div>
          )}
          <p>
            <b>Justification:</b>
            <span>
              {truncateText(props.pet.justification, maxLength)}
              {props.pet.justification.length > maxLength && (
                <span onClick={() => setShowJustificationPopup(!showJustificationPopup)} className='read-more-btn'>
                  Read More
                </span>
              )}
            </span>
          </p>
          <p>{formatTimeAgo(props.pet.updatedAt)}</p>
        </div>
        <div className='app-rej-btn'>
          <div style={{marginBottom: '8px'}}>
            {isCalculating ? (
              <button disabled>Calculating...</button>
            ) : (
              <button onClick={async () => {
                setIsCalculating(true);
                setLikelihood(null);

                const breed = props.pet.breed || props.pet.Breed || '';
                if (!breed) {
                  // Show modal for missing breed
                  setMissingFields(['Breed']);
                  setShowMissingFieldsModal(true);
                  setIsCalculating(false);
                  return;
                }

                try {
                  const ageRaw = props.pet.age || props.pet.AgeMonths || '';
                  let ageMonths = null;
                  if (typeof ageRaw === 'number') ageMonths = ageRaw;
                  else {
                    const m = String(ageRaw).match(/(\d+)/);
                    if (m) ageMonths = parseInt(m[1], 10);
                  }

                  const payload = {
                    PetType: props.pet.type || props.pet.PetType || 'Unknown',
                    Breed: breed,
                    AgeMonths: ageMonths !== null ? ageMonths : 0,
                    Color: props.pet.color || props.pet.Color || '',
                    Vaccinated: props.pet.vaccinated || props.pet.Vaccinated || false,
                    HealthCondition: props.pet.health || props.pet.HealthCondition || 'Unknown',
                    AdoptionFee: props.pet.adoptionFee || props.pet.AdoptionFee || 0,
                    PreviousOwner: props.pet.previousOwner || props.pet.PreviousOwner || false
                  };

                  const resp = await fetch('http://localhost:4000/calculate-likelihood', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                  });
                  if (!resp.ok) {
                    const text = await resp.text();
                    throw new Error(`Prediction failed: ${resp.status} ${text}`);
                  }
                  const data = await resp.json();
                  setLikelihood(data.likelihood_percentage ?? Math.round((data.probability || 0) * 100));
                } catch (err) {
                  console.error('Error calculating likelihood:', err);
                  alert('Unable to calculate likelihood. See console for details.');
                  setLikelihood(null);
                } finally {
                  setIsCalculating(false);
                }
              }}>Calculate Likelihood</button>
            )}
          </div>
          <button onClick={deleteFormsAdoptedPet} disabled={isDeleting || isApproving}>{isDeleting ? (<p>Deleting</p>) : (props.deleteBtnText)}</button>
          {props.approveBtn ?
            <button disabled={isDeleting || isApproving} onClick={handleApprove}>{isApproving ? (<p>Approving</p>) : 'Approve'}</button>
            : ''
          }
        </div>
        {showJustificationPopup && (
          <div className='popup'>
            <div className='popup-content'>
              <h4>Justification:</h4>
              <p>{props.pet.justification}</p>
            </div>
            <button onClick={() => setShowJustificationPopup(!showJustificationPopup)} className='close-btn'>
              Close <i className="fa fa-times"></i>
            </button>
          </div>
        )}
        {showErrorPopup && (
          <div className='popup'>
            <div className='popup-content'>
              <p>Oops!... Connection Error</p>
            </div>
            <button onClick={() => setShowErrorPopup(!showErrorPopup)} className='close-btn'>
              Close <i className="fa fa-times"></i>
            </button>
          </div>
        )}
        {showApproved && (
          <div className='popup'>
            <div className='popup-content'>
              <p>Approval Successful...</p>
              <p>
                Please contact the customer at{' '}
                <a href={`mailto:${props.pet.email}`}>{props.pet.email}</a>{' '}
                or{' '}
                <a href={`tel:${props.pet.phone}`}>{props.pet.phone}</a>{' '}
                to arrange the transfer of the pet from the owner's home to our adoption center.
              </p>
            </div>
            <button onClick={() => {
              setShowApproved(!showApproved)
              props.updateCards()
            }} className='close-btn'>
              Close <i className="fa fa-times"></i>
            </button>
          </div>
        )}

        {showDeletedSuccess && (
          <div className='popup'>
            <div className='popup-content'>
              <p>Deleted Successfully from Database...</p>
            </div>
            <button onClick={() => {
              setshowDeletedSuccess(!showDeletedSuccess)
              props.updateCards()
            }} className='close-btn'>
              Close <i className="fa fa-times"></i>
            </button>
          </div>
        )}

        <MissingFieldsModal
          isOpen={showMissingFieldsModal}
          onClose={() => setShowMissingFieldsModal(false)}
          onSubmit={handleMissingFieldsSubmit}
          missingFields={missingFields}
          petType={props.pet.type || 'Unknown'}
        />

      </div>
    </div>
  );
};

export default PetCards;
