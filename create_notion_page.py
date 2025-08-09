#!/usr/bin/env python3
import os
import re
from datetime import datetime
from notion_integration import create_notion_page
from dotenv import load_dotenv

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

def main():
    # Load environment variables
    load_dotenv()
    
    # Get Notion credentials from environment
    notion_api_key = os.getenv("NOTION_SECRET")
    notion_database_id = os.getenv("NOTION_DATABASE_ID")
    
    if not notion_api_key or not notion_database_id:
        print("❌ Error: NOTION_SECRET and NOTION_DATABASE_ID must be set in .env file")
        return
    
    # Path to the summary file
    summary_path = "WhatsApp Audio 2025-08-08 at 8.36.33 PM_output/transcription/summary/summary.txt"
    
    try:
        # Extract the base filename from the path (without extension)
        filename = os.path.basename(summary_path)
        # Get the directory name which contains the date
        dir_name = os.path.basename(os.path.dirname(os.path.dirname(summary_path)))
        print(f"ℹ️ Processing file from directory: {dir_name}")
        
        # Try to extract date from the directory name or filename
        date_str, time_str = extract_datetime_from_filename(dir_name)
        if date_str is None:
            date_str, time_str = extract_datetime_from_filename(filename)
        
        # Read the summary file
        with open(summary_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Extract title (first line after "Title: ") and content (everything else)
        if "Title:" in content:
            title = content.split("Title:", 1)[1].split("\n", 1)[0].strip()
            notes = content.split("\n\n", 1)[1] if "\n\n" in content else ""
        else:
            title = "Audio Summary"
            notes = content
        
        print(f"📅 Extracted date: {date_str} at {time_str}")
        print(f"📝 Creating Notion page with title: {title}")
        
        # Create the Notion page with date and time as properties
        page_url = create_notion_page(
            api_key=notion_api_key,
            database_id=notion_database_id,
            title=title,
            content=notes,
            date_str=date_str,
            time_str=time_str
        )
        
        if page_url:
            print(f"✅ Success! Page created: {page_url}")
        else:
            print("❌ Failed to create Notion page")
            
    except Exception as e:
        print(f"❌ An error occurred: {str(e)}")

if __name__ == "__main__":
    main()
