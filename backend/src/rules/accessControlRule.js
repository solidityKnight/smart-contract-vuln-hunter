// src/rules/accessControlRule.js
module.exports = function accessControlRule(parsed) {
  const findings = [];
  const code = parsed.source;

  const sensitive =
    /function\s+\w+\s*\([^)]*\)\s*public[\s\S]*?(transfer|call|selfdestruct)/;

  const hasAuth =
    /onlyOwner|require\s*\(\s*msg\.sender\s*==/.test(code);

  if (sensitive.test(code) && !hasAuth) {
    findings.push({
      type: "Access Control",
      severity: "Critical",
      description: "Sensitive function lacks authorization checks",
    });
  }

  return findings;
};
