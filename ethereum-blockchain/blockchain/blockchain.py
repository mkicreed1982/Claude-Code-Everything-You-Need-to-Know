"""
Blockchain module - Main blockchain implementation

Implements:
- Chain management and validation
- Transaction pool (mempool)
- Account balance tracking
- Block mining with rewards
- Chain consensus and validation
"""

from typing import List, Optional, Dict
from .block import Block, create_genesis_block
from .transaction import Transaction, CoinbaseTransaction


class Blockchain:
    """
    Main blockchain class implementing Ethereum-style blockchain.

    Attributes:
        chain (List[Block]): The blockchain (list of blocks)
        difficulty (int): Mining difficulty
        pending_transactions (List[Transaction]): Mempool of pending transactions
        mining_reward (float): Block reward in ETH
        accounts (Dict[str, float]): Account balances (address -> balance)
    """

    def __init__(self, difficulty: int = 4, mining_reward: float = 2.0):
        """
        Initialize a new blockchain.

        Args:
            difficulty: Mining difficulty (default: 4)
            mining_reward: Block reward for miners (default: 2.0 ETH)
        """
        self.chain: List[Block] = []
        self.difficulty = difficulty
        self.pending_transactions: List[Transaction] = []
        self.mining_reward = mining_reward
        self.accounts: Dict[str, float] = {}

        # Create genesis block
        print("Creating genesis block...")
        genesis = create_genesis_block(difficulty)
        self.chain.append(genesis)
        print(f"Genesis block created: {genesis.hash}\n")

    def get_latest_block(self) -> Block:
        """
        Get the most recent block in the chain.

        Returns:
            Block: Latest block
        """
        return self.chain[-1]

    def add_transaction(self, transaction: Transaction) -> bool:
        """
        Add a transaction to the pending transactions pool.

        Validates:
        1. Transaction is valid
        2. Sender has sufficient balance
        3. Nonce is correct

        Args:
            transaction: Transaction to add

        Returns:
            bool: True if transaction was added successfully
        """
        # Validate transaction
        if not transaction.is_valid():
            print(f"Invalid transaction: {transaction.hash}")
            return False

        # Skip balance check for coinbase transactions
        if transaction.sender == "0x0":
            self.pending_transactions.append(transaction)
            return True

        # Check sender balance
        sender_balance = self.get_balance(transaction.sender)
        required_balance = transaction.total_cost()

        if sender_balance < required_balance:
            print(f"Insufficient balance. Required: {required_balance}, Available: {sender_balance}")
            return False

        # Add to pending transactions
        self.pending_transactions.append(transaction)
        print(f"Transaction added to mempool: {transaction.hash[:16]}...")
        return True

    def mine_pending_transactions(self, miner_address: str) -> bool:
        """
        Mine a new block with pending transactions.

        Process:
        1. Create coinbase transaction (mining reward)
        2. Add pending transactions to block
        3. Mine the block (Proof of Work)
        4. Add block to chain
        5. Update account balances
        6. Clear pending transactions

        Args:
            miner_address: Address to receive mining reward

        Returns:
            bool: True if block was mined successfully
        """
        # Create coinbase transaction (mining reward)
        block_height = len(self.chain)
        coinbase = CoinbaseTransaction(
            receiver=miner_address,
            amount=self.mining_reward,
            block_height=block_height
        )

        # Create new block with coinbase + pending transactions
        # Empty blocks (just coinbase) are allowed
        transactions = [coinbase] + self.pending_transactions
        new_block = Block(
            index=block_height,
            transactions=transactions,
            previous_hash=self.get_latest_block().hash,
            difficulty=self.difficulty
        )

        # Mine the block
        new_block.mine_block()

        # Add to chain if valid
        if self.is_valid_new_block(new_block, self.get_latest_block()):
            self.chain.append(new_block)

            # Update account balances
            self._update_balances(new_block)

            # Clear pending transactions
            self.pending_transactions = []

            print(f"Block {new_block.index} added to blockchain\n")
            return True
        else:
            print("Failed to add block - validation failed")
            return False

    def _update_balances(self, block: Block) -> None:
        """
        Update account balances based on block transactions.

        Args:
            block: Block containing transactions to process
        """
        for tx in block.transactions:
            # Credit receiver
            if tx.receiver not in self.accounts:
                self.accounts[tx.receiver] = 0.0
            self.accounts[tx.receiver] += tx.amount

            # Debit sender (skip for coinbase)
            if tx.sender != "0x0":
                if tx.sender not in self.accounts:
                    self.accounts[tx.sender] = 0.0
                self.accounts[tx.sender] -= tx.total_cost()

    def get_balance(self, address: str) -> float:
        """
        Get account balance.

        Calculates balance by processing all transactions in the blockchain.

        Args:
            address: Account address

        Returns:
            float: Account balance in ETH
        """
        if address in self.accounts:
            return self.accounts[address]

        # If not in cache, recalculate from blockchain
        balance = 0.0
        for block in self.chain:
            for tx in block.transactions:
                if tx.receiver == address:
                    balance += tx.amount
                if tx.sender == address:
                    balance -= tx.total_cost()

        self.accounts[address] = balance
        return balance

    def is_valid_new_block(self, new_block: Block, previous_block: Block) -> bool:
        """
        Validate a new block before adding to chain.

        Args:
            new_block: Block to validate
            previous_block: Previous block in chain

        Returns:
            bool: True if block is valid
        """
        return new_block.is_valid(previous_block.hash)

    def is_chain_valid(self) -> bool:
        """
        Validate entire blockchain.

        Checks:
        1. Genesis block is valid
        2. All blocks are properly linked
        3. All blocks meet PoW requirements
        4. All transactions are valid

        Returns:
            bool: True if entire chain is valid
        """
        # Check genesis block
        if len(self.chain) == 0:
            return False

        # Validate each block
        for i in range(1, len(self.chain)):
            current_block = self.chain[i]
            previous_block = self.chain[i - 1]

            if not current_block.is_valid(previous_block.hash):
                return False

        return True

    def get_transaction(self, tx_hash: str) -> Optional[Transaction]:
        """
        Find a transaction by its hash.

        Args:
            tx_hash: Transaction hash to search for

        Returns:
            Transaction if found, None otherwise
        """
        for block in self.chain:
            tx = block.get_transaction(tx_hash)
            if tx:
                return tx
        return None

    def get_transactions_by_address(self, address: str) -> List[Transaction]:
        """
        Get all transactions involving an address.

        Args:
            address: Account address

        Returns:
            List[Transaction]: List of transactions
        """
        transactions = []
        for block in self.chain:
            for tx in block.transactions:
                if tx.sender == address or tx.receiver == address:
                    transactions.append(tx)
        return transactions

    def get_chain_stats(self) -> dict:
        """
        Get blockchain statistics.

        Returns:
            dict: Statistics about the blockchain
        """
        total_transactions = sum(len(block.transactions) for block in self.chain)
        total_blocks = len(self.chain)
        total_volume = sum(block.total_amount() for block in self.chain)

        return {
            'total_blocks': total_blocks,
            'total_transactions': total_transactions,
            'total_volume': total_volume,
            'difficulty': self.difficulty,
            'mining_reward': self.mining_reward,
            'pending_transactions': len(self.pending_transactions),
            'active_accounts': len(self.accounts),
            'latest_block_hash': self.get_latest_block().hash
        }

    def adjust_difficulty(self) -> None:
        """
        Adjust mining difficulty based on block time.

        In a real blockchain, difficulty adjusts to maintain consistent block times.
        This is a simplified version for demonstration.
        """
        if len(self.chain) < 10:
            return

        # Calculate average block time for last 10 blocks
        recent_blocks = self.chain[-10:]
        time_diffs = []
        for i in range(1, len(recent_blocks)):
            time_diff = recent_blocks[i].timestamp - recent_blocks[i-1].timestamp
            time_diffs.append(time_diff)

        avg_time = sum(time_diffs) / len(time_diffs)
        target_time = 10.0  # Target 10 seconds per block

        # Adjust difficulty
        if avg_time < target_time * 0.8:
            self.difficulty += 1
            print(f"Difficulty increased to {self.difficulty}")
        elif avg_time > target_time * 1.2 and self.difficulty > 1:
            self.difficulty -= 1
            print(f"Difficulty decreased to {self.difficulty}")

    def to_dict(self) -> dict:
        """
        Convert blockchain to dictionary.

        Returns:
            dict: Blockchain data as dictionary
        """
        return {
            'chain': [block.to_dict() for block in self.chain],
            'difficulty': self.difficulty,
            'mining_reward': self.mining_reward,
            'pending_transactions': [tx.to_dict() for tx in self.pending_transactions],
            'stats': self.get_chain_stats()
        }

    def __len__(self) -> int:
        """Get blockchain length."""
        return len(self.chain)

    def __str__(self) -> str:
        """String representation of blockchain."""
        return f"Blockchain(blocks={len(self.chain)}, difficulty={self.difficulty})"
