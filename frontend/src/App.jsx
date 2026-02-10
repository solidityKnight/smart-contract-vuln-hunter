// App.jsx - Updated with documentation modal
import React, { useState } from "react";
import UploadForm from "./components/UploadForm";
import VulnerabilityViewer from "./components/VulnerabilityViewer";
import SecurityGuide from "./components/SecurityGuide";
import Documentation from "./components/Documentation";
import "./App.css";

function App() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("analyzer");
  const [showDocumentation, setShowDocumentation] = useState(false);

  const handleDocumentationClick = () => {
    setShowDocumentation(true);
  };

  const handleCloseDocumentation = () => {
    setShowDocumentation(false);
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-content">
          <div className="logo-section">
            <div className="logo-icon">🛡️</div>
            <div>
              <h1>Smart Contract Vulnerability Hunter</h1>
              <p className="subtitle">Professional Security Analysis for Solidity Contracts</p>
            </div>
          </div>
          <div className="header-actions">
            <button 
              className="btn-secondary"
              onClick={handleDocumentationClick}
            >
              Documentation
            </button>
            <button className="btn-primary">Try Demo</button>
          </div>
        </div>
        
        <nav className="tabs-container">
          <div className="tabs">
            <button 
              className={`tab ${activeTab === "analyzer" ? "active" : ""}`}
              onClick={() => setActiveTab("analyzer")}
            >
              <span className="tab-icon">🔍</span>
              Contract Analyzer
            </button>
            <button 
              className={`tab ${activeTab === "guide" ? "active" : ""}`}
              onClick={() => setActiveTab("guide")}
            >
              <span className="tab-icon">📚</span>
              Security Guide
            </button>
            <button 
              className={`tab ${activeTab === "history" ? "active" : ""}`}
              onClick={() => setActiveTab("history")}
            >
              <span className="tab-icon">📊</span>
              Analysis History
            </button>
          </div>
        </nav>
      </header>

      <main className="main-content">
        {/* Documentation Modal Overlay */}
        {showDocumentation && (
          <div className="documentation-overlay">
            <Documentation onClose={handleCloseDocumentation} />
          </div>
        )}

        {activeTab === "analyzer" && (
          <>
            <div className="content-header">
              <h2>Contract Security Analysis</h2>
              <p>Paste your Solidity code below to detect vulnerabilities and security issues</p>
            </div>
            
            <div className="analysis-container">
              <div className="upload-section">
                <UploadForm setReport={setReport} setLoading={setLoading} />
              </div>
              
              <div className="results-section">
                {loading ? (
                  <div className="loading-container">
                    <div className="spinner"></div>
                    <h3>Analyzing Smart Contract</h3>
                    <p>Scanning for vulnerabilities and security issues...</p>
                    <div className="progress-bar">
                      <div className="progress-fill"></div>
                    </div>
                  </div>
                ) : report ? (
                  <VulnerabilityViewer report={report} />
                ) : (
                  <div className="placeholder-results">
                    <div className="placeholder-icon">📄</div>
                    <h3>Analysis Results Will Appear Here</h3>
                    <p>After analyzing a contract, you'll see a detailed vulnerability report with severity levels and recommendations.</p>
                    <div className="placeholder-tips">
                      <h4>💡 Tips for Best Results:</h4>
                      <ul>
                        <li>Include the complete contract code with all dependencies</li>
                        <li>Ensure proper Solidity version pragma is specified</li>
                        <li>Check for compiler warnings in your code first</li>
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
        
        {activeTab === "guide" && (
          <SecurityGuide />
        )}
        
        {activeTab === "history" && (
          <div className="history-container">
            <h2>Analysis History</h2>
            <p>This feature is coming soon. You'll be able to view past analyses and track security improvements.</p>
            <div className="coming-soon">
              <div className="coming-soon-icon">🚀</div>
              <h3>Feature in Development</h3>
              <p>Analysis history tracking will be available in the next release.</p>
            </div>
          </div>
        )}
      </main>

      <footer className="app-footer">
        <div className="footer-content">
          <div className="footer-section">
            <h4>Smart Contract Vulnerability Hunter</h4>
            <p>Professional security analysis tool for blockchain developers</p>
          </div>
          <div className="footer-section">
            <h4>Security Standards</h4>
            <p>Compliant with OWASP Top 10 & Ethereum Smart Contract Security Best Practices</p>
          </div>
          <div className="footer-section">
            <h4>Disclaimer</h4>
            <p>This tool provides automated analysis. Always conduct manual security audits for production contracts.</p>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Smart Contract Vulnerability Hunter. For educational and security testing purposes.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;