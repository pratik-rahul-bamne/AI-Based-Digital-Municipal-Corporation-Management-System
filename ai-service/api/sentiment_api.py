"""
Sentiment Analysis API Module
Analyzes citizen feedback and classifies sentiment as Positive, Neutral, or Negative
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
import logging
from datetime import datetime
import pandas as pd
import os

from models.sentiment_model import SentimentAnalyzer

logger = logging.getLogger(__name__)

router = APIRouter()

# Initialize sentiment analyzer
sentiment_analyzer = SentimentAnalyzer()


# Request/Response Models
class SentimentAnalysisRequest(BaseModel):
    """Sentiment analysis request model"""
    text: str
    language: Optional[str] = "en"  # 'en' or 'mr'


class SentimentAnalysisResponse(BaseModel):
    """Sentiment analysis response model"""
    text: str
    sentiment: str  # 'positive', 'neutral', 'negative'
    confidence: float
    timestamp: str


class BatchSentimentRequest(BaseModel):
    """Batch sentiment analysis request"""
    texts: List[str]
    language: Optional[str] = "en"


class BatchSentimentResponse(BaseModel):
    """Batch sentiment analysis response"""
    results: List[SentimentAnalysisResponse]
    summary: dict


@router.post("/analyze", response_model=SentimentAnalysisResponse)
async def analyze_sentiment(request: SentimentAnalysisRequest):
    """
    Analyze sentiment of a single text
    """
    try:
        # Perform sentiment analysis
        sentiment, confidence = sentiment_analyzer.analyze(request.text, request.language)
        
        return SentimentAnalysisResponse(
            text=request.text,
            sentiment=sentiment,
            confidence=confidence,
            timestamp=datetime.now().isoformat()
        )
        
    except Exception as e:
        logger.error(f"Error in sentiment analysis: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Sentiment analysis error: {str(e)}")


@router.post("/analyze-batch", response_model=BatchSentimentResponse)
async def analyze_sentiment_batch(request: BatchSentimentRequest):
    """
    Analyze sentiment of multiple texts in batch
    """
    try:
        results = []
        sentiment_counts = {"positive": 0, "neutral": 0, "negative": 0}
        
        for text in request.texts:
            sentiment, confidence = sentiment_analyzer.analyze(text, request.language)
            results.append(SentimentAnalysisResponse(
                text=text,
                sentiment=sentiment,
                confidence=confidence,
                timestamp=datetime.now().isoformat()
            ))
            sentiment_counts[sentiment] += 1
        
        # Calculate summary
        total = len(results)
        summary = {
            "total": total,
            "positive_count": sentiment_counts["positive"],
            "neutral_count": sentiment_counts["neutral"],
            "negative_count": sentiment_counts["negative"],
            "positive_percentage": round((sentiment_counts["positive"] / total * 100), 2) if total > 0 else 0,
            "neutral_percentage": round((sentiment_counts["neutral"] / total * 100), 2) if total > 0 else 0,
            "negative_percentage": round((sentiment_counts["negative"] / total * 100), 2) if total > 0 else 0
        }
        
        return BatchSentimentResponse(
            results=results,
            summary=summary
        )
        
    except Exception as e:
        logger.error(f"Error in batch sentiment analysis: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Batch sentiment analysis error: {str(e)}")


@router.post("/analyze-feedback")
async def analyze_feedback_file():
    """
    Analyze all feedback from feedback.csv file
    Returns sentiment distribution and satisfaction index
    """
    try:
        feedback_file = "data/feedback.csv"
        
        if not os.path.exists(feedback_file):
            raise HTTPException(status_code=404, detail="Feedback file not found")
        
        # Load feedback data
        df = pd.read_csv(feedback_file)
        
        if 'feedback_text' not in df.columns and 'feedback' not in df.columns:
            raise HTTPException(status_code=400, detail="Feedback column not found in CSV")
        
        # Get feedback column
        feedback_col = 'feedback_text' if 'feedback_text' in df.columns else 'feedback'
        
        # Analyze sentiment for each feedback
        sentiments = []
        confidences = []
        
        for text in df[feedback_col].dropna():
            sentiment, confidence = sentiment_analyzer.analyze(str(text))
            sentiments.append(sentiment)
            confidences.append(confidence)
        
        # Calculate statistics
        sentiment_counts = {
            "positive": sentiments.count("positive"),
            "neutral": sentiments.count("neutral"),
            "negative": sentiments.count("negative")
        }
        
        total = len(sentiments)
        avg_confidence = sum(confidences) / len(confidences) if confidences else 0
        
        # Calculate satisfaction index (0-100)
        # Positive = 100, Neutral = 50, Negative = 0
        satisfaction_score = (
            (sentiment_counts["positive"] * 100 + 
             sentiment_counts["neutral"] * 50 + 
             sentiment_counts["negative"] * 0) / total
        ) if total > 0 else 0
        
        return {
            "total_feedback": total,
            "sentiment_distribution": sentiment_counts,
            "sentiment_percentages": {
                "positive": round((sentiment_counts["positive"] / total * 100), 2) if total > 0 else 0,
                "neutral": round((sentiment_counts["neutral"] / total * 100), 2) if total > 0 else 0,
                "negative": round((sentiment_counts["negative"] / total * 100), 2) if total > 0 else 0
            },
            "satisfaction_index": round(satisfaction_score, 2),
            "average_confidence": round(avg_confidence, 3),
            "timestamp": datetime.now().isoformat()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error analyzing feedback file: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")


@router.get("/satisfaction-index")
async def get_satisfaction_index():
    """
    Get overall satisfaction index from feedback data
    """
    try:
        feedback_file = "data/feedback.csv"
        
        if not os.path.exists(feedback_file):
            return {
                "satisfaction_index": 0,
                "message": "No feedback data available",
                "timestamp": datetime.now().isoformat()
            }
        
        # Load and analyze
        df = pd.read_csv(feedback_file)
        feedback_col = 'feedback_text' if 'feedback_text' in df.columns else 'feedback'
        
        sentiments = []
        for text in df[feedback_col].dropna():
            sentiment, _ = sentiment_analyzer.analyze(str(text))
            sentiments.append(sentiment)
        
        total = len(sentiments)
        if total == 0:
            return {
                "satisfaction_index": 0,
                "message": "No feedback data available",
                "timestamp": datetime.now().isoformat()
            }
        
        sentiment_counts = {
            "positive": sentiments.count("positive"),
            "neutral": sentiments.count("neutral"),
            "negative": sentiments.count("negative")
        }
        
        satisfaction_score = (
            (sentiment_counts["positive"] * 100 + 
             sentiment_counts["neutral"] * 50 + 
             sentiment_counts["negative"] * 0) / total
        )
        
        return {
            "satisfaction_index": round(satisfaction_score, 2),
            "total_feedback": total,
            "sentiment_breakdown": sentiment_counts,
            "timestamp": datetime.now().isoformat()
        }
        
    except Exception as e:
        logger.error(f"Error calculating satisfaction index: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")

