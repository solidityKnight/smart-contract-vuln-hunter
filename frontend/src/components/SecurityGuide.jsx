// SecurityGuide.jsx - Updated with working code examples
import React, { useState } from "react";
import "./SecurityGuide.css";

function SecurityGuide() {
  const [expandedCategory, setExpandedCategory] = useState(null);
  const [selectedExample, setSelectedExample] = useState(null);

  const securityCategories = [
    {
      id: "reentrancy",
      title: "Reentrancy Attacks",
      description: "One of the most critical vulnerabilities in smart contracts, where external calls allow attackers to re-enter the contract and drain funds.",
      examples: [
        {
          name: "Basic Reentrancy Vulnerability",
          vulnerableCode: `// VULNERABLE CODE: Reentrancy attack possible
function withdraw(uint _amount) public {
    require(balances[msg.sender] >= _amount);
    
    // Vulnerable: State change happens AFTER external call
    (bool success, ) = msg.sender.call{value: _amount}("");
    require(success);
    
    // ⚠️ Attacker can re-enter before balance is updated
    balances[msg.sender] -= _amount;
}`,
          fixedCode: `// FIXED CODE: Using Checks-Effects-Interactions pattern
function withdraw(uint _amount) public {
    require(balances[msg.sender] >= _amount);
    
    // ✅ Check: Validate conditions
    // ✅ Effects: Update state BEFORE external call
    balances[msg.sender] -= _amount;
    
    // ✅ Interactions: External call LAST
    (bool success, ) = msg.sender.call{value: _amount}("");
    require(success);
}`,
          explanation: "The vulnerable code updates the balance AFTER the external call, allowing an attacker's fallback function to call withdraw again before their balance is reduced."
        },
        {
          name: "Reentrancy Guard Protection",
          vulnerableCode: `// VULNERABLE: No protection against reentrancy
contract Bank {
    mapping(address => uint) public balances;
    
    function deposit() public payable {
        balances[msg.sender] += msg.value;
    }
    
    function withdrawAll() public {
        uint balance = balances[msg.sender];
        require(balance > 0);
        
        (bool success, ) = msg.sender.call{value: balance}("");
        require(success);
        
        balances[msg.sender] = 0;
    }
}`,
          fixedCode: `// FIXED: Using ReentrancyGuard from OpenZeppelin
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract Bank is ReentrancyGuard {
    mapping(address => uint) public balances;
    
    function deposit() public payable {
        balances[msg.sender] += msg.value;
    }
    
    // ✅ nonReentrant modifier prevents reentrancy
    function withdrawAll() public nonReentrant {
        uint balance = balances[msg.sender];
        require(balance > 0);
        
        balances[msg.sender] = 0;
        
        (bool success, ) = msg.sender.call{value: balance}("");
        require(success);
    }
}`,
          explanation: "Using OpenZeppelin's ReentrancyGuard with the nonReentrant modifier provides robust protection against reentrancy attacks."
        }
      ],
      severity: "Critical"
    },
    {
      id: "overflow",
      title: "Integer Overflow/Underflow",
      description: "Arithmetic operations that exceed maximum or minimum values can cause unexpected behavior and security issues.",
      examples: [
        {
          name: "Basic Integer Overflow",
          vulnerableCode: `// VULNERABLE CODE: Integer overflow possible
function transfer(address _to, uint256 _value) public {
    require(balances[msg.sender] >= _value);
    
    // ⚠️ Overflow possible in older Solidity versions
    balances[msg.sender] -= _value;
    balances[_to] += _value;
}`,
          fixedCode: `// FIXED: Using SafeMath or Solidity 0.8+
// Option 1: Solidity 0.8+ has built-in overflow checks
pragma solidity ^0.8.0;

function transfer(address _to, uint256 _value) public {
    require(balances[msg.sender] >= _value);
    
    // ✅ Safe with Solidity 0.8+ 
    balances[msg.sender] -= _value;
    balances[_to] += _value;
}

// Option 2: Using SafeMath for older versions
import "@openzeppelin/contracts/utils/math/SafeMath.sol";

using SafeMath for uint256;

function transfer(address _to, uint256 _value) public {
    require(balances[msg.sender] >= _value);
    
    // ✅ Safe with SafeMath
    balances[msg.sender] = balances[msg.sender].sub(_value);
    balances[_to] = balances[_to].add(_value);
}`,
          explanation: "In Solidity < 0.8, integer arithmetic wraps around on overflow/underflow. Use SafeMath library or upgrade to Solidity 0.8+."
        }
      ],
      severity: "High"
    },
    {
      id: "access-control",
      title: "Access Control Issues",
      description: "Missing or improper access controls allow unauthorized users to perform privileged operations.",
      examples: [
        {
          name: "Missing OnlyOwner Modifier",
          vulnerableCode: `// VULNERABLE: Anyone can change owner
contract AdminContract {
    address public owner;
    
    constructor() {
        owner = msg.sender;
    }
    
    // ⚠️ No access control - anyone can call!
    function changeOwner(address _newOwner) public {
        owner = _newOwner;
    }
    
    function withdrawAll() public {
        // ⚠️ Anyone can drain contract!
        payable(msg.sender).transfer(address(this).balance);
    }
}`,
          fixedCode: `// FIXED: Proper access control
contract AdminContract {
    address public owner;
    
    constructor() {
        owner = msg.sender;
    }
    
    // ✅ Only owner can execute
    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }
    
    // ✅ Protected with onlyOwner
    function changeOwner(address _newOwner) public onlyOwner {
        owner = _newOwner;
    }
    
    // ✅ Protected with onlyOwner
    function withdrawAll() public onlyOwner {
        payable(owner).transfer(address(this).balance);
    }
}`,
          explanation: "Always implement proper access control using modifiers for sensitive functions. Consider using OpenZeppelin's Ownable contract."
        },
        {
          name: "Incorrect Ownership Transfer",
          vulnerableCode: `// VULNERABLE: Ownership transfer can be hijacked
function transferOwnership(address newOwner) public {
    // ⚠️ Missing check for zero address
    owner = newOwner;
}`,
          fixedCode: `// FIXED: Safe ownership transfer
function transferOwnership(address newOwner) public onlyOwner {
    require(newOwner != address(0), "Zero address");
    require(newOwner != owner, "Already owner");
    
    emit OwnershipTransferred(owner, newOwner);
    owner = newOwner;
}`,
          explanation: "Always validate new owner address and emit events for transparency."
        }
      ],
      severity: "High"
    },
    {
      id: "unchecked-calls",
      title: "Unchecked External Calls",
      description: "External calls can fail silently, leading to loss of funds or stuck transactions.",
      examples: [
        {
          name: "Unchecked Send/Transfer",
          vulnerableCode: `// VULNERABLE: Call failure not handled
function payWinner(address winner) public {
    // ⚠️ If winner is a contract without receive/fallback, this fails silently
    winner.transfer(prizeAmount);
    
    // State changes continue even if transfer failed
    prizeAmount = 0;
    emit PrizePaid(winner);
}`,
          fixedCode: `// FIXED: Proper call handling
function payWinner(address winner) public {
    // ✅ Check return value
    (bool success, ) = winner.call{value: prizeAmount}("");
    require(success, "Transfer failed");
    
    // ✅ Only update state if call succeeded
    prizeAmount = 0;
    emit PrizePaid(winner);
}

// OR using withdrawal pattern
mapping(address => uint) public pendingWithdrawals;

function withdrawPrize() public {
    uint amount = pendingWithdrawals[msg.sender];
    require(amount > 0, "Nothing to withdraw");
    
    pendingWithdrawals[msg.sender] = 0;
    
    (bool success, ) = msg.sender.call{value: amount}("");
    require(success, "Transfer failed");
}`,
          explanation: "Always check return values of external calls or use withdrawal pattern to prevent funds from being locked."
        }
      ],
      severity: "Medium"
    },
    {
      id: "front-running",
      title: "Front-Running",
      description: "Miners or users can see pending transactions and insert their own to profit from known outcomes.",
      examples: [
        {
          name: "Predictable Randomness",
          vulnerableCode: `// VULNERABLE: Predictable random number
function guessNumber(uint guess) public payable {
    require(msg.value == 1 ether, "Need 1 ETH");
    
    // ⚠️ Miner can manipulate blockhash
    uint random = uint(blockhash(block.number - 1)) % 100;
    
    if (guess == random) {
        // Miner can front-run this
        payable(msg.sender).transfer(100 ether);
    }
}`,
          fixedCode: `// FIXED: Using commit-reveal scheme
contract FairGame {
    struct Commit {
        bytes32 commitment;
        uint256 number;
        bool revealed;
    }
    
    mapping(address => Commit) public commits;
    
    // Phase 1: Commit to number (hidden)
    function commitGuess(bytes32 hashedGuess) public payable {
        require(msg.value == 1 ether, "Need 1 ETH");
        commits[msg.sender] = Commit(hashedGuess, 0, false);
    }
    
    // Phase 2: Reveal actual number
    function revealGuess(uint256 number, bytes32 secret) public {
        Commit storage commit = commits[msg.sender];
        
        // Verify commitment matches
        require(commit.commitment == keccak256(abi.encodePacked(number, secret)));
        require(!commit.revealed, "Already revealed");
        
        commit.number = number;
        commit.revealed = true;
        
        // Generate random using revealed numbers
        uint random = uint(keccak256(abi.encodePacked(
            number,
            blockhash(block.number - 1),
            secret
        ))) % 100;
        
        if (number == random) {
            payable(msg.sender).transfer(100 ether);
        }
    }
}`,
          explanation: "Commit-reveal schemes prevent front-running by hiding decisions until it's too late for miners to manipulate."
        }
      ],
      severity: "Medium"
    },
    {
      id: "gas-limitations",
      title: "Gas Limitations & DoS",
      description: "Operations that consume too much gas can make functions unusable or vulnerable to DOS attacks.",
      examples: [
        {
          name: "Unbounded Loops",
          vulnerableCode: `// VULNERABLE: Gas limit can be exceeded
contract Airdrop {
    address[] public recipients;
    
    function distribute() public {
        // ⚠️ Loop may run out of gas with many recipients
        for(uint i = 0; i < recipients.length; i++) {
            payable(recipients[i]).transfer(0.1 ether);
        }
    }
    
    function addRecipient(address recipient) public {
        recipients.push(recipient);
    }
}`,
          fixedCode: `// FIXED: Withdrawal pattern with pagination
contract SafeAirdrop {
    mapping(address => uint) public pendingClaims;
    address[] public recipients;
    
    function claim() public {
        uint amount = pendingClaims[msg.sender];
        require(amount > 0, "Nothing to claim");
        
        pendingClaims[msg.sender] = 0;
        payable(msg.sender).transfer(amount);
    }
    
    // Process in batches to avoid gas limits
    function distributeBatch(uint start, uint end) public {
        require(end <= recipients.length, "End out of bounds");
        
        for(uint i = start; i < end; i++) {
            pendingClaims[recipients[i]] += 0.1 ether;
        }
    }
    
    // OR: Let users withdraw individually
    function registerForAirdrop() public {
        pendingClaims[msg.sender] += 0.1 ether;
    }
}`,
          explanation: "Avoid unbounded loops that process many items. Use withdrawal patterns or batch processing instead."
        },
        {
          name: "Gas Griefing Attack",
          vulnerableCode: `// VULNERABLE: Gas griefing possible
function processArray(uint[] memory data) public {
    for(uint i = 0; i < data.length; i++) {
        // ⚠️ External call in loop - attacker can make it fail
        (bool success, ) = someContract.call(
            abi.encodeWithSignature("process(uint256)", data[i])
        );
        require(success, "Call failed");
    }
}`,
          fixedCode: `// FIXED: Handle failures gracefully
function processArray(uint[] memory data) public {
    uint successfulCalls = 0;
    
    for(uint i = 0; i < data.length; i++) {
        (bool success, ) = someContract.call(
            abi.encodeWithSignature("process(uint256)", data[i])
        );
        
        if (success) {
            successfulCalls++;
            emit Processed(data[i]);
        } else {
            emit Failed(data[i]);
            // Continue instead of reverting
        }
    }
    
    require(successfulCalls > 0, "All calls failed");
}`,
          explanation: "Don't require every external call to succeed in a loop. Continue processing other items instead of reverting the whole transaction."
        }
      ],
      severity: "Medium"
    },
    {
      id: "timestamp",
      title: "Timestamp Dependence",
      description: "Using block.timestamp for critical logic can be manipulated by miners within limits.",
      examples: [
        {
          name: "Timed Function Access",
          vulnerableCode: `// VULNERABLE: Miner can influence timestamp
function claimBonus() public {
    // ⚠️ Miner can adjust timestamp by ±15 seconds
    require(block.timestamp >= unlockTime, "Not unlocked yet");
    
    // Claim logic...
    claimed[msg.sender] = true;
}`,
          fixedCode: `// FIXED: Use block.number for time-based logic
uint public constant BLOCKS_PER_DAY = 5760; // ~15s per block

function claimBonus() public {
    // ✅ Use block numbers which miners cannot manipulate
    require(block.number >= unlockBlock, "Not unlocked yet");
    
    claimed[msg.sender] = true;
}

// OR: Accept some manipulation
function claimBonus() public {
    // Allow for miner manipulation
    require(
        block.timestamp >= unlockTime && 
        block.timestamp <= unlockTime + 1 days,
        "Invalid time"
    );
    
    claimed[msg.sender] = true;
}`,
          explanation: "Miners can manipulate timestamp within a small range. Use block.number for critical timing or add tolerance for manipulation."
        }
      ],
      severity: "Low"
    }
  ];

  const handleViewExamples = (categoryId) => {
    if (expandedCategory === categoryId) {
      setExpandedCategory(null);
      setSelectedExample(null);
    } else {
      setExpandedCategory(categoryId);
      setSelectedExample(0); // Select first example by default
    }
  };

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code)
      .then(() => {
        // Show temporary success message
        const btn = document.activeElement;
        const originalText = btn.textContent;
        btn.textContent = "✓ Copied!";
        btn.style.backgroundColor = "#10b981";
        
        setTimeout(() => {
          btn.textContent = originalText;
          btn.style.backgroundColor = "";
        }, 2000);
      })
      .catch(err => {
        console.error('Failed to copy:', err);
      });
  };

  const handleLoadVulnerableCode = (vulnerableCode) => {
    // This would typically update the main code editor
    // For now, we'll show an alert and copy to clipboard
    navigator.clipboard.writeText(vulnerableCode)
      .then(() => {
        alert("Vulnerable code copied to clipboard! Paste it in the analyzer to test.");
      });
  };

  return (
    <div className="security-guide">
      <div className="guide-header">
        <h2>Smart Contract Security Guide</h2>
        <p className="guide-subtitle">Interactive examples of common vulnerabilities and their fixes</p>
      </div>
      
      <div className="guide-content">
        <div className="intro-section">
          <div className="intro-card">
            <h3>How to Use This Guide</h3>
            <p>Click "View Code Examples" on any vulnerability card to see actual vulnerable code and fixed versions. You can copy the vulnerable code and test it in the analyzer!</p>
            <div className="usage-tips">
              <h4>💡 Quick Tips:</h4>
              <ul>
                <li>Click "Load Vulnerable Code" to copy examples to analyzer</li>
                <li>Use "Copy Code" buttons to save examples</li>
                <li>Test fixed code in the analyzer to verify security</li>
              </ul>
            </div>
          </div>
          
          <div className="intro-card">
            <h3>Security Testing Checklist</h3>
            <ul>
              <li>✓ Test all edge cases and boundary conditions</li>
              <li>✓ Use static analysis tools like Slither</li>
              <li>✓ Conduct fuzz testing with Echidna</li>
              <li>✓ Perform manual security review</li>
              <li>✓ Get professional audit for mainnet contracts</li>
            </ul>
            <div className="audit-note">
              <strong>Note:</strong> Automated tools catch ~70% of issues. Always conduct manual review.
            </div>
          </div>
        </div>
        
        <div className="categories-grid">
          {securityCategories.map((category) => (
            <div key={category.id} className="category-card">
              <div className="category-header">
                <h3>{category.title}</h3>
                <span className={`severity-badge severity-${category.severity.toLowerCase()}`}>
                  {category.severity}
                </span>
              </div>
              
              <p className="category-description">{category.description}</p>
              
              <div className="prevention-section">
                <h4>Prevention Strategies:</h4>
                <ul>
                  <li>Use established patterns (Checks-Effects-Interactions)</li>
                  <li>Implement proper access controls</li>
                  <li>Validate all inputs and assumptions</li>
                  <li>Use battle-tested libraries (OpenZeppelin)</li>
                </ul>
              </div>
              
              <div className="category-footer">
                <button 
                  className="view-examples"
                  onClick={() => handleViewExamples(category.id)}
                >
                  {expandedCategory === category.id ? "Hide Examples" : "View Code Examples"}
                </button>
                <button className="learn-more">Learn More</button>
              </div>
              
              {/* Expanded Code Examples Section */}
              {expandedCategory === category.id && (
                <div className="code-examples-section">
                  <div className="examples-header">
                    <h4>Code Examples</h4>
                    <div className="example-nav">
                      {category.examples.map((_, index) => (
                        <button
                          key={index}
                          className={`example-nav-btn ${selectedExample === index ? 'active' : ''}`}
                          onClick={() => setSelectedExample(index)}
                        >
                          Ex {index + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  {selectedExample !== null && category.examples[selectedExample] && (
                    <div className="example-content">
                      <h5>{category.examples[selectedExample].name}</h5>
                      <p className="example-explanation">
                        {category.examples[selectedExample].explanation}
                      </p>
                      
                      <div className="code-comparison">
                        <div className="code-panel vulnerable">
                          <div className="code-header">
                            <span className="code-label">⚠️ Vulnerable Code</span>
                            <div className="code-actions">
                              <button 
                                className="copy-btn"
                                onClick={() => handleCopyCode(category.examples[selectedExample].vulnerableCode)}
                              >
                                Copy Code
                              </button>
                              <button 
                                className="load-btn"
                                onClick={() => handleLoadVulnerableCode(category.examples[selectedExample].vulnerableCode)}
                              >
                                Load to Analyzer
                              </button>
                            </div>
                          </div>
                          <pre className="code-block">
                            <code>{category.examples[selectedExample].vulnerableCode}</code>
                          </pre>
                        </div>
                        
                        <div className="code-panel fixed">
                          <div className="code-header">
                            <span className="code-label">✅ Fixed Code</span>
                            <button 
                              className="copy-btn"
                              onClick={() => handleCopyCode(category.examples[selectedExample].fixedCode)}
                            >
                              Copy Code
                            </button>
                          </div>
                          <pre className="code-block">
                            <code>{category.examples[selectedExample].fixedCode}</code>
                          </pre>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
        
        <div className="resources-section">
          <h3>Practice Vulnerable Contracts</h3>
          <div className="resources-grid">
            <div className="resource-card">
              <div className="resource-icon">🎯</div>
              <h4>Reentrancy Practice</h4>
              <p>Try to exploit a vulnerable bank contract and then fix it using different patterns.</p>
              <button 
                className="resource-link"
                onClick={() => {
                  const reentrancyCode = `pragma solidity ^0.8.0;

// VULNERABLE BANK CONTRACT - Try to exploit!
contract VulnerableBank {
    mapping(address => uint) public balances;
    
    function deposit() public payable {
        balances[msg.sender] += msg.value;
    }
    
    function withdraw() public {
        uint bal = balances[msg.sender];
        require(bal > 0);
        
        (bool success, ) = msg.sender.call{value: bal}("");
        require(success);
        
        balances[msg.sender] = 0;
    }
    
    function getBalance() public view returns (uint) {
        return address(this).balance;
    }
}`;
                  handleLoadVulnerableCode(reentrancyCode);
                }}
              >
                Load Practice Contract →
              </button>
            </div>
            
            <div className="resource-card">
              <div className="resource-icon">🔐</div>
              <h4>Access Control Challenge</h4>
              <p>Find and fix multiple access control issues in a multi-signature wallet contract.</p>
              <button 
                className="resource-link"
                onClick={() => {
                  const accessControlCode = `pragma solidity ^0.8.0;

// VULNERABLE MULTISIG WALLET
contract MultiSigWallet {
    address[] public owners;
    uint public required;
    
    constructor(address[] memory _owners, uint _required) {
        owners = _owners;
        required = _required;
    }
    
    // Multiple vulnerabilities here!
    function addOwner(address newOwner) public {
        owners.push(newOwner);
    }
    
    function executeTransaction(address to, uint value) public {
        // Can you spot all the issues?
        payable(to).transfer(value);
    }
}`;
                  handleLoadVulnerableCode(accessControlCode);
                }}
              >
                Load Practice Contract →
              </button>
            </div>
            
            <div className="resource-card">
              <div className="resource-icon">⚡</div>
              <h4>Gas Optimization Test</h4>
              <p>Optimize a gas-intensive NFT minting contract with multiple vulnerabilities.</p>
              <button 
                className="resource-link"
                onClick={() => {
                  const gasOptimizationCode = `pragma solidity ^0.8.0;

// GAS-INEFFICIENT NFT CONTRACT
contract GasHeavyNFT {
    struct Token {
        address owner;
        string metadata;
    }
    
    Token[] public tokens;
    mapping(address => uint[]) public ownerTokens;
    
    // Very gas-inefficient minting
    function mint(string memory metadata) public {
        tokens.push(Token(msg.sender, metadata));
        ownerTokens[msg.sender].push(tokens.length - 1);
        
        // Gas-intensive loop
        for(uint i = 0; i < tokens.length; i++) {
            // Some expensive operation
        }
    }
}`;
                  handleLoadVulnerableCode(gasOptimizationCode);
                }}
              >
                Load Practice Contract →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SecurityGuide;