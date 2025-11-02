"""
Transaction module for Ethereum-style blockchain

Implements transaction structure with:
- Sender and receiver addresses
- Amount transfer
- Gas fees and gas limit
- Nonce for transaction ordering
- Digital signatures
"""

import time
from typing import Optional
from .utils import calculate_hash, is_valid_address


class Transaction:
    """
    Represents an Ethereum-style transaction.

    Attributes:
        sender (str): Sender's Ethereum address (0x...)
        receiver (str): Receiver's Ethereum address
        amount (float): Amount to transfer (in ETH)
        gas_price (float): Price per unit of gas (in Gwei)
        gas_limit (int): Maximum gas units for transaction
        nonce (int): Transaction count from sender's account
        data (str): Optional transaction data (for smart contracts)
        timestamp (float): Unix timestamp when transaction was created
        signature (str): Digital signature of the transaction
        hash (str): Transaction hash (unique identifier)
    """

    def __init__(
        self,
        sender: str,
        receiver: str,
        amount: float,
        gas_price: float = 20.0,
        gas_limit: int = 21000,
        nonce: int = 0,
        data: str = "",
        signature: str = ""
    ):
        """
        Initialize a new transaction.

        Args:
            sender: Sender's Ethereum address
            receiver: Receiver's Ethereum address
            amount: Amount to transfer
            gas_price: Price per gas unit (default: 20 Gwei)
            gas_limit: Maximum gas to use (default: 21000 for simple transfer)
            nonce: Transaction sequence number
            data: Optional transaction data
            signature: Digital signature (will be set when signing)
        """
        # Validate addresses
        if sender != "0x0" and not is_valid_address(sender):
            raise ValueError(f"Invalid sender address: {sender}")
        if not is_valid_address(receiver):
            raise ValueError(f"Invalid receiver address: {receiver}")

        # Validate amounts
        if amount < 0:
            raise ValueError("Amount must be non-negative")
        if gas_price < 0:
            raise ValueError("Gas price must be non-negative")
        # Coinbase transactions (sender = "0x0") can have 0 gas limit
        if sender != "0x0" and gas_limit < 21000:
            raise ValueError("Gas limit must be at least 21000")

        self.sender = sender
        self.receiver = receiver
        self.amount = amount
        self.gas_price = gas_price
        self.gas_limit = gas_limit
        self.nonce = nonce
        self.data = data
        self.timestamp = time.time()
        self.signature = signature
        self.hash = self.calculate_hash()

    def calculate_hash(self) -> str:
        """
        Calculate transaction hash.

        The hash serves as a unique identifier for the transaction
        and is used for verification and reference.

        Returns:
            str: Transaction hash
        """
        return calculate_hash(
            self.sender,
            self.receiver,
            self.amount,
            self.gas_price,
            self.gas_limit,
            self.nonce,
            self.data,
            self.timestamp
        )

    def calculate_fee(self) -> float:
        """
        Calculate total transaction fee.

        Fee = gas_limit * gas_price

        Returns:
            float: Transaction fee in Gwei
        """
        return self.gas_limit * self.gas_price

    def total_cost(self) -> float:
        """
        Calculate total cost including amount and fees.

        Returns:
            float: Total cost (amount + fees)
        """
        return self.amount + (self.calculate_fee() / 1e9)  # Convert Gwei to ETH

    def sign(self, private_key: str) -> None:
        """
        Sign the transaction with a private key.

        In a real implementation, this would use ECDSA cryptography.
        This is a simplified version for educational purposes.

        Args:
            private_key: Private key for signing
        """
        message = self.hash
        self.signature = calculate_hash(message, private_key)

    def verify_signature(self, public_key: str) -> bool:
        """
        Verify transaction signature.

        Args:
            public_key: Public key to verify against

        Returns:
            bool: True if signature is valid
        """
        if not self.signature:
            return False

        expected_sig = calculate_hash(self.hash, public_key)
        return self.signature == expected_sig

    def is_valid(self) -> bool:
        """
        Check if transaction is valid.

        Validates:
        - Hash integrity
        - Non-negative amounts
        - Valid addresses
        - Signature presence

        Returns:
            bool: True if transaction is valid
        """
        # Verify hash
        if self.hash != self.calculate_hash():
            return False

        # Check amounts
        if self.amount < 0 or self.gas_price < 0:
            return False

        # Check addresses
        if self.sender != "0x0" and not is_valid_address(self.sender):
            return False
        if not is_valid_address(self.receiver):
            return False

        # Signature check (skip for coinbase transactions)
        if self.sender != "0x0" and not self.signature:
            return False

        return True

    def to_dict(self) -> dict:
        """
        Convert transaction to dictionary.

        Returns:
            dict: Transaction data as dictionary
        """
        return {
            'sender': self.sender,
            'receiver': self.receiver,
            'amount': self.amount,
            'gas_price': self.gas_price,
            'gas_limit': self.gas_limit,
            'nonce': self.nonce,
            'data': self.data,
            'timestamp': self.timestamp,
            'signature': self.signature,
            'hash': self.hash,
            'fee': self.calculate_fee(),
            'total_cost': self.total_cost()
        }

    def __str__(self) -> str:
        """String representation of transaction."""
        return (
            f"Transaction({self.sender[:10]}... -> {self.receiver[:10]}..., "
            f"amount={self.amount} ETH, fee={self.calculate_fee()} Gwei)"
        )

    def __repr__(self) -> str:
        """Detailed representation of transaction."""
        return f"Transaction(hash={self.hash[:16]}...)"


class CoinbaseTransaction(Transaction):
    """
    Special transaction for block rewards (mining reward).

    Coinbase transactions have no sender (sender = "0x0") and
    represent newly minted cryptocurrency as a reward for mining.
    """

    def __init__(
        self,
        receiver: str,
        amount: float,
        block_height: int = 0
    ):
        """
        Initialize a coinbase transaction.

        Args:
            receiver: Miner's address
            amount: Block reward amount
            block_height: Height of the block in the chain
        """
        super().__init__(
            sender="0x0",  # No sender for coinbase
            receiver=receiver,
            amount=amount,
            gas_price=0.0,
            gas_limit=0,
            nonce=block_height,
            data=f"Block reward for block {block_height}"
        )

    def is_coinbase(self) -> bool:
        """Check if this is a coinbase transaction."""
        return self.sender == "0x0"
