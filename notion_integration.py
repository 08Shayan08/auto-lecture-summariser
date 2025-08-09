from notion_client import Client
from datetime import datetime
import os
import re
from dotenv import load_dotenv
load_dotenv()
API_KEY = os.getenv("NOTION_SECRET")
DATABASE_ID = os.getenv("NOTION_DATABASE_ID")

def extract_datetime_from_filename(filename):
    """Extract date and time from filename in format 'WhatsApp Audio YYYY-MM-DD at H.MM.SS [AM/PM]'"""
    try:
        # First, try to match the full pattern with time
        match = re.search(r'(\d{4}-\d{2}-\d{2}).*?(\d{1,2}\.\d{2}\.\d{2} [AP]M)', filename)
        if match:
            date_str, time_str = match.groups()
            # Convert time format from '8.36.33 PM' to '20:36:33'
            time_obj = datetime.strptime(time_str, '%I.%M.%S %p')
            time_formatted = time_obj.strftime('%H:%M:%S')
            return date_str, time_formatted
        
        # If no time found, just try to get the date
        date_match = re.search(r'(\d{4}-\d{2}-\d{2})', filename)
        if date_match:
            return date_match.group(1), None
            
    except Exception as e:
        print(f"⚠️ Could not extract datetime from filename: {e}")
    
    # If no date found in filename, use today's date
    today = datetime.now().strftime('%Y-%m-%d')
    print(f"ℹ️ Using current date: {today}")
    return today, None

def create_notion_page(api_key, database_id, title, content, date_str=None, time_str=None, audio_file=None):
    """Create a new Notion page in the specified database.
    
    Args:
        api_key (str): Notion API key
        database_id (str): Notion database ID
        title (str): Page title
        content (str): Page content
        date_str (str, optional): Date in YYYY-MM-DD format
        time_str (str, optional): Time in HH:MM:SS format
        audio_file (str, optional): Path to audio file
    """
    try:
        notion = Client(auth=api_key)
        
        # Start with basic page properties
        properties = {
            "Name": {
                "title": [
                    {
                        "text": {
                            "content": title
                        }
                    }
                ]
            }
        }
        
        # Add date property if available
        if date_str:
            properties["Date"] = {
                "date": {
                    "start": date_str,
                    "time_zone": None
                }
            }
            
            # If we have time, combine it with date
            if time_str:
                datetime_str = f"{date_str}T{time_str}"
                properties["Date"]["date"]["start"] = datetime_str
        
        # Add time property if available (as a separate property)
        if time_str:
            properties["Time"] = {
                "rich_text": [
                    {
                        "text": {
                            "content": time_str
                        }
                    }
                ]
            }
        
        new_page = {
            "parent": {"database_id": database_id},
            "properties": properties,
            "children": [
                {
                    "object": "block",
                    "type": "heading_2",
                    "heading_2": {
                        "rich_text": [{"text": {"content": "Summary"}}]
                    }
                },
                {
                    "object": "block",
                    "type": "paragraph",
                    "paragraph": {
                        "rich_text": [{"text": {"content": content}}]
                    }
                }
            ]
        }
        
        response = notion.pages.create(**new_page)
        return response.get("url")
    except Exception as e:
        print(f"❌ Error creating Notion page: {str(e)}")
        return None