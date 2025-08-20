<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Urdu Lecture Transcriber - Progress</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: linear-gradient(135deg, #000000 0%, #1a1a1a 100%);
            color: white;
            min-height: 100vh;
            overflow-x: hidden;
        }

        .header {
            text-align: center;
            padding: 60px 20px 40px;
            background: linear-gradient(135deg, #000000 0%, #1a1a1a 100%);
        }

        .header h1 {
            font-size: 3.5rem;
            font-weight: 300;
            margin-bottom: 16px;
            letter-spacing: -0.02em;
        }

        .header p {
            font-size: 1.2rem;
            color: rgba(255, 255, 255, 0.7);
            font-weight: 300;
        }

        .status-indicator {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            background: rgba(255, 255, 255, 0.1);
            padding: 8px 16px;
            border-radius: 20px;
            font-size: 0.9rem;
            margin-top: 20px;
            border: 1px solid rgba(255, 255, 255, 0.2);
        }

        .status-dot {
            width: 8px;
            height: 8px;
            background: #00ff88;
            border-radius: 50%;
            animation: pulse 2s infinite;
        }

        @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
        }

        .main-content {
            background: white;
            color: #000;
            min-height: calc(100vh - 200px);
            border-radius: 24px 24px 0 0;
            padding: 60px 40px;
            margin-top: 40px;
            position: relative;
        }

        .progress-section {
            max-width: 600px;
            margin: 0 auto;
        }

        .progress-title {
            font-size: 2rem;
            font-weight: 300;
            text-align: center;
            margin-bottom: 60px;
            color: #000;
        }

        .progress-steps {
            display: flex;
            flex-direction: column;
            gap: 24px;
        }

        .step {
            display: flex;
            align-items: flex-start;
            gap: 20px;
            padding: 20px 0;
            position: relative;
        }

        .step-number {
            width: 40px;
            height: 40px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 500;
            font-size: 1rem;
            flex-shrink: 0;
            transition: all 0.3s ease;
        }

        .step.completed .step-number {
            background: #000;
            color: white;
        }

        .step.active .step-number {
            background: #000;
            color: white;
            box-shadow: 0 0 0 4px rgba(0, 0, 0, 0.1);
        }

        .step.pending .step-number {
            background: rgba(0, 0, 0, 0.1);
            color: rgba(0, 0, 0, 0.4);
        }

        .step-content {
            flex: 1;
            padding-top: 2px;
        }

        .step-title {
            font-size: 1.3rem;
            font-weight: 400;
            margin-bottom: 8px;
            transition: color 0.3s ease;
        }

        .step.completed .step-title,
        .step.active .step-title {
            color: #000;
        }

        .step.pending .step-title {
            color: rgba(0, 0, 0, 0.4);
        }

        .step-description {
            font-size: 1rem;
            line-height: 1.5;
            transition: color 0.3s ease;
        }

        .step.completed .step-description,
        .step.active .step-description {
            color: rgba(0, 0, 0, 0.7);
        }

        .step.pending .step-description {
            color: rgba(0, 0, 0, 0.3);
        }

        .progress-bar-container {
            margin: 40px 0;
            background: rgba(0, 0, 0, 0.1);
            height: 2px;
            border-radius: 1px;
            overflow: hidden;
        }

        .progress-bar {
            height: 100%;
            background: #000;
            border-radius: 1px;
            transition: width 0.5s ease;
            width: 40%;
        }

        .progress-info {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 0.9rem;
            color: rgba(0, 0, 0, 0.6);
            margin-top: 16px;
        }

        .footer {
            text-align: center;
            padding: 40px 20px;
            background: white;
            color: rgba(0, 0, 0, 0.5);
            font-size: 0.9rem;
        }

        @media (max-width: 768px) {
            .header h1 {
                font-size: 2.5rem;
            }
            
            .main-content {
                padding: 40px 20px;
                border-radius: 16px 16px 0 0;
            }
            
            .progress-title {
                font-size: 1.5rem;
                margin-bottom: 40px;
            }
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>Urdu Lecture Transcriber</h1>
        <p>Making transcriptions easy</p>
        <div class="status-indicator">
            <div class="status-dot"></div>
            Connected to API server
        </div>
    </div>

    <div class="main-content">
        <div class="progress-section">
            <h2 class="progress-title">Transcription Progress</h2>
            
            <div class="progress-steps">
                <div class="step completed">
                    <div class="step-number">✓</div>
                    <div class="step-content">
                        <h3 class="step-title">Uploading File</h3>
                        <p class="step-description">Your file has been successfully uploaded and validated</p>
                    </div>
                </div>
                
                <div class="step completed">
                    <div class="step-number">✓</div>
                    <div class="step-content">
                        <h3 class="step-title">Processing Audio</h3>
                        <p class="step-description">Audio preprocessing and optimization completed</p>
                    </div>
                </div>
                
                <div class="step active">
                    <div class="step-number">3</div>
                    <div class="step-content">
                        <h3 class="step-title">Transcribing</h3>
                        <p class="step-description">Converting your audio to text using advanced AI</p>
                    </div>
                </div>
            </div>

            <div class="progress-bar-container">
                <div class="progress-bar"></div>
            </div>

            <div class="progress-info">
                <span>40% • TRANSCRIBE: Transcribing 1 chunks...</span>
                <span>About 12 seconds remaining...</span>
            </div>
        </div>
    </div>

    <div class="footer">
        2025 Urdu Lecture Transcriber. All rights reserved.
    </div>

    <script>
        // Simulate progress updates
        let progress = 40;
        const progressBar = document.querySelector('.progress-bar');
        const progressInfo = document.querySelector('.progress-info span:first-child');
        
        function updateProgress() {
            if (progress < 100) {
                progress += Math.random() * 5;
                progressBar.style.width = Math.min(progress, 100) + '%';
                progressInfo.textContent = Math.floor(progress) + '% • TRANSCRIBE: Transcribing ' + Math.ceil(progress/20) + ' chunks...';
                
                if (progress >= 100) {
                    progressInfo.textContent = '100% • Transcription complete!';
                    document.querySelector('.step.active').classList.remove('active');
                    document.querySelector('.step.active').classList.add('completed');
                    document.querySelector('.step.active .step-number').textContent = '✓';
                }
                
                setTimeout(updateProgress, 800 + Math.random() * 1200);
            }
        }
        
        setTimeout(updateProgress, 1000);
    </script>
</body>
</html>

// THIS PLUS JAVA
// <!DOCTYPE html>
// <html lang="en">
// <head>
//     <meta charset="UTF-8">
//     <meta name="viewport" content="width=device-width, initial-scale=1.0">
//     <title>Urdu Lecture Transcriber - Progress</title>
//     <style>
//         * {
//             margin: 0;
//             padding: 0;
//             box-sizing: border-box;
//         }

//         body {
//             font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
//             background: linear-gradient(135deg, #000000 0%, #1a1a1a 100%);
//             color: white;
//             min-height: 100vh;
//             overflow-x: hidden;
//         }

//         .header {
//             text-align: center;
//             padding: 60px 20px 40px;
//             background: linear-gradient(135deg, #000000 0%, #1a1a1a 100%);
//         }

//         .header h1 {
//             font-size: 3.5rem;
//             font-weight: 300;
//             margin-bottom: 16px;
//             letter-spacing: -0.02em;
//         }

//         .header p {
//             font-size: 1.2rem;
//             color: rgba(255, 255, 255, 0.7);
//             font-weight: 300;
//         }

//         .status-indicator {
//             display: inline-flex;
//             align-items: center;
//             gap: 8px;
//             background: rgba(255, 255, 255, 0.1);
//             padding: 8px 16px;
//             border-radius: 20px;
//             font-size: 0.9rem;
//             margin-top: 20px;
//             border: 1px solid rgba(255, 255, 255, 0.2);
//         }

//         .status-dot {
//             width: 8px;
//             height: 8px;
//             background: #00ff88;
//             border-radius: 50%;
//             animation: pulse 2s infinite;
//         }

//         @keyframes pulse {
//             0%, 100% { opacity: 1; }
//             50% { opacity: 0.5; }
//         }

//         .main-content {
//             background: white;
//             color: #000;
//             min-height: calc(100vh - 200px);
//             border-radius: 24px 24px 0 0;
//             padding: 60px 40px;
//             margin-top: 40px;
//             position: relative;
//         }

//         .progress-section {
//             max-width: 600px;
//             margin: 0 auto;
//         }

//         .card {
//             background: transparent;
//             border: none;
//             box-shadow: none;
//         }

//         .hidden {
//             display: none;
//         }

//         .progress-title {
//             font-size: 2rem;
//             font-weight: 300;
//             text-align: center;
//             margin-bottom: 60px;
//             color: #000;
//         }

//         .progress-steps {
//             display: flex;
//             flex-direction: column;
//             gap: 24px;
//         }

//         .step {
//             display: flex;
//             align-items: flex-start;
//             gap: 20px;
//             padding: 20px 0;
//             position: relative;
//         }

//         .step-icon {
//             width: 40px;
//             height: 40px;
//             border-radius: 50%;
//             display: flex;
//             align-items: center;
//             justify-content: center;
//             font-weight: 500;
//             font-size: 1rem;
//             flex-shrink: 0;
//             transition: all 0.3s ease;
//             background: rgba(0, 0, 0, 0.1);
//             color: rgba(0, 0, 0, 0.4);
//         }

//         .step.active .step-icon {
//             background: #000;
//             color: white;
//             box-shadow: 0 0 0 4px rgba(0, 0, 0, 0.1);
//         }

//         .step.completed .step-icon {
//             background: #000;
//             color: white;
//         }

//         .step.completed .step-icon::before {
//             content: '✓';
//         }

//         .step-content {
//             flex: 1;
//             padding-top: 2px;
//         }

//         .step-title {
//             font-size: 1.3rem;
//             font-weight: 400;
//             margin-bottom: 8px;
//             transition: color 0.3s ease;
//         }

//         .step.completed .step-title,
//         .step.active .step-title {
//             color: #000;
//         }

//         .step:not(.active):not(.completed) .step-title {
//             color: rgba(0, 0, 0, 0.4);
//         }

//         .step-description {
//             font-size: 1rem;
//             line-height: 1.5;
//             transition: color 0.3s ease;
//         }

//         .step.completed .step-description,
//         .step.active .step-description {
//             color: rgba(0, 0, 0, 0.7);
//         }

//         .step:not(.active):not(.completed) .step-description {
//             color: rgba(0, 0, 0, 0.3);
//         }

//         .progress-bar-container {
//             margin: 40px 0 16px;
//             background: rgba(0, 0, 0, 0.1);
//             height: 2px;
//             border-radius: 1px;
//             overflow: hidden;
//         }

//         .progress {
//             height: 100%;
//             background: #000;
//             border-radius: 1px;
//             transition: width 0.5s ease;
//             width: 0%;
//         }

//         .progress-details {
//             display: flex;
//             justify-content: space-between;
//             align-items: center;
//             font-size: 0.9rem;
//             color: rgba(0, 0, 0, 0.6);
//         }

//         .footer {
//             text-align: center;
//             padding: 40px 20px;
//             background: white;
//             color: rgba(0, 0, 0, 0.5);
//             font-size: 0.9rem;
//         }

//         @media (max-width: 768px) {
//             .header h1 {
//                 font-size: 2.5rem;
//             }
            
//             .main-content {
//                 padding: 40px 20px;
//                 border-radius: 16px 16px 0 0;
//             }
            
//             .progress-title {
//                 font-size: 1.5rem;
//                 margin-bottom: 40px;
//             }
//         }
//     </style>
// </head>
// <body>
//     <div class="header">
//         <h1>Urdu Lecture Transcriber</h1>
//         <p>Making transcriptions easy</p>
//         <div class="status-indicator">
//             <div class="status-dot"></div>
//             Connected to API server
//         </div>
//     </div>

//     <div class="main-content">
//         <section class="progress-section card hidden" id="progressSection">
//             <h2 class="progress-title">Transcription Progress</h2>
            
//             <div class="progress-steps">
//                 <div class="step active" data-step="1">
//                     <div class="step-icon">1</div>
//                     <div class="step-content">
//                         <h3 class="step-title">Uploading File</h3>
//                         <p class="step-description">Please wait while we process your file...</p>
//                     </div>
//                 </div>
                
//                 <div class="step" data-step="2">
//                     <div class="step-icon">2</div>
//                     <div class="step-content">
//                         <h3 class="step-title">Processing Audio</h3>
//                         <p class="step-description">Your file is being processed</p>
//                     </div>
//                 </div>
                
//                 <div class="step" data-step="3">
//                     <div class="step-icon">3</div>
//                     <div class="step-content">
//                         <h3 class="step-title">Transcribing</h3>
//                         <p class="step-description">Please wait while we transcribe your audio...</p>
//                     </div>
//                 </div>
//             </div>

//             <div class="progress-bar-container">
//                 <div class="progress" id="progressBar"></div>
//             </div>

//             <div class="progress-details">
//                 <span id="progressText">0% complete</span>
//                 <span id="timeRemaining">Just a moment...</span>
//             </div>
//         </section>
//     </div>

//     <div class="footer">
//         2025 Urdu Lecture Transcriber. All rights reserved.
//     </div>

//     <script>
//         // JavaScript functions that match your existing code
        
//         // Function to map backend stage to step number
//         function stepForStage(stage) {
//             switch(stage) {
//                 case 'uploading':
//                 case 'upload':
//                     return 1;
//                 case 'processing':
//                 case 'audio_processing':
//                     return 2;
//                 case 'transcribing':
//                 case 'transcribe':
//                 default:
//                     return 3;
//             }
//         }
        
//         // Update progress function that matches your existing implementation
//         function updateProgress(percent) {
//             const progressBar = document.getElementById('progressBar');
//             const progressText = document.getElementById('progressText');
//             const timeRemaining = document.getElementById('timeRemaining');
            
//             if (progressBar) {
//                 progressBar.style.width = `${percent}%`;
//             }
            
//             if (progressText) {
//                 progressText.textContent = `${Math.round(percent)}% complete`;
//             }
            
//             // Update step indicators
//             const steps = document.querySelectorAll('.step');
//             if (percent < 33) {
//                 setActiveStep(1);
//             } else if (percent < 66) {
//                 setActiveStep(2);
//             } else {
//                 setActiveStep(3);
//             }
            
//             // Update time remaining (simulated)
//             if (timeRemaining) {
//                 if (percent < 100) {
//                     const remaining = Math.round((100 - percent) / 5);
//                     timeRemaining.textContent = `About ${remaining} seconds remaining...`;
//                 } else {
//                     timeRemaining.textContent = 'Completed!';
//                 }
//             }
//         }
        
//         // Set active step function that matches your existing implementation
//         function setActiveStep(stepNumber) {
//             document.querySelectorAll('.step').forEach((step, index) => {
//                 const stepIcon = step.querySelector('.step-icon');
//                 if (index + 1 < stepNumber) {
//                     // Completed step
//                     step.classList.add('completed');
//                     step.classList.remove('active');
//                     if (stepIcon) {
//                         stepIcon.textContent = '';
//                     }
//                 } else if (index + 1 === stepNumber) {
//                     // Active step
//                     step.classList.add('active');
//                     step.classList.remove('completed');
//                     if (stepIcon) {
//                         stepIcon.textContent = stepNumber;
//                     }
//                 } else {
//                     // Pending step
//                     step.classList.remove('active', 'completed');
//                     if (stepIcon) {
//                         stepIcon.textContent = index + 1;
//                     }
//                 }
//             });
//         }
        
//         // Function to update UI from status (matches your existing implementation)
//         function updateUiFromStatus(status) {
//             const percent = typeof status.progress === 'number' ? status.progress : 0;
//             const progressText = document.getElementById('progressText');
            
//             updateProgress(percent);
            
//             // Map backend stage to stepper stage
//             const stepNum = stepForStage(status.stage);
//             setActiveStep(stepNum);
            
//             // Replace the progress text with richer info
//             if (progressText) {
//                 const stageLabel = (status.stage || '').toString().toUpperCase();
//                 const msg = status.message || '';
//                 progressText.textContent = `${Math.round(percent)}% • ${stageLabel}${msg ? ': ' + msg : ''}`;
//             }
//         }
        
//         // Demo simulation for the preview (remove this in your actual implementation)
//         setTimeout(() => {
//             let progress = 0;
//             const interval = setInterval(() => {
//                 progress += Math.random() * 8 + 2;
//                 if (progress > 100) {
//                     progress = 100;
//                     clearInterval(interval);
//                 }
                
//                 // Simulate status updates
//                 const stage = progress < 30 ? 'uploading' : progress < 70 ? 'processing' : 'transcribing';
//                 const message = progress < 30 ? 'Uploading file chunks' : 
//                                progress < 70 ? 'Processing audio data' : 
//                                'Converting speech to text';
                
//                 updateUiFromStatus({
//                     progress: progress,
//                     stage: stage,
//                     message: message,
//                     status: progress === 100 ? 'completed' : 'processing'
//                 });
//             }, 1000);
//         }, 1000);
//     </script>
// </body>
// </html>