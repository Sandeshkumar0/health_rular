import { useState, useRef, useEffect, useCallback } from 'react';
import { Mic, MicOff, Video, VideoOff, Send, Copy, Plus, Trash2 } from 'lucide-react';

const MEDICINE_SUGGESTIONS = [
  'Amlodipine', 'Lisinopril', 'Metoprolol', 'Atorvastatin', 'Aspirin',
  'Metformin', 'Omeprazole', 'Amoxicillin', 'Ibuprofen', 'Paracetamol'
];

export default function VideoConsultationModal({ patientName, initialStream, onClose, onSendPrescription }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const recognitionRef = useRef(null);
  
  const [isVideoOn, setIsVideoOn] = useState(() => Boolean(initialStream));
  const [isMicOn, setIsMicOn] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [medicines, setMedicines] = useState([]);
  const [diagnosis, setDiagnosis] = useState('');
  const [notes, setNotes] = useState('');
  const [newMedicine, setNewMedicine] = useState({ name: '', dose: '' });
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Initialize speech recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.language = 'en-US';

      recognitionRef.current.onresult = (event) => {
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            setTranscript((prev) => prev + ' ' + transcript);
          }
        }
      };

      recognitionRef.current.onerror = (event) => {
        console.log('Speech recognition error:', event.error);
      };
    }
    return () => {
      if (recognitionRef.current) recognitionRef.current.abort();
    };
  }, []);

  // Initialize video stream
  const startVideo = useCallback(async () => {
    try {
      streamRef.current = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: { echoCancellation: true, noiseSuppression: true }
      });
      if (videoRef.current) {
        videoRef.current.srcObject = streamRef.current;
      }
      setIsVideoOn(true);
    } catch {
      alert('Camera access denied. Please check permissions.');
    }
  }, []);

  const stopVideo = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }
    streamRef.current = null;
    setIsVideoOn(false);
  };

  useEffect(() => {
    if (initialStream && videoRef.current) {
      streamRef.current = initialStream;
      videoRef.current.srcObject = initialStream;
    }
  }, [initialStream]);

  const toggleMic = () => {
    if (!isMicOn) {
      recognitionRef.current?.start();
      setIsMicOn(true);
    } else {
      recognitionRef.current?.stop();
      setIsMicOn(false);
    }
  };

  // Auto-extract info from transcript
  const parseTranscript = () => {
    const text = transcript.toLowerCase();
    const extractedDiagnosis = text.split('diagnosis:')[1]?.split('\n')[0]?.trim() || 'Doctor consultation summary';
    setDiagnosis(extractedDiagnosis || diagnosis);

    // Try to extract medicines if mentioned
    const medicineKeywords = ['prescribe', 'medicine', 'drug', 'medication', 'give', 'take'];
    if (medicineKeywords.some((keyword) => text.includes(keyword))) {
      console.log('Medicines mentioned in transcript');
    }
  };

  const addMedicine = () => {
    if (newMedicine.name.trim()) {
      setMedicines([...medicines, newMedicine]);
      setNewMedicine({ name: '', dose: '' });
      setShowSuggestions(false);
    }
  };

  const removeMedicine = (index) => {
    setMedicines(medicines.filter((_, i) => i !== index));
  };

  const sendPrescription = () => {
    if (!diagnosis.trim()) {
      alert('Please enter a diagnosis');
      return;
    }
    if (medicines.length === 0) {
      alert('Please add at least one medicine');
      return;
    }

    const payload = {
      diagnosis,
      medicines: medicines.map((m) => `${m.name} (${m.dose || 'dose pending'})`).join(', '),
      notes: transcript ? `Transcription: ${transcript}\n\nNotes: ${notes}` : notes,
    };

    onSendPrescription?.(payload);
    handleClose();
  };

  const handleClose = () => {
    stopVideo();
    if (isMicOn) toggleMic();
    onClose?.();
  };

  return (
    <div className="video-modal-overlay">
      <div className="video-modal-card">
        {/* Header */}
        <div className="video-modal-header">
          <h2>📹 Video Consultation - {patientName}</h2>
          <div className="video-modal-actions">
            <button className="btn btn-danger" onClick={handleClose}>End Call</button>
          </div>
        </div>

        {/* Main Video Grid */}
        <div className="video-modal-body">
          {/* Left: Video Feed + Transcript */}
          <div className="video-section">
            <div className="video-feed-wrapper">
              <video ref={videoRef} autoPlay playsInline muted className="video-feed" />
              {!isVideoOn && (
                <div className="video-placeholder">
                  <Video size={48} />
                  <p>Camera Preview</p>
                </div>
              )}
            </div>

            {/* Controls */}
            <div className="video-controls">
              <button
                className={`video-btn ${isVideoOn ? 'active' : ''}`}
                onClick={isVideoOn ? stopVideo : startVideo}
                title={isVideoOn ? 'Stop Camera' : 'Start Camera'}
              >
                {isVideoOn ? <VideoOff size={20} /> : <Video size={20} />}
                <span>{isVideoOn ? 'Camera On' : 'Camera Off'}</span>
              </button>

              <button
                className={`video-btn ${isMicOn ? 'recording' : ''}`}
                onClick={toggleMic}
                title={isMicOn ? 'Stop Recording' : 'Start Recording'}
              >
                {isMicOn ? <Mic size={20} /> : <MicOff size={20} />}
                <span>{isMicOn ? 'Recording...' : 'Microphone'}</span>
              </button>

              <button
                className="video-btn secondary"
                onClick={parseTranscript}
                title="Extract diagnosis from transcript"
              >
                Extract Info
              </button>
            </div>

            {/* Transcript Display */}
            {transcript && (
              <div className="transcript-box">
                <div className="transcript-label">📝 Live Transcript</div>
                <div className="transcript-text">{transcript}</div>
                <button className="copy-btn" onClick={() => navigator.clipboard.writeText(transcript)}>
                  <Copy size={14} /> Copy
                </button>
              </div>
            )}
          </div>

          {/* Right: Prescription Form */}
          <div className="prescription-form-section">
            <div className="form-title">📋 Generate Prescription</div>

            {/* Diagnosis */}
            <div className="form-field">
              <label className="form-label">Diagnosis *</label>
              <textarea
                className="form-input"
                rows={2}
                placeholder="Auto-filled from transcript or enter manually"
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
              />
            </div>

            {/* Medicines */}
            <div className="form-field">
              <label className="form-label">Prescribed Medicines *</label>
              <div className="medicine-input-row">
                <input
                  className="form-input"
                  placeholder="Medicine name"
                  value={newMedicine.name}
                  onChange={(e) => setNewMedicine({ ...newMedicine, name: e.target.value })}
                  onFocus={() => setShowSuggestions(true)}
                  style={{ flex: 1.5 }}
                />
                <input
                  className="form-input"
                  placeholder="Dose & frequency"
                  value={newMedicine.dose}
                  onChange={(e) => setNewMedicine({ ...newMedicine, dose: e.target.value })}
                  style={{ flex: 1 }}
                />
                <button className="btn-add-med" onClick={addMedicine}>
                  <Plus size={16} /> Add
                </button>
              </div>

              {/* Suggestions */}
              {showSuggestions && newMedicine.name.length > 0 && (
                <div className="suggestions-list">
                  {MEDICINE_SUGGESTIONS.filter((m) =>
                    m.toLowerCase().includes(newMedicine.name.toLowerCase())
                  ).map((med) => (
                    <button
                      key={med}
                      className="suggestion-item"
                      onClick={() => {
                        setNewMedicine({ ...newMedicine, name: med });
                        setShowSuggestions(false);
                      }}
                    >
                      {med}
                    </button>
                  ))}
                </div>
              )}

              {/* Added Medicines List */}
              <div className="medicines-list">
                {medicines.map((med, idx) => (
                  <div key={idx} className="medicine-chip">
                    <span>{med.name}</span>
                    <span className="medicine-dose">{med.dose}</span>
                    <button
                      className="remove-med"
                      onClick={() => removeMedicine(idx)}
                      title="Remove"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div className="form-field">
              <label className="form-label">Doctor's Notes (Optional)</label>
              <textarea
                className="form-input"
                rows={2}
                placeholder="Any additional instructions..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            {/* Action Buttons */}
            <div className="form-actions">
              <button className="btn btn-secondary" onClick={handleClose}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={sendPrescription}>
                <Send size={16} /> Send Prescription
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
