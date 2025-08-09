import os
import math

def split_audio_by_size(input_file, max_size_mb=24, output_dir=None):
    """Split audio file into chunks of specified size using raw file operations"""
    try:
        # Get file size in bytes
        file_size = os.path.getsize(input_file)
        file_size_mb = file_size / (1024 * 1024)
        
        if file_size_mb <= max_size_mb:
            print("File is already within size limit, no need to split")
            return [input_file]
        
        # Calculate number of chunks needed
        chunk_size = max_size_mb * 1024 * 1024
        num_chunks = math.ceil(file_size / chunk_size)
        
         # Set up output directory
        base_filename = os.path.splitext(os.path.basename(input_file))[0]
        if output_dir is None:
            output_dir = f"{base_filename}_chunks"
        os.makedirs(output_dir, exist_ok=True)
        
        # Split the file
        chunk_files = []
        with open(input_file, 'rb') as f:
            for i in range(num_chunks):
                chunk_file = os.path.join(output_dir, f"{base_filename}_part{i+1:03d}.mp4")
                chunk_files.append(chunk_file)
                
                print(f"Creating chunk {i+1}/{num_chunks}...")
                with open(chunk_file, 'wb') as chunk:
                    chunk.write(f.read(chunk_size))
        
        print(f"✅ Split into {num_chunks} chunks in {output_dir}/")
        return chunk_files
        
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        return []

if __name__ == "__main__":
    input_path = "WhatsApp Audio 2025-08-05 at 7.56.04 PM.mp4"
    if not os.path.exists(input_path):
        print(f"❌ Error: File not found: {input_path}")
        print("Please make sure the audio file exists in the current directory.")
    else:
        split_audio_by_size(input_path)