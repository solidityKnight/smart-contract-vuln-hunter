// SPDX-License-Identifier: MIT
pragma solidity ^0.7.6;

/*
    ⚠️ INTENTIONALLY VULNERABLE CONTRACT
    This contract is ONLY for security testing & education.
*/

contract Vulnerable {
    mapping(address => uint256) public balances;
    address public owner;

    constructor() {
        owner = msg.sender;
    }

    // -----------------------------
    // Deposit Ether
    // -----------------------------
    function deposit() public payable {
        balances[msg.sender] += msg.value; // overflow possible (<0.8.0)
    }

    // -----------------------------
    // ❌ REENTRANCY VULNERABILITY
    // -----------------------------
    function withdraw(uint256 amount) public {
        require(balances[msg.sender] >= amount, "Insufficient balance");

        // External call BEFORE state update (CEI violation)
        (bool success, ) = msg.sender.call{value: amount}("");
        require(success, "Transfer failed");

        balances[msg.sender] -= amount;
    }

    // -----------------------------
    // ❌ ACCESS CONTROL VULNERABILITY
    // -----------------------------
    function emergencyWithdrawAll() public {
        // Anyone can drain the contract
        selfdestruct(payable(msg.sender));
    }

    // -----------------------------
    // Helper: get contract balance
    // -----------------------------
    function getBalance() public view returns (uint256) {
        return address(this).balance;
    }
}
