// src/analyzers/staticAnalyzer.js
const rules = require("../rules");
const { parseSolidity } = require("../parsers/solidityParser");

function staticAnalyzer(sourceCode) {
  const parsed = parseSolidity(sourceCode);
  let results = [];

  rules.forEach((rule) => {
    const findings = rule(parsed);
    results = results.concat(findings);
  });

  return results;
}

module.exports = staticAnalyzer;
