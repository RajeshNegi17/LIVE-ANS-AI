import { useState, useEffect, useRef } from 'react';
import QACard from '../components/QACard';

const STORAGE_KEY = 'qa_session_id';

export default function Home() {
  const [qaPairs, setQaPairs] = useState([]);
  const [sessionId, setSessionId] = useState('');
  const [savedSessionId, setSavedSessionId] = useState('');
  const [lastUpdate, setLastUpdate] = useState(null);
  const [status, setStatus] = useState('');
  const [countdown, setCountdown] = useState(null);
  const lastTimestamp = useRef(0);

  useEffect(() => {
    const storedSession = window.localStorage.getItem(STORAGE_KEY);
    if (storedSession) {
      setSavedSessionId(storedSession);
      setStatus('Session loaded.');
    }
  }, []);

  useEffect(() => {
    if (!savedSessionId) {
      return;
    }

    const fetchAnswers = async () => {
      try {
        const response = await fetch(`/api/answers?session_id=${encodeURIComponent(savedSessionId)}`);
        const data = await response.json();
        if (data.length > 0 && data[0].timestamp > lastTimestamp.current) {
          lastTimestamp.current = data[0].timestamp;
          setQaPairs(data[0].qa_pairs);
          setLastUpdate(new Date(data[0].timestamp).toLocaleString());
          setStatus('Answers updated.');
        }
      } catch (error) {
        console.error('Error fetching answers:', error);
        setStatus('Unable to fetch answers.');
      }
    };

    fetchAnswers();
    const interval = setInterval(fetchAnswers, 3000);
    return () => clearInterval(interval);
  }, [savedSessionId]);

  const saveSession = () => {
    const trimmed = sessionId.trim();
    if (!trimmed) {
      setStatus('Please enter a session ID.');
      return;
    }
    window.localStorage.setItem(STORAGE_KEY, trimmed);
    setSavedSessionId(trimmed);
    setStatus('Session ID saved.');
  };

  const handleCapture = async () => {
    if (!savedSessionId) {
      setStatus('Please save a session ID before capturing.');
      return;
    }

    const countdownFunc = (num) => {
      setCountdown(num);
      if (num > 1) {
        setTimeout(() => countdownFunc(num - 1), 1000);
      } else {
        setTimeout(async () => {
          setCountdown(null);
          setStatus("Sending trigger...");
          try {
            const response = await fetch("/api/trigger", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ session_id: savedSessionId }),
            });
            const data = await response.json();
            console.log("Trigger response:", data);
            setStatus("Waiting for answer...");
          } catch (error) {
            console.error("Error sending trigger:", error);
            setStatus("Failed to send trigger.");
          }
        }, 1000);
      }
    };

    countdownFunc(3);
  };

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', fontFamily: 'Arial, sans-serif' }}>
      <div style={{ height: '75vh', overflowY: 'auto', padding: '20px', backgroundColor: '#fff' }}>
        <h1>Live Q&A Display</h1>
        <div style={{ margin: '20px 0' }}>
          <input
            value={sessionId}
            onChange={e => setSessionId(e.target.value)}
            placeholder="Enter session ID"
            style={{
              padding: '12px',
              width: '100%',
              maxWidth: '400px',
              borderRadius: '8px',
              border: '1px solid #ccc',
              marginRight: '8px'
            }}
          />
          <button
            onClick={saveSession}
            style={{
              padding: '12px 20px',
              backgroundColor: '#007bff',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '16px'
            }}
          >
            Save Session
          </button>
        </div>

        {savedSessionId && <p>Session: <strong>{savedSessionId}</strong></p>}
        {lastUpdate && <p>Last updated: {lastUpdate}</p>}

        {qaPairs.length === 0 ? (
          <p>No Q&A available yet.</p>
        ) : (
          qaPairs.map((qa, index) => (
            <QACard key={`${qa.question}-${index}`} qNumber={index + 1} question={qa.question} answer={qa.answer} />
          ))
        )}

        {status && <p style={{ marginTop: '16px', color: '#555' }}>{status}</p>}
      </div>

      <div style={{
        height: '25vh',
        backgroundColor: '#f7f7f7',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderTop: '1px solid #ddd',
        position: 'relative'
      }}>
        <button
          onClick={handleCapture}
          style={{
            fontSize: '24px',
            padding: '18px 48px',
            backgroundColor: '#007bff',
            color: '#fff',
            border: 'none',
            borderRadius: '12px',
            cursor: 'pointer'
          }}
        >
          📸 Capture
        </button>
        {countdown !== null && (
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontSize: '64px',
            fontWeight: '700'
          }}>
            {countdown}
          </div>
        )}
      </div>
    </div>
  );
}
