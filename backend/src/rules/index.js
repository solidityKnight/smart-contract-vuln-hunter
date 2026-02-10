// src/rules/index.js
const reentrancyRule = require("./reentrancyRule");
const overflowRule = require("./overflowRule");
const accessControlRule = require("./accessControlRule");

module.exports = [
  reentrancyRule,
  overflowRule,
  accessControlRule,
];
