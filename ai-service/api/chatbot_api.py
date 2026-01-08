"""
AI Chatbot API Module
Handles citizen queries, FAQ responses, complaint status tracking,
and logs all chatbot interactions for analytics.
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
import logging
from datetime import datetime
import json
import os

# Import chatbot logic (mock implementation)
from utils.preprocess import preprocess_text

logger = logging.getLogger(__name__)

router = APIRouter()

# Ensure logs directory exists
os.makedirs("logs", exist_ok=True)
CHATBOT_LOG_FILE = "logs/chatbot_interactions.json"


# Request/Response Models
class ChatMessage(BaseModel):
    """Chat message request model"""
    message: str
    user_id: Optional[str] = None
    session_id: Optional[str] = None
    language: Optional[str] = "en"  # 'en' or 'mr'


class ChatResponse(BaseModel):
    """Chat response model"""
    response: str
    intent: str
    confidence: float
    session_id: str
    timestamp: str


class ComplaintStatusRequest(BaseModel):
    """Complaint status inquiry request"""
    complaint_id: str
    user_id: Optional[str] = None


class ComplaintStatusResponse(BaseModel):
    """Complaint status response"""
    complaint_id: str
    status: str
    description: str
    last_updated: str
    assigned_to: Optional[str] = None


# Knowledge Base - FAQ responses
FAQ_KNOWLEDGE_BASE = {
    "en": {
        "greeting": [
            "Hello! How can I help you today?",
            "Hi! I'm here to assist you with municipal services.",
            "Welcome! What can I do for you?"
        ],
        "services": [
            "You can access various services like birth certificate, death certificate, property tax payment, water bill payment, building plan approval, and trade license applications.",
            "Our services include certificate applications, tax payments, and license approvals. Which service are you interested in?"
        ],
        "complaint": [
            "You can register a complaint through our complaints portal. I can help you track existing complaints or guide you through the registration process.",
            "To register a complaint, visit the complaints section and fill out the form with details about your issue."
        ],
        "status": [
            "I can help you check the status of your complaint. Please provide your complaint ID.",
            "To track your complaint, I'll need your complaint ID number."
        ],
        "payment": [
            "You can pay property tax and water bills online through our payment gateway. Visit the services section for payment options.",
            "Online payments are available for property tax and water bills. You'll need your account number or property ID."
        ],
        "notices": [
            "Latest notices and announcements are available on our notices page. I can help you find specific information.",
            "You can view all public notices, tenders, and circulars in the notices section of the portal."
        ],
        "default": [
            "I understand you're asking about that. Could you provide more details?",
            "I'm here to help. Could you rephrase your question?",
            "Let me connect you with the right information. Can you be more specific?"
        ]
    },
    "mr": {
        "greeting": [
            "नमस्कार! मी आज तुम्हाला कशी मदत करू शकतो?",
            "हॅलो! मी नगरपालिका सेवांसाठी तुमची मदत करण्यासाठी येथे आहे.",
            "स्वागत आहे! मी तुमच्यासाठी काय करू शकतो?"
        ],
        "services": [
            "तुम्ही जन्म प्रमाणपत्र, मृत्यू प्रमाणपत्र, मालमत्ता कर पेमेंट, पाणी बिल पेमेंट, इमारत योजना मंजुरी आणि व्यापार परवाना अर्ज यासारख्या विविध सेवा मिळवू शकता.",
            "आमच्या सेवांमध्ये प्रमाणपत्र अर्ज, कर पेमेंट आणि परवाना मंजुरी समाविष्ट आहे. तुम्हाला कोणत्या सेवेमध्ये रस आहे?"
        ],
        "complaint": [
            "तुम्ही आमच्या तक्रार पोर्टलद्वारे तक्रार नोंदवू शकता. मी तुम्हाला विद्यमान तक्रारींचा मागोवा घेण्यात मदत करू शकतो किंवा नोंदणी प्रक्रियेद्वारे मार्गदर्शन करू शकतो.",
            "तक्रार नोंदवण्यासाठी, तक्रार विभाग भेट द्या आणि तुमच्या समस्येबद्दल तपशीलांसह फॉर्म भरा."
        ],
        "status": [
            "मी तुम्हाला तुमच्या तक्रारीची स्थिती तपासण्यात मदत करू शकतो. कृपया तुमचा तक्रार आयडी प्रदान करा.",
            "तुमच्या तक्रारीचा मागोवा घेण्यासाठी, मला तुमचा तक्रार आयडी क्रमांक आवश्यक आहे."
        ],
        "payment": [
            "तुम्ही आमच्या पेमेंट गेटवेद्वारे ऑनलाइन मालमत्ता कर आणि पाणी बिल भरू शकता. पेमेंट पर्यायांसाठी सेवा विभाग भेट द्या.",
            "मालमत्ता कर आणि पाणी बिलांसाठी ऑनलाइन पेमेंट उपलब्ध आहेत. तुम्हाला तुमचा खाता क्रमांक किंवा मालमत्ता आयडी आवश्यक असेल."
        ],
        "notices": [
            "नवीनतम सूचना आणि घोषणा आमच्या सूचना पृष्ठावर उपलब्ध आहेत. मी तुम्हाला विशिष्ट माहिती शोधण्यात मदत करू शकतो.",
            "तुम्ही पोर्टलच्या सूचना विभागात सर्व सार्वजनिक सूचना, निविदा आणि परिपत्रके पाहू शकता."
        ],
        "default": [
            "मला समजले की तुम्ही याबद्दल विचारत आहात. कृपया अधिक तपशील प्रदान करू शकता?",
            "मी मदत करण्यासाठी येथे आहे. तुम्ही तुमचा प्रश्न पुन्हा लिहू शकता?",
            "मला तुम्हाला योग्य माहितीसह जोडू द्या. तुम्ही अधिक विशिष्ट असू शकता?"
        ]
    }
}


def detect_intent(message: str, language: str = "en") -> str:
    """
    Detect user intent from message using keyword matching
    In production, this would use NLP models
    """
    message_lower = message.lower()
    
    # Intent keywords
    greeting_keywords = ["hello", "hi", "hey", "namaskar", "नमस्कार", "हॅलो"]
    service_keywords = ["service", "certificate", "tax", "bill", "license", "सेवा", "प्रमाणपत्र", "कर", "बिल", "परवाना"]
    complaint_keywords = ["complaint", "grievance", "issue", "problem", "तक्रार", "समस्या"]
    status_keywords = ["status", "track", "check", "update", "स्थिती", "मागोवा"]
    payment_keywords = ["pay", "payment", "bill", "tax", "भरा", "पेमेंट", "बिल"]
    notice_keywords = ["notice", "announcement", "circular", "सूचना", "घोषणा"]
    
    if any(keyword in message_lower for keyword in greeting_keywords):
        return "greeting"
    elif any(keyword in message_lower for keyword in status_keywords):
        return "status"
    elif any(keyword in message_lower for keyword in complaint_keywords):
        return "complaint"
    elif any(keyword in message_lower for keyword in service_keywords):
        return "services"
    elif any(keyword in message_lower for keyword in payment_keywords):
        return "payment"
    elif any(keyword in message_lower for keyword in notice_keywords):
        return "notices"
    else:
        return "default"


def get_chatbot_response(message: str, language: str = "en") -> tuple:
    """
    Generate chatbot response based on intent
    Returns (response_text, intent, confidence)
    """
    import random
    
    intent = detect_intent(message, language)
    responses = FAQ_KNOWLEDGE_BASE.get(language, FAQ_KNOWLEDGE_BASE["en"]).get(intent, FAQ_KNOWLEDGE_BASE["en"]["default"])
    response_text = random.choice(responses)
    
    # Calculate confidence (mock - in production use ML model)
    confidence = 0.85 if intent != "default" else 0.60
    
    return response_text, intent, confidence


def log_chatbot_interaction(user_id: str, session_id: str, message: str, response: str, intent: str, language: str):
    """Log chatbot interaction to JSON file for analytics"""
    try:
        # Load existing logs
        if os.path.exists(CHATBOT_LOG_FILE):
            with open(CHATBOT_LOG_FILE, 'r', encoding='utf-8') as f:
                logs = json.load(f)
        else:
            logs = []
        
        # Add new log entry
        log_entry = {
            "timestamp": datetime.now().isoformat(),
            "user_id": user_id,
            "session_id": session_id,
            "language": language,
            "user_message": message,
            "bot_response": response,
            "intent": intent
        }
        logs.append(log_entry)
        
        # Save logs (keep last 10000 entries)
        if len(logs) > 10000:
            logs = logs[-10000:]
        
        with open(CHATBOT_LOG_FILE, 'w', encoding='utf-8') as f:
            json.dump(logs, f, ensure_ascii=False, indent=2)
            
    except Exception as e:
        logger.error(f"Error logging chatbot interaction: {str(e)}")


@router.post("/chat", response_model=ChatResponse)
async def chat_with_bot(message: ChatMessage):
    """
    Main chatbot endpoint - handles citizen queries
    """
    try:
        # Generate response
        response_text, intent, confidence = get_chatbot_response(message.message, message.language)
        
        # Generate session ID if not provided
        session_id = message.session_id or f"session_{datetime.now().timestamp()}"
        
        # Log interaction
        log_chatbot_interaction(
            message.user_id or "anonymous",
            session_id,
            message.message,
            response_text,
            intent,
            message.language
        )
        
        return ChatResponse(
            response=response_text,
            intent=intent,
            confidence=confidence,
            session_id=session_id,
            timestamp=datetime.now().isoformat()
        )
        
    except Exception as e:
        logger.error(f"Error in chatbot: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Chatbot error: {str(e)}")


@router.get("/status/{complaint_id}", response_model=ComplaintStatusResponse)
async def get_complaint_status(complaint_id: str, user_id: Optional[str] = None):
    """
    Get complaint status by ID
    In production, this would query the database
    """
    try:
        # Mock complaint status (in production, query database)
        import pandas as pd
        
        complaints_file = "data/complaints.csv"
        if os.path.exists(complaints_file):
            df = pd.read_csv(complaints_file)
            complaint = df[df['complaint_id'] == complaint_id]
            
            if not complaint.empty:
                status_map = {
                    "submitted": "Submitted - Under Review",
                    "in_progress": "In Progress - Being Addressed",
                    "resolved": "Resolved - Issue Fixed",
                    "closed": "Closed"
                }
                
                row = complaint.iloc[0]
                status = row.get('status', 'submitted')
                
                return ComplaintStatusResponse(
                    complaint_id=complaint_id,
                    status=status,
                    description=status_map.get(status, "Unknown Status"),
                    last_updated=row.get('updated_at', datetime.now().isoformat()),
                    assigned_to=row.get('assigned_to', "Municipal Department")
                )
        
        # If complaint not found
        raise HTTPException(
            status_code=404,
            detail=f"Complaint ID {complaint_id} not found"
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching complaint status: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")


@router.get("/interactions")
async def get_chatbot_interactions(limit: int = 100):
    """
    Get recent chatbot interactions for analytics
    """
    try:
        if os.path.exists(CHATBOT_LOG_FILE):
            with open(CHATBOT_LOG_FILE, 'r', encoding='utf-8') as f:
                logs = json.load(f)
            return {"interactions": logs[-limit:]}
        else:
            return {"interactions": []}
    except Exception as e:
        logger.error(f"Error fetching interactions: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")


@router.get("/stats")
async def get_chatbot_stats():
    """
    Get chatbot usage statistics
    """
    try:
        if os.path.exists(CHATBOT_LOG_FILE):
            with open(CHATBOT_LOG_FILE, 'r', encoding='utf-8') as f:
                logs = json.load(f)
            
            # Calculate statistics
            total_interactions = len(logs)
            intents = {}
            languages = {}
            
            for log in logs:
                intent = log.get('intent', 'unknown')
                language = log.get('language', 'en')
                intents[intent] = intents.get(intent, 0) + 1
                languages[language] = languages.get(language, 0) + 1
            
            return {
                "total_interactions": total_interactions,
                "intent_distribution": intents,
                "language_distribution": languages,
                "timestamp": datetime.now().isoformat()
            }
        else:
            return {
                "total_interactions": 0,
                "intent_distribution": {},
                "language_distribution": {},
                "timestamp": datetime.now().isoformat()
            }
    except Exception as e:
        logger.error(f"Error calculating stats: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")

