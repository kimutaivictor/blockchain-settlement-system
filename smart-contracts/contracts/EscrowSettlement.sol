// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract EscrowSettlement {
    
    // 1. Define the possible states of a transaction
    enum Status { PENDING, LOCKED, SETTLED, REFUNDED }

    // 2. This structure defines what data we save for every single deal
    struct Deal {
        address buyer;       // The wallet address putting up the money
        address seller;      // The wallet address receiving the money
        uint256 amount;      // How much money (in Wei/Ether) is locked
        Status status;       // The current status of the deal
        uint256 deadline;    // The timestamp when this deal expires
    }

    // 3. State variables (Data stored permanently on the blockchain)
    uint256 public dealCount; 
    mapping(uint256 => Deal) public deals; // Maps a Deal ID to its details

    // 4. Events (Broadcasts to the outside world so our backend tracker knows a button was clicked)
    event DealCreated(uint256 indexed dealId, address indexed buyer, address indexed seller, uint256 amount);
    event DealSettled(uint256 indexed dealId);
    event DealRefunded(uint256 indexed dealId);

    // 5. Function A: The Buyer locks funds inside the safebox
    function createDeal(address _seller, uint256 _duration) external payable {
        require(msg.value > 0, "You must deposit some funds to lock!");
        require(_seller != address(0) && _seller != msg.sender, "Invalid seller address");

        dealCount++;
        
        // Save the deal rules into the blockchain ledger
        deals[dealCount] = Deal({
            buyer: msg.sender,
            seller: _seller,
            amount: msg.value, // msg.value is the exact amount of native currency sent
            status: Status.LOCKED,
            deadline: block.timestamp + _duration // block.timestamp is the current time
        });

        // Broadcast the event
        emit DealCreated(dealCount, msg.sender, _seller, msg.value);
    }

    // 6. Function B: The Buyer confirms delivery and releases the funds to the Seller
    function completeSettlement(uint256 _dealId) external {
        Deal storage deal = deals[_dealId];

        require(msg.sender == deal.buyer, "Only the buyer can release the funds");
        require(deal.status == Status.LOCKED, "This deal is not active or already settled");

        // Change the status first to prevent malicious re-entry attacks
        deal.status = Status.SETTLED;

        // Pay out the seller
        (bool success, ) = payable(deal.seller).call{value: deal.amount}("");
        require(success, "Payment transfer failed");

        emit DealSettled(_dealId);
    }

    // 7. Function C: The Buyer gets a refund IF the deadline passes and the seller didn't deliver
    function claimRefund(uint256 _dealId) external {
        Deal storage deal = deals[_dealId];

        require(msg.sender == deal.buyer, "Only the buyer can claim a refund");
        require(deal.status == Status.LOCKED, "Deal cannot be refunded");
        require(block.timestamp >= deal.deadline, "The deadline has not passed yet!");

        deal.status = Status.REFUNDED;

        // Return money to the buyer
        (bool success, ) = payable(deal.buyer).call{value: deal.amount}("");
        require(success, "Refund transfer failed");

        emit DealRefunded(_dealId);
    }
}
