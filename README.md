# Urdu Audio Transcription and Summarization System

An automated pipeline for transcribing Urdu audio files, generating summaries, and saving them to Notion. The system is designed to handle long audio files by splitting them into manageable chunks and processing them efficiently.

## Features

- Automatic audio transcription using OpenAI's Whisper API
- AI-powered summarization of transcriptions
- Automatic date extraction from filenames
- Seamless Notion integration
- Supports long audio files with automatic chunking
- Saves detailed and combined transcripts
- Extracts and formats dates from filenames
- Secure API key management using environment variables

## Prerequisites

- Python 3.8 or higher
- OpenAI API key with access to:
  - Whisper API (for transcription)
  - GPT-4 (for summarization)
- Notion account with a database (optional)
- ffmpeg installed on your system

## Installation

1. Clone this repository:
   ```bash
   git clone https://github.com/yourusername/urdu-transcriber.git
   cd urdu-transcriber
   ```

2. Create and activate a virtual environment (recommended):
   ```bash
   python -m venv .venv
   source .venv/bin/activate  # On Windows: .venv\Scripts\activate
   ```

3. Install the required packages:
   ```bash
   pip install -r requirements.txt
   ```

4. Install ffmpeg (required for audio processing):
   - **macOS**: `brew install ffmpeg`
   - **Ubuntu/Debian**: `sudo apt install ffmpeg`
   - **Windows**: Download from [ffmpeg.org](https://ffmpeg.org/download.html)

5. Create a `.env` file in the project directory:
   ```bash
   cp .env.example .env
   ```
   Then edit `.env` and add your API keys:
   ```
   OPENAI_API_KEY=your_openai_api_key_here
   NOTION_SECRET=your_notion_integration_token
   NOTION_DATABASE_ID=your_database_id_here
   ```

## Usage

### Basic Usage

1. Place your audio file in the project directory
2. Run the main script:
   ```bash
   python main.py "path/to/your/WhatsApp Audio YYYY-MM-DD at H.MM.SS [AM/PM].mp4"
   ```

### Example

```bash
python main.py "WhatsApp Audio 2025-08-08 at 8.36.33 PM.mp4"
```

### Output Structure

The script will create the following directory structure:
```
input_file_output/
├── chunks/               # Split audio chunks
└── transcription/
    ├── summary/          # Generated summaries
    ├── transcript_*.txt  # Individual chunk transcripts
    └── transcript_*_combined.txt  # Combined transcript
```

### Notion Integration

1. Create a new Notion integration at [Notion Developers](https://www.notion.so/my-integrations)
2. Create a new database in Notion with these properties:
   - Name (Title)
   - Date (Date)
   - Time (Rich Text)
3. Share your database with the integration
4. Add the database ID and integration token to your `.env` file

## Supported Audio Formats

- .mp4
- .m4a
- .mp3
- .wav
- .webm
- .mpeg
- .mpga

## Advanced Usage

### Process Existing Transcript

To create a summary from an existing transcript:
```bash
python create_notion_page.py
```

### File Naming Convention

For automatic date extraction, name your files in this format:
```
WhatsApp Audio YYYY-MM-DD at H.MM.SS [AM/PM].mp4
```

## Error Handling

The script provides helpful error messages for:
- Missing or invalid API keys
- Network connectivity issues
- Unsupported file formats
- Permission errors
- Notion integration errors

## Notes

- Audio quality significantly impacts transcription accuracy
- For best results, use clear audio with minimal background noise
- The system is optimized for the Pakistani dialect of Urdu
- Long audio files are automatically split into 24MB chunks

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is open source and available under the [MIT License](LICENSE).

## Acknowledgments

- OpenAI for the Whisper and GPT-4 APIs
- Notion for their excellent API
- The open-source community for various Python libraries
