"""
Chart Data Generation Utility Module
Generates Chart.js compatible JSON data for analytics visualizations
"""

import logging
from typing import Dict, List, Optional
from datetime import datetime
import pandas as pd

logger = logging.getLogger(__name__)


def generate_chart_data(chart_type: str, data: Dict, options: Optional[Dict] = None) -> Dict:
    """
    Generate Chart.js compatible data structure
    
    Args:
        chart_type: Type of chart ('line', 'bar', 'pie', 'doughnut', 'radar')
        data: Data dictionary with labels and values
        options: Optional chart configuration
    
    Returns:
        Chart.js compatible data structure
    """
    default_colors = {
        'primary': 'rgba(59, 130, 246, 0.8)',
        'success': 'rgba(16, 185, 129, 0.8)',
        'warning': 'rgba(245, 158, 11, 0.8)',
        'danger': 'rgba(239, 68, 68, 0.8)',
        'info': 'rgba(139, 92, 246, 0.8)'
    }
    
    chart_config = {
        "type": chart_type,
        "data": {
            "labels": data.get("labels", []),
            "datasets": data.get("datasets", [])
        },
        "options": options or {}
    }
    
    return chart_config


def generate_line_chart(labels: List[str], values: List[float], 
                       label: str = "Data", color: str = "rgba(59, 130, 246, 1)") -> Dict:
    """
    Generate line chart data
    
    Args:
        labels: X-axis labels
        values: Y-axis values
        label: Dataset label
        color: Line color
    
    Returns:
        Chart.js line chart data
    """
    return {
        "labels": labels,
        "datasets": [{
            "label": label,
            "data": values,
            "borderColor": color,
            "backgroundColor": color.replace('1)', '0.1)'),
            "tension": 0.4,
            "fill": True
        }]
    }


def generate_bar_chart(labels: List[str], values: List[float],
                      label: str = "Data", color: str = "rgba(59, 130, 246, 0.8)") -> Dict:
    """
    Generate bar chart data
    
    Args:
        labels: X-axis labels
        values: Y-axis values
        label: Dataset label
        color: Bar color
    
    Returns:
        Chart.js bar chart data
    """
    return {
        "labels": labels,
        "datasets": [{
            "label": label,
            "data": values,
            "backgroundColor": color,
            "borderColor": color.replace('0.8)', '1)'),
            "borderWidth": 1
        }]
    }


def generate_pie_chart(labels: List[str], values: List[float],
                       colors: Optional[List[str]] = None) -> Dict:
    """
    Generate pie chart data
    
    Args:
        labels: Category labels
        values: Category values
        colors: Optional list of colors
    
    Returns:
        Chart.js pie chart data
    """
    default_colors = [
        "rgba(59, 130, 246, 0.8)",
        "rgba(16, 185, 129, 0.8)",
        "rgba(245, 158, 11, 0.8)",
        "rgba(239, 68, 68, 0.8)",
        "rgba(139, 92, 246, 0.8)",
        "rgba(236, 72, 153, 0.8)"
    ]
    
    if colors is None:
        colors = default_colors[:len(labels)]
    
    return {
        "labels": labels,
        "datasets": [{
            "data": values,
            "backgroundColor": colors,
            "borderColor": [c.replace('0.8)', '1)') for c in colors],
            "borderWidth": 2
        }]
    }


def generate_heatmap_data(ward_data: Dict[str, int]) -> Dict:
    """
    Generate heatmap data for ward-wise complaints
    
    Args:
        ward_data: Dictionary mapping ward IDs to complaint counts
    
    Returns:
        Chart.js compatible heatmap data
    """
    labels = list(ward_data.keys())
    values = list(ward_data.values())
    
    return {
        "labels": labels,
        "datasets": [{
            "label": "Complaints",
            "data": values,
            "backgroundColor": "rgba(59, 130, 246, 0.6)",
            "borderColor": "rgba(59, 130, 246, 1)",
            "borderWidth": 1
        }]
    }


def generate_time_series_data(df: pd.DataFrame, date_col: str, value_col: str,
                              group_by: str = "month") -> Dict:
    """
    Generate time series chart data from DataFrame
    
    Args:
        df: Pandas DataFrame
        date_col: Name of date column
        value_col: Name of value column
        group_by: Grouping period ('day', 'week', 'month', 'year')
    
    Returns:
        Chart.js time series data
    """
    try:
        # Convert date column
        df[date_col] = pd.to_datetime(df[date_col], errors='coerce')
        df = df.dropna(subset=[date_col])
        
        # Group by period
        if group_by == "month":
            df['period'] = df[date_col].dt.to_period('M')
            df['period_label'] = df[date_col].dt.strftime('%b %Y')
        elif group_by == "week":
            df['period'] = df[date_col].dt.to_period('W')
            df['period_label'] = df[date_col].dt.strftime('%Y-W%U')
        elif group_by == "day":
            df['period'] = df[date_col].dt.date
            df['period_label'] = df[date_col].dt.strftime('%Y-%m-%d')
        else:
            df['period'] = df[date_col].dt.year
            df['period_label'] = df[date_col].dt.year.astype(str)
        
        # Aggregate values
        grouped = df.groupby('period_label')[value_col].sum().reset_index()
        grouped = grouped.sort_values('period_label')
        
        return {
            "labels": grouped['period_label'].tolist(),
            "datasets": [{
                "label": value_col.replace('_', ' ').title(),
                "data": grouped[value_col].tolist(),
                "borderColor": "rgba(16, 185, 129, 1)",
                "backgroundColor": "rgba(16, 185, 129, 0.1)",
                "tension": 0.4
            }]
        }
        
    except Exception as e:
        logger.error(f"Error generating time series data: {str(e)}")
        return {
            "labels": [],
            "datasets": []
        }


def format_chart_response(chart_data: Dict, metadata: Optional[Dict] = None) -> Dict:
    """
    Format chart data with metadata for API response
    
    Args:
        chart_data: Chart.js data structure
        metadata: Optional metadata to include
    
    Returns:
        Formatted response dictionary
    """
    response = {
        "chart_data": chart_data,
        "timestamp": datetime.now().isoformat()
    }
    
    if metadata:
        response["metadata"] = metadata
    
    return response

