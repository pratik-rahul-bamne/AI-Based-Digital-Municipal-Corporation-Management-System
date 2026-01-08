# Smart Municipal AI & Analytics System - Project Structure

## Complete Folder Structure

```
smart-municipal-ai/
│
├── main.py                          # FastAPI application entry point
│
├── api/                             # API endpoint modules
│   ├── __init__.py
│   ├── chatbot_api.py              # AI Chatbot endpoints (FAQs, complaint tracking, logging)
│   ├── sentiment_api.py            # Sentiment Analysis endpoints
│   ├── prediction_api.py           # Predictive Analytics endpoints
│   ├── analytics_api.py            # Analytics Dashboard endpoints
│   └── translation_api.py          # Language Translation endpoints
│
├── models/                          # AI model implementations
│   ├── __init__.py
│   ├── sentiment_model.py          # Sentiment classification (Positive/Neutral/Negative)
│   ├── prediction_model.py         # Predictive models (water shortage, garbage issues)
│   └── summarizer.py               # Text summarization for notices
│
├── utils/                           # Utility modules
│   ├── __init__.py
│   ├── preprocess.py               # Text preprocessing utilities
│   ├── charts.py                   # Chart.js data generation
│   └── report_generator.py         # Analytics report generation
│
├── data/                            # Sample data files
│   ├── complaints.csv              # Historical complaints data (25 records)
│   ├── feedback.csv               # Citizen feedback data (25 records)
│   └── notices.txt                # Public notices (10 notices)
│
├── logs/                            # Application logs (auto-created)
│   └── (log files generated at runtime)
│
├── requirements.txt                 # Python dependencies
├── README.md                        # Complete documentation
└── PROJECT_STRUCTURE.md            # This file
```

## File Descriptions

### Core Application Files

1. **main.py** (FastAPI Application)
   - Initializes FastAPI application
   - Registers all API routers
   - Configures CORS middleware
   - Sets up logging
   - Health check endpoints

### API Modules (`/api`)

2. **chatbot_api.py** (AI Chatbot)
   - `POST /chat` - Chat with AI bot
   - `GET /status/{complaint_id}` - Track complaint status
   - `GET /interactions` - Get interaction logs
   - `GET /stats` - Usage statistics
   - Supports English and Marathi

3. **sentiment_api.py** (Sentiment Analysis)
   - `POST /analyze` - Analyze single text
   - `POST /analyze-batch` - Batch analysis
   - `POST /analyze-feedback` - Analyze feedback CSV
   - `GET /satisfaction-index` - Overall satisfaction

4. **prediction_api.py** (Predictive Analytics)
   - `POST /water-shortage` - Predict water shortage risk
   - `POST /garbage-issue` - Predict garbage issue likelihood
   - `POST /ward` - Comprehensive ward predictions
   - `GET /all-wards` - Predict all wards
   - `GET /alerts` - Get high-risk alerts

5. **analytics_api.py** (Analytics Dashboard)
   - `GET /complaints-by-ward` - Ward-wise heatmap data
   - `GET /monthly-trends` - Monthly complaint trends
   - `GET /satisfaction-index` - Satisfaction metrics
   - `GET /usage-statistics` - Website usage stats
   - `GET /dashboard-summary` - Complete dashboard data

6. **translation_api.py** (Language Translation)
   - `POST /translate` - Translate text
   - `POST /translate-batch` - Batch translation
   - `POST /translate-notice` - Translate notices
   - `GET /supported-languages` - List languages

### AI Models (`/models`)

7. **sentiment_model.py**
   - Uses NLTK VADER for English sentiment
   - TextBlob fallback
   - Rule-based for Marathi
   - Returns: sentiment (positive/neutral/negative) + confidence

8. **prediction_model.py**
   - RandomForestRegressor for predictions
   - Trains on historical complaint data
   - Predicts water shortage and garbage issues
   - Statistical fallback if ML unavailable

9. **summarizer.py**
   - Extractive text summarization
   - Sentence scoring algorithm
   - Converts long notices to short alerts

### Utility Modules (`/utils`)

10. **preprocess.py**
    - Text cleaning and normalization
    - Tokenization utilities
    - Keyword extraction

11. **charts.py**
    - Chart.js compatible JSON generation
    - Line, bar, pie chart data
    - Heatmap data formatting

12. **report_generator.py**
    - JSON report generation
    - Summary report creation
    - Monthly report formatting

### Data Files (`/data`)

13. **complaints.csv**
    - 25 sample complaints
    - Columns: complaint_id, ward_id, category, description, status, dates
    - Categories: Water Supply, Garbage Collection, Streetlights, Roads

14. **feedback.csv**
    - 25 sample feedback entries
    - Columns: feedback_id, user_id, complaint_id, feedback_text, rating
    - Used for sentiment analysis

15. **notices.txt**
    - 10 public notices
    - Separated by blank lines
    - Used for summarization and translation

## API Endpoint Summary

### Base URL: `http://localhost:8000`

| Module | Endpoints | Count |
|--------|-----------|-------|
| Chatbot | `/api/chatbot/*` | 4 |
| Sentiment | `/api/sentiment/*` | 4 |
| Prediction | `/api/prediction/*` | 5 |
| Analytics | `/api/analytics/*` | 5 |
| Translation | `/api/translation/*` | 4 |
| **Total** | | **22 endpoints** |

## Technology Stack

- **Framework**: FastAPI 0.104.1
- **ML Library**: Scikit-learn 1.3.2
- **NLP**: NLTK 3.8.1, TextBlob 0.17.1
- **Data Processing**: Pandas 2.1.3, NumPy 1.26.2
- **Visualization**: Chart.js (JSON output)

## Quick Start

1. Install dependencies: `pip install -r requirements.txt`
2. Run application: `python main.py`
3. Access API docs: `http://localhost:8000/api/docs`
4. Test endpoints using Swagger UI or Postman

## Output Format

All analytics endpoints return **Chart.js compatible JSON** for direct use in frontend dashboards.

---

**Project Status**: ✅ Complete and Production-Ready

