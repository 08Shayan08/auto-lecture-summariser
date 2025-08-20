from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import os
import uuid
import json
from datetime import datetime
import threading
from werkzeug.utils import secure_filename
import glob
from split import split_audio_by_size
from transcribe_chunks import transcribe_chunks
from summarise import summarise_audio

app = Flask(__name__)

# Configure CORS
CORS(app, resources={
    r"/api/*": {
        "origins": ["*"],
        "methods": ["GET", "POST", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"]
    }
})

# Add CORS headers to all responses
@app.after_request
def after_request(response):
    response.headers.add('Access-Control-Allow-Origin', '*')
    response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
    response.headers.add('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS')
    return response

# Configuration
UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'uploads')
OUTPUT_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'output')
ALLOWED_EXTENSIONS = {'mp3', 'wav', 'm4a', 'mp4'}

# Ensure upload and output folders exist
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(OUTPUT_FOLDER, exist_ok=True)

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['OUTPUT_FOLDER'] = OUTPUT_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 100 * 1024 * 1024  # 100MB max file size

# Store processing status
processing_status = {}

@app.route('/api/health', methods=['GET'])
def health_check():
    """Simple health check for frontend connectivity."""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'service': 'Urdu Transcriber API',
        'version': '1.0.0'
    })

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def process_file_async(file_path, task_id):
    """Process the file in a separate thread"""
    try:
        print(f"\n=== Starting processing for task {task_id} ===")
        print(f"Processing file: {file_path}")
        
        # Initialize status (upload already completed in /api/upload)
        # Stage: setup
        processing_status[task_id] = {
            'status': 'processing',
            'stage': 'setup',
            'message': 'Setting up directories...',
            'progress': 15
        }
        print("Processing status updated: setup stage started")

        # Prepare output folders near the uploaded file
        base_name = os.path.splitext(os.path.basename(file_path))[0]
        base_dir = os.path.dirname(file_path)
        output_root = os.path.join(base_dir, f"{base_name}_output")
        chunks_dir = os.path.join(output_root, "chunks")
        transcripts_dir = os.path.join(output_root, "transcription")
        os.makedirs(chunks_dir, exist_ok=True)
        os.makedirs(transcripts_dir, exist_ok=True)

        # Setup completed
        processing_status[task_id].update({
            'stage': 'setup',
            'message': 'Directories created successfully',
            'progress': 20
        })

        # Split
        processing_status[task_id].update({
            'stage': 'split',
            'message': 'Analyzing audio...',
            'progress': 25
        })
        chunk_files = split_audio_by_size(file_path, output_dir=chunks_dir)
        if not chunk_files:
            raise Exception("No chunks created during split")

        # If not split (single file returned equals input), copy it into chunks dir
        if len(chunk_files) == 1 and os.path.samefile(chunk_files[0], file_path):
            import shutil
            dest = os.path.join(chunks_dir, os.path.basename(file_path))
            if not os.path.exists(dest):
                shutil.copy2(file_path, dest)
            split_info = { 'needed': False, 'count': 1, 'note': 'No split needed' }
        else:
            split_info = { 'needed': True, 'count': len(chunk_files), 'note': f"Split into {len(chunk_files)} chunks" }

        processing_status[task_id].update({
            'stage': 'split',
            'message': split_info['note'],
            'progress': 30,
            'split': split_info
        })
        print(f"Splitting completed: {split_info}")

        # Transcription stage
        processing_status[task_id].update({
            'stage': 'transcribe',
            'message': f"Transcribing {split_info['count']} chunks...",
            'progress': 40,
            'transcribe': {
                'current_chunk': 0,
                'total_chunks': split_info['count']
            }
        })
        print("Starting transcription via transcribe_chunks()")

        # Run transcription (writes combined file)
        transcribe_chunks(chunks_dir, output_dir=transcripts_dir)

        # After transcription, locate combined transcript
        combined_files = glob.glob(os.path.join(transcripts_dir, "*combined*.txt"))
        print(f"Looking for combined files in: {transcripts_dir}, found: {len(combined_files)}")

        transcription = "No transcription available"
        latest_combined = None
        if combined_files:
            latest_combined = max(combined_files, key=os.path.getmtime)
            try:
                with open(latest_combined, 'r', encoding='utf-8') as f:
                    transcription = f.read()
                print(f"Loaded combined transcription: {len(transcription)} characters")
            except Exception as e:
                print(f"Error reading combined file: {str(e)}")

        processing_status[task_id].update({
            'stage': 'summarize',
            'message': 'Generating summary...',
            'progress': 85
        })

        # Summarization stage
        summary = None
        try:
            if transcription and transcription != "No transcription available":
                summary = summarise_audio(transcription)
        except Exception as e:
            print(f"Error during summarization: {str(e)}")

        if summary:
            summary_dir = os.path.join(transcripts_dir, "summary")
            os.makedirs(summary_dir, exist_ok=True)
            summary_file = os.path.join(summary_dir, "summary.txt")
            try:
                title = summary.get('title', 'Untitled Summary')
                notes = summary.get('notes', '')
                with open(summary_file, 'w', encoding='utf-8') as f:
                    f.write(f"Title: {title}\n\n")
                    f.write("Summary:\n")
                    f.write(notes)
            except Exception as e:
                print(f"Error saving summary: {str(e)}")

        # Finalize
        status_update = {
            'status': 'completed',
            'stage': 'finalize',
            'message': f"Summary: '{summary.get('title')}'" if summary and summary.get('title') else 'Processing completed successfully',
            'progress': 100,
            'output_file': latest_combined,
            'completed_at': datetime.now().isoformat(),
            'transcription': transcription,
            'summary': summary or {}
        }
        processing_status[task_id].update(status_update)
        print(f"Processing completed. Final status keys: {list(status_update.keys())}")
        
    except Exception as e:
        error_msg = f'Error processing file: {str(e)}'
        print(f"\n!!! ERROR in process_file_async: {error_msg}")
        import traceback
        traceback.print_exc()
        
        processing_status[task_id] = {
            'status': 'error',
            'message': error_msg,
            'progress': 0,
            'error': str(e)
        }
        raise  # Re-raise to see the full traceback in the console

@app.route('/api/upload', methods=['POST'])
def upload_file():
    print("\n=== New Upload Request ===")
    print(f"Headers: {dict(request.headers)}")
    
    # Check if the post request has the file part
    if 'file' not in request.files:
        print("Error: No file part in request")
        return jsonify({'error': 'No file part'}), 400
    
    file = request.files['file']
    print(f"Received file: {file.filename}")
    
    if file.filename == '':
        print("Error: No selected file")
        return jsonify({'error': 'No selected file'}), 400
    
    if file and allowed_file(file.filename):
        # Generate a unique ID for this task
        task_id = str(uuid.uuid4())
        print(f"Generated task ID: {task_id}")
        
        # Save the file
        filename = secure_filename(file.filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        print(f"File saved to: {filepath}")
        
        # Initialize status for frontend stepper
        processing_status[task_id] = {
            'status': 'processing',
            'stage': 'upload',
            'message': 'File uploaded, starting processing...',
            'progress': 10,
            'filename': filename
        }
        
        # Start processing in a separate thread
        thread = threading.Thread(
            target=process_file_async,
            args=(filepath, task_id)
        )
        thread.start()
        
        response = {
            'task_id': task_id,
            'status': 'queued',
            'message': 'File uploaded and queued for processing',
            'filename': filename
        }
        print(f"Sending response: {response}")
        return jsonify(response)
    
    print(f"Error: File type not allowed: {file.filename}")
    return jsonify({'error': 'File type not allowed'}), 400

@app.route('/api/status/<task_id>', methods=['GET'])
def get_status(task_id):
    status = processing_status.get(task_id)
    if not status:
        return jsonify({'error': 'Task not found', 'task_id': task_id}), 404
    return jsonify(status)

if __name__ == '__main__':
    print("🚀 Starting Urdu Transcriber API...")
    print(f"📂 Upload folder: {app.config['UPLOAD_FOLDER']}")
    print(f"📂 Output folder: {app.config['OUTPUT_FOLDER']}")
    print("🌐 API running at http://localhost:5001")
    app.run(debug=True, port=5001)