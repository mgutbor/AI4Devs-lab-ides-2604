import React, { useState } from 'react';
import './App.css';
import CandidateForm from './components/CandidateForm';

function App() {
  const [showForm, setShowForm] = useState(false);
  const [lastCandidateId, setLastCandidateId] = useState<string | null>(null);

  const handleSuccess = (candidateId: string) => {
    setLastCandidateId(candidateId);
    setShowForm(false);
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1 className="App-title">LTI Talent Tracking</h1>
        <p className="App-subtitle">Recruiter dashboard</p>

        {!showForm && (
          <div className="dashboard">
            {lastCandidateId && (
              <p className="dashboard-notice" role="status">
                Last candidate created: {lastCandidateId}
              </p>
            )}
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setShowForm(true);
                setLastCandidateId(null);
              }}
            >
              Add Candidate
            </button>
          </div>
        )}

        {showForm && (
          <CandidateForm
            onCancel={() => setShowForm(false)}
            onSuccess={handleSuccess}
          />
        )}
      </header>
    </div>
  );
}

export default App;
