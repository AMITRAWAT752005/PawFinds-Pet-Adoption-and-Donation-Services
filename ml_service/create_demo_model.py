import joblib
import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
import json
import os

# Create dummy training data for demonstration
print("Creating dummy adoption model for testing...")

# Define features that match our metadata
features = [
    'PetType_Bird', 'PetType_Cat', 'PetType_Dog', 'PetType_Fish', 'PetType_Rabbit',
    'AgeMonths', 'Vaccinated', 'PreviousOwner', 'AdoptionFee'
]

# Create some dummy data (100 random samples)
import numpy as np
np.random.seed(42)

X = np.random.rand(100, len(features))
# Add some correlation to adoption likelihood
y = (X[:, 2] * 0.3 + X[:, 4] * 0.2 + X[:, 1] * 0.15 - X[:, 8] * 0.05 > 0.4).astype(int)

X_df = pd.DataFrame(X, columns=features)

print(f"Training data shape: {X_df.shape}")
print(f"Features: {features}")
print(f"Adoption rate: {y.mean()*100:.1f}%")

# Train preprocessor
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X_df)

# Train model
model = LogisticRegression(random_state=42)
model.fit(X_scaled, y)

# Save model
joblib.dump(model, 'adoption_model.pkl')
print("✅ Saved adoption_model.pkl")

# Save preprocessor
joblib.dump(scaler, 'preprocessor.pkl')
print("✅ Saved preprocessor.pkl")

# Create/update metadata
metadata = {
    "features": features,
    "model_type": "LogisticRegression",
    "scaler_type": "StandardScaler",
    "version": "1.0_demo"
}

with open('metadata.json', 'w') as f:
    json.dump(metadata, f, indent=2)
print("✅ Saved metadata.json")

print("\n" + "="*50)
print("✅ DEMO MODEL CREATED SUCCESSFULLY!")
print("="*50)
print("\nTest prediction:")
test_input = {
    'PetType_Dog': 1, 'PetType_Cat': 0, 'PetType_Bird': 0, 'PetType_Fish': 0, 'PetType_Rabbit': 0,
    'AgeMonths': 24, 'Vaccinated': 1, 'PreviousOwner': 0, 'AdoptionFee': 100
}
test_df = pd.DataFrame([test_input])
test_scaled = scaler.transform(test_df)
prob = model.predict_proba(test_scaled)[0][1]
print(f"Sample adoption likelihood: {int(prob*100)}%")
