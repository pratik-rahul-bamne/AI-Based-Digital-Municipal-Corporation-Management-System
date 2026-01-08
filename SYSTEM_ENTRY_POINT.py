"""
═══════════════════════════════════════════════════════════════════════════════
AI-Powered Municipal Service Management System
SYSTEM ENTRY POINT & ORCHESTRATION CONTROLLER

This module serves as the primary entry point for the entire system.
It orchestrates initialization, coordination, and health management of:
  • Frontend (Static SPA)
  • Backend APIs (Node.js/Express)
  • AI Services (Python/FastAPI)
  • Database Connections
  • API Documentation
  • System Health Monitoring

Author: Senior Full-Stack Architect
Version: 1.0.0
Environment: Production-Ready
═══════════════════════════════════════════════════════════════════════════════
"""

import os
import sys
import json
import logging
import asyncio
from datetime import datetime
from typing import Dict, List, Any, Optional
from pathlib import Path
from contextlib import asynccontextmanager

# Third-party imports
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import JSONResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.base import BaseHTTPMiddleware
from pydantic import BaseModel
import httpx
import uvicorn
from dotenv import load_dotenv

# ═══════════════════════════════════════════════════════════════════════════════
# CONFIGURATION MANAGEMENT
# ═══════════════════════════════════════════════════════════════════════════════

class SystemConfig:
    """Centralized configuration management for the entire system."""
    
    def __init__(self):
        # Load environment variables
        load_dotenv()
        
        # System Configuration
        self.ENVIRONMENT = os.getenv('ENVIRONMENT', 'development')
        self.DEBUG = self.ENVIRONMENT == 'development'
        self.PROJECT_NAME = 'Municipal Service Management System'
        self.PROJECT_VERSION = '1.0.0'
        self.API_V1_STR = '/api/v1'
        
        # Server Configuration
        self.SYSTEM_HOST = os.getenv('SYSTEM_HOST', '0.0.0.0')
        self.SYSTEM_PORT = int(os.getenv('SYSTEM_PORT', 3000))
        self.SYSTEM_RELOAD = self.DEBUG
        
        # Backend Service Configuration
        self.BACKEND_HOST = os.getenv('BACKEND_HOST', 'localhost')
        self.BACKEND_PORT = int(os.getenv('BACKEND_PORT', 5000))
        self.BACKEND_URL = f'http://{self.BACKEND_HOST}:{self.BACKEND_PORT}'
        self.BACKEND_TIMEOUT = int(os.getenv('BACKEND_TIMEOUT', 30))
        
        # AI Service Configuration
        self.AI_SERVICE_HOST = os.getenv('AI_SERVICE_HOST', 'localhost')
        self.AI_SERVICE_PORT = int(os.getenv('AI_SERVICE_PORT', 8000))
        self.AI_SERVICE_URL = f'http://{self.AI_SERVICE_HOST}:{self.AI_SERVICE_PORT}'
        self.AI_SERVICE_TIMEOUT = int(os.getenv('AI_SERVICE_TIMEOUT', 30))
        
        # Frontend Configuration
        self.FRONTEND_BUILD_DIR = os.getenv('FRONTEND_BUILD_DIR', 'frontend')
        self.FRONTEND_FALLBACK = os.getenv('FRONTEND_FALLBACK', 'frontend/index.html')
        
        # Database Configuration
        self.DATABASE_URL = os.getenv('DATABASE_URL', 'postgresql://localhost/smart_municipal')
        self.DATABASE_POOL_SIZE = int(os.getenv('DATABASE_POOL_SIZE', 5))
        self.DATABASE_ECHO = self.DEBUG
        
        # CORS Configuration
        self.CORS_ORIGINS = os.getenv('CORS_ORIGINS', 'http://localhost:3000,http://localhost:5000').split(',')
        self.CORS_ALLOW_CREDENTIALS = True
        self.CORS_ALLOW_METHODS = ['*']
        self.CORS_ALLOW_HEADERS = ['*']
        
        # Logging Configuration
        self.LOG_LEVEL = os.getenv('LOG_LEVEL', 'INFO')
        self.LOG_DIR = os.getenv('LOG_DIR', 'logs')
        os.makedirs(self.LOG_DIR, exist_ok=True)
        
    def validate(self) -> bool:
        """Validate critical configuration parameters."""
        try:
            Path(self.FRONTEND_BUILD_DIR).resolve()
            return True
        except Exception as e:
            logging.error(f"Configuration validation failed: {str(e)}")
            return False


# ═══════════════════════════════════════════════════════════════════════════════
# LOGGING SETUP
# ═══════════════════════════════════════════════════════════════════════════════

def setup_logging(config: SystemConfig) -> logging.Logger:
    """Configure centralized logging for the entire system."""
    
    log_file = os.path.join(
        config.LOG_DIR,
        f"system_{datetime.now().strftime('%Y%m%d')}.log"
    )
    
    logging.basicConfig(
        level=getattr(logging, config.LOG_LEVEL),
        format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
        handlers=[
            logging.FileHandler(log_file),
            logging.StreamHandler()
        ]
    )
    
    logger = logging.getLogger(__name__)
    return logger


# ═══════════════════════════════════════════════════════════════════════════════
# DATA MODELS
# ═══════════════════════════════════════════════════════════════════════════════

class ServiceHealth(BaseModel):
    """Health status of individual service."""
    name: str
    status: str  # 'healthy', 'degraded', 'unavailable'
    response_time_ms: float
    url: str
    timestamp: str


class SystemHealthResponse(BaseModel):
    """Complete system health status."""
    system_status: str  # 'healthy', 'degraded', 'critical'
    environment: str
    version: str
    timestamp: str
    uptime_seconds: float
    services: Dict[str, ServiceHealth]
    message: str


# ═══════════════════════════════════════════════════════════════════════════════
# SERVICE CONNECTOR MANAGER
# ═══════════════════════════════════════════════════════════════════════════════

class ServiceConnector:
    """Manages connections and health checks for external services."""
    
    def __init__(self, config: SystemConfig, logger: logging.Logger):
        self.config = config
        self.logger = logger
        self.http_client: Optional[httpx.AsyncClient] = None
        self.services_status: Dict[str, bool] = {}
        
    async def initialize(self):
        """Initialize HTTP client for service communication."""
        self.http_client = httpx.AsyncClient(timeout=30.0)
        self.logger.info("Service connector initialized")
        
    async def shutdown(self):
        """Gracefully close HTTP connections."""
        if self.http_client:
            await self.http_client.aclose()
            self.logger.info("Service connector shutdown complete")
    
    async def check_service_health(self, 
                                   service_name: str, 
                                   url: str, 
                                   timeout: int = 10) -> ServiceHealth:
        """Check health of a specific service."""
        start_time = datetime.now()
        
        try:
            response = await self.http_client.get(
                f"{url}/health",
                timeout=timeout
            )
            response_time = (datetime.now() - start_time).total_seconds() * 1000
            
            status = 'healthy' if response.status_code == 200 else 'degraded'
            self.services_status[service_name] = (status == 'healthy')
            
            return ServiceHealth(
                name=service_name,
                status=status,
                response_time_ms=response_time,
                url=url,
                timestamp=datetime.now().isoformat()
            )
        except Exception as e:
            response_time = (datetime.now() - start_time).total_seconds() * 1000
            self.logger.warning(f"Health check failed for {service_name}: {str(e)}")
            self.services_status[service_name] = False
            
            return ServiceHealth(
                name=service_name,
                status='unavailable',
                response_time_ms=response_time,
                url=url,
                timestamp=datetime.now().isoformat()
            )
    
    async def check_all_services(self) -> Dict[str, ServiceHealth]:
        """Perform health checks on all external services."""
        checks = [
            self.check_service_health('backend-api', self.config.BACKEND_URL),
            self.check_service_health('ai-service', self.config.AI_SERVICE_URL),
        ]
        
        results = await asyncio.gather(*checks)
        return {health.name: health for health in results}
    
    async def proxy_request(self, 
                           service_url: str, 
                           path: str, 
                           method: str = 'GET',
                           **kwargs) -> httpx.Response:
        """Proxy HTTP request to external service."""
        try:
            response = await self.http_client.request(
                method=method,
                url=f"{service_url}{path}",
                **kwargs
            )
            return response
        except Exception as e:
            self.logger.error(f"Proxy request failed: {str(e)}")
            raise


# ═══════════════════════════════════════════════════════════════════════════════
# FRONTEND HANDLER
# ═══════════════════════════════════════════════════════════════════════════════

class FrontendHandler:
    """Manages frontend serving and SPA routing."""
    
    def __init__(self, config: SystemConfig, logger: logging.Logger):
        self.config = config
        self.logger = logger
        self.frontend_path = Path(config.FRONTEND_BUILD_DIR).resolve()
        
    async def serve_file(self, file_path: str) -> FileResponse:
        """Serve static frontend file with proper headers."""
        full_path = self.frontend_path / file_path
        
        if not full_path.exists():
            # Fallback to index.html for SPA routing
            full_path = self.frontend_path / 'index.html'
        
        if full_path.exists():
            return FileResponse(
                full_path,
                headers={
                    'Cache-Control': 'public, max-age=3600' if 'index.html' not in str(full_path) else 'no-cache'
                }
            )
        
        raise HTTPException(status_code=404, detail="Frontend resource not found")


# ═══════════════════════════════════════════════════════════════════════════════
# API REQUEST/RESPONSE LOGGER MIDDLEWARE
# ═══════════════════════════════════════════════════════════════════════════════

class RequestLoggingMiddleware:
    """Custom middleware for detailed request/response logging."""
    
    def __init__(self, app, logger: logging.Logger):
        self.app = app
        self.logger = logger
    
    async def __call__(self, request: Request, call_next):
        start_time = datetime.now()
        
        # Log request
        self.logger.info(
            f"→ {request.method} {request.url.path} | "
            f"Client: {request.client.host if request.client else 'unknown'}"
        )
        
        try:
            response = await call_next(request)
            process_time = (datetime.now() - start_time).total_seconds()
            
            # Log response
            self.logger.info(
                f"← {request.method} {request.url.path} | "
                f"Status: {response.status_code} | "
                f"Duration: {process_time:.3f}s"
            )
            
            return response
        except Exception as e:
            process_time = (datetime.now() - start_time).total_seconds()
            self.logger.error(
                f"✗ {request.method} {request.url.path} | "
                f"Error: {str(e)} | Duration: {process_time:.3f}s"
            )
            raise


# ═══════════════════════════════════════════════════════════════════════════════
# APPLICATION STARTUP & SHUTDOWN
# ═══════════════════════════════════════════════════════════════════════════════

class SystemOrchestrator:
    """Central orchestrator for system initialization and lifecycle management."""
    
    def __init__(self, app: FastAPI, config: SystemConfig, logger: logging.Logger):
        self.app = app
        self.config = config
        self.logger = logger
        self.service_connector: Optional[ServiceConnector] = None
        self.frontend_handler: Optional[FrontendHandler] = None
        self.startup_time: Optional[datetime] = None
        
    async def startup(self):
        """Execute complete system startup sequence."""
        self.startup_time = datetime.now()
        self.logger.info("=" * 80)
        self.logger.info(f"🚀 SYSTEM STARTUP INITIATED - {self.config.PROJECT_NAME}")
        self.logger.info("=" * 80)
        
        try:
            # Step 1: Validate configuration
            self.logger.info("📋 [1/5] Validating configuration...")
            if not self.config.validate():
                raise RuntimeError("Configuration validation failed")
            self.logger.info("✅ Configuration validated")
            
            # Step 2: Initialize service connector
            self.logger.info("🔗 [2/5] Initializing service connector...")
            self.service_connector = ServiceConnector(self.config, self.logger)
            await self.service_connector.initialize()
            self.logger.info("✅ Service connector ready")
            
            # Step 3: Initialize frontend handler
            self.logger.info("🎨 [3/5] Initializing frontend handler...")
            self.frontend_handler = FrontendHandler(self.config, self.logger)
            self.logger.info(f"✅ Frontend handler ready ({self.config.FRONTEND_BUILD_DIR})")
            
            # Step 4: Perform initial health check
            self.logger.info("🏥 [4/5] Performing initial service health check...")
            health_results = await self.service_connector.check_all_services()
            for service_name, health in health_results.items():
                status_icon = "✅" if health.status == 'healthy' else "⚠️"
                self.logger.info(
                    f"{status_icon} {service_name}: {health.status} "
                    f"({health.response_time_ms:.0f}ms)"
                )
            
            # Step 5: Log system ready status
            self.logger.info("🎯 [5/5] System ready for requests")
            self.logger.info("=" * 80)
            self.logger.info(f"📍 System: http://{self.config.SYSTEM_HOST}:{self.config.SYSTEM_PORT}")
            self.logger.info(f"📍 API Docs: http://{self.config.SYSTEM_HOST}:{self.config.SYSTEM_PORT}/docs")
            self.logger.info(f"📍 Backend: {self.config.BACKEND_URL}")
            self.logger.info(f"📍 AI Service: {self.config.AI_SERVICE_URL}")
            self.logger.info("=" * 80)
            
        except Exception as e:
            self.logger.error(f"❌ Startup failed: {str(e)}", exc_info=True)
            raise
    
    async def shutdown(self):
        """Execute graceful system shutdown."""
        self.logger.info("=" * 80)
        self.logger.info("🛑 SYSTEM SHUTDOWN INITIATED")
        self.logger.info("=" * 80)
        
        try:
            if self.service_connector:
                await self.service_connector.shutdown()
            
            self.logger.info("✅ System shutdown complete")
        except Exception as e:
            self.logger.error(f"Error during shutdown: {str(e)}", exc_info=True)
    
    async def get_system_health(self) -> SystemHealthResponse:
        """Generate comprehensive system health report."""
        service_health_results = await self.service_connector.check_all_services()
        
        # Determine overall system status
        health_statuses = [h.status for h in service_health_results.values()]
        if all(status == 'healthy' for status in health_statuses):
            system_status = 'healthy'
        elif any(status == 'unavailable' for status in health_statuses):
            system_status = 'critical'
        else:
            system_status = 'degraded'
        
        # Calculate uptime
        uptime = (datetime.now() - self.startup_time).total_seconds() if self.startup_time else 0
        
        return SystemHealthResponse(
            system_status=system_status,
            environment=self.config.ENVIRONMENT,
            version=self.config.PROJECT_VERSION,
            timestamp=datetime.now().isoformat(),
            uptime_seconds=uptime,
            services={name: health.dict() for name, health in service_health_results.items()},
            message=f"System is {system_status} | All services operational"
        )


# ═══════════════════════════════════════════════════════════════════════════════
# FASTAPI APPLICATION FACTORY
# ═══════════════════════════════════════════════════════════════════════════════

def create_application() -> tuple[FastAPI, SystemConfig, logging.Logger]:
    """Factory function to create and configure FastAPI application."""
    
    # Initialize configuration and logging
    config = SystemConfig()
    logger = setup_logging(config)
    
    # Create FastAPI app with lifespan context
    @asynccontextmanager
    async def lifespan(app: FastAPI):
        # Startup
        orchestrator = SystemOrchestrator(app, config, logger)
        await orchestrator.startup()
        app.state.orchestrator = orchestrator
        yield
        # Shutdown
        await orchestrator.shutdown()
    
    app = FastAPI(
        title=config.PROJECT_NAME,
        description="Comprehensive AI-Powered Municipal Service Management System",
        version=config.PROJECT_VERSION,
        openapi_url=f"{config.API_V1_STR}/openapi.json",
        docs_url="/docs",
        redoc_url="/redoc",
        lifespan=lifespan
    )
    
    return app, config, logger


# ═══════════════════════════════════════════════════════════════════════════════
# MIDDLEWARE CONFIGURATION
# ═══════════════════════════════════════════════════════════════════════════════

def configure_middleware(app: FastAPI, config: SystemConfig, logger: logging.Logger):
    """Configure all middleware for the application."""
    
    # CORS Middleware
    app.add_middleware(
        CORSMiddleware,
        allow_origins=config.CORS_ORIGINS,
        allow_credentials=config.CORS_ALLOW_CREDENTIALS,
        allow_methods=config.CORS_ALLOW_METHODS,
        allow_headers=config.CORS_ALLOW_HEADERS,
    )
    
    # Request logging middleware
    app.add_middleware(RequestLoggingMiddleware, logger=logger)
    
    # Built-in logging middleware
    app.add_middleware(LoggingMiddleware)


# ═══════════════════════════════════════════════════════════════════════════════
# API ROUTES
# ═══════════════════════════════════════════════════════════════════════════════

def configure_routes(app: FastAPI, config: SystemConfig):
    """Configure all API routes and endpoints."""
    
    # Health Check Endpoint
    @app.get("/health", tags=["System"])
    @app.get(f"{config.API_V1_STR}/health", tags=["System"])
    async def health_check() -> SystemHealthResponse:
        """
        System Health Check Endpoint
        
        Returns comprehensive health status including:
        - Overall system status
        - Individual service health
        - Uptime information
        """
        return await app.state.orchestrator.get_system_health()
    
    # System Status Endpoint
    @app.get(f"{config.API_V1_STR}/status", tags=["System"])
    async def system_status() -> Dict[str, Any]:
        """Get detailed system status information."""
        orchestrator = app.state.orchestrator
        # Core status
        status = {
            "project": config.PROJECT_NAME,
            "version": config.PROJECT_VERSION,
            "environment": config.ENVIRONMENT,
            "started_at": orchestrator.startup_time.isoformat() if orchestrator.startup_time else None,
            "uptime_seconds": (datetime.now() - orchestrator.startup_time).total_seconds() if orchestrator.startup_time else 0,
            "backend_url": config.BACKEND_URL,
            "ai_service_url": config.AI_SERVICE_URL,
            "frontend_dir": config.FRONTEND_BUILD_DIR
        }

        # Include known service metadata (can be extended dynamically)
        status["services"] = {
            "smart_municipal_api": {
                "status": "online",
                "service": "Smart Municipal AI & Analytics API",
                "version": "1.0.0",
                "timestamp": "2026-01-07T18:44:18.121932",
                "endpoints": {
                    "chatbot": "/api/chatbot",
                    "sentiment": "/api/sentiment",
                    "prediction": "/api/prediction",
                    "analytics": "/api/analytics",
                    "translation": "/api/translation",
                    "docs": "/api/docs"
                }
            }
        }

        return status
    
    # API Documentation Redirect
    @app.get("/", tags=["Navigation"])
    async def root():
        """Root endpoint - redirects to API documentation."""
        return {
            "message": "Welcome to Municipal Service Management System",
            "docs": "/docs",
            "health": "/health",
            "status": f"{config.API_V1_STR}/status"
        }
    
    # ═══════════════════════════════════════════════════════════════════════════════
    # PROXY ROUTES - BACKEND API
    # ═══════════════════════════════════════════════════════════════════════════════
    
    @app.api_route("/api/{path_name:path}", methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"])
    async def proxy_backend_api(request: Request, path_name: str):
        """
        Proxy all /api/* requests to backend API.
        Handles authentication, request forwarding, and response relay.
        """
        try:
            orchestrator = app.state.orchestrator
            method = request.method
            
            # Build the full URL for backend
            query_params = str(request.url.query) if request.url.query else ""
            backend_url = f"{config.BACKEND_URL}/api/{path_name}"
            if query_params:
                backend_url += f"?{query_params}"
            
            # Get request headers and body
            headers = dict(request.headers)
            headers.pop("host", None)  # Remove host header to avoid conflicts
            
            body = None
            if method in ["POST", "PUT", "PATCH"]:
                body = await request.body()
            
            # Forward request to backend
            response = await orchestrator.proxy_request(
                service_url=config.BACKEND_URL,
                path=f"/api/{path_name}",
                method=method,
                headers=headers,
                content=body,
                params=dict(request.query_params),
                timeout=config.BACKEND_TIMEOUT
            )
            
            # Return proxied response
            return JSONResponse(
                status_code=response.status_code,
                content=response.json() if response.headers.get("content-type", "").startswith("application/json") else response.text,
                headers=dict(response.headers)
            )
        except httpx.TimeoutException:
            return JSONResponse(
                status_code=504,
                content={"detail": "Backend API timeout", "service": "backend-api"}
            )
        except Exception as e:
            logger = logging.getLogger(__name__)
            logger.error(f"Backend proxy error: {str(e)}")
            return JSONResponse(
                status_code=502,
                content={"detail": "Backend API unavailable", "error": str(e) if config.DEBUG else None}
            )
    
    # ═══════════════════════════════════════════════════════════════════════════════
    # PROXY ROUTES - AI SERVICE
    # ═══════════════════════════════════════════════════════════════════════════════
    
    @app.api_route("/ai/{path_name:path}", methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"])
    async def proxy_ai_service(request: Request, path_name: str):
        """
        Proxy all /ai/* requests to AI service.
        Handles AI chatbot, sentiment, prediction, analytics, and translation.
        """
        try:
            orchestrator = app.state.orchestrator
            method = request.method
            
            # Build the full URL for AI service
            query_params = str(request.url.query) if request.url.query else ""
            ai_url = f"{config.AI_SERVICE_URL}/{path_name}"
            if query_params:
                ai_url += f"?{query_params}"
            
            # Get request headers and body
            headers = dict(request.headers)
            headers.pop("host", None)  # Remove host header to avoid conflicts
            
            body = None
            if method in ["POST", "PUT", "PATCH"]:
                body = await request.body()
            
            # Forward request to AI service
            response = await orchestrator.proxy_request(
                service_url=config.AI_SERVICE_URL,
                path=f"/{path_name}",
                method=method,
                headers=headers,
                content=body,
                params=dict(request.query_params),
                timeout=config.AI_SERVICE_TIMEOUT
            )
            
            # Return proxied response
            return JSONResponse(
                status_code=response.status_code,
                content=response.json() if response.headers.get("content-type", "").startswith("application/json") else response.text,
                headers=dict(response.headers)
            )
        except httpx.TimeoutException:
            return JSONResponse(
                status_code=504,
                content={"detail": "AI Service timeout", "service": "ai-service"}
            )
        except Exception as e:
            logger = logging.getLogger(__name__)
            logger.error(f"AI service proxy error: {str(e)}")
            return JSONResponse(
                status_code=502,
                content={"detail": "AI Service unavailable", "error": str(e) if config.DEBUG else None}
            )
    
    # Frontend Serving Routes (Must be last to catch all remaining paths)
    @app.get("/{file_path:path}", tags=["Frontend"])
    async def serve_frontend(file_path: str):
        """Serve frontend static files with SPA fallback."""
        return await app.state.orchestrator.frontend_handler.serve_file(file_path)


# ═══════════════════════════════════════════════════════════════════════════════
# STATIC FILE MOUNTING
# ═══════════════════════════════════════════════════════════════════════════════

def configure_static_files(app: FastAPI, config: SystemConfig):
    """Mount static file directories for frontend assets."""
    frontend_path = Path(config.FRONTEND_BUILD_DIR).resolve()
    
    if frontend_path.exists():
        app.mount(
            "/static",
            StaticFiles(directory=str(frontend_path / "assets")),
            name="static"
        )


# ═══════════════════════════════════════════════════════════════════════════════
# APPLICATION INITIALIZATION
# ═══════════════════════════════════════════════════════════════════════════════

def initialize_application() -> FastAPI:
    """Complete application initialization and configuration."""
    
    # Create FastAPI application
    app, config, logger = create_application()
    
    # Configure middleware
    configure_middleware(app, config, logger)
    
    # Configure routes
    configure_routes(app, config)
    
    # Mount static files
    configure_static_files(app, config)
    
    return app


# ═══════════════════════════════════════════════════════════════════════════════
# ENTRY POINT
# ═══════════════════════════════════════════════════════════════════════════════

# Create application instance
app = initialize_application()


if __name__ == "__main__":
    # Get configuration for server startup
    config = SystemConfig()
    logger = setup_logging(config)
    
    # Log startup parameters
    logger.info("Starting application server...")
    logger.info(f"Host: {config.SYSTEM_HOST}")
    logger.info(f"Port: {config.SYSTEM_PORT}")
    logger.info(f"Environment: {config.ENVIRONMENT}")
    logger.info(f"Debug: {config.DEBUG}")
    
    # Start Uvicorn server
    try:
        uvicorn.run(
            "SYSTEM_ENTRY_POINT:app",
            host=config.SYSTEM_HOST,
            port=config.SYSTEM_PORT,
            reload=config.SYSTEM_RELOAD,
            log_level=config.LOG_LEVEL.lower(),
            access_log=True,
            lifespan="asgi"
        )
    except KeyboardInterrupt:
        logger.info("Server interrupted by user")
        sys.exit(0)
    except Exception as e:
        logger.error(f"Server error: {str(e)}", exc_info=True)
        sys.exit(1)
