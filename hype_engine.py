from textblob import TextBlob

def score_post(text, score, comments):
    sentiment = TextBlob(text).sentiment.polarity
    return (score + comments) * (1 + sentiment)
