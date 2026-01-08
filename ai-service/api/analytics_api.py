"""
Analytics API Module
Generates analytics-ready JSON outputs for admin dashboard
Includes: complaints by ward, monthly trends, satisfaction index, usage statistics
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List, Dict
import logging
from datetime import datetime, timedelta
import pandas as pd
import os
import json

from utils.charts import generate_chart_data
from models.sentiment_model import SentimentAnalyzer

logger = logging.getLogger(__name__)

router = APIRouter()

# Initialize sentiment analyzer for feedback analysis
sentiment_analyzer = SentimentAnalyzer()


@router.get("/complaints-by-ward")
async def get_complaints_by_ward():
    """
    Get complaints distribution by ward (heatmap data)
    Returns JSON suitable for Chart.js heatmap visualization
    """
    try:
        complaints_file = "data/complaints.csv"
        
        if not os.path.exists(complaints_file):
            raise HTTPException(status_code=404, detail="Complaints file not found")
        
        # Load complaints data
        df = pd.read_csv(complaints_file)
        
        # Get ward column
        ward_col = 'ward_id' if 'ward_id' in df.columns else 'ward'
        if ward_col not in df.columns:
            ward_col = 'ward' if 'ward' in df.columns else None
        
        if ward_col is None:
            raise HTTPException(status_code=400, detail="Ward information not found in complaints data")
        
        # Count complaints by ward
        ward_counts = df[ward_col].value_counts().to_dict()
        
        # Get status distribution by ward
        status_col = 'status' if 'status' in df.columns else None
        if status_col:
            ward_status = {}
            for ward in df[ward_col].unique():
                ward_data = df[df[ward_col] == ward]
                status_counts = ward_data[status_col].value_counts().to_dict()
                ward_status[str(ward)] = status_counts
        else:
            ward_status = {}
        
        # Format for Chart.js heatmap
        heatmap_data = {
            "labels": [str(ward) for ward in ward_counts.keys()],
            "datasets": [{
                "label": "Complaints Count",
                "data": list(ward_counts.values()),
                "backgroundColor": "rgba(59, 130, 246, 0.6)",
                "borderColor": "rgba(59, 130, 246, 1)",
                "borderWidth": 1
            }]
        }
        
        return {
            "heatmap_data": heatmap_data,
            "ward_complaints": {str(k): int(v) for k, v in ward_counts.items()},
            "ward_status_breakdown": ward_status,
            "total_complaints": int(df.shape[0]),
            "total_wards": len(ward_counts),
            "timestamp": datetime.now().isoformat()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error generating complaints by ward: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")


@router.get("/monthly-trends")
async def get_monthly_trends(year: Optional[int] = None):
    """
    Get monthly complaint trends
    Returns JSON suitable for Chart.js line/bar chart
    """
    try:
        complaints_file = "data/complaints.csv"
        
        if not os.path.exists(complaints_file):
            raise HTTPException(status_code=404, detail="Complaints file not found")
        
        # Load complaints data
        df = pd.read_csv(complaints_file)
        
        # Parse date column
        date_col = 'created_at' if 'created_at' in df.columns else 'date'
        if date_col not in df.columns:
            # Try to find any date-like column
            date_col = None
            for col in df.columns:
                if 'date' in col.lower() or 'time' in col.lower():
                    date_col = col
                    break
        
        if date_col is None:
            raise HTTPException(status_code=400, detail="Date column not found in complaints data")
        
        # Convert to datetime
        df[date_col] = pd.to_datetime(df[date_col], errors='coerce')
        df = df.dropna(subset=[date_col])
        
        # Filter by year if provided
        if year:
            df = df[df[date_col].dt.year == year]
        
        # Group by month
        df['month'] = df[date_col].dt.month
        df['month_name'] = df[date_col].dt.strftime('%B')
        df['year'] = df[date_col].dt.year
        
        monthly_counts = df.groupby(['year', 'month', 'month_name']).size().reset_index(name='count')
        monthly_counts = monthly_counts.sort_values(['year', 'month'])
        
        # Format for Chart.js
        chart_data = {
            "labels": monthly_counts['month_name'].tolist(),
            "datasets": [{
                "label": "Complaints",
                "data": monthly_counts['count'].tolist(),
                "borderColor": "rgba(16, 185, 129, 1)",
                "backgroundColor": "rgba(16, 185, 129, 0.1)",
                "tension": 0.4,
                "fill": True
            }]
        }
        
        return {
            "chart_data": chart_data,
            "monthly_data": monthly_counts.to_dict('records'),
            "total_complaints": int(df.shape[0]),
            "year": year or datetime.now().year,
            "timestamp": datetime.now().isoformat()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error generating monthly trends: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")


@router.get("/satisfaction-index")
async def get_satisfaction_index():
    """
    Get feedback satisfaction index
    """
    try:
        feedback_file = "data/feedback.csv"
        
        if not os.path.exists(feedback_file):
            return {
                "satisfaction_index": 0,
                "message": "No feedback data available",
                "timestamp": datetime.now().isoformat()
            }
        
        # Load feedback
        df = pd.read_csv(feedback_file)
        feedback_col = 'feedback_text' if 'feedback_text' in df.columns else 'feedback'
        
        if feedback_col not in df.columns:
            raise HTTPException(status_code=400, detail="Feedback column not found")
        
        # Analyze sentiment
        sentiments = []
        for text in df[feedback_col].dropna():
            sentiment, _ = sentiment_analyzer.analyze(str(text))
            sentiments.append(sentiment)
        
        total = len(sentiments)
        if total == 0:
            return {
                "satisfaction_index": 0,
                "total_feedback": 0,
                "timestamp": datetime.now().isoformat()
            }
        
        sentiment_counts = {
            "positive": sentiments.count("positive"),
            "neutral": sentiments.count("neutral"),
            "negative": sentiments.count("negative")
        }
        
        # Calculate satisfaction index (0-100)
        satisfaction_score = (
            (sentiment_counts["positive"] * 100 + 
             sentiment_counts["neutral"] * 50 + 
             sentiment_counts["negative"] * 0) / total
        )
        
        # Format for Chart.js pie chart
        chart_data = {
            "labels": ["Positive", "Neutral", "Negative"],
            "datasets": [{
                "data": [
                    sentiment_counts["positive"],
                    sentiment_counts["neutral"],
                    sentiment_counts["negative"]
                ],
                "backgroundColor": [
                    "rgba(16, 185, 129, 0.8)",  # Green for positive
                    "rgba(245, 158, 11, 0.8)",  # Orange for neutral
                    "rgba(239, 68, 68, 0.8)"    # Red for negative
                ],
                "borderColor": [
                    "rgba(16, 185, 129, 1)",
                    "rgba(245, 158, 11, 1)",
                    "rgba(239, 68, 68, 1)"
                ],
                "borderWidth": 2
            }]
        }
        
        return {
            "satisfaction_index": round(satisfaction_score, 2),
            "total_feedback": total,
            "sentiment_distribution": sentiment_counts,
            "sentiment_percentages": {
                "positive": round((sentiment_counts["positive"] / total * 100), 2),
                "neutral": round((sentiment_counts["neutral"] / total * 100), 2),
                "negative": round((sentiment_counts["negative"] / total * 100), 2)
            },
            "chart_data": chart_data,
            "timestamp": datetime.now().isoformat()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error calculating satisfaction index: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")


@router.get("/usage-statistics")
async def get_usage_statistics(days: int = 30):
    """
    Get website usage statistics
    Includes chatbot interactions, API calls, etc.
    """
    try:
        stats = {
            "total_chatbot_interactions": 0,
            "total_complaints": 0,
            "total_feedback": 0,
            "active_users": 0,
            "api_calls": {}
        }
        
        # Count chatbot interactions
        chatbot_log_file = "logs/chatbot_interactions.json"
        if os.path.exists(chatbot_log_file):
            with open(chatbot_log_file, 'r', encoding='utf-8') as f:
                interactions = json.load(f)
            
            # Filter by date range
            cutoff_date = datetime.now() - timedelta(days=days)
            recent_interactions = [
                i for i in interactions
                if datetime.fromisoformat(i.get('timestamp', datetime.now().isoformat())) >= cutoff_date
            ]
            
            stats["total_chatbot_interactions"] = len(recent_interactions)
            
            # Count unique users
            unique_users = set(i.get('user_id', 'anonymous') for i in recent_interactions)
            stats["active_users"] = len(unique_users)
        
        # Count complaints
        complaints_file = "data/complaints.csv"
        if os.path.exists(complaints_file):
            df = pd.read_csv(complaints_file)
            stats["total_complaints"] = int(df.shape[0])
        
        # Count feedback
        feedback_file = "data/feedback.csv"
        if os.path.exists(feedback_file):
            df = pd.read_csv(feedback_file)
            stats["total_feedback"] = int(df.shape[0])
        
        # Format for Chart.js
        chart_data = {
            "labels": ["Chatbot Interactions", "Complaints", "Feedback"],
            "datasets": [{
                "label": "Usage Statistics",
                "data": [
                    stats["total_chatbot_interactions"],
                    stats["total_complaints"],
                    stats["total_feedback"]
                ],
                "backgroundColor": [
                    "rgba(59, 130, 246, 0.8)",
                    "rgba(16, 185, 129, 0.8)",
                    "rgba(245, 158, 11, 0.8)"
                ],
                "borderColor": [
                    "rgba(59, 130, 246, 1)",
                    "rgba(16, 185, 129, 1)",
                    "rgba(245, 158, 11, 1)"
                ],
                "borderWidth": 2
            }]
        }
        
        return {
            "statistics": stats,
            "chart_data": chart_data,
            "period_days": days,
            "timestamp": datetime.now().isoformat()
        }
        
    except Exception as e:
        logger.error(f"Error generating usage statistics: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")


@router.get("/dashboard-summary")
async def get_dashboard_summary():
    """
    Get comprehensive dashboard summary with all key metrics
    """
    try:
        # Get all analytics
        complaints_by_ward = await get_complaints_by_ward()
        monthly_trends = await get_monthly_trends()
        satisfaction = await get_satisfaction_index()
        usage_stats = await get_usage_statistics()
        
        return {
            "summary": {
                "total_complaints": complaints_by_ward.get("total_complaints", 0),
                "total_wards": complaints_by_ward.get("total_wards", 0),
                "satisfaction_index": satisfaction.get("satisfaction_index", 0),
                "total_feedback": satisfaction.get("total_feedback", 0),
                "chatbot_interactions": usage_stats["statistics"]["total_chatbot_interactions"],
                "active_users": usage_stats["statistics"]["active_users"]
            },
            "complaints_by_ward": complaints_by_ward,
            "monthly_trends": monthly_trends,
            "satisfaction": satisfaction,
            "usage_statistics": usage_stats,
            "timestamp": datetime.now().isoformat()
        }
        
    except Exception as e:
        logger.error(f"Error generating dashboard summary: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")

