"""
Sentiment Analysis Model
Analyzes text sentiment and classifies as Positive, Neutral, or Negative
Uses TextBlob and NLTK for sentiment analysis
"""

import logging
from typing import Tuple
import re

try:
    from textblob import TextBlob
    TEXTBLOB_AVAILABLE = True
except ImportError:
    TEXTBLOB_AVAILABLE = False
    logging.warning("TextBlob not available. Using rule-based sentiment analysis.")

try:
    import nltk
    from nltk.sentiment import SentimentIntensityAnalyzer
    NLTK_AVAILABLE = True
except ImportError:
    NLTK_AVAILABLE = False
    logging.warning("NLTK not available. Using rule-based sentiment analysis.")

logger = logging.getLogger(__name__)


class SentimentAnalyzer:
    """
    Sentiment Analyzer class for classifying text sentiment
    """
    
    def __init__(self):
        """Initialize sentiment analyzer"""
        self.sia = None
        
        # Initialize NLTK VADER if available
        if NLTK_AVAILABLE:
            try:
                # Download required NLTK data
                try:
                    nltk.data.find('vader_lexicon')
                except LookupError:
                    nltk.download('vader_lexicon', quiet=True)
                
                self.sia = SentimentIntensityAnalyzer()
                logger.info("NLTK VADER sentiment analyzer initialized")
            except Exception as e:
                logger.warning(f"Failed to initialize NLTK: {str(e)}")
                self.sia = None
        
        # Sentiment keywords for rule-based fallback
        self.positive_keywords = [
            "good", "great", "excellent", "satisfied", "happy", "thank", "appreciate",
            "helpful", "quick", "fast", "efficient", "wonderful", "amazing", "perfect",
            "best", "love", "like", "nice", "fine", "okay", "ok", "well", "better"
        ]
        
        self.negative_keywords = [
            "bad", "terrible", "awful", "horrible", "disappointed", "angry", "frustrated",
            "slow", "delayed", "late", "problem", "issue", "complaint", "wrong", "error",
            "fail", "failed", "poor", "worst", "hate", "dislike", "unhappy", "unsatisfied"
        ]
        
        # Marathi keywords
        self.positive_keywords_mr = [
            "चांगले", "छान", "उत्कृष्ट", "समाधानी", "आनंदी", "धन्यवाद", "प्रशंसा",
            "मदतगार", "जलद", "वेगवान", "कार्यक्षम", "आश्चर्यकारक", "उत्तम", "सर्वोत्तम"
        ]
        
        self.negative_keywords_mr = [
            "वाईट", "भयंकर", "निराश", "चिडलेला", "नाराज", "समस्या", "चूक",
            "अयशस्वी", "खराब", "नापसंत", "असमाधानी"
        ]
    
    def analyze(self, text: str, language: str = "en") -> Tuple[str, float]:
        """
        Analyze sentiment of text
        
        Args:
            text: Input text to analyze
            language: Language code ('en' or 'mr')
        
        Returns:
            Tuple of (sentiment, confidence)
            sentiment: 'positive', 'neutral', or 'negative'
            confidence: float between 0 and 1
        """
        if not text or not text.strip():
            return "neutral", 0.5
        
        text_lower = text.lower().strip()
        
        # Try NLTK VADER first (for English)
        if language == "en" and self.sia is not None:
            try:
                scores = self.sia.polarity_scores(text)
                compound = scores['compound']
                
                if compound >= 0.05:
                    return "positive", abs(compound)
                elif compound <= -0.05:
                    return "negative", abs(compound)
                else:
                    return "neutral", 1.0 - abs(compound)
            except Exception as e:
                logger.warning(f"NLTK analysis failed: {str(e)}, using fallback")
        
        # Try TextBlob (for English)
        if language == "en" and TEXTBLOB_AVAILABLE:
            try:
                blob = TextBlob(text)
                polarity = blob.sentiment.polarity
                
                if polarity > 0.1:
                    return "positive", min(abs(polarity) * 2, 1.0)
                elif polarity < -0.1:
                    return "negative", min(abs(polarity) * 2, 1.0)
                else:
                    return "neutral", 1.0 - abs(polarity)
            except Exception as e:
                logger.warning(f"TextBlob analysis failed: {str(e)}, using rule-based")
        
        # Rule-based fallback
        return self._rule_based_analysis(text, language)
    
    def _rule_based_analysis(self, text: str, language: str) -> Tuple[str, float]:
        """
        Rule-based sentiment analysis using keyword matching
        
        Args:
            text: Input text
            language: Language code
        
        Returns:
            Tuple of (sentiment, confidence)
        """
        text_lower = text.lower()
        
        # Select keywords based on language
        if language == "mr":
            pos_keywords = self.positive_keywords_mr
            neg_keywords = self.negative_keywords_mr
        else:
            pos_keywords = self.positive_keywords
            neg_keywords = self.negative_keywords
        
        # Count keyword matches
        pos_count = sum(1 for keyword in pos_keywords if keyword in text_lower)
        neg_count = sum(1 for keyword in neg_keywords if keyword in text_lower)
        
        # Determine sentiment
        if pos_count > neg_count:
            sentiment = "positive"
            confidence = min(0.5 + (pos_count * 0.1), 0.9)
        elif neg_count > pos_count:
            sentiment = "negative"
            confidence = min(0.5 + (neg_count * 0.1), 0.9)
        else:
            sentiment = "neutral"
            confidence = 0.6
        
        return sentiment, confidence
    
    def analyze_batch(self, texts: list, language: str = "en") -> list:
        """
        Analyze sentiment for multiple texts
        
        Args:
            texts: List of text strings
            language: Language code
        
        Returns:
            List of tuples (sentiment, confidence)
        """
        return [self.analyze(text, language) for text in texts]

