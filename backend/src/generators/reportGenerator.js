// src/generators/reportGenerator.js
function generateReport(findings) {
  return {
    totalIssues: findings.length,
    issues: findings,
    generatedAt: new Date().toISOString(),
  };
}

module.exports = generateReport;
