"""
Predictive Analytics API Module
Predicts water shortage risk and garbage issue likelihood using historical complaint data
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List, Dict
import logging
from datetime import datetime
import pandas as pd
import os

from models.prediction_model import PredictiveAnalytics

logger = logging.getLogger(__name__)

router = APIRouter()

# Initialize predictive analytics model
predictor = PredictiveAnalytics()


# Request/Response Models
class WaterShortagePredictionRequest(BaseModel):
    """Water shortage prediction request"""
    ward_id: Optional[str] = None
    month: Optional[int] = None  # 1-12
    historical_data: Optional[Dict] = None


class WaterShortagePredictionResponse(BaseModel):
    """Water shortage prediction response"""
    ward_id: str
    risk_level: str  # 'low', 'medium', 'high', 'critical'
    risk_score: float  # 0-100
    confidence: float
    predicted_complaints: int
    recommendations: List[str]
    timestamp: str


class GarbageIssuePredictionRequest(BaseModel):
    """Garbage issue prediction request"""
    ward_id: Optional[str] = None
    month: Optional[int] = None
    historical_data: Optional[Dict] = None


class GarbageIssuePredictionResponse(BaseModel):
    """Garbage issue prediction response"""
    ward_id: str
    likelihood: str  # 'low', 'medium', 'high', 'very_high'
    likelihood_score: float  # 0-100
    confidence: float
    predicted_complaints: int
    recommendations: List[str]
    timestamp: str


class WardPredictionRequest(BaseModel):
    """Predict issues for a specific ward"""
    ward_id: str
    month: Optional[int] = None


class WardPredictionResponse(BaseModel):
    """Comprehensive ward prediction response"""
    ward_id: str
    water_shortage: WaterShortagePredictionResponse
    garbage_issue: GarbageIssuePredictionResponse
    overall_risk: str
    timestamp: str


@router.post("/water-shortage", response_model=WaterShortagePredictionResponse)
async def predict_water_shortage(request: WaterShortagePredictionRequest):
    """
    Predict water shortage risk for a ward
    """
    try:
        # Get prediction
        prediction = predictor.predict_water_shortage(
            ward_id=request.ward_id,
            month=request.month,
            historical_data=request.historical_data
        )
        
        return WaterShortagePredictionResponse(**prediction)
        
    except Exception as e:
        logger.error(f"Error in water shortage prediction: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")


@router.post("/garbage-issue", response_model=GarbageIssuePredictionResponse)
async def predict_garbage_issue(request: GarbageIssuePredictionRequest):
    """
    Predict garbage issue likelihood for a ward
    """
    try:
        # Get prediction
        prediction = predictor.predict_garbage_issue(
            ward_id=request.ward_id,
            month=request.month,
            historical_data=request.historical_data
        )
        
        return GarbageIssuePredictionResponse(**prediction)
        
    except Exception as e:
        logger.error(f"Error in garbage issue prediction: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")


@router.post("/ward", response_model=WardPredictionResponse)
async def predict_ward_issues(request: WardPredictionRequest):
    """
    Get comprehensive predictions for a ward (water + garbage)
    """
    try:
        # Predict water shortage
        water_pred = predictor.predict_water_shortage(
            ward_id=request.ward_id,
            month=request.month
        )
        
        # Predict garbage issue
        garbage_pred = predictor.predict_garbage_issue(
            ward_id=request.ward_id,
            month=request.month
        )
        
        # Calculate overall risk
        overall_risk_score = (water_pred['risk_score'] + garbage_pred['likelihood_score']) / 2
        
        if overall_risk_score >= 75:
            overall_risk = "critical"
        elif overall_risk_score >= 50:
            overall_risk = "high"
        elif overall_risk_score >= 25:
            overall_risk = "medium"
        else:
            overall_risk = "low"
        
        return WardPredictionResponse(
            ward_id=request.ward_id,
            water_shortage=WaterShortagePredictionResponse(**water_pred),
            garbage_issue=GarbageIssuePredictionResponse(**garbage_pred),
            overall_risk=overall_risk,
            timestamp=datetime.now().isoformat()
        )
        
    except Exception as e:
        logger.error(f"Error in ward prediction: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")


@router.get("/all-wards")
async def predict_all_wards(month: Optional[int] = None):
    """
    Get predictions for all wards
    """
    try:
        complaints_file = "data/complaints.csv"
        
        if not os.path.exists(complaints_file):
            raise HTTPException(status_code=404, detail="Complaints file not found")
        
        # Load complaints to get unique wards
        df = pd.read_csv(complaints_file)
        
        if 'ward_id' not in df.columns and 'ward' not in df.columns:
            raise HTTPException(status_code=400, detail="Ward information not found in complaints data")
        
        ward_col = 'ward_id' if 'ward_id' in df.columns else 'ward'
        unique_wards = df[ward_col].unique().tolist()
        
        predictions = []
        
        for ward_id in unique_wards:
            try:
                # Predict for each ward
                water_pred = predictor.predict_water_shortage(ward_id=str(ward_id), month=month)
                garbage_pred = predictor.predict_garbage_issue(ward_id=str(ward_id), month=month)
                
                overall_risk_score = (water_pred['risk_score'] + garbage_pred['likelihood_score']) / 2
                
                if overall_risk_score >= 75:
                    overall_risk = "critical"
                elif overall_risk_score >= 50:
                    overall_risk = "high"
                elif overall_risk_score >= 25:
                    overall_risk = "medium"
                else:
                    overall_risk = "low"
                
                predictions.append({
                    "ward_id": str(ward_id),
                    "water_shortage_risk": water_pred['risk_level'],
                    "water_shortage_score": water_pred['risk_score'],
                    "garbage_issue_likelihood": garbage_pred['likelihood'],
                    "garbage_issue_score": garbage_pred['likelihood_score'],
                    "overall_risk": overall_risk,
                    "overall_risk_score": round(overall_risk_score, 2)
                })
            except Exception as e:
                logger.warning(f"Error predicting for ward {ward_id}: {str(e)}")
                continue
        
        return {
            "predictions": predictions,
            "total_wards": len(predictions),
            "month": month or datetime.now().month,
            "timestamp": datetime.now().isoformat()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error predicting all wards: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")


@router.get("/alerts")
async def get_predictive_alerts(threshold: float = 50.0):
    """
    Get predictive alerts for wards with high risk scores
    """
    try:
        # Get all ward predictions
        all_predictions = await predict_all_wards()
        
        # Filter wards above threshold
        alerts = [
            pred for pred in all_predictions["predictions"]
            if pred["overall_risk_score"] >= threshold
        ]
        
        # Sort by risk score (highest first)
        alerts.sort(key=lambda x: x["overall_risk_score"], reverse=True)
        
        return {
            "alerts": alerts,
            "alert_count": len(alerts),
            "threshold": threshold,
            "timestamp": datetime.now().isoformat()
        }
        
    except Exception as e:
        logger.error(f"Error getting alerts: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")

