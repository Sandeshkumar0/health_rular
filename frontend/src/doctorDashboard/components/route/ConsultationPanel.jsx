export default function ConsultationPanel({ onStartVideo, onToggleVoice, isRecording, onAddNotes }) {
  return (
    <div className="doctor-consult-panel">
      <button className="btn btn-primary" onClick={onStartVideo}>Start Video Call</button>
      <button className={`btn btn-outline ${isRecording ? 'is-recording' : ''}`} onClick={onToggleVoice}>
        {isRecording ? 'Stop Recording' : 'Record Voice Note'}
        <span className="record-dot" />
      </button>
      <button className="btn btn-outline" type="button" onClick={onAddNotes}>
        Add Notes
      </button>
    </div>
  );
}
