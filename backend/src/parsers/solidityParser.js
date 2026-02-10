// src/parsers/solidityParser.js
function parseSolidity(sourceCode) {
  return {
    source: sourceCode,
    lines: sourceCode.split("\n"),
  };
}

module.exports = { parseSolidity };
