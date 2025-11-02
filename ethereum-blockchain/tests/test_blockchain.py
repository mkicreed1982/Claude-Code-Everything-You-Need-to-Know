"""
Tests for Blockchain class
"""

import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from blockchain.blockchain import Blockchain
from blockchain.wallet import Wallet


def test_blockchain_creation():
    """Test blockchain initialization."""
    print("Testing blockchain creation...")

    bc = Blockchain(difficulty=2, mining_reward=5.0)

    assert len(bc.chain) == 1  # Genesis block
    assert bc.difficulty == 2
    assert bc.mining_reward == 5.0
    assert bc.get_latest_block().index == 0
    print("✓ Blockchain creation test passed")


def test_add_transaction():
    """Test adding transactions."""
    print("Testing transaction addition...")

    bc = Blockchain(difficulty=2)
    wallet1 = Wallet()
    wallet2 = Wallet()

    # Give wallet1 some initial balance by mining
    bc.mine_pending_transactions(wallet1.address)

    # Create and add transaction
    tx = wallet1.create_transaction(
        receiver=wallet2.address,
        amount=1.0,
        blockchain=bc
    )

    assert tx is not None
    result = bc.add_transaction(tx)
    assert result == True
    assert len(bc.pending_transactions) == 1
    print("✓ Transaction addition test passed")


def test_mining():
    """Test block mining."""
    print("Testing block mining...")

    bc = Blockchain(difficulty=2)
    miner = Wallet()

    # Mine a block
    result = bc.mine_pending_transactions(miner.address)

    assert result == True
    assert len(bc.chain) == 2  # Genesis + new block
    assert bc.get_balance(miner.address) == bc.mining_reward
    print(f"✓ Mining test passed. Miner balance: {bc.get_balance(miner.address)} ETH")


def test_balance_tracking():
    """Test account balance tracking."""
    print("Testing balance tracking...")

    bc = Blockchain(difficulty=2)
    wallet1 = Wallet()
    wallet2 = Wallet()

    # Mine to give wallet1 balance
    bc.mine_pending_transactions(wallet1.address)
    initial_balance = bc.get_balance(wallet1.address)

    # Create transaction
    tx = wallet1.create_transaction(
        receiver=wallet2.address,
        amount=0.5,
        blockchain=bc
    )
    bc.add_transaction(tx)

    # Mine the transaction
    bc.mine_pending_transactions(wallet1.address)

    # Check balances
    wallet2_balance = bc.get_balance(wallet2.address)
    assert wallet2_balance == 0.5
    print(f"✓ Balance tracking test passed")
    print(f"  Wallet1: {bc.get_balance(wallet1.address)} ETH")
    print(f"  Wallet2: {wallet2_balance} ETH")


def test_chain_validation():
    """Test blockchain validation."""
    print("Testing chain validation...")

    bc = Blockchain(difficulty=2)
    wallet = Wallet()

    # Add some blocks
    bc.mine_pending_transactions(wallet.address)
    bc.mine_pending_transactions(wallet.address)

    # Validate chain
    assert bc.is_chain_valid() == True
    print("✓ Chain validation test passed")


def run_all_tests():
    """Run all blockchain tests."""
    print("\n" + "="*60)
    print("BLOCKCHAIN TESTS")
    print("="*60 + "\n")

    test_blockchain_creation()
    test_add_transaction()
    test_mining()
    test_balance_tracking()
    test_chain_validation()

    print("\n" + "="*60)
    print("ALL BLOCKCHAIN TESTS PASSED ✓")
    print("="*60 + "\n")


if __name__ == "__main__":
    run_all_tests()
