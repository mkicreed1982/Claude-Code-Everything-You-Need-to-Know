# Ethereum-Style Blockchain Implementation

A comprehensive, educational implementation of a blockchain with Ethereum-like features built in Python. This project demonstrates core blockchain concepts including transactions, blocks, Proof of Work consensus, digital signatures, and account management.

## Features

### Core Blockchain Components

- **Transactions**: Ethereum-style transactions with gas fees, nonces, and digital signatures
- **Blocks**: Block structure with Merkle tree for transaction verification
- **Blockchain**: Full chain management with validation and consensus
- **Wallets**: Key pair generation, address derivation, and transaction signing
- **Proof of Work**: Adjustable difficulty mining algorithm
- **Account Model**: Balance tracking similar to Ethereum (not UTXO-based)

### Key Capabilities

- Create and manage multiple wallets
- Send transactions between addresses
- Mine blocks with configurable difficulty
- Automatic balance tracking
- Transaction pool (mempool) management
- Digital signature verification
- Chain validation and integrity checking
- Merkle tree transaction verification
- Gas fees and mining rewards
- Transaction history tracking

## Project Structure

```
ethereum-blockchain/
├── blockchain/
│   ├── __init__.py          # Package initialization
│   ├── transaction.py       # Transaction and CoinbaseTransaction classes
│   ├── block.py            # Block class with mining
│   ├── blockchain.py       # Main Blockchain class
│   ├── wallet.py           # Wallet and WalletManager classes
│   └── utils.py            # Utility functions (hashing, Merkle tree)
├── tests/
│   ├── test_transaction.py # Transaction tests
│   └── test_blockchain.py  # Blockchain tests
├── examples/
│   └── demo.py             # Comprehensive demo script
└── README.md               # This file
```

## Installation

### Prerequisites

- Python 3.7 or higher
- No external dependencies required (uses only Python standard library)

### Setup

1. Clone or download this repository
2. Navigate to the `ethereum-blockchain` directory
3. Run the demo or tests directly with Python

```bash
cd ethereum-blockchain
python examples/demo.py
```

## Quick Start

### Basic Usage Example

```python
from blockchain import Blockchain, Wallet

# Create a blockchain
blockchain = Blockchain(difficulty=4, mining_reward=2.0)

# Create wallets
alice = Wallet()
bob = Wallet()
miner = Wallet()

# Mine initial block to give Alice funds
blockchain.mine_pending_transactions(alice.address)

# Create and send a transaction
tx = alice.create_transaction(
    receiver=bob.address,
    amount=1.0,
    blockchain=blockchain,
    gas_price=20.0
)

# Add transaction to blockchain
blockchain.add_transaction(tx)

# Mine the transaction
blockchain.mine_pending_transactions(miner.address)

# Check balances
print(f"Alice: {blockchain.get_balance(alice.address)} ETH")
print(f"Bob: {blockchain.get_balance(bob.address)} ETH")
print(f"Miner: {blockchain.get_balance(miner.address)} ETH")

# Validate blockchain
print(f"Valid chain: {blockchain.is_chain_valid()}")
```

## Running the Demo

The demo script showcases all major features:

```bash
python examples/demo.py
```

The demo demonstrates:
1. Blockchain initialization
2. Wallet creation
3. Transaction creation and signing
4. Block mining with Proof of Work
5. Balance tracking
6. Chain validation
7. Transaction history
8. Block details and statistics

## Running Tests

Run the test suite to verify the implementation:

```bash
# Run transaction tests
python tests/test_transaction.py

# Run blockchain tests
python tests/test_blockchain.py
```

## Documentation

### Transaction Class

Represents an Ethereum-style transaction with the following properties:

- `sender`: Sender's Ethereum address (0x...)
- `receiver`: Receiver's Ethereum address
- `amount`: Amount to transfer (in ETH)
- `gas_price`: Price per unit of gas (in Gwei)
- `gas_limit`: Maximum gas units for transaction
- `nonce`: Transaction sequence number from sender
- `data`: Optional transaction data
- `signature`: Digital signature
- `hash`: Unique transaction identifier

**Key Methods:**
- `sign(private_key)`: Sign the transaction
- `verify_signature(public_key)`: Verify signature
- `is_valid()`: Check transaction validity
- `calculate_fee()`: Calculate gas fees
- `total_cost()`: Calculate amount + fees

### Block Class

Represents a block in the blockchain:

- `index`: Block number
- `timestamp`: Creation time
- `transactions`: List of transactions
- `previous_hash`: Link to previous block
- `nonce`: Proof of Work nonce
- `difficulty`: Mining difficulty
- `merkle_root`: Merkle root of transactions
- `hash`: Block hash

**Key Methods:**
- `mine_block()`: Mine using Proof of Work
- `is_valid(previous_hash)`: Validate block
- `add_transaction(tx)`: Add transaction to block

### Blockchain Class

Main blockchain implementation:

**Key Methods:**
- `add_transaction(tx)`: Add to transaction pool
- `mine_pending_transactions(miner_address)`: Mine new block
- `get_balance(address)`: Get account balance
- `is_chain_valid()`: Validate entire chain
- `get_transaction(tx_hash)`: Find transaction by hash
- `get_transactions_by_address(address)`: Get transaction history
- `get_chain_stats()`: Get blockchain statistics

### Wallet Class

Manages keys and creates transactions:

**Key Methods:**
- `sign_transaction(tx)`: Sign a transaction
- `create_transaction(receiver, amount, blockchain)`: Create and sign transaction
- `get_balance(blockchain)`: Get wallet balance
- `export_private_key()`: Export private key (keep secret!)
- `import_from_private_key(private_key)`: Import wallet

## How It Works

### Transaction Flow

1. **Create Wallet**: Generate key pair and address
2. **Create Transaction**: Specify receiver, amount, and gas
3. **Sign Transaction**: Sign with private key
4. **Add to Mempool**: Transaction added to pending pool
5. **Mining**: Miner includes transactions in new block
6. **Proof of Work**: Find valid nonce through mining
7. **Block Added**: Block added to chain if valid
8. **Balance Update**: Account balances updated

### Proof of Work

The mining algorithm requires finding a nonce such that the block hash starts with a certain number of zeros (determined by difficulty):

- Difficulty 1: ~16 attempts (milliseconds)
- Difficulty 4: ~65,536 attempts (seconds)
- Difficulty 5: ~1,048,576 attempts (tens of seconds)

Each increment in difficulty increases work by approximately 16x.

### Merkle Tree

Transactions are organized in a Merkle tree, allowing efficient verification that a transaction is included in a block without processing all transactions. This is a key feature of Ethereum and Bitcoin.

### Digital Signatures

Transactions must be signed with the sender's private key. The signature is verified using the public key derived from the address. This ensures:
- Only the owner can spend funds
- Transactions cannot be modified after signing
- Non-repudiation (sender cannot deny sending)

**Note**: This implementation uses simplified cryptography for educational purposes. Production systems use elliptic curve cryptography (secp256k1).

## Key Concepts

### Account Model vs UTXO

This blockchain uses an account model (like Ethereum), not UTXO (like Bitcoin):
- Each address has a balance
- Transactions directly transfer value between accounts
- Simpler for smart contracts and complex transactions

### Gas Fees

Transactions include gas fees:
- `gas_limit`: Maximum computational work
- `gas_price`: Price per unit of work (in Gwei)
- Total fee = gas_limit × gas_price
- Fees go to miners as incentive

### Nonce

Each transaction from an address includes a nonce:
- Prevents replay attacks
- Ensures transaction ordering
- Nonce = number of transactions sent from address

### Coinbase Transactions

Special transactions that create new coins:
- No sender (sender = "0x0")
- Represent mining rewards
- First transaction in each block

## Limitations & Educational Purpose

This is a **simplified educational implementation**. Production blockchains differ in:

1. **Cryptography**: Uses simplified hashing instead of secp256k1 elliptic curves
2. **Consensus**: Basic PoW instead of sophisticated consensus (PoS, PoA, etc.)
3. **Networking**: Single-node implementation, no P2P network
4. **Persistence**: No database, chain exists in memory only
5. **Smart Contracts**: No smart contract execution (EVM)
6. **Security**: Simplified validation and security checks

**Use this for learning, not production!**

## Advanced Features

### Difficulty Adjustment

The blockchain can automatically adjust mining difficulty to maintain consistent block times:

```python
blockchain.adjust_difficulty()
```

### Transaction History

Get all transactions for an address:

```python
history = blockchain.get_transactions_by_address(address)
for tx in history:
    print(tx.to_dict())
```

### Chain Statistics

Get comprehensive blockchain statistics:

```python
stats = blockchain.get_chain_stats()
print(f"Total blocks: {stats['total_blocks']}")
print(f"Total transactions: {stats['total_transactions']}")
print(f"Total volume: {stats['total_volume']} ETH")
```

## Contributing

This is an educational project. Contributions that improve clarity, add educational value, or fix bugs are welcome.

## License

See the LICENSE file in the repository root.

## Further Reading

To learn more about blockchain technology:

- [Ethereum Whitepaper](https://ethereum.org/en/whitepaper/)
- [Bitcoin Whitepaper](https://bitcoin.org/bitcoin.pdf)
- [Mastering Bitcoin](https://github.com/bitcoinbook/bitcoinbook)
- [Mastering Ethereum](https://github.com/ethereumbook/ethereumbook)

## Acknowledgments

This implementation is inspired by Ethereum's design but simplified for educational purposes. It demonstrates core blockchain concepts without the complexity of production systems.

---

**Built with Claude Code** as part of the Claude-Code-Everything-You-Need-to-Know repository.
