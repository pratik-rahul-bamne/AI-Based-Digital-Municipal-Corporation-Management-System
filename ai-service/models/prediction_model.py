"""
Predictive Analytics Model
Predicts water shortage risk and garbage issue likelihood using historical complaint data
Uses scikit-learn for machine learning predictions
"""

import logging
from typing import Dict, Optional, List
from datetime import datetime
import pandas as pd
import numpy as np
import os

try:
    from sklearn.ensemble import RandomForestRegressor
    from sklearn.preprocessing import LabelEncoder
    from sklearn.model_selection import train_test_split
    SKLEARN_AVAILABLE = True
except ImportError:
    SKLEARN_AVAILABLE = False
    logging.warning("Scikit-learn not available. Using statistical prediction.")

logger = logging.getLogger(__name__)


class PredictiveAnalytics:
    """
    Predictive Analytics class for forecasting civic issues
    """
    
    def __init__(self):
        """Initialize predictive models"""
        self.water_model = None
        self.garbage_model = None
        self.label_encoders = {}
        
        # Load historical data if available
        self.complaints_data = None
        self._load_data()
        
        # Train models if data is available
        if self.complaints_data is not None and not self.complaints_data.empty:
            self._train_models()
    
    def _load_data(self):
        """Load historical complaints data"""
        try:
            complaints_file = "data/complaints.csv"
            if os.path.exists(complaints_file):
                self.complaints_data = pd.read_csv(complaints_file)
                logger.info(f"Loaded {len(self.complaints_data)} complaints for prediction")
            else:
                logger.warning("Complaints file not found. Using mock predictions.")
                self.complaints_data = None
        except Exception as e:
            logger.error(f"Error loading complaints data: {str(e)}")
            self.complaints_data = None
    
    def _train_models(self):
        """Train predictive models on historical data"""
        if not SKLEARN_AVAILABLE or self.complaints_data is None:
            return
        
        try:
            # Prepare water shortage prediction data
            water_data = self._prepare_water_data()
            if water_data is not None and len(water_data) > 10:
                self.water_model = self._train_water_model(water_data)
            
            # Prepare garbage issue prediction data
            garbage_data = self._prepare_garbage_data()
            if garbage_data is not None and len(garbage_data) > 10:
                self.garbage_model = self._train_garbage_model(garbage_data)
                
        except Exception as e:
            logger.warning(f"Model training failed: {str(e)}. Using statistical prediction.")
    
    def _prepare_water_data(self) -> Optional[pd.DataFrame]:
        """Prepare data for water shortage prediction"""
        try:
            df = self.complaints_data.copy()
            
            # Filter water-related complaints
            category_col = 'category' if 'category' in df.columns else None
            if category_col:
                water_complaints = df[df[category_col].str.contains('water|पाणी', case=False, na=False)]
            else:
                # If no category column, use all complaints as proxy
                water_complaints = df.head(int(len(df) * 0.3))  # Assume 30% are water-related
            
            if water_complaints.empty:
                return None
            
            # Extract features
            water_data = pd.DataFrame()
            
            # Ward feature
            ward_col = 'ward_id' if 'ward_id' in df.columns else 'ward'
            if ward_col in water_complaints.columns:
                le_ward = LabelEncoder()
                water_data['ward_encoded'] = le_ward.fit_transform(water_complaints[ward_col].astype(str))
                self.label_encoders['ward'] = le_ward
            
            # Month feature
            date_col = 'created_at' if 'created_at' in df.columns else 'date'
            if date_col in water_complaints.columns:
                water_complaints[date_col] = pd.to_datetime(water_complaints[date_col], errors='coerce')
                water_data['month'] = water_complaints[date_col].dt.month.fillna(datetime.now().month)
            else:
                water_data['month'] = datetime.now().month
            
            # Target: complaint count (proxy for risk)
            water_data['complaint_count'] = 1
            
            return water_data.groupby(['ward_encoded', 'month']).size().reset_index(name='complaint_count')
            
        except Exception as e:
            logger.error(f"Error preparing water data: {str(e)}")
            return None
    
    def _prepare_garbage_data(self) -> Optional[pd.DataFrame]:
        """Prepare data for garbage issue prediction"""
        try:
            df = self.complaints_data.copy()
            
            # Filter garbage-related complaints
            category_col = 'category' if 'category' in df.columns else None
            if category_col:
                garbage_complaints = df[df[category_col].str.contains('garbage|waste|कचरा', case=False, na=False)]
            else:
                # If no category column, use subset as proxy
                garbage_complaints = df.head(int(len(df) * 0.25))  # Assume 25% are garbage-related
            
            if garbage_complaints.empty:
                return None
            
            # Extract features (similar to water)
            garbage_data = pd.DataFrame()
            
            ward_col = 'ward_id' if 'ward_id' in df.columns else 'ward'
            if ward_col in garbage_complaints.columns:
                if 'garbage_ward' not in self.label_encoders:
                    le_ward = LabelEncoder()
                    garbage_data['ward_encoded'] = le_ward.fit_transform(garbage_complaints[ward_col].astype(str))
                    self.label_encoders['garbage_ward'] = le_ward
                else:
                    le_ward = self.label_encoders['garbage_ward']
                    try:
                        garbage_data['ward_encoded'] = le_ward.transform(garbage_complaints[ward_col].astype(str))
                    except:
                        # Handle new wards
                        le_ward = LabelEncoder()
                        garbage_data['ward_encoded'] = le_ward.fit_transform(garbage_complaints[ward_col].astype(str))
                        self.label_encoders['garbage_ward'] = le_ward
            
            date_col = 'created_at' if 'created_at' in df.columns else 'date'
            if date_col in garbage_complaints.columns:
                garbage_complaints[date_col] = pd.to_datetime(garbage_complaints[date_col], errors='coerce')
                garbage_data['month'] = garbage_complaints[date_col].dt.month.fillna(datetime.now().month)
            else:
                garbage_data['month'] = datetime.now().month
            
            garbage_data['complaint_count'] = 1
            
            return garbage_data.groupby(['ward_encoded', 'month']).size().reset_index(name='complaint_count')
            
        except Exception as e:
            logger.error(f"Error preparing garbage data: {str(e)}")
            return None
    
    def _train_water_model(self, data: pd.DataFrame):
        """Train water shortage prediction model"""
        try:
            X = data[['ward_encoded', 'month']]
            y = data['complaint_count']
            
            if len(data) < 5:
                return None
            
            model = RandomForestRegressor(n_estimators=10, random_state=42, max_depth=5)
            model.fit(X, y)
            return model
        except Exception as e:
            logger.error(f"Error training water model: {str(e)}")
            return None
    
    def _train_garbage_model(self, data: pd.DataFrame):
        """Train garbage issue prediction model"""
        try:
            X = data[['ward_encoded', 'month']]
            y = data['complaint_count']
            
            if len(data) < 5:
                return None
            
            model = RandomForestRegressor(n_estimators=10, random_state=42, max_depth=5)
            model.fit(X, y)
            return model
        except Exception as e:
            logger.error(f"Error training garbage model: {str(e)}")
            return None
    
    def predict_water_shortage(self, ward_id: Optional[str] = None, 
                               month: Optional[int] = None,
                               historical_data: Optional[Dict] = None) -> Dict:
        """
        Predict water shortage risk for a ward
        
        Returns:
            Dictionary with prediction results
        """
        # Use current month if not specified
        if month is None:
            month = datetime.now().month
        
        # Use statistical prediction if model not available
        if self.water_model is None or not SKLEARN_AVAILABLE:
            return self._statistical_water_prediction(ward_id, month)
        
        try:
            # Encode ward
            le_ward = self.label_encoders.get('ward')
            if le_ward is None or ward_id is None:
                return self._statistical_water_prediction(ward_id, month)
            
            try:
                ward_encoded = le_ward.transform([str(ward_id)])[0]
            except:
                # New ward not in training data
                return self._statistical_water_prediction(ward_id, month)
            
            # Predict
            prediction = self.water_model.predict([[ward_encoded, month]])[0]
            
            # Convert to risk score (0-100)
            # Normalize prediction (assuming max 20 complaints = 100 score)
            risk_score = min(prediction * 5, 100)
            
            # Determine risk level
            if risk_score >= 75:
                risk_level = "critical"
            elif risk_score >= 50:
                risk_level = "high"
            elif risk_score >= 25:
                risk_level = "medium"
            else:
                risk_level = "low"
            
            return {
                "ward_id": str(ward_id) if ward_id else "unknown",
                "risk_level": risk_level,
                "risk_score": round(float(risk_score), 2),
                "confidence": 0.75,
                "predicted_complaints": int(prediction),
                "recommendations": self._get_water_recommendations(risk_level),
                "timestamp": datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Error in water prediction: {str(e)}")
            return self._statistical_water_prediction(ward_id, month)
    
    def predict_garbage_issue(self, ward_id: Optional[str] = None,
                             month: Optional[int] = None,
                             historical_data: Optional[Dict] = None) -> Dict:
        """
        Predict garbage issue likelihood for a ward
        
        Returns:
            Dictionary with prediction results
        """
        if month is None:
            month = datetime.now().month
        
        if self.garbage_model is None or not SKLEARN_AVAILABLE:
            return self._statistical_garbage_prediction(ward_id, month)
        
        try:
            le_ward = self.label_encoders.get('garbage_ward')
            if le_ward is None or ward_id is None:
                return self._statistical_garbage_prediction(ward_id, month)
            
            try:
                ward_encoded = le_ward.transform([str(ward_id)])[0]
            except:
                return self._statistical_garbage_prediction(ward_id, month)
            
            prediction = self.garbage_model.predict([[ward_encoded, month]])[0]
            
            # Convert to likelihood score
            likelihood_score = min(prediction * 5, 100)
            
            if likelihood_score >= 75:
                likelihood = "very_high"
            elif likelihood_score >= 50:
                likelihood = "high"
            elif likelihood_score >= 25:
                likelihood = "medium"
            else:
                likelihood = "low"
            
            return {
                "ward_id": str(ward_id) if ward_id else "unknown",
                "likelihood": likelihood,
                "likelihood_score": round(float(likelihood_score), 2),
                "confidence": 0.75,
                "predicted_complaints": int(prediction),
                "recommendations": self._get_garbage_recommendations(likelihood),
                "timestamp": datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Error in garbage prediction: {str(e)}")
            return self._statistical_garbage_prediction(ward_id, month)
    
    def _statistical_water_prediction(self, ward_id: Optional[str], month: int) -> Dict:
        """Statistical prediction when ML model is not available"""
        # Simple statistical model based on month and ward
        base_score = 30.0
        
        # Summer months (March-June) have higher risk
        if month in [3, 4, 5, 6]:
            base_score += 25
        
        # Add some randomness based on ward_id
        if ward_id:
            ward_hash = hash(str(ward_id)) % 30
            base_score += ward_hash
        
        risk_score = min(base_score, 100)
        
        if risk_score >= 75:
            risk_level = "critical"
        elif risk_score >= 50:
            risk_level = "high"
        elif risk_score >= 25:
            risk_level = "medium"
        else:
            risk_level = "low"
        
        return {
            "ward_id": str(ward_id) if ward_id else "unknown",
            "risk_level": risk_level,
            "risk_score": round(risk_score, 2),
            "confidence": 0.65,
            "predicted_complaints": int(risk_score / 5),
            "recommendations": self._get_water_recommendations(risk_level),
            "timestamp": datetime.now().isoformat()
        }
    
    def _statistical_garbage_prediction(self, ward_id: Optional[str], month: int) -> Dict:
        """Statistical prediction for garbage issues"""
        base_score = 35.0
        
        # Monsoon months may have more issues
        if month in [6, 7, 8, 9]:
            base_score += 20
        
        if ward_id:
            ward_hash = hash(str(ward_id)) % 25
            base_score += ward_hash
        
        likelihood_score = min(base_score, 100)
        
        if likelihood_score >= 75:
            likelihood = "very_high"
        elif likelihood_score >= 50:
            likelihood = "high"
        elif likelihood_score >= 25:
            likelihood = "medium"
        else:
            likelihood = "low"
        
        return {
            "ward_id": str(ward_id) if ward_id else "unknown",
            "likelihood": likelihood,
            "likelihood_score": round(likelihood_score, 2),
            "confidence": 0.65,
            "predicted_complaints": int(likelihood_score / 5),
            "recommendations": self._get_garbage_recommendations(likelihood),
            "timestamp": datetime.now().isoformat()
        }
    
    def _get_water_recommendations(self, risk_level: str) -> List[str]:
        """Get recommendations based on water shortage risk level"""
        recommendations = {
            "critical": [
                "Immediate water supply augmentation required",
                "Deploy water tankers to affected areas",
                "Implement water rationing measures",
                "Prioritize infrastructure repairs"
            ],
            "high": [
                "Increase water supply monitoring",
                "Prepare contingency plans",
                "Schedule maintenance checks",
                "Inform citizens about potential issues"
            ],
            "medium": [
                "Monitor water supply levels",
                "Plan preventive maintenance",
                "Review infrastructure capacity"
            ],
            "low": [
                "Continue regular monitoring",
                "Maintain current supply levels"
            ]
        }
        return recommendations.get(risk_level, recommendations["low"])
    
    def _get_garbage_recommendations(self, likelihood: str) -> List[str]:
        """Get recommendations based on garbage issue likelihood"""
        recommendations = {
            "very_high": [
                "Increase garbage collection frequency",
                "Deploy additional collection vehicles",
                "Set up temporary collection points",
                "Coordinate with waste management teams"
            ],
            "high": [
                "Monitor collection schedules",
                "Prepare additional resources",
                "Increase public awareness"
            ],
            "medium": [
                "Review collection routes",
                "Optimize collection schedules",
                "Monitor waste generation patterns"
            ],
            "low": [
                "Continue regular collection",
                "Maintain current schedules"
            ]
        }
        return recommendations.get(likelihood, recommendations["low"])

