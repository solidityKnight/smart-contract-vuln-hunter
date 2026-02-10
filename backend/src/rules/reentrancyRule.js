// src/rules/reentrancyRule.js
module.exports = function reentrancyRule(parsed) {
  const findings = [];
  const code = parsed.source;

  const externalCall = /(call\s*\{|call\s*\(|send\s*\(|transfer\s*\()/;
  const stateUpdate = /\w+\s*(\[[^\]]*\])?\s*=/;

  const functions = code.match(/function\s+\w+\s*\([^)]*\)[^{]*\{[\s\S]*?\}/g) || [];

  functions.forEach((fn) => {
    const callIndex = fn.search(externalCall);
    const stateIndex = fn.search(stateUpdate);

    if (callIndex !== -1 && stateIndex !== -1 && callIndex < stateIndex) {
      findings.push({
        type: "Reentrancy",
        severity: "High",
        description: "External call before state update (CEI violation)",
      });
    }
  });

  return findings;
};
