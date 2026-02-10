// src/rules/overflowRule.js
module.exports = function overflowRule(parsed) {
  const findings = [];
  const code = parsed.source;

  const versionMatch = code.match(/pragma solidity\s+\^?(\d+\.\d+\.\d+)/);
  if (!versionMatch) return findings;

  const version = parseFloat(versionMatch[1]);
  if (version >= 0.8) return findings;

  if (/[+\-*\/]=?\s*\w+/.test(code)) {
    findings.push({
      type: "Integer Overflow",
      severity: "High",
      description: "Arithmetic used in Solidity < 0.8.0 without SafeMath",
    });
  }

  return findings;
};
