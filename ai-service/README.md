# Smart Municipal AI & Analytics System

Complete AI-powered backend system for Smart Municipal Web Portal with chatbot, sentiment analysis, predictive analytics, and comprehensive analytics dashboard APIs.

## 🎯 Project Overview

This system provides AI and data science capabilities for a Smart Municipal Web Portal, enabling:
- **AI Chatbot** for citizen assistance
- **Sentiment Analysis** of citizen feedback
- **Predictive Analytics** for civic issues (water shortage, garbage collection)
- **Text Summarization** for notices and alerts
- **Language Translation** (Marathi ↔ English)
- **Analytics Dashboard** APIs with Chart.js compatible JSON outputs

## 📁 Project Structure

```
smart-municipal-ai/
├── main.py                 # FastAPI application entry point
├── api/                    # API endpoint modules
│   ├── chatbot_api.py      # AI chatbot endpoints
│   ├── sentiment_api.py    # Sentiment analysis endpoints
│   ├── prediction_api.py  # Predictive analytics endpoints
│   ├── analytics_api.py    # Analytics dashboard endpoints
│   └── translation_api.py  # Language translation endpoints
├── models/                 # AI model implementations
│   ├── sentiment_model.py  # Sentiment analysis model
│   ├── prediction_model.py # Predictive analytics model
│   └── summarizer.py      # Text summarization model
├── utils/                  # Utility modules
│   ├── preprocess.py       # Text preprocessing utilities
│   ├── charts.py          # Chart data generation
│   └── report_generator.py # Report generation utilities
├── data/                   # Sample data files
│   ├── complaints.csv     # Historical complaints data
│   ├── feedback.csv       # Citizen feedback data
│   └── notices.txt        # Public notices
├── logs/                   # Application logs (auto-created)
├── requirements.txt        # Python dependencies
└── README.md              # This file
```

## 🚀 Installation & Setup

### Prerequisites

- Python 3.8 or higher
- pip (Python package manager)

### Step 1: Install Dependencies

```bash
cd smart-municipal-ai
pip install -r requirements.txt
```

### Step 2: Download NLTK Data (First Run)

The application will automatically download required NLTK data on first run. Alternatively, you can download manually:

```python
import nltk
nltk.download('punkt')
nltk.download('stopwords')
nltk.download('vader_lexicon')
```

### Step 3: Run the Application

```bash
python main.py
```

The API server will start on `http://localhost:8000`

### Step 4: Access API Documentation

- **Swagger UI**: http://localhost:8000/api/docs
- **ReDoc**: http://localhost:8000/api/redoc
- **Health Check**: http://localhost:8000/api/health

## 📡 API Endpoints

### AI Chatbot API (`/api/chatbot`)

- `POST /api/chatbot/chat` - Chat with AI chatbot
- `GET /api/chatbot/status/{complaint_id}` - Get complaint status
- `GET /api/chatbot/interactions` - Get chatbot interaction logs
- `GET /api/chatbot/stats` - Get chatbot usage statistics

### Sentiment Analysis API (`/api/sentiment`)

- `POST /api/sentiment/analyze` - Analyze sentiment of text
- `POST /api/sentiment/analyze-batch` - Batch sentiment analysis
- `POST /api/sentiment/analyze-feedback` - Analyze all feedback from CSV
- `GET /api/sentiment/satisfaction-index` - Get overall satisfaction index

### Predictive Analytics API (`/api/prediction`)

- `POST /api/prediction/water-shortage` - Predict water shortage risk
- `POST /api/prediction/garbage-issue` - Predict garbage issue likelihood
- `POST /api/prediction/ward` - Get comprehensive ward predictions
- `GET /api/prediction/all-wards` - Predict issues for all wards
- `GET /api/prediction/alerts` - Get predictive alerts

### Analytics API (`/api/analytics`)

- `GET /api/analytics/complaints-by-ward` - Complaints distribution by ward (heatmap data)
- `GET /api/analytics/monthly-trends` - Monthly complaint trends
- `GET /api/analytics/satisfaction-index` - Feedback satisfaction index
- `GET /api/analytics/usage-statistics` - Website usage statistics
- `GET /api/analytics/dashboard-summary` - Comprehensive dashboard summary

### Translation API (`/api/translation`)

- `POST /api/translation/translate` - Translate text
- `POST /api/translation/translate-batch` - Batch translation
- `POST /api/translation/translate-notice` - Translate notice from file
- `GET /api/translation/supported-languages` - Get supported languages

## 💡 Usage Examples

### Example 1: Chat with AI Chatbot

```bash
curl -X POST "http://localhost:8000/api/chatbot/chat" \
  -H "Content-Type: application/json" \
  -d '{
    "message": "How can I register a complaint?",
    "language": "en"
  }'
```

### Example 2: Analyze Sentiment

```bash
curl -X POST "http://localhost:8000/api/sentiment/analyze" \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Great service! Very satisfied with the response time.",
    "language": "en"
  }'
```

### Example 3: Predict Water Shortage

```bash
curl -X POST "http://localhost:8000/api/prediction/water-shortage" \
  -H "Content-Type: application/json" \
  -d '{
    "ward_id": "W001",
    "month": 5
  }'
```

### Example 4: Get Analytics Dashboard Data

```bash
curl "http://localhost:8000/api/analytics/dashboard-summary"
```

## 🔧 Configuration

### Environment Variables (Optional)

Create a `.env` file for configuration:

```env
API_HOST=0.0.0.0
API_PORT=8000
LOG_LEVEL=INFO
```

### Data Files

Place your data files in the `data/` directory:
- `complaints.csv` - Historical complaints data
- `feedback.csv` - Citizen feedback data
- `notices.txt` - Public notices (one per paragraph, separated by blank lines)

## 🤖 AI Models

### Sentiment Analysis Model

- Uses NLTK VADER sentiment analyzer for English
- Falls back to TextBlob for additional analysis
- Rule-based keyword matching for Marathi
- Classifies sentiment as: Positive, Neutral, Negative

### Predictive Analytics Model

- Uses scikit-learn RandomForestRegressor for predictions
- Trains on historical complaint data
- Predicts water shortage risk and garbage issue likelihood
- Falls back to statistical prediction if ML model unavailable

### Text Summarizer

- Extractive summarization using sentence scoring
- Considers word frequency, sentence position, and length
- Generates concise summaries for notices and alerts

## 📊 Analytics Outputs

All analytics endpoints return Chart.js compatible JSON data for easy visualization in frontend dashboards.

### Example Chart Data Structure

```json
{
  "chart_data": {
    "labels": ["Ward 1", "Ward 2", "Ward 3"],
    "datasets": [{
      "label": "Complaints",
      "data": [10, 15, 8],
      "backgroundColor": "rgba(59, 130, 246, 0.8)"
    }]
  }
}
```

## 🧪 Testing

### Test API Endpoints

Use the interactive Swagger UI at http://localhost:8000/api/docs to test all endpoints.

### Test with Postman

Import the API collection or use individual endpoints:
- Base URL: `http://localhost:8000`
- All endpoints support JSON request/response

### Test with cURL

See usage examples above for cURL commands.

## 📝 Logging

Application logs are stored in the `logs/` directory:
- Daily log files: `logs/app_YYYYMMDD.log`
- Chatbot interactions: `logs/chatbot_interactions.json`

## 🔒 Security Notes

- CORS is currently set to allow all origins (update for production)
- Add authentication middleware for production deployment
- Use environment variables for sensitive configuration
- Implement rate limiting for API endpoints

## 🚧 Production Deployment

### Recommended Steps

1. **Set up environment variables** for configuration
2. **Enable authentication** for API endpoints
3. **Configure CORS** to allow only specific origins
4. **Set up reverse proxy** (nginx) for production
5. **Use process manager** (PM2, supervisor) for running the application
6. **Set up monitoring** and logging aggregation
7. **Implement rate limiting** to prevent abuse
8. **Use HTTPS** for secure communication

### Docker Deployment (Optional)

Create a `Dockerfile`:

```dockerfile
FROM python:3.9-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["python", "main.py"]
```

## 📚 Technology Stack

- **Framework**: FastAPI
- **ML Library**: Scikit-learn
- **NLP**: NLTK, TextBlob, spaCy
- **Data Processing**: Pandas, NumPy
- **Visualization**: Chart.js (JSON output)

## 🤝 Integration

### Frontend Integration

The APIs return JSON data that can be directly used with:
- Chart.js for visualizations
- React/Vue/Angular for frontend frameworks
- Any HTTP client for API calls

### Backend Integration

- Connect to your existing database
- Replace CSV file reads with database queries
- Integrate with authentication system
- Add caching layer for better performance

## 📄 License

This project is developed for academic/educational purposes.

## 👥 Support

For issues or questions:
- Check API documentation at `/api/docs`
- Review log files in `logs/` directory
- Check data files format in `data/` directory

## 🎓 Academic Use

This codebase is designed for final-year engineering projects and includes:
- ✅ Clean, modular code structure
- ✅ Comprehensive comments
- ✅ Production-ready implementation
- ✅ Complete API documentation
- ✅ Sample data for testing
- ✅ Viva-safe AI modules

---

**Built with ❤️ for Smart Municipal Governance**

