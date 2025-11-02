"""
Tests for Transaction class
"""

import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from blockchain.transaction import Transaction, CoinbaseTransaction
from blockchain.wallet import Wallet


def test_transaction_creation():
    """Test basic transaction creation."""
    print("Testing transaction creation...")

    wallet1 = Wallet()
    wallet2 = Wallet()

    tx = Transaction(
        sender=wallet1.address,
        receiver=wallet2.address,
        amount=10.0,
        gas_price=20.0,
        gas_limit=21000
    )

    assert tx.amount == 10.0
    assert tx.sender == wallet1.address
    assert tx.receiver == wallet2.address
    assert tx.gas_price == 20.0
    assert tx.gas_limit == 21000
    print("✓ Transaction creation test passed")


def test_transaction_validation():
    """Test transaction validation."""
    print("Testing transaction validation...")

    wallet1 = Wallet()
    wallet2 = Wallet()

    # Valid transaction
    tx = Transaction(
        sender=wallet1.address,
        receiver=wallet2.address,
        amount=5.0
    )
    assert tx.is_valid() == False  # No signature yet
    print("✓ Unsigned transaction correctly invalid")

    # Sign transaction
    wallet1.sign_transaction(tx)
    assert tx.is_valid() == True
    print("✓ Signed transaction is valid")


def test_transaction_fees():
    """Test transaction fee calculation."""
    print("Testing transaction fees...")

    wallet1 = Wallet()
    wallet2 = Wallet()

    tx = Transaction(
        sender=wallet1.address,
        receiver=wallet2.address,
        amount=10.0,
        gas_price=20.0,
        gas_limit=21000
    )

    expected_fee = 21000 * 20.0  # 420,000 Gwei
    assert tx.calculate_fee() == expected_fee
    print(f"✓ Fee calculation correct: {expected_fee} Gwei")


def test_coinbase_transaction():
    """Test coinbase transaction."""
    print("Testing coinbase transaction...")

    wallet = Wallet()
    coinbase = CoinbaseTransaction(
        receiver=wallet.address,
        amount=2.0,
        block_height=1
    )

    assert coinbase.sender == "0x0"
    assert coinbase.receiver == wallet.address
    assert coinbase.amount == 2.0
    assert coinbase.is_coinbase() == True
    print("✓ Coinbase transaction test passed")


def run_all_tests():
    """Run all transaction tests."""
    print("\n" + "="*60)
    print("TRANSACTION TESTS")
    print("="*60 + "\n")

    test_transaction_creation()
    test_transaction_validation()
    test_transaction_fees()
    test_coinbase_transaction()

    print("\n" + "="*60)
    print("ALL TRANSACTION TESTS PASSED ✓")
    print("="*60 + "\n")


if __name__ == "__main__":
    run_all_tests()
