from split import split_audio_by_size
import os
import sys
from transcribe_chunks import transcribe_chunks
from summarise import summarise_audio
from notion_integration import create_notion_page, extract_datetime_from_filename
import glob

def main():
    input_file = "Bayan .m4a"
    
    # 1. Verify input file exists
    if not os.path.exists(input_file):
        print(f"❌ Error: Input file not found: {os.path.abspath(input_file)}")
        print("Please make sure the file exists in the current directory.")
        sys.exit(1)
    
    print(f"✅ Found input file: {os.path.abspath(input_file)}")
    
    # 2. Set up directory structure
    base_name = os.path.splitext(input_file)[0]
    output_root = f"{base_name}_output"
    chunks_dir = os.path.join(output_root, "chunks")
    transcripts_dir = os.path.join(output_root, "transcription")
    
    try:
        print("\n🔧 Setting up directories...")
        os.makedirs(chunks_dir, exist_ok=True)
        os.makedirs(transcripts_dir, exist_ok=True)
        print(f"✅ Created output directories in: {os.path.abspath(output_root)}")
        
        # 3. Split the audio file
        print("\n🔪 Splitting audio file into chunks...")
        chunk_files = split_audio_by_size(input_file, output_dir=chunks_dir)
        
        if not chunk_files:
            print("❌ No chunks were created. Check for errors above.")
            return
            
        print(f"✅ Successfully created {len(chunk_files)} chunks in: {os.path.abspath(chunks_dir)}")
        
        # 4. Transcribe the chunks
        print("\n🎤 Starting transcription process...")
        # If the file wasn't split, make sure it's in the chunks directory
        if len(chunk_files) == 1 and os.path.samefile(chunk_files[0], input_file):
            import shutil
            dest = os.path.join(chunks_dir, os.path.basename(input_file))
            if not os.path.exists(dest):
                shutil.copy2(input_file, dest)
        
        transcribe_chunks(chunks_dir, output_dir=transcripts_dir)
        print(f"\n✨ All done! Transcripts saved in: {os.path.abspath(transcripts_dir)}")
        
        # # 5. Summarise the transcripts
        print("\n🔍 Looking for combined transcript files...")
        
        # Find combined transcript file
        combined_files = glob.glob(os.path.join(transcripts_dir, "*combined*.txt"))
        
        if combined_files:
            latest_combined = max(combined_files, key=os.path.getmtime)
            print(f"📄 Found combined transcript: {os.path.basename(latest_combined)}")
            
            try:
                with open(latest_combined, 'r', encoding='utf-8') as f:
                    transcript = f.read()
                    file_size = len(transcript) / 1024  # Size in KB
                    print(f"📖 Loaded {file_size:.1f} KB of transcript data")
                    
                    # Show preview
                    preview = (transcript[:150] + '...') if len(transcript) > 150 else transcript
                    print(f"\n📝 Preview: {preview}\n")
                    
                    # Generate and show summary
                    print("🚀 Generating summary...")
                    summary = summarise_audio(transcript)
                    if summary:
                        summary_dir = os.path.join(transcripts_dir, "summary")
                        os.makedirs(summary_dir, exist_ok=True)
                        summary_file = os.path.join(summary_dir, "summary.txt")
                        
                        # Get title and notes
                        title = summary.get('title', 'Untitled Summary')
                        notes = summary.get('notes', 'No content available')
                        
                        # Save to file
                        with open(summary_file, 'w', encoding='utf-8') as f:
                            f.write(f"Title: {title}\n\n")
                            f.write("Summary:\n")
                            f.write(notes)
                        
                        # Print summary
                        print("\n" + "="*50)
                        print(f"📝 SUMMARY: {title}")
                        print("="*50)
                        #print(notes)
                        print("="*50)
                        print(f"\n✨ Summary saved to: {os.path.abspath(summary_file)}")
                        
                        # Save to Notion if configured
                        notion_api_key = os.getenv("NOTION_SECRET")
                        notion_database_id = os.getenv("NOTION_DATABASE_ID")
                        
                        if notion_api_key and notion_database_id:
                            print("\n📝 Saving to Notion...")
                            
                            # Extract date and time from the input filename
                            date_str, time_str = extract_datetime_from_filename(input_file)
                            if date_str:
                                print(f"📅 Extracted date from filename: {date_str} {time_str if time_str else ''}")
                            
                            page_url = create_notion_page(
                                api_key=notion_api_key,
                                database_id=notion_database_id,
                                title=title,
                                content=notes,
                                date_str=date_str,
                                time_str=time_str,
                                audio_file=input_file
                            )
                            if page_url:
                                print(f"✅ Saved to Notion: {page_url}")
                            else:
                                print("❌ Failed to save to Notion")
                        else:
                            print("ℹ️ Notion API key or database ID not found. Skipping Notion integration.")
                        
            except Exception as e:
                print(f"❌ Error during summarization: {str(e)}")
                raise
        else:
            print("ℹ️ No combined transcript file found for summarization")



    except Exception as e:
        print(f"\n❌ An error occurred: {str(e)}")
        sys.exit(1)
if __name__ == "__main__":
    main()