import React, { useState } from 'react';
import { Upload, FileText, Play, Clock, ChevronRight } from 'lucide-react';

const UrduLectureTranscriber = () => {
  const [dragOver, setDragOver] = useState(false);

  // Sample notes data
  const recentNotes = [
    {
      id: 1,
      title: "Al-Fatiha - The Opening",
      duration: "45 min",
      date: "2 days ago",
      preview: "The essence of the entire Quran and its significance in daily prayers..."
    },
    {
      id: 2,
      title: "Ayat al-Kursi Explanation",
      duration: "35 min", 
      date: "1 week ago",
      preview: "Deep dive into the greatest verse of the Quran and its meanings..."
    },
    {
      id: 3,
      title: "Surah Al-Ikhlas Commentary",
      duration: "40 min",
      date: "2 weeks ago", 
      preview: "Understanding pure monotheism through this powerful chapter..."
    },
    {
      id: 4,
      title: "The Protecting Chapters",
      duration: "30 min",
      date: "3 weeks ago",
      preview: "An-Nas and Al-Falaq - seeking refuge from various forms of evil..."
    },
    {
      id: 5,
      title: "Surah Yaseen Benefits",
      duration: "52 min",
      date: "1 month ago",
      preview: "The heart of the Quran and its spiritual significance..."
    }
  ];

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const files = e.dataTransfer.files;
    console.log('Files dropped:', files);
  };

  const handleFileSelect = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.mp3,.m4a,.wav,.mp4';
    input.onchange = (e) => {
      console.log('File selected:', e.target.files);
    };
    input.click();
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-black text-white">
        <div className="max-w-7xl mx-auto px-8 py-16">
          <div className="text-center">
            <h1 className="text-5xl font-light mb-3 tracking-tight">Welcome back Fathima</h1>
            <p className="text-gray-400 text-lg font-light">Making transcriptions easy</p>
          </div>
          
          {/* Connection Status */}
          <div className="mt-8 flex justify-center">
            <div className="flex items-center px-4 py-2 border border-gray-700 rounded-full">
              <div className="w-2 h-2 bg-white rounded-full mr-3"></div>
              <span className="text-sm font-light">Connected to API server</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-12">
        {/* Jump back in section */}
        <div className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-light text-black tracking-tight">Jump back in</h2>
            <button className="text-black hover:text-gray-600 flex items-center text-sm font-medium transition-colors group">
              View all
              <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
          
          {/* Horizontal scrolling cards */}
          <div className="overflow-x-auto pb-6">
            <div className="flex space-x-6 min-w-max">
              {recentNotes.map((note) => (
                <div 
                  key={note.id}
                  className="bg-white border border-gray-200 hover:border-black transition-all duration-300 cursor-pointer p-8 min-w-[340px] group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="bg-black p-3 group-hover:bg-gray-800 transition-colors">
                      <FileText className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex items-center text-sm text-gray-500 font-light">
                      <Clock className="w-4 h-4 mr-2" />
                      {note.duration}
                    </div>
                  </div>
                  
                  <h3 className="font-medium text-black mb-3 line-clamp-2 text-lg">
                    {note.title}
                  </h3>
                  
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2 font-light leading-relaxed">
                    {note.preview}
                  </p>
                  
                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <span className="text-xs text-gray-400 font-light uppercase tracking-wide">{note.date}</span>
                    <button className="border border-gray-200 hover:border-black hover:bg-black hover:text-white p-2 transition-all duration-200 group">
                      <Play className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Upload File Section */}
        <div className="bg-white border border-gray-200">
          <div 
            className={`border-2 border-dashed p-16 text-center transition-all duration-300 ${
              dragOver 
                ? 'border-black bg-gray-50' 
                : 'border-gray-300 hover:border-gray-400'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            {/* Upload Icon */}
            <div className="mx-auto mb-8">
              <div className="border border-gray-300 p-6 w-24 h-24 mx-auto flex items-center justify-center">
                <Upload className="w-8 h-8 text-gray-600" />
              </div>
            </div>
            
            <h3 className="text-2xl font-light text-black mb-4 tracking-tight">Upload File</h3>
            
            <p className="text-gray-600 mb-12 font-light">
              Drag & drop your audio file here or browse
            </p>
            
            <button 
              onClick={handleFileSelect}
              className="bg-black hover:bg-gray-800 text-white px-12 py-4 font-medium transition-colors inline-flex items-center tracking-wide"
            >
              SELECT FILE
            </button>
            
            <p className="text-sm text-gray-400 mt-8 font-light tracking-wide">
              SUPPORTED FORMATS: MP3, M4A, WAV, MP4
            </p>
          </div>
          
          {/* Start Transcription Button */}
          <div className="p-8 bg-gray-50 border-t border-gray-200">
            <button 
              className="w-full bg-gray-300 text-gray-500 py-5 font-medium text-lg cursor-not-allowed tracking-wide"
              disabled
            >
              START TRANSCRIPTION
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UrduLectureTranscriber;
