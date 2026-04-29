import React from 'react';

const QACard = ({ qNumber, question, answer }) => {
  return (
    <div style={{
      border: '1px solid #ddd',
      borderRadius: '8px',
      padding: '16px',
      margin: '10px 0',
      backgroundColor: '#f9f9f9',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      fontFamily: 'Arial, sans-serif'
    }}>
      <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.5' }}>
        <strong>Q{qNumber}. {question}</strong><br />
        A: {answer}
      </p>
    </div>
  );
};

export default QACard;