// UploadForm.jsx - Updated with larger code editor
import React, { useState, useEffect, useRef } from "react";
import { analyzeContract } from "../services/analyzerService";
import "./UploadForm.css";

function UploadForm({ setReport, setLoading }) {
  const [sourceCode, setSourceCode] = useState("");
  const [fileName, setFileName] = useState("");
  const [editorRows, setEditorRows] = useState(25); // Increased default rows
  const textareaRef = useRef(null);

  const handleAnalyze = async () => {
    if (!sourceCode.trim()) {
      alert("Please paste Solidity code or upload a file");
      return;
    }

    try {
      setLoading(true);
      const result = await analyzeContract(sourceCode);
      setReport(result);
    } catch (err) {
      alert("Error analyzing contract: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setFileName(file.name);
    
    const reader = new FileReader();
    reader.onload = (event) => {
      setSourceCode(event.target.result);
    };
    reader.readAsText(file);
  };

  const handleClear = () => {
    setSourceCode("");
    setFileName("");
  };

  const handleResizeEditor = (increase) => {
    if (increase) {
      setEditorRows(prev => Math.min(prev + 5, 50)); // Max 50 rows
    } else {
      setEditorRows(prev => Math.max(prev - 5, 15)); // Min 15 rows
    }
  };

  // Auto-adjust textarea height based on content
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [sourceCode]);

  const sampleCode = `pragma solidity ^0.8.0;

contract VulnerableContract {
    address public owner;
    mapping(address => uint) public balances;
    
    constructor() {
        owner = msg.sender;
    }
    
    function deposit() public payable {
        balances[msg.sender] += msg.value;
    }
    
    function withdraw(uint _amount) public {
        require(balances[msg.sender] >= _amount);
        (bool success, ) = msg.sender.call{value: _amount}("");
        require(success);
        balances[msg.sender] -= _amount;
    }
    
    // Vulnerable function: anyone can become owner
    function changeOwner(address _newOwner) public {
        owner = _newOwner;
    }
    
    // Additional vulnerable function: integer overflow
    function transfer(address to, uint amount) public {
        require(balances[msg.sender] >= amount);
        balances[msg.sender] -= amount;
        balances[to] += amount;
    }
    
    // Missing access control on important function
    function emergencyWithdraw() public {
        uint balance = balances[msg.sender];
        require(balance > 0);
        payable(msg.sender).transfer(balance);
        balances[msg.sender] = 0;
    }
}`;

  const loadSample = () => {
    setSourceCode(sampleCode);
    setFileName("sample_vulnerable_contract.sol");
  };

  return (
    <div className="upload-form">
      <div className="form-header">
        <h3>Contract Source Code</h3>
        <div className="code-actions">
          <button className="action-btn" onClick={loadSample}>
            <span className="action-icon">📋</span> Load Sample
          </button>
          <button className="action-btn" onClick={handleClear}>
            <span className="action-icon">🗑️</span> Clear
          </button>
          <div className="resize-controls">
            <button 
              className="resize-btn" 
              onClick={() => handleResizeEditor(false)}
              title="Make editor smaller"
            >
              <span className="resize-icon">−</span>
            </button>
            <button 
              className="resize-btn" 
              onClick={() => handleResizeEditor(true)}
              title="Make editor larger"
            >
              <span className="resize-icon">+</span>
            </button>
          </div>
        </div>
      </div>
      
      <div className="file-upload-area">
        <div className="upload-box">
          <div className="upload-icon">📁</div>
          <p>Drag & drop a .sol file here or</p>
          <label htmlFor="file-upload" className="browse-btn">
            Browse Files
          </label>
          <input 
            id="file-upload"
            type="file" 
            accept=".sol,.txt" 
            onChange={handleFileUpload}
            style={{ display: 'none' }}
          />
          {fileName && (
            <div className="file-info">
              <span className="file-icon">📄</span>
              {fileName}
              <button 
                className="clear-file-btn"
                onClick={() => setFileName("")}
                title="Clear file"
              >
                ×
              </button>
            </div>
          )}
          <div className="file-types">
            <span className="file-type-tag">.sol</span>
            <span className="file-type-tag">.txt</span>
          </div>
        </div>
        
        <div className="or-divider">
          <span>OR</span>
        </div>
        
        <div className="code-input-area">
          <div className="input-header">
            <span>Paste Solidity Code Directly</span>
            <div className="header-right">
              <span className="char-count">{sourceCode.length} characters</span>
              <span className="line-count">{sourceCode.split('\\n').length} lines</span>
            </div>
          </div>
          <div className="editor-container">
            <textarea
              ref={textareaRef}
              className="code-textarea"
              placeholder="pragma solidity ^0.8.0;

contract MyContract {
    // Your smart contract code here
    // Write your functions, variables, and logic
    // The analyzer will detect vulnerabilities automatically
}"
              value={sourceCode}
              onChange={(e) => setSourceCode(e.target.value)}
              rows={editorRows}
              spellCheck="false"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
            />
            <div className="editor-line-numbers">
              {Array.from({ length: Math.max(sourceCode.split('\\n').length, editorRows) }, (_, i) => (
                <div key={i + 1} className="line-number">{i + 1}</div>
              ))}
            </div>
          </div>
          <div className="textarea-footer">
            <div className="hint">
              <span className="hint-icon">💡</span>
              <span>Pro tip: Include all imports and contract dependencies for complete analysis</span>
            </div>
            <div className="footer-right">
              <div className="solidity-version">
                <span className="version-tag">Solidity ^0.8.0</span>
              </div>
              <div className="editor-size">
                <span className="size-label">Size: {editorRows} rows</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="analyze-section">
        <div className="analyze-header">
          <h4>Ready to Analyze</h4>
          <div className="analysis-stats">
            <span className="stat-item">
              <span className="stat-icon">⚡</span>
              Fast analysis
            </span>
            <span className="stat-item">
              <span className="stat-icon">🔒</span>
              Secure & private
            </span>
            <span className="stat-item">
              <span className="stat-icon">🎯</span>
              30+ vulnerability checks
            </span>
          </div>
        </div>
        <button 
          className="analyze-btn" 
          onClick={handleAnalyze}
          disabled={!sourceCode.trim()}
        >
          <span className="analyze-icon">🔍</span>
          <div className="analyze-text">
            <div className="analyze-title">Analyze Contract for Vulnerabilities</div>
            <div className="analyze-subtitle">Detect security issues, gas optimizations, and best practices</div>
          </div>
          <span className="analyze-arrow">→</span>
        </button>
        <div className="analyze-footer">
          <p className="analyze-note">
            ⏱️ Analysis typically takes 3-10 seconds depending on contract complexity
          </p>
          <div className="supported-features">
            <span className="feature-tag">Reentrancy Detection</span>
            <span className="feature-tag">Access Control</span>
            <span className="feature-tag">Integer Overflow</span>
            <span className="feature-tag">Gas Optimization</span>
            <span className="feature-tag">Best Practices</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UploadForm;