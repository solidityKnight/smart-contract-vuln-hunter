// Documentation.jsx
import React, { useState } from "react";
import "./Documentation.css";

function Documentation({ onClose }) {
  const [activeSection, setActiveSection] = useState("overview");
  const [copiedEndpoint, setCopiedEndpoint] = useState(null);

  const handleCopyCode = (code, endpoint) => {
    navigator.clipboard.writeText(code)
      .then(() => {
        setCopiedEndpoint(endpoint);
        setTimeout(() => setCopiedEndpoint(null), 2000);
      });
  };

  const apiEndpoints = [
    {
      id: "analyze",
      method: "POST",
      endpoint: "/api/v1/analyze",
      description: "Analyze Solidity smart contract code for vulnerabilities",
      requestBody: {
        code: "string (required)",
        language: "string (optional, default: 'solidity')",
        version: "string (optional, default: '0.8.0')"
      },
      response: {
        success: "boolean",
        data: {
          totalIssues: "number",
          issues: "array of vulnerability objects",
          timestamp: "string",
          analysisId: "string"
        }
      },
      exampleRequest: `{
  "code": "pragma solidity ^0.8.0;\\ncontract Test {\\n    function test() public {\\n        // vulnerable code\\n    }\\n}",
  "language": "solidity",
  "version": "0.8.0"
}`,
      exampleResponse: `{
  "success": true,
  "data": {
    "totalIssues": 3,
    "issues": [
      {
        "id": "RE-001",
        "type": "Reentrancy",
        "severity": "Critical",
        "description": "Potential reentrancy vulnerability detected",
        "line": 15,
        "recommendation": "Use Checks-Effects-Interactions pattern"
      }
    ],
    "timestamp": "2024-01-15T10:30:00Z",
    "analysisId": "ana_123456789"
  }
}`
    },
    {
      id: "batch-analyze",
      method: "POST",
      endpoint: "/api/v1/analyze/batch",
      description: "Analyze multiple contracts in a single request",
      requestBody: {
        contracts: "array of contract objects",
        options: "object (optional)"
      },
      exampleRequest: `{
  "contracts": [
    {
      "id": "contract1",
      "code": "pragma solidity ^0.8.0;\\ncontract A {...}"
    },
    {
      "id": "contract2", 
      "code": "pragma solidity ^0.8.0;\\ncontract B {...}"
    }
  ],
  "options": {
    "parallel": true,
    "timeout": 30000
  }
}`
    },
    {
      id: "get-report",
      method: "GET",
      endpoint: "/api/v1/reports/{analysisId}",
      description: "Retrieve a previously generated analysis report",
      parameters: [
        { name: "analysisId", type: "string", required: true, description: "ID of the analysis" },
        { name: "format", type: "string", required: false, description: "Output format (json, pdf, html)" }
      ],
      exampleRequest: "GET /api/v1/reports/ana_123456789?format=json"
    },
    {
      id: "health",
      method: "GET",
      endpoint: "/api/v1/health",
      description: "Check API health and service status",
      response: {
        status: "string",
        version: "string",
        uptime: "number",
        services: "object"
      },
      exampleResponse: `{
  "status": "healthy",
  "version": "1.2.0",
  "uptime": 86400,
  "services": {
    "analyzer": "operational",
    "database": "operational",
    "cache": "operational"
  }
}`
    }
  ];

  const integrationExamples = [
    {
      language: "JavaScript",
      code: `// Using Fetch API
const analyzeContract = async (sourceCode) => {
  const response = await fetch('https://api.vulnerabilityhunter.com/api/v1/analyze', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer YOUR_API_KEY'
    },
    body: JSON.stringify({
      code: sourceCode,
      language: 'solidity',
      version: '0.8.0'
    })
  });
  
  return await response.json();
};

// Example usage
const contractCode = \`pragma solidity ^0.8.0;
contract MyContract {
    function withdraw() public {
        // Contract logic
    }
}\`;

analyzeContract(contractCode)
  .then(report => console.log('Vulnerabilities found:', report.data.totalIssues))
  .catch(error => console.error('Analysis failed:', error));`
    },
    {
      language: "Python",
      code: `# Using requests library
import requests
import json

API_KEY = "your_api_key_here"
API_URL = "https://api.vulnerabilityhunter.com/api/v1/analyze"

def analyze_contract(source_code):
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {API_KEY}"
    }
    
    payload = {
        "code": source_code,
        "language": "solidity",
        "version": "0.8.0"
    }
    
    response = requests.post(API_URL, headers=headers, json=payload)
    return response.json()

# Example usage
contract_code = """
pragma solidity ^0.8.0;
contract MyContract {
    function withdraw() public {
        // Contract logic
    }
}
"""

result = analyze_contract(contract_code)
print(f"Found {result['data']['totalIssues']} vulnerabilities")`
    },
    {
      language: "cURL",
      code: `curl -X POST https://api.vulnerabilityhunter.com/api/v1/analyze \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -d '{
    "code": "pragma solidity ^0.8.0;\\ncontract Test {\\n    function test() public {\\n    }\\n}",
    "language": "solidity",
    "version": "0.8.0"
  }'`
    }
  ];

  const sections = [
    { id: "overview", name: "Overview", icon: "📖" },
    { id: "api-reference", name: "API Reference", icon: "🔌" },
    { id: "integration", name: "Integration", icon: "🔧" },
    { id: "examples", name: "Examples", icon: "💻" },
    { id: "pricing", name: "Pricing", icon: "💰" },
    { id: "support", name: "Support", icon: "🛟" }
  ];

  return (
    <div className="documentation-modal">
      <div className="docs-header">
        <div className="docs-title">
          <h2>📚 Vulnerability Hunter API Documentation</h2>
          <p className="docs-subtitle">Complete API reference, integration guides, and examples</p>
        </div>
        <button className="close-btn" onClick={onClose}>
          ✕
        </button>
      </div>

      <div className="docs-container">
        <div className="docs-sidebar">
          <div className="sidebar-header">
            <h3>Contents</h3>
          </div>
          <nav className="sidebar-nav">
            {sections.map(section => (
              <button
                key={section.id}
                className={`sidebar-item ${activeSection === section.id ? 'active' : ''}`}
                onClick={() => setActiveSection(section.id)}
              >
                <span className="sidebar-icon">{section.icon}</span>
                {section.name}
              </button>
            ))}
          </nav>
          <div className="sidebar-footer">
            <div className="api-status">
              <span className="status-indicator online"></span>
              API Status: <strong>Operational</strong>
            </div>
            <div className="version-info">
              Version: <strong>v1.2.0</strong>
            </div>
          </div>
        </div>

        <div className="docs-content">
          {/* Overview Section */}
          {activeSection === "overview" && (
            <div className="docs-section">
              <h3>Overview</h3>
              <div className="intro-card">
                <div className="intro-icon">🚀</div>
                <div>
                  <h4>Welcome to Vulnerability Hunter API</h4>
                  <p>A powerful REST API for detecting security vulnerabilities in smart contracts. Integrate automated security analysis directly into your development workflow.</p>
                </div>
              </div>

              <div className="features-grid">
                <div className="feature-card">
                  <div className="feature-icon">⚡</div>
                  <h5>Fast Analysis</h5>
                  <p>Analyze contracts in seconds with our optimized detection engine</p>
                </div>
                <div className="feature-card">
                  <div className="feature-icon">🔒</div>
                  <h5>Comprehensive Security</h5>
                  <p>Detect 50+ vulnerability types including reentrancy, overflow, access control issues</p>
                </div>
                <div className="feature-card">
                  <div className="feature-icon">🌐</div>
                  <h5>RESTful API</h5>
                  <p>Simple HTTP endpoints with JSON responses, easy to integrate</p>
                </div>
                <div className="feature-card">
                  <div className="feature-icon">📊</div>
                  <h5>Detailed Reports</h5>
                  <p>Get comprehensive reports with severity levels and recommendations</p>
                </div>
              </div>

              <div className="quick-start">
                <h4>Quick Start</h4>
                <ol>
                  <li>Get your API key from the dashboard</li>
                  <li>Make a POST request to /api/v1/analyze with your contract code</li>
                  <li>Receive detailed vulnerability report in JSON format</li>
                  <li>Integrate into CI/CD pipeline for automated security checks</li>
                </ol>
              </div>

              <div className="authentication">
                <h4>Authentication</h4>
                <p>All API requests require an API key passed in the Authorization header:</p>
                <div className="code-block">
                  <code>Authorization: Bearer YOUR_API_KEY</code>
                  <button 
                    className="copy-btn"
                    onClick={() => handleCopyCode("Authorization: Bearer YOUR_API_KEY", "auth")}
                  >
                    {copiedEndpoint === "auth" ? "✓ Copied" : "Copy"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* API Reference Section */}
          {activeSection === "api-reference" && (
            <div className="docs-section">
              <h3>API Reference</h3>
              <p className="section-description">Complete reference for all available API endpoints</p>
              
              {apiEndpoints.map((endpoint, index) => (
                <div key={endpoint.id} className="endpoint-card">
                  <div className="endpoint-header">
                    <span className={`method-badge method-${endpoint.method.toLowerCase()}`}>
                      {endpoint.method}
                    </span>
                    <span className="endpoint-path">{endpoint.endpoint}</span>
                    <button 
                      className="copy-endpoint-btn"
                      onClick={() => handleCopyCode(endpoint.endpoint, endpoint.id)}
                    >
                      {copiedEndpoint === endpoint.id ? "✓ Copied" : "Copy"}
                    </button>
                  </div>
                  
                  <p className="endpoint-description">{endpoint.description}</p>
                  
                  {endpoint.parameters && (
                    <div className="parameters-section">
                      <h5>Parameters</h5>
                      <table className="parameters-table">
                        <thead>
                          <tr>
                            <th>Name</th>
                            <th>Type</th>
                            <th>Required</th>
                            <th>Description</th>
                          </tr>
                        </thead>
                        <tbody>
                          {endpoint.parameters.map(param => (
                            <tr key={param.name}>
                              <td><code>{param.name}</code></td>
                              <td><span className="type-badge">{param.type}</span></td>
                              <td>{param.required ? "Yes" : "No"}</td>
                              <td>{param.description}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  
                  {endpoint.requestBody && (
                    <div className="request-section">
                      <h5>Request Body</h5>
                      <div className="code-block">
                        <pre>{endpoint.exampleRequest}</pre>
                        <button 
                          className="copy-btn"
                          onClick={() => handleCopyCode(endpoint.exampleRequest, `${endpoint.id}-request`)}
                        >
                          {copiedEndpoint === `${endpoint.id}-request` ? "✓ Copied" : "Copy"}
                        </button>
                      </div>
                    </div>
                  )}
                  
                  {endpoint.response && (
                    <div className="response-section">
                      <h5>Response</h5>
                      <div className="code-block">
                        <pre>{endpoint.exampleResponse}</pre>
                        <button 
                          className="copy-btn"
                          onClick={() => handleCopyCode(endpoint.exampleResponse, `${endpoint.id}-response`)}
                        >
                          {copiedEndpoint === `${endpoint.id}-response` ? "✓ Copied" : "Copy"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Integration Section */}
          {activeSection === "integration" && (
            <div className="docs-section">
              <h3>Integration Guides</h3>
              
              <div className="integration-tabs">
                {integrationExamples.map(example => (
                  <div key={example.language} className="integration-example">
                    <div className="example-header">
                      <h4>{example.language} Integration</h4>
                      <button 
                        className="copy-btn"
                        onClick={() => handleCopyCode(example.code, example.language)}
                      >
                        {copiedEndpoint === example.language ? "✓ Copied" : "Copy Code"}
                      </button>
                    </div>
                    <div className="code-block">
                      <pre>{example.code}</pre>
                    </div>
                  </div>
                ))}
              </div>

              <div className="ci-cd-guide">
                <h4>CI/CD Integration</h4>
                <p>Integrate security analysis into your CI/CD pipeline:</p>
                
                <div className="ci-example">
                  <h5>GitHub Actions Example</h5>
                  <div className="code-block">
                    <pre>{`name: Security Analysis
on: [push, pull_request]
jobs:
  analyze-contracts:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Analyze Smart Contracts
        run: |
          # Get all .sol files
          for file in $(find . -name "*.sol"); do
            echo "Analyzing $file"
            # Call Vulnerability Hunter API
            curl -X POST https://api.vulnerabilityhunter.com/api/v1/analyze \\
              -H "Authorization: Bearer \${{ secrets.VULN_HUNTER_API_KEY }}" \\
              -H "Content-Type: application/json" \\
              -d "{\\"code\\": \\"$(cat $file | sed 's/\"/\\\\\\\\\\"/g')\\"}"
          done
          
      - name: Fail on Critical Issues
        if: steps.analyze.outputs.critical_count > 0
        run: exit 1`}</pre>
                    <button 
                      className="copy-btn"
                      onClick={() => handleCopyCode("ci-cd-example", "ci-cd")}
                    >
                      {copiedEndpoint === "ci-cd" ? "✓ Copied" : "Copy"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Examples Section */}
          {activeSection === "examples" && (
            <div className="docs-section">
              <h3>Code Examples</h3>
              
              <div className="example-scenarios">
                <div className="scenario-card">
                  <h4>Basic Contract Analysis</h4>
                  <p>Simple example of analyzing a basic smart contract</p>
                  <div className="code-block">
                    <pre>{`// Example contract to analyze
const contractCode = \`
pragma solidity ^0.8.0;

contract SimpleBank {
    mapping(address => uint256) public balances;
    
    function deposit() public payable {
        balances[msg.sender] += msg.value;
    }
    
    function withdraw(uint256 amount) public {
        require(balances[msg.sender] >= amount);
        payable(msg.sender).transfer(amount);
        balances[msg.sender] -= amount;
    }
}\`;

// Analyze the contract
const response = await fetch('/api/v1/analyze', {
    method: 'POST',
    headers: {
        'Authorization': 'Bearer your_api_key',
        'Content-Type': 'application/json'
    },
    body: JSON.stringify({
        code: contractCode
    })
});

const result = await response.json();
console.log('Analysis complete:', result);`}</pre>
                  </div>
                </div>

                <div className="scenario-card">
                  <h4>Handling Analysis Results</h4>
                  <p>Process and display vulnerability results</p>
                  <div className="code-block">
                    <pre>{`function displayResults(analysisResult) {
    const { totalIssues, issues } = analysisResult.data;
    
    console.log(\`Found \${totalIssues} issues:\`);
    
    issues.forEach(issue => {
        console.log(\`
        Type: \${issue.type}
        Severity: \${issue.severity}
        Line: \${issue.line}
        Description: \${issue.description}
        Recommendation: \${issue.recommendation}
        \`);
    });
    
    // Filter critical issues
    const criticalIssues = issues.filter(
        issue => issue.severity === 'Critical'
    );
    
    if (criticalIssues.length > 0) {
        console.warn('⚠️ Found critical vulnerabilities that must be fixed!');
    }
}`}</pre>
                  </div>
                </div>

                <div className="scenario-card">
                  <h4>Batch Analysis</h4>
                  <p>Analyze multiple contracts from a directory</p>
                  <div className="code-block">
                    <pre>{`async function analyzeDirectory(directoryPath) {
    const fs = require('fs');
    const path = require('path');
    
    const files = fs.readdirSync(directoryPath)
        .filter(file => file.endsWith('.sol'));
    
    const results = [];
    
    for (const file of files) {
        const filePath = path.join(directoryPath, file);
        const code = fs.readFileSync(filePath, 'utf8');
        
        const result = await analyzeContract(code);
        results.push({
            file,
            result
        });
        
        console.log(\`Analyzed \${file}: \${result.data.totalIssues} issues\`);
    }
    
    return results;
}`}</pre>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Pricing Section */}
          {activeSection === "pricing" && (
            <div className="docs-section">
              <h3>Pricing & Plans</h3>
              
              <div className="pricing-cards">
                <div className="pricing-card">
                  <div className="pricing-header">
                    <h4>Free Tier</h4>
                    <div className="price">$0<span>/month</span></div>
                  </div>
                  <ul className="pricing-features">
                    <li>✓ 50 analyses per month</li>
                    <li>✓ Basic vulnerability detection</li>
                    <li>✓ Community support</li>
                    <li>✓ Public API access</li>
                    <li>✗ Advanced patterns</li>
                    <li>✗ Priority support</li>
                  </ul>
                  <button className="pricing-btn">Get Started</button>
                </div>

                <div className="pricing-card featured">
                  <div className="featured-badge">Most Popular</div>
                  <div className="pricing-header">
                    <h4>Pro Tier</h4>
                    <div className="price">$49<span>/month</span></div>
                  </div>
                  <ul className="pricing-features">
                    <li>✓ 1,000 analyses per month</li>
                    <li>✓ Advanced vulnerability detection</li>
                    <li>✓ Email support</li>
                    <li>✓ Private API endpoints</li>
                    <li>✓ Advanced patterns</li>
                    <li>✓ Batch processing</li>
                  </ul>
                  <button className="pricing-btn primary">Subscribe Now</button>
                </div>

                <div className="pricing-card">
                  <div className="pricing-header">
                    <h4>Enterprise</h4>
                    <div className="price">Custom</div>
                  </div>
                  <ul className="pricing-features">
                    <li>✓ Unlimited analyses</li>
                    <li>✓ All advanced features</li>
                    <li>✓ 24/7 priority support</li>
                    <li>✓ On-premise deployment</li>
                    <li>✓ Custom rule sets</li>
                    <li>✓ SLA guarantee</li>
                  </ul>
                  <button className="pricing-btn">Contact Sales</button>
                </div>
              </div>
            </div>
          )}

          {/* Support Section */}
          {activeSection === "support" && (
            <div className="docs-section">
              <h3>Support & Resources</h3>
              
              <div className="support-grid">
                <div className="support-card">
                  <div className="support-icon">📧</div>
                  <h4>Email Support</h4>
                  <p>support@vulnerabilityhunter.com</p>
                  <p>Response time: 24 hours</p>
                </div>

                <div className="support-card">
                  <div className="support-icon">💬</div>
                  <h4>Community Discord</h4>
                  <p>Join our Discord community for help and discussions</p>
                  <button className="support-btn">Join Discord</button>
                </div>

                <div className="support-card">
                  <div className="support-icon">📖</div>
                  <h4>GitHub Repository</h4>
                  <p>View examples, report issues, and contribute</p>
                  <button className="support-btn">View on GitHub</button>
                </div>

                <div className="support-card">
                  <div className="support-icon">🐛</div>
                  <h4>Issue Tracker</h4>
                  <p>Report bugs or request features</p>
                  <button className="support-btn">Open Issue</button>
                </div>
              </div>

              <div className="faq-section">
                <h4>Frequently Asked Questions</h4>
                <div className="faq-item">
                  <h5>How accurate is the vulnerability detection?</h5>
                  <p>Our engine detects common vulnerabilities with ~95% accuracy. However, manual review is always recommended for production contracts.</p>
                </div>
                <div className="faq-item">
                  <h5>What Solidity versions are supported?</h5>
                  <p>We support Solidity versions 0.4.0 through 0.8.0+. Most analysis rules work across all versions.</p>
                </div>
                <div className="faq-item">
                  <h5>Is my code stored or logged?</h5>
                  <p>For API users, code is processed in memory only and not stored. For web interface users, code is stored temporarily for the session only.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Documentation;