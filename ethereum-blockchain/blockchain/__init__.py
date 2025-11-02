"""
Ethereum-style Blockchain Implementation

A comprehensive blockchain implementation with Ethereum-like features including:
- Transaction support with gas fees
- Digital signatures and wallets
- Proof of Work consensus
- Merkle tree verification
- Account-based model
"""

from .blockchain import Blockchain
from .block import Block
from .transaction import Transaction
from .wallet import Wallet

__all__ = ['Blockchain', 'Block', 'Transaction', 'Wallet']
__version__ = '1.0.0'
