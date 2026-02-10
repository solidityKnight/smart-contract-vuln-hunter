// Educational content for blockchain security best practices

module.exports = [
  {
    id: "reentrancy",
    title: "Reentrancy Attack",
    description:
      "Occurs when a contract calls an external contract before updating its own state.",
    vulnerableExample: `
function withdraw(uint amount) public {
  msg.sender.call{value: amount}("");
  balances[msg.sender] -= amount;
}
`,
    safeExample: `
function withdraw(uint amount) public {
  balances[msg.sender] -= amount;
  msg.sender.call{value: amount}("");
}
`,
    bestPractice:
      "Always follow Checks-Effects-Interactions pattern or use ReentrancyGuard.",
  },
  {
    id: "overflow",
    title: "Integer Overflow / Underflow",
    description:
      "Arithmetic operations exceeding the maximum value of a variable.",
    vulnerableExample: `
uint8 x = 255;
x = x + 1;
`,
    safeExample: `
pragma solidity ^0.8.0;
uint8 x = 255;
x = x + 1; // auto-reverts
`,
    bestPractice:
      "Use Solidity >= 0.8.0 or SafeMath for older versions.",
  },
  {
    id: "access-control",
    title: "Missing Access Control",
    description:
      "Sensitive functions can be executed by anyone.",
    vulnerableExample: `
function emergencyWithdraw() public {
  selfdestruct(payable(msg.sender));
}
`,
    safeExample: `
function emergencyWithdraw() public onlyOwner {
  selfdestruct(payable(owner));
}
`,
    bestPractice:
      "Restrict sensitive functions using modifiers like onlyOwner or roles.",
  },
];
