#!/usr/bin/env python3
"""
Ethereum-Style Blockchain Demo

This demo showcases the key features of the blockchain:
- Wallet creation and management
- Transaction creation and signing
- Block mining with Proof of Work
- Balance tracking
- Chain validation
"""

import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from blockchain import Blockchain, Wallet


def print_section(title):
    """Print a formatted section header."""
    print("\n" + "="*70)
    print(f"  {title}")
    print("="*70 + "\n")


def print_blockchain_info(blockchain):
    """Print blockchain statistics."""
    stats = blockchain.get_chain_stats()
    print("Blockchain Statistics:")
    print(f"  Total Blocks: {stats['total_blocks']}")
    print(f"  Total Transactions: {stats['total_transactions']}")
    print(f"  Total Volume: {stats['total_volume']:.2f} ETH")
    print(f"  Difficulty: {stats['difficulty']}")
    print(f"  Mining Reward: {stats['mining_reward']} ETH")
    print(f"  Pending Transactions: {stats['pending_transactions']}")
    print(f"  Active Accounts: {stats['active_accounts']}")


def main():
    """Run the blockchain demo."""

    print_section("ETHEREUM-STYLE BLOCKCHAIN DEMO")

    # Step 1: Create blockchain
    print_section("Step 1: Initialize Blockchain")
    print("Creating blockchain with difficulty=3 and mining_reward=2.0 ETH...")
    blockchain = Blockchain(difficulty=3, mining_reward=2.0)
    print(f"✓ Blockchain created with genesis block: {blockchain.get_latest_block().hash[:16]}...")

    # Step 2: Create wallets
    print_section("Step 2: Create Wallets")
    print("Creating wallets for Alice, Bob, and Miner...")

    alice = Wallet()
    bob = Wallet()
    miner = Wallet()

    print(f"\nAlice's address: {alice.address}")
    print(f"Bob's address:   {bob.address}")
    print(f"Miner's address: {miner.address}")

    # Step 3: Mine initial blocks to give Alice some funds
    print_section("Step 3: Mine Initial Blocks (Give Alice Funds)")
    print("Mining block 1 to give Alice the mining reward...")
    blockchain.mine_pending_transactions(alice.address)

    print(f"\nAlice's balance: {blockchain.get_balance(alice.address)} ETH")
    print(f"Bob's balance:   {blockchain.get_balance(bob.address)} ETH")

    # Step 4: Create and send transactions
    print_section("Step 4: Create Transactions")

    # Alice sends 0.5 ETH to Bob
    print("Alice creates transaction: 0.5 ETH -> Bob")
    tx1 = alice.create_transaction(
        receiver=bob.address,
        amount=0.5,
        blockchain=blockchain,
        gas_price=25.0
    )

    if tx1:
        blockchain.add_transaction(tx1)
        print(f"✓ Transaction created: {tx1.hash[:16]}...")
        print(f"  Fee: {tx1.calculate_fee()} Gwei")
        print(f"  Total cost: {tx1.total_cost():.10f} ETH")

    # Alice sends another 1.0 ETH to Bob
    print("\nAlice creates transaction: 1.0 ETH -> Bob")
    tx2 = alice.create_transaction(
        receiver=bob.address,
        amount=1.0,
        blockchain=blockchain,
        gas_price=30.0
    )

    if tx2:
        blockchain.add_transaction(tx2)
        print(f"✓ Transaction created: {tx2.hash[:16]}...")

    # Step 5: Mine pending transactions
    print_section("Step 5: Mine Block with Transactions")
    print(f"Mining block with {len(blockchain.pending_transactions)} pending transactions...")
    print("Miner will receive:")
    print(f"  - Mining reward: {blockchain.mining_reward} ETH")
    print(f"  - Transaction fees from all transactions in block")
    print()

    blockchain.mine_pending_transactions(miner.address)

    # Step 6: Check balances
    print_section("Step 6: Check Updated Balances")
    alice_balance = blockchain.get_balance(alice.address)
    bob_balance = blockchain.get_balance(bob.address)
    miner_balance = blockchain.get_balance(miner.address)

    print(f"Alice's balance: {alice_balance:.10f} ETH")
    print(f"Bob's balance:   {bob_balance:.10f} ETH")
    print(f"Miner's balance: {miner_balance:.10f} ETH")

    # Step 7: More transactions
    print_section("Step 7: Bob Sends to Alice")
    print("Bob sends 0.2 ETH back to Alice...")

    tx3 = bob.create_transaction(
        receiver=alice.address,
        amount=0.2,
        blockchain=blockchain
    )

    if tx3:
        blockchain.add_transaction(tx3)
        print(f"✓ Transaction created and added to mempool")

    # Mine the new transaction
    print("\nMining block with Bob's transaction...")
    blockchain.mine_pending_transactions(miner.address)

    # Final balances
    print("\nFinal balances:")
    print(f"Alice: {blockchain.get_balance(alice.address):.10f} ETH")
    print(f"Bob:   {blockchain.get_balance(bob.address):.10f} ETH")
    print(f"Miner: {blockchain.get_balance(miner.address):.10f} ETH")

    # Step 8: Validate blockchain
    print_section("Step 8: Validate Blockchain")
    is_valid = blockchain.is_chain_valid()
    print(f"Blockchain valid: {is_valid}")

    if is_valid:
        print("✓ All blocks are properly linked and validated")
        print("✓ All transactions are verified")
        print("✓ All Proof of Work requirements met")

    # Step 9: Show blockchain statistics
    print_section("Step 9: Blockchain Statistics")
    print_blockchain_info(blockchain)

    # Step 10: Transaction history
    print_section("Step 10: Transaction History")

    print("Alice's transaction history:")
    alice_txs = blockchain.get_transactions_by_address(alice.address)
    for i, tx in enumerate(alice_txs, 1):
        direction = "received" if tx.receiver == alice.address else "sent"
        print(f"  {i}. {direction.capitalize()} {tx.amount} ETH - {tx.hash[:16]}...")

    print("\nBob's transaction history:")
    bob_txs = blockchain.get_transactions_by_address(bob.address)
    for i, tx in enumerate(bob_txs, 1):
        direction = "received" if tx.receiver == bob.address else "sent"
        print(f"  {i}. {direction.capitalize()} {tx.amount} ETH - {tx.hash[:16]}...")

    # Step 11: Show block details
    print_section("Step 11: Block Details")

    for block in blockchain.chain:
        print(f"\nBlock #{block.index}")
        print(f"  Hash: {block.hash}")
        print(f"  Previous Hash: {block.previous_hash}")
        print(f"  Timestamp: {block.timestamp}")
        print(f"  Nonce: {block.nonce:,}")
        print(f"  Difficulty: {block.difficulty}")
        print(f"  Transactions: {len(block.transactions)}")
        print(f"  Merkle Root: {block.merkle_root[:16]}...")
        print(f"  Total Amount: {block.total_amount()} ETH")
        print(f"  Total Fees: {block.total_fees()} Gwei")

    print_section("DEMO COMPLETE")
    print("The blockchain demonstrates:")
    print("  ✓ Wallet creation and key management")
    print("  ✓ Transaction creation and digital signatures")
    print("  ✓ Proof of Work mining")
    print("  ✓ Balance tracking and verification")
    print("  ✓ Chain validation and integrity")
    print("  ✓ Merkle tree transaction verification")
    print("  ✓ Gas fees and mining rewards")
    print("\nThis is a simplified educational implementation.")
    print("Production blockchains use advanced cryptography and consensus mechanisms.")
    print("="*70 + "\n")


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\nDemo interrupted by user.")
        sys.exit(0)
    except Exception as e:
        print(f"\n\nError occurred: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
