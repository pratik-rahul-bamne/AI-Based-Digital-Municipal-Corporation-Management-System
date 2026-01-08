"""
Report Generator Utility Module
Generates analytics reports in various formats
"""

import logging
from typing import Dict, List, Optional
from datetime import datetime
import json
import os

logger = logging.getLogger(__name__)


class ReportGenerator:
    """
    Report Generator class for creating analytics reports
    """
    
    def __init__(self, output_dir: str = "reports"):
        """
        Initialize report generator
        
        Args:
            output_dir: Directory to save reports
        """
        self.output_dir = output_dir
        os.makedirs(output_dir, exist_ok=True)
    
    def generate_json_report(self, data: Dict, filename: Optional[str] = None) -> str:
        """
        Generate JSON report
        
        Args:
            data: Data dictionary to include in report
            filename: Optional filename (auto-generated if not provided)
        
        Returns:
            Path to generated report file
        """
        if filename is None:
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            filename = f"report_{timestamp}.json"
        
        if not filename.endswith('.json'):
            filename += '.json'
        
        filepath = os.path.join(self.output_dir, filename)
        
        # Add metadata
        report_data = {
            "report_metadata": {
                "generated_at": datetime.now().isoformat(),
                "report_type": "analytics",
                "version": "1.0"
            },
            "data": data
        }
        
        try:
            with open(filepath, 'w', encoding='utf-8') as f:
                json.dump(report_data, f, ensure_ascii=False, indent=2)
            
            logger.info(f"JSON report generated: {filepath}")
            return filepath
        except Exception as e:
            logger.error(f"Error generating JSON report: {str(e)}")
            raise
    
    def generate_summary_report(self, analytics_data: Dict) -> Dict:
        """
        Generate summary report from analytics data
        
        Args:
            analytics_data: Dictionary containing analytics results
        
        Returns:
            Summary report dictionary
        """
        summary = {
            "report_date": datetime.now().isoformat(),
            "summary": {}
        }
        
        # Extract key metrics
        if "complaints_by_ward" in analytics_data:
            complaints = analytics_data["complaints_by_ward"]
            summary["summary"]["total_complaints"] = complaints.get("total_complaints", 0)
            summary["summary"]["total_wards"] = complaints.get("total_wards", 0)
        
        if "satisfaction" in analytics_data:
            satisfaction = analytics_data["satisfaction"]
            summary["summary"]["satisfaction_index"] = satisfaction.get("satisfaction_index", 0)
            summary["summary"]["total_feedback"] = satisfaction.get("total_feedback", 0)
        
        if "usage_statistics" in analytics_data:
            usage = analytics_data["usage_statistics"]
            stats = usage.get("statistics", {})
            summary["summary"]["chatbot_interactions"] = stats.get("total_chatbot_interactions", 0)
            summary["summary"]["active_users"] = stats.get("active_users", 0)
        
        return summary
    
    def generate_monthly_report(self, month: int, year: int, data: Dict) -> Dict:
        """
        Generate monthly analytics report
        
        Args:
            month: Month number (1-12)
            year: Year
            data: Monthly analytics data
        
        Returns:
            Monthly report dictionary
        """
        month_names = [
            "January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December"
        ]
        
        report = {
            "report_period": {
                "month": month,
                "month_name": month_names[month - 1] if 1 <= month <= 12 else "Unknown",
                "year": year
            },
            "generated_at": datetime.now().isoformat(),
            "data": data
        }
        
        return report
    
    def export_to_file(self, report_data: Dict, format: str = "json") -> str:
        """
        Export report to file
        
        Args:
            report_data: Report data dictionary
            format: Export format ('json')
        
        Returns:
            Path to exported file
        """
        if format == "json":
            return self.generate_json_report(report_data)
        else:
            raise ValueError(f"Unsupported format: {format}")

