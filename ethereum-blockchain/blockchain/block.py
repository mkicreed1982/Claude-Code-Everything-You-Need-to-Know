"""
Block module for Ethereum-style blockchain

Implements block structure with:
- Block header (previous hash, timestamp, nonce, difficulty)
- Transaction list with Merkle tree
- Proof of Work mining
- Block validation
"""

import time
from typing import List, Optional
from .transaction import Transaction
from .utils import calculate_hash, merkle_root


class Block:
    """
    Represents a block in the blockchain.

    Attributes:
        index (int): Position in the blockchain
        timestamp (float): Block creation time
        transactions (List[Transaction]): List of transactions in block
        previous_hash (str): Hash of previous block
        nonce (int): Proof of Work nonce
        difficulty (int): Mining difficulty (number of leading zeros)
        merkle_root (str): Merkle root of all transactions
        hash (str): Block hash
    """

    def __init__(
        self,
        index: int,
        transactions: List[Transaction],
        previous_hash: str,
        difficulty: int = 4,
        timestamp: Optional[float] = None,
        nonce: int = 0
    ):
        """
        Initialize a new block.

        Args:
            index: Block number in chain
            transactions: List of transactions to include
            previous_hash: Hash of the previous block
            difficulty: Mining difficulty (default: 4)
            timestamp: Block creation time (default: current time)
            nonce: Proof of Work nonce (default: 0)
        """
        self.index = index
        self.timestamp = timestamp or time.time()
        self.transactions = transactions
        self.previous_hash = previous_hash
        self.nonce = nonce
        self.difficulty = difficulty
        self.merkle_root = merkle_root(transactions)
        self.hash = self.calculate_hash()

    def calculate_hash(self) -> str:
        """
        Calculate block hash.

        The hash includes all block data and is used for:
        - Linking blocks in the chain
        - Proof of Work validation
        - Block integrity verification

        Returns:
            str: Block hash
        """
        return calculate_hash(
            self.index,
            self.timestamp,
            self.merkle_root,
            self.previous_hash,
            self.nonce,
            self.difficulty
        )

    def mine_block(self) -> None:
        """
        Mine the block using Proof of Work.

        Proof of Work requires finding a nonce such that the block hash
        starts with a certain number of zeros (determined by difficulty).

        The difficulty increases exponentially:
        - Difficulty 1: ~16 attempts
        - Difficulty 4: ~65,536 attempts
        - Difficulty 5: ~1,048,576 attempts

        This process:
        1. Calculates block hash
        2. Checks if hash meets difficulty requirement
        3. If not, increments nonce and tries again
        4. Repeats until valid hash is found
        """
        target = "0" * self.difficulty
        print(f"Mining block {self.index} with difficulty {self.difficulty}...")
        start_time = time.time()
        attempts = 0

        while not self.hash.startswith(target):
            self.nonce += 1
            self.hash = self.calculate_hash()
            attempts += 1

            # Progress indicator every 100,000 attempts
            if attempts % 100000 == 0:
                print(f"  Attempts: {attempts:,}, Current hash: {self.hash[:20]}...")

        elapsed_time = time.time() - start_time
        print(f"Block mined! Hash: {self.hash}")
        print(f"  Nonce: {self.nonce:,}")
        print(f"  Attempts: {attempts:,}")
        print(f"  Time: {elapsed_time:.2f} seconds")
        print(f"  Hash rate: {attempts/elapsed_time:.0f} H/s\n")

    def is_valid(self, previous_hash: str) -> bool:
        """
        Validate block integrity.

        Checks:
        1. Hash is correctly calculated
        2. Meets Proof of Work difficulty requirement
        3. Links to correct previous block
        4. All transactions are valid
        5. Merkle root is correct

        Args:
            previous_hash: Expected previous block hash

        Returns:
            bool: True if block is valid
        """
        # Check if hash is correctly calculated
        if self.hash != self.calculate_hash():
            print(f"Invalid hash for block {self.index}")
            return False

        # Check Proof of Work
        target = "0" * self.difficulty
        if not self.hash.startswith(target):
            print(f"Block {self.index} doesn't meet PoW difficulty")
            return False

        # Check link to previous block
        if self.previous_hash != previous_hash:
            print(f"Invalid previous_hash for block {self.index}")
            return False

        # Validate all transactions
        for tx in self.transactions:
            if not tx.is_valid():
                print(f"Invalid transaction in block {self.index}: {tx.hash}")
                return False

        # Verify Merkle root
        if self.merkle_root != merkle_root(self.transactions):
            print(f"Invalid Merkle root for block {self.index}")
            return False

        return True

    def add_transaction(self, transaction: Transaction) -> bool:
        """
        Add a transaction to the block.

        Args:
            transaction: Transaction to add

        Returns:
            bool: True if transaction was added successfully
        """
        if not transaction.is_valid():
            return False

        self.transactions.append(transaction)
        self.merkle_root = merkle_root(self.transactions)
        self.hash = self.calculate_hash()
        return True

    def get_transaction(self, tx_hash: str) -> Optional[Transaction]:
        """
        Find a transaction by its hash.

        Args:
            tx_hash: Transaction hash to search for

        Returns:
            Transaction if found, None otherwise
        """
        for tx in self.transactions:
            if tx.hash == tx_hash:
                return tx
        return None

    def total_fees(self) -> float:
        """
        Calculate total transaction fees in block.

        Returns:
            float: Total fees in Gwei
        """
        return sum(tx.calculate_fee() for tx in self.transactions)

    def total_amount(self) -> float:
        """
        Calculate total amount transferred in block.

        Returns:
            float: Total amount in ETH
        """
        return sum(tx.amount for tx in self.transactions)

    def to_dict(self) -> dict:
        """
        Convert block to dictionary.

        Returns:
            dict: Block data as dictionary
        """
        return {
            'index': self.index,
            'timestamp': self.timestamp,
            'transactions': [tx.to_dict() for tx in self.transactions],
            'previous_hash': self.previous_hash,
            'nonce': self.nonce,
            'difficulty': self.difficulty,
            'merkle_root': self.merkle_root,
            'hash': self.hash,
            'transaction_count': len(self.transactions),
            'total_fees': self.total_fees(),
            'total_amount': self.total_amount()
        }

    def __str__(self) -> str:
        """String representation of block."""
        return (
            f"Block #{self.index} "
            f"[{len(self.transactions)} txs, "
            f"hash: {self.hash[:16]}...]"
        )

    def __repr__(self) -> str:
        """Detailed representation of block."""
        return f"Block(index={self.index}, hash={self.hash[:16]}...)"


def create_genesis_block(difficulty: int = 4) -> Block:
    """
    Create the first block in the blockchain (genesis block).

    The genesis block is special:
    - Has index 0
    - Has no previous hash (uses "0")
    - Contains no transactions or a single coinbase transaction
    - Serves as the foundation for the entire chain

    Args:
        difficulty: Mining difficulty for the genesis block

    Returns:
        Block: The genesis block
    """
    genesis_block = Block(
        index=0,
        transactions=[],
        previous_hash="0",
        difficulty=difficulty,
        timestamp=time.time()
    )
    genesis_block.mine_block()
    return genesis_block
