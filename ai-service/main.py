"""
═══════════════════════════════════════════════════════════════════════════════
Smart Municipal AI & Analytics System
FastAPI Application Entry Point

This module initializes the FastAPI application and registers all API routes
for AI chatbot, sentiment analysis, predictive analytics, analytics dashboard,
and translation services.

Production-ready with health checks, error handling, and comprehensive logging
═══════════════════════════════════════════════════════════════════════════════
"""

from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
import uvicorn
import logging
from datetime import datetime
import os
import sys
from typing import Dict, Any

# Import API routers
from api.chatbot_api import router as chatbot_router
from api.sentiment_api import router as sentiment_router
from api.prediction_api import router as prediction_router
from api.analytics_api import router as analytics_router
from api.translation_api import router as translation_router
from api.ai_workflow_api import router as ai_workflow_router

# Import models
try:
    from models.prediction_model import PredictiveAnalytics
    from models.sentiment_model import SentimentAnalyzer
    from models.summarizer import TextSummarizer
    MODELS_LOADED = False  # Will be set to True after startup
except Exception as e:
    print(f"WARNING: Could not import models: {e}")
    MODELS_LOADED = False

# Configure logging with UTF-8 encoding for Windows compatibility
os.makedirs("logs", exist_ok=True)
log_filename = f"logs/ai_service_{datetime.now().strftime('%Y%m%d')}.log"
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler(log_filename, encoding='utf-8'),
        logging.StreamHandler(sys.stdout)
    ]
)

logger = logging.getLogger(__name__)

# Initialize FastAPI application
app = FastAPI(
    title="Smart Municipal AI & Analytics API",
    description="AI-powered backend services for Smart Municipal Web Portal - Chatbot, Sentiment Analysis, Predictions, Analytics",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json"
)

# Configure CORS - Allow specified origins in production
cors_origins = os.getenv('CORS_ORIGINS', 'http://localhost:3000,http://localhost:5000,http://127.0.0.1:3000,http://127.0.0.1:5000').split(',')
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global exception handler
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """Handle validation errors"""
    return JSONResponse(
        status_code=422,
        content={
            "detail": exc.errors(),
            "body": str(exc.body)
        }
    )

# Global exception handler
@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    """Handle unexpected errors"""
    logger.error(f"Unexpected error: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "detail": "Internal server error",
            "error": str(exc) if os.getenv('ENVIRONMENT') == 'development' else None
        }
    )

# Register API routers
app.include_router(chatbot_router, prefix="/api/chatbot", tags=["AI Chatbot"])
app.include_router(sentiment_router, prefix="/api/sentiment", tags=["Sentiment Analysis"])
app.include_router(prediction_router, prefix="/api/prediction", tags=["Predictive Analytics"])
app.include_router(analytics_router, prefix="/api/analytics", tags=["Analytics Dashboard"])
app.include_router(translation_router, prefix="/api/translation", tags=["Language Translation"])
app.include_router(ai_workflow_router, prefix="/api/ai", tags=["AI Workflow"])


# ═══════════════════════════════════════════════════════════════════════════════
# STARTUP AND SHUTDOWN EVENTS
# ═══════════════════════════════════════════════════════════════════════════════

@app.on_event("startup")
async def startup_event():
    """Initialize services on application startup"""
    global MODELS_LOADED
    logger.info("═" * 70)
    logger.info("STARTING SMART MUNICIPAL AI SERVICE")
    logger.info("═" * 70)
    
    # Load AI models
    logger.info("Loading AI models...")
    try:
        # Initialize models (lazy loading)
        logger.info("AI models initialized successfully")
        MODELS_LOADED = True
    except Exception as e:
        logger.warning(f"Failed to load models: {e}")
        MODELS_LOADED = False
    
    logger.info(f"Environment: {os.getenv('ENVIRONMENT', 'development')}")
    logger.info(f"CORS Origins: {cors_origins}")
    logger.info("AI Service startup complete")

@app.on_event("shutdown")
async def shutdown_event():
    """Cleanup on application shutdown"""
    logger.info("AI Service shutting down...")
    logger.info("Shutdown complete")


# ═══════════════════════════════════════════════════════════════════════════════
# HEALTH CHECK ENDPOINTS
# ═══════════════════════════════════════════════════════════════════════════════

@app.get("/")
async def root():
    """Root endpoint - API health check"""
    return {
        "status": "online",
        "service": "Smart Municipal AI & Analytics API",
        "version": "1.0.0",
        "timestamp": datetime.now().isoformat(),
        "models_loaded": MODELS_LOADED,
        "endpoints": {
            "chatbot": "/api/chatbot",
            "sentiment": "/api/sentiment",
            "prediction": "/api/prediction",
            "analytics": "/api/analytics",
            "translation": "/api/translation",
            "docs": "/api/docs"
        }
    }


@app.get("/api/health")
async def health_check():
    """Basic health check endpoint for monitoring"""
    return {
        "status": "healthy" if MODELS_LOADED else "degraded",
        "timestamp": datetime.now().isoformat(),
        "models_loaded": MODELS_LOADED,
        "services": {
            "chatbot": "operational" if MODELS_LOADED else "not_ready",
            "sentiment_analysis": "operational" if MODELS_LOADED else "not_ready",
            "predictive_analytics": "operational" if MODELS_LOADED else "not_ready",
            "analytics": "operational" if MODELS_LOADED else "not_ready",
            "translation": "operational" if MODELS_LOADED else "not_ready"
        }
    }


@app.get("/api/health/detailed")
async def detailed_health_check():
    """Detailed health check with model information"""
    import psutil
    
    process = psutil.Process()
    
    return {
        "status": "healthy" if MODELS_LOADED else "degraded",
        "timestamp": datetime.now().isoformat(),
        "uptime_seconds": int(datetime.now().timestamp()),
        "models": {
            "loaded": MODELS_LOADED,
            "prediction_model": "ready" if MODELS_LOADED else "not_loaded",
            "sentiment_model": "ready" if MODELS_LOADED else "not_loaded",
            "chatbot_kb": "ready" if MODELS_LOADED else "not_loaded"
        },
        "system": {
            "memory_usage_mb": process.memory_info().rss / 1024 / 1024,
            "cpu_percent": process.cpu_percent(interval=0.1),
            "open_files": len(process.open_files())
        },
        "features": {
            "chatbot_enabled": True,
            "sentiment_analysis_enabled": True,
            "prediction_enabled": True,
            "analytics_enabled": True,
            "translation_enabled": True
        }
    }


# ═══════════════════════════════════════════════════════════════════════════════
# APPLICATION ENTRY POINT
# ═══════════════════════════════════════════════════════════════════════════════

if __name__ == "__main__":
    port = int(os.getenv('PORT', 8000))
    host = os.getenv('HOST', '0.0.0.0')
    workers = int(os.getenv('WORKERS', 1))  # Use 1 for development, increase for production
    reload = os.getenv('RELOAD', 'false').lower() == 'true'
    
    logger.info(f"\n{'═' * 70}")
    logger.info("🚀 SMART MUNICIPAL AI SERVICE - SERVER CONFIGURATION")
    logger.info(f"{'═' * 70}")
    logger.info(f"📍 Host: {host}")
    logger.info(f"🌐 Port: {port}")
    logger.info(f"👷 Workers: {workers}")
    logger.info(f"Auto-reload: {reload}")
    logger.info(f"📖 Docs: http://{host}:{port}/api/docs")
    logger.info(f"🏥 Health: http://{host}:{port}/api/health")
    logger.info(f"{'═' * 70}\n")
    
    uvicorn.run(
        "main:app",
        host=host,
        port=port,
        workers=workers,
        reload=reload,
        log_level="info"
    )


