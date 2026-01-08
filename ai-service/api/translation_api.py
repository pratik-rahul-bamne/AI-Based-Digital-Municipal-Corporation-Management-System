"""
Language Translation API Module
Handles Marathi ↔ English translation for notices and content
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
import logging
from datetime import datetime
import os

logger = logging.getLogger(__name__)

router = APIRouter()


# Request/Response Models
class TranslationRequest(BaseModel):
    """Translation request model"""
    text: str
    source_language: str = "en"  # 'en' or 'mr'
    target_language: str = "mr"  # 'en' or 'mr'


class TranslationResponse(BaseModel):
    """Translation response model"""
    original_text: str
    translated_text: str
    source_language: str
    target_language: str
    confidence: float
    timestamp: str


class BatchTranslationRequest(BaseModel):
    """Batch translation request"""
    texts: List[str]
    source_language: str = "en"
    target_language: str = "mr"


class BatchTranslationResponse(BaseModel):
    """Batch translation response"""
    translations: List[TranslationResponse]
    timestamp: str


# Mock translation dictionary (in production, use Google Translate API)
TRANSLATION_DICTIONARY = {
    "en": {
        "mr": {
            "welcome": "स्वागत आहे",
            "complaint": "तक्रार",
            "service": "सेवा",
            "notice": "सूचना",
            "certificate": "प्रमाणपत्र",
            "payment": "पेमेंट",
            "status": "स्थिती",
            "water": "पाणी",
            "garbage": "कचरा",
            "streetlight": "रस्ता दिवा",
            "road": "रस्ता"
        }
    },
    "mr": {
        "en": {
            "स्वागत आहे": "welcome",
            "तक्रार": "complaint",
            "सेवा": "service",
            "सूचना": "notice",
            "प्रमाणपत्र": "certificate",
            "पेमेंट": "payment",
            "स्थिती": "status",
            "पाणी": "water",
            "कचरा": "garbage",
            "रस्ता दिवा": "streetlight",
            "रस्ता": "road"
        }
    }
}


def translate_text(text: str, source_lang: str, target_lang: str) -> tuple:
    """
    Translate text from source language to target language
    Returns (translated_text, confidence)
    
    This is a mock implementation. In production, integrate with Google Translate API:
    from googletrans import Translator
    translator = Translator()
    result = translator.translate(text, src=source_lang, dest=target_lang)
    return result.text, 0.95
    """
    # Mock translation - simple word replacement for demo
    # In production, use Google Translate API or similar service
    
    if source_lang == target_lang:
        return text, 1.0
    
    # Check dictionary for common words
    dict_translations = TRANSLATION_DICTIONARY.get(source_lang, {}).get(target_lang, {})
    
    translated = text
    confidence = 0.7  # Mock confidence
    
    # Simple word replacement (mock implementation)
    for word, translation in dict_translations.items():
        if word.lower() in text.lower():
            translated = translated.replace(word, translation)
            confidence = 0.85
    
    # If no dictionary match, return mock translation
    if translated == text and source_lang != target_lang:
        if source_lang == "en" and target_lang == "mr":
            # Mock: Add Marathi indicator
            translated = f"[MR] {text}"
        elif source_lang == "mr" and target_lang == "en":
            # Mock: Remove Marathi indicator if present
            translated = text.replace("[MR] ", "")
        confidence = 0.65
    
    return translated, confidence


@router.post("/translate", response_model=TranslationResponse)
async def translate_text_endpoint(request: TranslationRequest):
    """
    Translate text from source language to target language
    """
    try:
        # Validate languages
        valid_langs = ["en", "mr"]
        if request.source_language not in valid_langs or request.target_language not in valid_langs:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid language. Supported: {valid_langs}"
            )
        
        # Perform translation
        translated_text, confidence = translate_text(
            request.text,
            request.source_language,
            request.target_language
        )
        
        return TranslationResponse(
            original_text=request.text,
            translated_text=translated_text,
            source_language=request.source_language,
            target_language=request.target_language,
            confidence=confidence,
            timestamp=datetime.now().isoformat()
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in translation: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Translation error: {str(e)}")


@router.post("/translate-batch", response_model=BatchTranslationResponse)
async def translate_batch(request: BatchTranslationRequest):
    """
    Translate multiple texts in batch
    """
    try:
        # Validate languages
        valid_langs = ["en", "mr"]
        if request.source_language not in valid_langs or request.target_language not in valid_langs:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid language. Supported: {valid_langs}"
            )
        
        translations = []
        
        for text in request.texts:
            translated_text, confidence = translate_text(
                text,
                request.source_language,
                request.target_language
            )
            
            translations.append(TranslationResponse(
                original_text=text,
                translated_text=translated_text,
                source_language=request.source_language,
                target_language=request.target_language,
                confidence=confidence,
                timestamp=datetime.now().isoformat()
            ))
        
        return BatchTranslationResponse(
            translations=translations,
            timestamp=datetime.now().isoformat()
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in batch translation: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Translation error: {str(e)}")


@router.post("/translate-notice")
async def translate_notice(notice_id: Optional[str] = None, target_language: str = "mr"):
    """
    Translate a notice from notices.txt file
    """
    try:
        notices_file = "data/notices.txt"
        
        if not os.path.exists(notices_file):
            raise HTTPException(status_code=404, detail="Notices file not found")
        
        # Read notices
        with open(notices_file, 'r', encoding='utf-8') as f:
            notices = f.read().split('\n\n')  # Split by double newline
        
        if notice_id:
            # Translate specific notice (by index)
            try:
                idx = int(notice_id)
                if idx < 0 or idx >= len(notices):
                    raise HTTPException(status_code=404, detail=f"Notice {notice_id} not found")
                notice_text = notices[idx]
            except ValueError:
                raise HTTPException(status_code=400, detail="Invalid notice ID")
        else:
            # Translate first notice
            notice_text = notices[0] if notices else ""
        
        if not notice_text:
            raise HTTPException(status_code=404, detail="No notice found")
        
        # Translate (assuming source is English)
        translated_text, confidence = translate_text(notice_text, "en", target_language)
        
        return {
            "original_notice": notice_text,
            "translated_notice": translated_text,
            "source_language": "en",
            "target_language": target_language,
            "confidence": confidence,
            "notice_id": notice_id,
            "timestamp": datetime.now().isoformat()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error translating notice: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")


@router.get("/supported-languages")
async def get_supported_languages():
    """
    Get list of supported languages
    """
    return {
        "supported_languages": [
            {
                "code": "en",
                "name": "English",
                "native_name": "English"
            },
            {
                "code": "mr",
                "name": "Marathi",
                "native_name": "मराठी"
            }
        ],
        "default_source": "en",
        "default_target": "mr",
        "timestamp": datetime.now().isoformat()
    }

