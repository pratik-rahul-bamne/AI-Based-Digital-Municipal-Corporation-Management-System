"""
Text Summarization Module
Converts long notices into short alerts using extractive summarization
"""

import logging
from typing import List
import re

try:
    from nltk.tokenize import sent_tokenize, word_tokenize
    from nltk.corpus import stopwords
    NLTK_AVAILABLE = True
except ImportError:
    NLTK_AVAILABLE = False
    logging.warning("NLTK not available. Using simple summarization.")

logger = logging.getLogger(__name__)


class TextSummarizer:
    """
    Text Summarizer class for converting long text into short summaries
    """
    
    def __init__(self):
        """Initialize summarizer"""
        self.stop_words = set()
        
        if NLTK_AVAILABLE:
            try:
                # Download required NLTK data
                try:
                    nltk.data.find('punkt')
                except LookupError:
                    nltk.download('punkt', quiet=True)
                
                try:
                    nltk.data.find('stopwords')
                except LookupError:
                    nltk.download('stopwords', quiet=True)
                
                self.stop_words = set(stopwords.words('english'))
                logger.info("NLTK summarizer initialized")
            except Exception as e:
                logger.warning(f"Failed to initialize NLTK: {str(e)}")
                self.stop_words = set()
    
    def summarize(self, text: str, max_sentences: int = 3, max_length: int = 150) -> str:
        """
        Summarize text to specified length
        
        Args:
            text: Input text to summarize
            max_sentences: Maximum number of sentences in summary
            max_length: Maximum character length of summary
        
        Returns:
            Summarized text
        """
        if not text or not text.strip():
            return ""
        
        # Clean text
        text = self._clean_text(text)
        
        # Split into sentences
        if NLTK_AVAILABLE:
            try:
                sentences = sent_tokenize(text)
            except:
                sentences = self._simple_sentence_split(text)
        else:
            sentences = self._simple_sentence_split(text)
        
        if not sentences:
            return text[:max_length] + "..." if len(text) > max_length else text
        
        # If text is already short, return as is
        if len(text) <= max_length and len(sentences) <= max_sentences:
            return text
        
        # Score sentences by importance
        sentence_scores = self._score_sentences(sentences, text)
        
        # Select top sentences
        sorted_sentences = sorted(sentence_scores.items(), key=lambda x: x[1], reverse=True)
        selected_sentences = [sent for sent, _ in sorted_sentences[:max_sentences]]
        
        # Maintain original order
        summary_sentences = []
        for sent in sentences:
            if sent in selected_sentences:
                summary_sentences.append(sent)
                if len(summary_sentences) >= max_sentences:
                    break
        
        # Join and truncate if needed
        summary = " ".join(summary_sentences)
        
        if len(summary) > max_length:
            summary = summary[:max_length].rsplit(' ', 1)[0] + "..."
        
        return summary
    
    def _clean_text(self, text: str) -> str:
        """Clean and normalize text"""
        # Remove extra whitespace
        text = re.sub(r'\s+', ' ', text)
        # Remove special characters but keep punctuation
        text = re.sub(r'[^\w\s.,!?;:()\-\']', '', text)
        return text.strip()
    
    def _simple_sentence_split(self, text: str) -> List[str]:
        """Simple sentence splitting without NLTK"""
        # Split by common sentence endings
        sentences = re.split(r'[.!?]+\s+', text)
        # Filter out empty sentences
        sentences = [s.strip() for s in sentences if s.strip()]
        return sentences
    
    def _score_sentences(self, sentences: List[str], full_text: str) -> dict:
        """
        Score sentences by importance
        Uses word frequency and position
        """
        scores = {}
        
        # Calculate word frequencies in full text
        words = self._tokenize(full_text.lower())
        word_freq = {}
        for word in words:
            if word not in self.stop_words and len(word) > 2:
                word_freq[word] = word_freq.get(word, 0) + 1
        
        # Score each sentence
        for i, sentence in enumerate(sentences):
            score = 0
            
            # Word frequency score
            sentence_words = self._tokenize(sentence.lower())
            for word in sentence_words:
                if word in word_freq:
                    score += word_freq[word]
            
            # Position score (first and last sentences are more important)
            if i == 0 or i == len(sentences) - 1:
                score *= 1.2
            
            # Length score (prefer medium-length sentences)
            sentence_length = len(sentence.split())
            if 10 <= sentence_length <= 25:
                score *= 1.1
            
            scores[sentence] = score
        
        return scores
    
    def _tokenize(self, text: str) -> List[str]:
        """Tokenize text into words"""
        if NLTK_AVAILABLE:
            try:
                return word_tokenize(text)
            except:
                return text.split()
        else:
            return text.split()
    
    def summarize_notice(self, notice_text: str) -> str:
        """
        Summarize a notice into a short alert
        
        Args:
            notice_text: Full notice text
        
        Returns:
            Short summary suitable for alert display
        """
        return self.summarize(notice_text, max_sentences=2, max_length=120)
    
    def summarize_batch(self, texts: List[str], max_sentences: int = 3) -> List[str]:
        """
        Summarize multiple texts
        
        Args:
            texts: List of texts to summarize
            max_sentences: Maximum sentences per summary
        
        Returns:
            List of summaries
        """
        return [self.summarize(text, max_sentences=max_sentences) for text in texts]

