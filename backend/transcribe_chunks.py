import os
import sys
import time
import math
from pathlib import Path
from transcribe import transcribe_audio

def print_status(message, status_type="info"):
    """Print status messages with emoji indicators"""
    icons = {
        "info": "ℹ️",
        "success": "✅",
        "error": "❌",
        "warning": "⚠️",
        "progress": "⏳"
    }
    print(f"{icons.get(status_type, '')} {message}")

def transcribe_chunks(chunks_dir, output_dir=None):
    """Transcribe all audio chunks in a directory"""
    print(os.path.abspath(chunks_dir))
    start_time = time.time()
    
    # Ensure chunks_dir is an absolute path
    chunks_dir = os.path.abspath(chunks_dir)
    
    # Set up output directory
    if output_dir is None:
        output_dir = os.path.dirname(chunks_dir.rstrip('/'))
    else:
        output_dir = os.path.abspath(output_dir)
        
    os.makedirs(output_dir, exist_ok=True)
    
    # Get all chunk files
    chunk_files = sorted([
        f for f in os.listdir(chunks_dir)
        if f.lower().endswith(('.mp3', '.wav', '.m4a', '.mp4'))
    ])
    
    if not chunk_files:
        print_status("No audio files found in the directory", "error")
        return
    
    print_status(f"Found {len(chunk_files)} audio chunks to transcribe...", "info")
    
    # Transcribe each chunk
    transcripts = []
    for filename in chunk_files:
        if not filename.lower().endswith(('.mp3', '.wav', '.m4a', '.mp4')):
            continue
            
        chunk_path = os.path.join(chunks_dir, filename)
        print_status(f"Processing chunk {len(transcripts) + 1}/{len(chunk_files)}: {filename}")
        
        try:
            # Check file size and skip if too small (less than 1MB)
            file_size_mb = os.path.getsize(chunk_path) / (1024 * 1024)
            if file_size_mb < 1.0:  # Skip files smaller than 1MB
                print_status(f"Skipping small file: {filename} ({file_size_mb:.1f}MB)", "warning")
                continue
                
            # Transcribe the chunk
            print_status("Sending to Whisper API...")
            start_time = time.time()
            transcript = transcribe_audio(chunk_path)
            duration = time.time() - start_time
            
            if not transcript:
                print_status(f"Empty transcription for {filename}", "warning")
                continue
                
            transcripts.append({
                'file': filename,
                'text': transcript,
                'duration': duration
            })
        except Exception as e:
            print_status(f"Error transcribing {filename}: {str(e)}", "error")
            continue
    
    # Process and save results
    if not transcripts:
        print_status("No chunks were successfully transcribed.", "error")
        return
    
    # Generate output filename with timestamp
    timestamp = time.strftime("%Y%m%d_%H%M%S")
    output_base = os.path.join(output_dir, f"transcript_{timestamp}")
    
    # Save detailed transcript with timings
    detailed_file = f"{output_base}_detailed.txt"
    try:
        with open(detailed_file, 'w', encoding='utf-8') as f:
            for item in transcripts:
                f.write(f"File: {os.path.basename(item['file'])}\n")
                f.write(f"Duration: {item['duration']:.1f}s\n")
                f.write(f"Text: {item['text']}\n\n")
        print_status(f"Saved detailed transcript to: {detailed_file}", "success")
    except Exception as e:
        print_status(f"Error saving detailed transcript: {str(e)}", "error")
    
    # Save combined transcript
    combined_transcript = "\n\n".join([item['text'] for item in transcripts])
    combined_file = f"{output_base}_combined.txt"
    try:
        with open(combined_file, 'w', encoding='utf-8') as f:
            f.write(combined_transcript)
        print_status(f"Saved combined transcript to: {combined_file}", "success")
    except Exception as e:
        print_status(f"Error saving combined transcript: {str(e)}", "error")
    
    # Print summary
    total_duration = sum(item['duration'] for item in transcripts)
    total_audio = sum(os.path.getsize(os.path.join(chunks_dir, os.path.basename(item['file']))) / (1024 * 1024) for item in transcripts)
    
    print("\n" + "="*50)
    print_status(f"Transcription Complete!", "success")
    print(f"• Processed {len(transcripts)}/{len(chunk_files)} chunks")
    print(f"• Total audio processed: {total_audio:.1f}MB")
    print(f"• Total processing time: {time.time() - start_time:.1f} seconds")
    print(f"• Average speed: {total_audio / (time.time() - start_time):.2f} MB/min")
    print("="*50)

if __name__ == "__main__":
    import argparse
    
    parser = argparse.ArgumentParser(description='Transcribe audio chunks using Whisper API')
    parser.add_argument('--input', '-i', default="WhatsApp Audio 2025-08-08 at 8.36.33 PM_output/chunks",
                      help='Directory containing audio chunks')
    parser.add_argument('--output', '-o', default=None,
                      help='Output directory for transcripts (default: same as input directory)')
    
    args = parser.parse_args()
    
    if not os.path.exists(args.input):
        print_status(f"Directory not found: {args.input}", "error")
        sys.exit(1)
    
    transcribe_chunks(args.input, args.output)
