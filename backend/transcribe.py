import os
import sys
import time
import math
import tempfile
import subprocess
from pathlib import Path
from typing import List
from openai import OpenAI
from dotenv import load_dotenv

def print_status(message: str, status_type: str = "info") -> None:
    """Print status messages with emoji indicators
    
    Args:
        message: The message to display
        status_type: Type of message (info, success, error, warning, progress)
    """
    icons = {
        "info": "ℹ️",
        "success": "✅",
        "error": "❌",
        "warning": "⚠️",
        "progress": "⏳"
    }
    print(f"{icons.get(status_type, '')} {message}")
    sys.stdout.flush()  # Ensure immediate output in some environments

def load_environment() -> str:
    """Load and validate OpenAI API key from environment variables
    
    Returns:
        str: The OpenAI API key
        
    Raises:
        SystemExit: If API key is not found in environment variables
    """
    load_dotenv()  # Load from .env file in current directory
    if api_key := os.getenv("OPENAI_API_KEY"):
        return api_key
    print_status("Error: OPENAI_API_KEY not found in environment variables or .env file", "error")
    sys.exit(1)

def split_audio(input_file: str, max_size_mb: int = 24) -> List[str]:
    """Split audio file into chunks of specified size
    
    Args:
        input_file: Path to the input audio file
        max_size_mb: Maximum size of each chunk in MB (default: 24MB)
        
    Returns:
        List of paths to the created chunks, or original file if no split needed
        
    Note:
        Uses binary splitting which may not respect audio frame boundaries.
        For better results, use an audio processing tool like ffmpeg.
    """
    try:
        file_size = os.path.getsize(input_file)
        file_size_mb = file_size / (1024 * 1024)
        
        if file_size_mb <= max_size_mb:
            return [input_file]  # No splitting needed
            
        # Calculate chunk size (90% of max to be safe)
        chunk_size = int(max_size_mb * 1024 * 1024 * 0.9)
        num_chunks = math.ceil(file_size / chunk_size)
        
        # Prepare output directory
        base_name = os.path.splitext(os.path.basename(input_file))[0]
        output_dir = f"{base_name}_chunks"
        os.makedirs(output_dir, exist_ok=True)
        
        # Split the file
        chunk_files = []
        with open(input_file, 'rb') as f:
            for i in range(num_chunks):
                chunk_file = os.path.join(output_dir, f"{base_name}_part{i+1:03d}.mp4")
                chunk_files.append(chunk_file)
                
                print_status(f"Creating chunk {i+1}/{num_chunks}...", "progress")
                with open(chunk_file, 'wb') as chunk:
                    chunk.write(f.read(chunk_size))
        
        print_status(f"Split into {len(chunk_files)} chunks in {output_dir}/")
        return chunk_files
        
    except Exception as e:
        print_status(f"Error splitting audio: {e}", "error")
        return []

def transcribe_audio(audio_path: str, max_retries: int = 3) -> str:
    """Translate audio to English using OpenAI's Whisper API
    
    Args:
        audio_path: Path to the audio file to transcribe
        max_retries: Maximum number of retry attempts (default: 3)
        
    Returns:
        str: The translated text, or empty string on error
    """
    # Initialize OpenAI client
    client = OpenAI(api_key=load_environment())
    
    # Validate file size
    file_size = os.path.getsize(audio_path) / (1024 * 1024)  # MB
    if file_size < 0.1:  # Skip very small files
        print_status("Skipping very small audio file (<100KB)", "warning")
        return ""
    elif file_size > 25:  # Whisper's limit is 25MB
        print_status("Error: File size exceeds 25MB limit", "error")
        return ""
    
    # Prepare temporary file for conversion if needed
    temp_path = ""
    audio_file_path = audio_path
    
    try:
        # Skip conversion for supported formats
        if not audio_path.lower().endswith(('.mp3', '.wav', '.m4a', '.mp4')):
            with tempfile.NamedTemporaryFile(suffix='.mp3', delete=False) as temp_audio:
                temp_path = temp_audio.name
            
            print_status("Converting audio format...", "progress")
            try:
                subprocess.run([
                    'ffmpeg', '-y', '-i', audio_path,
                    '-acodec', 'libmp3lame',
                    '-ar', '16000',
                    '-ac', '1',
                    temp_path
                ], check=True, capture_output=True, text=True)
                audio_file_path = temp_path
            except (subprocess.CalledProcessError, FileNotFoundError) as e:
                if isinstance(e, subprocess.CalledProcessError):
                    print_status(f"Audio conversion failed: {e.stderr}", "error")
                else:
                    print_status("ffmpeg not found, trying with original file", "warning")
                if temp_path and os.path.exists(temp_path):
                    os.unlink(temp_path)
                audio_file_path = audio_path
        
        # Retry logic for the API call
        for attempt in range(max_retries):
            try:
                print_status(f"Attempt {attempt + 1}/{max_retries} - Sending to Whisper API...", "progress")
                with open(audio_file_path, 'rb') as audio_file:
                    response = client.audio.translations.create(
                        model="whisper-1",
                        file=audio_file,
                        response_format="text",
                        timeout=120  # 2 minutes timeout
                    )
                    return response.strip()
            except Exception as e:
                if attempt == max_retries - 1:  # Last attempt
                    print_status(f"Translation failed after {max_retries} attempts: {str(e)}", "error")
                    return ""
                print_status(f"Attempt {attempt + 1} failed, retrying in 5 seconds...", "warning")
                time.sleep(5)  # Wait before retrying
                
    except Exception as e:
        print_status(f"Error during translation: {str(e)}", "error")
        return ""
        
    finally:
        # Clean up temporary file if it was created
        if temp_path and os.path.exists(temp_path):
            try:
                os.unlink(temp_path)
            except OSError as e:
                print_status(f"Warning: Could not delete temporary file: {e}", "warning")

def process_audio_file(input_file: str) -> None:
    """Process an audio file: split if needed and transcribe
    
    Args:
        input_file: Path to the input audio file
        
    The function will:
    1. Split the audio into chunks if needed
    2. Transcribe each chunk
    3. Combine the results into a single output file
    4. Print a summary of the process
    """
    start_time = time.time()
    
    # Validate input file
    if not os.path.exists(input_file):
        print_status(f"Error: File not found: {input_file}", "error")
        return
    
    print_status(f"Processing: {os.path.basename(input_file)}")
    
    # Split audio into chunks if needed
    chunk_files = split_audio(input_file)
    if not chunk_files:
        print_status("Error: No valid audio chunks to process", "error")
        return
    
    # Process each chunk
    transcripts = []
    for i, chunk_file in enumerate(chunk_files, 1):
        chunk_start = time.time()
        chunk_name = os.path.basename(chunk_file)
        
        try:
            # Get chunk info
            file_size = os.path.getsize(chunk_file) / (1024 * 1024)  # MB
            print_status(f"Processing chunk {i}/{len(chunk_files)}: {chunk_name} ({file_size:.1f}MB)", "progress")
            
            # Skip very small files
            if file_size < 0.1:
                print_status("Skipping small chunk (<100KB)", "warning")
                continue
                
            # Transcribe the chunk
            transcript = transcribe_audio(chunk_file)
            
            if transcript:
                duration = time.time() - chunk_start
                transcripts.append({
                    'file': chunk_name,
                    'text': transcript,
                    'duration': duration
                })
                print_status(f"Transcribed {chunk_name} in {duration:.1f}s", "success")
            else:
                print_status(f"Empty transcription for {chunk_name}", "warning")
                
        except Exception as e:
            print_status(f"Error processing {chunk_name}: {e}", "error")
    
    # Verify we have transcriptions
    if not transcripts:
        print_status("Error: No valid transcriptions were generated", "error")
        return
    
    # Prepare output
    base_name = os.path.splitext(os.path.basename(input_file))[0]
    timestamp = time.strftime("%Y%m%d_%H%M%S")
    output_file = os.path.join(
        os.path.dirname(os.path.abspath(input_file)),
        f"{base_name}_transcript_{timestamp}.txt"
    )
    
    # Combine all transcripts
    combined_text = "\n\n".join(
        f"[Chunk {i+1}: {t['file']}]\n{t['text']}"
        for i, t in enumerate(transcripts)
    )
    
    # Save to file
    try:
        with open(output_file, 'w', encoding='utf-8') as f:
            f.write(combined_text)
        
        # Print summary
        total_duration = sum(t['duration'] for t in transcripts)
        total_audio = sum(
            os.path.getsize(f) for f in chunk_files 
            if os.path.exists(f) and os.path.getsize(f) > 0
        ) / (1024 * 1024)  # MB
        
        print("\n" + "="*60)
        print_status("Transcription Complete!", "success")
        print(f"• Processed {len(transcripts)}/{len(chunk_files)} chunks")
        print(f"• Audio processed: {total_audio:.1f}MB")
        print(f"• Total processing time: {time.time() - start_time:.1f} seconds")
        print(f"• Average speed: {total_audio/(total_duration/60):.1f}x real-time")
        print(f"• Transcript saved to: {output_file}")
        print("="*60)
        
        # Show preview
        preview = "\n".join(combined_text.split('\n')[:10])
        print(f"\nTranscript preview:\n{preview}\n...")
        
    except Exception as e:
        print_status(f"Error saving transcript: {e}", "error")

def main() -> None:
    """Main entry point for the audio transcription tool"""
    import argparse
    
    # Set up command line argument parser
    parser = argparse.ArgumentParser(
        description="Audio Transcriber - Convert audio to text using OpenAI's Whisper API",
        formatter_class=argparse.ArgumentDefaultsHelpFormatter
    )
    parser.add_argument(
        'audio_file',
        help='Path to the audio file to transcribe (MP3, WAV, M4A, MP4)'
    )
    parser.add_argument(
        '--output', '-o',
        help='Output directory for transcript (default: same as input file)',
        default=None
    )
    parser.add_argument(
        '--max-chunk-size',
        type=float,
        help='Maximum size of each chunk in MB (default: 24)',
        default=24.0
    )
    
    # Print header
    print("\n" + "="*60)
    print("🎙️  Audio Transcriber - Powered by OpenAI Whisper")
    print("="*60 + "\n")
    
    # Parse arguments
    args = parser.parse_args()
    
    # Process the audio file
    try:
        process_audio_file(args.audio_file)
    except Exception as e:
        print_status(f"Fatal error: {e}", "error")
        sys.exit(1)

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\nTranscription cancelled by user.")
        sys.exit(0)