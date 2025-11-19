#!/usr/bin/env python3
"""
Train adoption likelihood model on the provided dataset
"""
import json
import joblib
import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix
import warnings
warnings.filterwarnings('ignore')

print("="*60)
print("🚀 Training Adoption Likelihood Model")
print("="*60)

# Load dataset
print("\n📂 Loading dataset...")
try:
    with open('pets_50.json', 'r') as f:
        data = json.load(f)
    print(f"✅ Loaded {len(data)} pet records")
except Exception as e:
    print(f"❌ Error loading dataset: {e}")
    exit(1)

# Convert to DataFrame
df = pd.DataFrame(data)
print(f"\n📊 Dataset shape: {df.shape}")
print(f"📝 Columns: {list(df.columns)}")

# Check for target variable
print(f"\n🔍 Dataset preview:")
print(df.head(3))

# Create target variable based on status and other features
print(f"\n🔧 Creating adoption likelihood target...")

# Convert age to months if needed
if 'age' in df.columns:
    df['AgeMonths'] = df['age'].apply(lambda x: 
        int(''.join(filter(str.isdigit, str(x)))) if isinstance(x, str) else 0
    )
else:
    df['AgeMonths'] = 24  # default

# Create adoption likelihood based on heuristics
def calculate_adoption_likelihood(row):
    score = 0.5  # base score
    
    # Dogs and cats more likely to be adopted
    if row.get('type') in ['Dog', 'Cat']:
        score += 0.2
    
    # Younger pets more adoptable
    age_months = row.get('AgeMonths', 24)
    if 0 < age_months < 60:
        score += 0.15
    
    # Vaccinated pets more attractive
    if row.get('status') == 'Approved':
        score += 0.15
    
    # Adjust based on justification length (more detail = more likely)
    just = str(row.get('justification', ''))
    if len(just) > 50:
        score += 0.1
    
    return min(int(score * 100), 95)  # Cap at 95%

df['adoption_likelihood'] = df.apply(calculate_adoption_likelihood, axis=1)
print(f"✅ Created adoption_likelihood target variable")
print(f"   Distribution: {(df['adoption_likelihood'] > 50).value_counts().to_dict()}")

# Prepare features
print(f"\n🔧 Preparing features...")

# Define feature columns - use only available columns, avoid duplicates
feature_cols = []
if 'type' in df.columns:
    feature_cols.append('type')
if 'breed' in df.columns:
    feature_cols.append('breed')
if 'AgeMonths' in df.columns:
    feature_cols.append('AgeMonths')
if 'status' in df.columns:
    feature_cols.append('status')
    
target_col = 'adoption_likelihood'

# Remove any duplicates
feature_cols = list(dict.fromkeys(feature_cols))
print(f"✅ Feature columns: {feature_cols}")

if not feature_cols:
    print("❌ Could not identify feature columns")
    print(f"Available columns: {list(df.columns)}")
    exit(1)

# Prepare data
X = df[feature_cols].copy()
y = df[target_col].copy()

print(f"\n📊 Data shapes:")
print(f"   X: {X.shape}")
print(f"   y: {y.shape}")
print(f"   Target distribution: {y.value_counts().to_dict()}")

# Handle missing values
print(f"\n🔧 Handling missing values...")
print(f"   Missing values before: {X.isnull().sum().sum()}")
X = X.fillna(X.mean(numeric_only=True))
X = X.fillna('Unknown')
print(f"   Missing values after: {X.isnull().sum().sum()}")

# Identify numeric and categorical columns
numeric_cols = X.select_dtypes(include=[np.number]).columns.tolist()
categorical_cols = X.select_dtypes(include=['object']).columns.tolist()

print(f"   Numeric columns: {numeric_cols}")
print(f"   Categorical columns: {categorical_cols}")

# Encode categorical variables
label_encoders = {}
X_encoded = X.copy()

for col in categorical_cols:
    le = LabelEncoder()
    X_encoded[col] = le.fit_transform(X_encoded[col].astype(str))
    label_encoders[col] = le
    print(f"   ✅ Encoded {col}: {dict(zip(le.classes_, le.transform(le.classes_)))}")

# Scale features
print(f"\n🔧 Scaling features...")
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X_encoded)
print(f"   ✅ Features scaled to zero mean and unit variance")

# Train-test split
print(f"\n🔀 Splitting data (80/20)...")
X_train, X_test, y_train, y_test = train_test_split(
    X_scaled, y, test_size=0.2, random_state=42, stratify=y
)
print(f"   Training set: {X_train.shape[0]} samples")
print(f"   Test set: {X_test.shape[0]} samples")

# Train model
print(f"\n🤖 Training Random Forest model...")
model = RandomForestClassifier(
    n_estimators=100,
    max_depth=10,
    min_samples_split=5,
    random_state=42,
    n_jobs=-1,
    verbose=1
)
model.fit(X_train, y_train)
print(f"   ✅ Model trained successfully")

# Evaluate
print(f"\n📈 Model Evaluation:")
y_pred_train = model.predict(X_train)
y_pred_test = model.predict(X_test)

train_acc = accuracy_score(y_train, y_pred_train)
test_acc = accuracy_score(y_test, y_pred_test)
precision = precision_score(y_test, y_pred_test, average='weighted', zero_division=0)
recall = recall_score(y_test, y_pred_test, average='weighted', zero_division=0)
f1 = f1_score(y_test, y_pred_test, average='weighted', zero_division=0)

print(f"   Training Accuracy: {train_acc:.2%}")
print(f"   Test Accuracy: {test_acc:.2%}")
print(f"   Precision: {precision:.2%}")
print(f"   Recall: {recall:.2%}")
print(f"   F1-Score: {f1:.2%}")

# Feature importance
print(f"\n🎯 Top 5 Important Features:")
feature_importance = pd.DataFrame({
    'feature': feature_cols,
    'importance': model.feature_importances_
}).sort_values('importance', ascending=False)
print(feature_importance.head())

# Save model
print(f"\n💾 Saving model artifacts...")
joblib.dump(model, 'adoption_model.pkl')
print(f"   ✅ Saved adoption_model.pkl")

joblib.dump(scaler, 'preprocessor.pkl')
print(f"   ✅ Saved preprocessor.pkl")

# Save metadata
metadata = {
    "model_type": "RandomForestClassifier",
    "scaler_type": "StandardScaler",
    "features": feature_cols,
    "numeric_cols": numeric_cols,
    "categorical_cols": categorical_cols,
    "label_encoders": {col: list(label_encoders[col].classes_) for col in categorical_cols},
    "training_accuracy": float(train_acc),
    "test_accuracy": float(test_acc),
    "precision": float(precision),
    "recall": float(recall),
    "f1_score": float(f1),
    "n_samples": len(df),
    "n_features": len(feature_cols),
    "version": "2.0_trained"
}

with open('metadata.json', 'w') as f:
    json.dump(metadata, f, indent=2)
print(f"   ✅ Saved metadata.json")

print(f"\n" + "="*60)
print(f"✅ MODEL TRAINING COMPLETE!")
print(f"="*60)
print(f"\nModel Performance: {test_acc:.2%} accuracy on test set")
print(f"\nFiles created:")
print(f"  - adoption_model.pkl")
print(f"  - preprocessor.pkl")
print(f"  - metadata.json")
print(f"\nYou can now use these files with the FastAPI service!")
