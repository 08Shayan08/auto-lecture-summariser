import os
from openai import OpenAI
from dotenv import load_dotenv
load_dotenv()

def summarise_audio(transcript):
    """
    Summarize transcripts using OpenAI's API with an Islamic perspective
    
    Args:
        transcript (str): The text content to be summarized
        
    Returns:
        dict: Contains 'title' and 'notes' as keys
    """
    # Initialize the client
    client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
    
    # Prepare the prompt
    prompt = f"""
    You are an Islamic scholar creating detailed notes from a lecture transcript.
    Create a comprehensive summary with the following structure:
    
    1. Title: A concise, engaging title for Notion
    2. Key Points: Bullet points of main topics
    
    Transcript:
    {transcript}
    """
    
    try:
        response = client.chat.completions.create(
            model="gpt-4.1-nano",  # Using gpt-4 for better quality
            messages=[
                {"role": "system", "content": "You are a helpful Islamic scholar's assistant."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.3,  # Lower for more focused, deterministic responses
            max_tokens=1000
        )
        
        # Extract and structure the response
        content = response.choices[0].message.content
        
        # Try to extract title from the content
        title = "Extracted Title"
        notes = content
        
        # Simple parsing to extract title if it's in the format "Title: ..."
        if "Title:" in content:
            parts = content.split("Title:", 1)
            if len(parts) > 1:
                title = parts[1].split("\n")[0].strip()
                notes = "\n".join(parts[1].split("\n")[1:]).strip()
        
        return {
            "title": title,
            "notes": notes
        }
        
    except Exception as e:
        print(f"❌ Error during summarization: {str(e)}")
        return None