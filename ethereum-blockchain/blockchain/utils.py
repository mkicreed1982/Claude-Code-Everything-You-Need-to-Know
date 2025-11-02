"""
Utility functions for blockchain operations
"""

import hashlib
import json
from typing import Any, List


def calculate_hash(*args) -> str:
    """
    Calculate SHA-256 hash of given arguments.

    Args:
        *args: Variable number of arguments to hash

    Returns:
        str: Hexadecimal hash string
    """
    data = ''.join(str(arg) for arg in args)
    return hashlib.sha256(data.encode()).hexdigest()


def merkle_root(transactions: List[Any]) -> str:
    """
    Calculate Merkle root of transactions.

    The Merkle tree allows efficient verification that a transaction
    is included in a block without processing all transactions.

    Args:
        transactions: List of transaction objects

    Returns:
        str: Merkle root hash
    """
    if not transactions:
        return calculate_hash('')

    # Get transaction hashes
    hashes = [tx.hash if hasattr(tx, 'hash') else calculate_hash(str(tx))
              for tx in transactions]

    # Build Merkle tree
    while len(hashes) > 1:
        if len(hashes) % 2 != 0:
            hashes.append(hashes[-1])  # Duplicate last hash if odd number

        next_level = []
        for i in range(0, len(hashes), 2):
            combined = hashes[i] + hashes[i + 1]
            next_level.append(calculate_hash(combined))
        hashes = next_level

    return hashes[0]


def is_valid_address(address: str) -> bool:
    """
    Validate Ethereum-style address format.

    Args:
        address: Address string to validate

    Returns:
        bool: True if valid address format
    """
    if not isinstance(address, str):
        return False

    # Ethereum addresses are 42 characters (0x + 40 hex characters)
    if len(address) != 42:
        return False

    if not address.startswith('0x'):
        return False

    try:
        int(address[2:], 16)  # Verify it's valid hex
        return True
    except ValueError:
        return False


def validate_signature(message: str, signature: str, public_key: str) -> bool:
    """
    Validate a digital signature (simplified version).

    In a real implementation, this would use elliptic curve cryptography (ECDSA).

    Args:
        message: Original message
        signature: Signature to verify
        public_key: Public key of signer

    Returns:
        bool: True if signature is valid
    """
    # Simplified signature validation
    # In production, use actual ECDSA verification
    expected_sig = calculate_hash(message, public_key)
    return signature == expected_sig


def to_json(obj: Any) -> str:
    """
    Convert object to JSON string.

    Args:
        obj: Object to convert

    Returns:
        str: JSON string representation
    """
    return json.dumps(obj, sort_keys=True, indent=2)
