from fastapi.testclient import TestClient
from app import app

client = TestClient(app)


def test_health():
    r = client.get('/health')
    assert r.status_code == 200
    data = r.json()
    assert 'status' in data


def test_predict_fallback():
    # Without a real model, the service should return fallback probability 0.5 -> 50%
    payload = {
        "PetType": "Dog",
        "Breed": "Labrador",
        "AgeMonths": 24
    }
    r = client.post('/predict', json=payload)
    assert r.status_code == 200
    data = r.json()
    assert 'likelihood_percentage' in data
    assert 0 <= data['likelihood_percentage'] <= 100
