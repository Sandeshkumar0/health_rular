import { useState, useRef, useEffect, useCallback } from 'react';
import { Mic, MicOff, Video, VideoOff, Send, Copy, Plus, Trash2, ChevronDown } from 'lucide-react';

const MEDICINE_SUGGESTIONS = [
  'Amlodipine', 'Lisinopril', 'Metoprolol', 'Atorvastatin', 'Aspirin',
  'Metformin', 'Omeprazole', 'Amoxicillin', 'Ibuprofen', 'Paracetamol',
];

function extractTranscriptInsights(rawTranscript = '') {
  const normalized = rawTranscript.trim();
  const lowered = normalized.toLowerCase();
  const matchedMedicines = MEDICINE_SUGGESTIONS.filter((medicine) =>
    lowered.includes(medicine.toLowerCase()),
  );

  const extractedDiagnosis =
    normalized.split(/diagnosis:/i)[1]?.split('\n')[0]?.trim() ||
    (lowered.includes('fever') ? 'Fever evaluation' : '') ||
    (lowered.includes('cough') ? 'Respiratory symptom review' : '') ||
    (lowered.includes('chest pain') ? 'Cardiac symptom assessment' : '') ||
    'Doctor consultation summary';

  const extractedFrequency =
    lowered.includes('twice daily') || lowered.includes('two times')
      ? '1-0-1'
      : lowered.includes('night')
        ? '0-0-1'
        : lowered.includes('morning')
          ? '1-0-0'
          : 'As advised';

  const keywords = [
    ...matchedMedicines,
    ...(lowered.includes('fever') ? ['fever'] : []),
    ...(lowered.includes('cough') ? ['cough'] : []),
    ...(lowered.includes('chest pain') ? ['chest pain'] : []),
    ...(lowered.includes('bp') || lowered.includes('blood pressure') ? ['blood pressure'] : []),
    ...(lowered.includes('sugar') || lowered.includes('diabetes') ? ['diabetes'] : []),
  ];

  return {
    diagnosis: extractedDiagnosis,
    keywords: [...new Set(keywords)],
    medicines: matchedMedicines.map((name) => ({ name, dose: extractedFrequency })),
  };
}

export default function VideoConsultationModal({ patientName, initialStream, onClose, onSendPrescription }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const recognitionRef = useRef(null);
  const prescriptionSectionRef = useRef(null);

  const [isVideoOn, setIsVideoOn] = useState(() => Boolean(initialStream));
  const [isMicOn, setIsMicOn] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [medicines, setMedicines] = useState([]);
  const [diagnosis, setDiagnosis] = useState('');
  const [notes, setNotes] = useState('');
  const [newMedicine, setNewMedicine] = useState({ name: '', dose: '' });
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showTranscriptPanel, setShowTranscriptPanel] = useState(false);
  const [transcriptKeywords, setTranscriptKeywords] = useState([]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.language = 'en-US';

      recognitionRef.current.onresult = (event) => {
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const currentTranscript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            setTranscript((prev) => prev + ' ' + currentTranscript);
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

  const startVideo = useCallback(async () => {
    try {
      streamRef.current = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: { echoCancellation: true, noiseSuppression: true },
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

  const parseTranscript = () => {
    const insights = extractTranscriptInsights(transcript);
    setDiagnosis(insights.diagnosis || diagnosis);
    setTranscriptKeywords(insights.keywords);
    setShowTranscriptPanel(true);
  };

  const applyTranscriptKeywords = () => {
    const insights = extractTranscriptInsights(transcript);
    setShowTranscriptPanel(true);
    setDiagnosis(insights.diagnosis || diagnosis);
    setTranscriptKeywords(insights.keywords);

    if (insights.medicines.length) {
      setMedicines((prev) => {
        const existingNames = new Set(prev.map((item) => item.name.trim().toLowerCase()).filter(Boolean));
        const nextMedicines = insights.medicines.filter((item) => !existingNames.has(item.name.toLowerCase()));
        return [...prev, ...nextMedicines];
      });
    }

    if (!notes.trim() && insights.keywords.length) {
      setNotes(`Transcript keywords: ${insights.keywords.join(', ')}`);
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

  const sendPrescription = async () => {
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

    try {
      await onSendPrescription?.(payload);
      handleClose();
    } catch (error) {
      alert(error.message || 'Could not save the prescription.');
    }
  };

  const handleClose = () => {
    stopVideo();
    if (isMicOn) toggleMic();
    onClose?.();
  };

  const scrollPrescriptionDown = () => {
    prescriptionSectionRef.current?.scrollBy({
      top: 320,
      behavior: 'smooth',
    });
  };

  return (
    <div className="video-modal-overlay">
      <div className="video-modal-card">
        <div className="video-modal-header">
          <h2>Video Consultation - {patientName}</h2>
          <div className="video-modal-actions">
            <button className="btn btn-danger" onClick={handleClose}>End Call</button>
          </div>
        </div>

        <div className="video-modal-body">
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

            {showTranscriptPanel && (
              <div className="transcript-box transcript-box--expanded">
                <div className="transcript-box__head">
                  <div className="transcript-label">Video Call Transcript</div>
                  <button className="copy-btn" onClick={() => navigator.clipboard.writeText(transcript)}>
                    <Copy size={14} /> Copy
                  </button>
                </div>
                <div className="transcript-text">
                  {transcript || 'Transcript will appear here after speech is captured from the consultation.'}
                </div>
                {transcriptKeywords.length ? (
                  <div className="transcript-keywords">
                    {transcriptKeywords.map((keyword) => (
                      <span key={keyword} className="transcript-keyword-chip">{keyword}</span>
                    ))}
                  </div>
                ) : null}
                <button className="copy-btn transcript-action-btn" onClick={applyTranscriptKeywords}>
                  <Plus size={14} /> Find Keywords & Add to Prescription
                </button>
              </div>
            )}
          </div>

          <div className="prescription-form-section" ref={prescriptionSectionRef}>
            <div className="form-title">Generate Prescription</div>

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

              {showSuggestions && newMedicine.name.length > 0 && (
                <div className="suggestions-list">
                  {MEDICINE_SUGGESTIONS.filter((medicine) =>
                    medicine.toLowerCase().includes(newMedicine.name.toLowerCase()),
                  ).map((medicine) => (
                    <button
                      key={medicine}
                      className="suggestion-item"
                      onClick={() => {
                        setNewMedicine({ ...newMedicine, name: medicine });
                        setShowSuggestions(false);
                      }}
                    >
                      {medicine}
                    </button>
                  ))}
                </div>
              )}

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

            <div className="form-field">
              <label className="form-label">Doctor&apos;s Notes (Optional)</label>
              <textarea
                className="form-input"
                rows={2}
                placeholder="Any additional instructions..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <div className="form-actions">
              <button className="btn btn-secondary" onClick={handleClose}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={sendPrescription}>
                <Send size={16} /> Send Prescription
              </button>
            </div>

            <button
              type="button"
              className="scroll-down-btn"
              onClick={scrollPrescriptionDown}
              title="Scroll down"
            >
              <ChevronDown size={16} />
              <span>Scroll Down</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
