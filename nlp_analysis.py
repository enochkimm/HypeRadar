import os
from google.cloud import language_v1
from config import GOOGLE_CREDENTIALS_JSON_PATH

os.environ["GOOGLE_APPLICATION_CREDENTIALS"] = GOOGLE_CREDENTIALS_JSON_PATH

client = language_v1.LanguageServiceClient()

def analyze_sentiment(text):
    if not text or len(text.strip()) < 3:
        return 0

    try:
        document = language_v1.Document(
            content=text,
            type_=language_v1.Document.Type.PLAIN_TEXT
        )
        response = client.analyze_sentiment(request={"document": document})
        sentiment = response.document_sentiment
        return sentiment.score  
    except Exception as e:
        if "language" in str(e) and "not supported" in str(e):
            return 0
        print(f"Error analyzing text: {e}")
        return 0
