"""
Text Preprocessing Utility Module
Handles text cleaning, normalization, and preprocessing for NLP tasks
"""

import re
import logging

logger = logging.getLogger(__name__)


def preprocess_text(text: str, lowercase: bool = True, remove_punctuation: bool = False) -> str:
    """
    Preprocess text for NLP tasks
    
    Args:
        text: Input text to preprocess
        lowercase: Convert to lowercase
        remove_punctuation: Remove punctuation marks
    
    Returns:
        Preprocessed text
    """
    if not text:
        return ""
    
    # Convert to string if not already
    text = str(text)
    
    # Remove extra whitespace
    text = re.sub(r'\s+', ' ', text)
    
    # Convert to lowercase if requested
    if lowercase:
        text = text.lower()
    
    # Remove punctuation if requested
    if remove_punctuation:
        text = re.sub(r'[^\w\s]', '', text)
    
    return text.strip()


def clean_text(text: str) -> str:
    """
    Clean text by removing special characters and normalizing whitespace
    
    Args:
        text: Input text
    
    Returns:
        Cleaned text
    """
    if not text:
        return ""
    
    # Remove control characters
    text = re.sub(r'[\x00-\x1f\x7f-\x9f]', '', text)
    
    # Normalize whitespace
    text = re.sub(r'\s+', ' ', text)
    
    # Remove leading/trailing whitespace
    text = text.strip()
    
    return text


def tokenize_simple(text: str) -> list:
    """
    Simple tokenization (split by whitespace)
    
    Args:
        text: Input text
    
    Returns:
        List of tokens
    """
    if not text:
        return []
    
    return text.split()


def remove_stopwords_simple(text: str, stopwords: set = None) -> str:
    """
    Remove common stopwords from text
    
    Args:
        text: Input text
        stopwords: Set of stopwords to remove
    
    Returns:
        Text with stopwords removed
    """
    if not text or not stopwords:
        return text
    
    tokens = tokenize_simple(text)
    filtered_tokens = [token for token in tokens if token.lower() not in stopwords]
    
    return ' '.join(filtered_tokens)


def extract_keywords(text: str, max_keywords: int = 10) -> list:
    """
    Extract keywords from text (simple frequency-based)
    
    Args:
        text: Input text
        max_keywords: Maximum number of keywords to return
    
    Returns:
        List of keywords
    """
    if not text:
        return []
    
    # Simple stopwords list
    stopwords = {'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'should', 'could', 'may', 'might', 'must', 'can', 'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'what', 'which', 'who', 'where', 'when', 'why', 'how'}
    
    # Preprocess text
    text = preprocess_text(text, lowercase=True, remove_punctuation=True)
    
    # Tokenize
    tokens = tokenize_simple(text)
    
    # Remove stopwords and short words
    keywords = [token for token in tokens if token not in stopwords and len(token) > 2]
    
    # Count frequency
    from collections import Counter
    keyword_counts = Counter(keywords)
    
    # Return top keywords
    return [word for word, count in keyword_counts.most_common(max_keywords)]


def normalize_whitespace(text: str) -> str:
    """
    Normalize whitespace in text
    
    Args:
        text: Input text
    
    Returns:
        Text with normalized whitespace
    """
    if not text:
        return ""
    
    # Replace multiple spaces with single space
    text = re.sub(r' +', ' ', text)
    
    # Replace multiple newlines with single newline
    text = re.sub(r'\n+', '\n', text)
    
    # Remove leading/trailing whitespace
    text = text.strip()
    
    return text


def remove_special_characters(text: str, keep_punctuation: bool = True) -> str:
    """
    Remove special characters from text
    
    Args:
        text: Input text
        keep_punctuation: Whether to keep punctuation marks
    
    Returns:
        Text with special characters removed
    """
    if not text:
        return ""
    
    if keep_punctuation:
        # Keep alphanumeric, spaces, and common punctuation
        text = re.sub(r'[^\w\s.,!?;:()\-\']', '', text)
    else:
        # Keep only alphanumeric and spaces
        text = re.sub(r'[^\w\s]', '', text)
    
    return text

