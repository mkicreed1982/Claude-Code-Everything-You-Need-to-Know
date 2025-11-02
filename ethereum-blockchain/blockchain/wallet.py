"""
Wallet module for managing keys and signing transactions

Implements:
- Key pair generation (public/private keys)
- Address derivation
- Transaction signing
- Balance checking
"""

import secrets
from typing import Optional
from .transaction import Transaction
from .utils import calculate_hash


class Wallet:
    """
    Cryptocurrency wallet for managing keys and creating transactions.

    In a real implementation, this would use elliptic curve cryptography (secp256k1).
    This is a simplified educational version.

    Attributes:
        private_key (str): Private key (keep secret!)
        public_key (str): Public key (can be shared)
        address (str): Ethereum-style address (0x...)
    """

    def __init__(self, private_key: Optional[str] = None):
        """
        Initialize a wallet.

        Args:
            private_key: Existing private key, or None to generate new one
        """
        if private_key:
            self.private_key = private_key
        else:
            self.private_key = self._generate_private_key()

        self.public_key = self._derive_public_key(self.private_key)
        self.address = self._derive_address(self.public_key)

    @staticmethod
    def _generate_private_key() -> str:
        """
        Generate a new private key.

        In production, this would use secp256k1 elliptic curve.
        This is a simplified version using random bytes.

        Returns:
            str: Private key as hex string
        """
        # Generate 32 random bytes (256 bits)
        private_bytes = secrets.token_bytes(32)
        return private_bytes.hex()

    @staticmethod
    def _derive_public_key(private_key: str) -> str:
        """
        Derive public key from private key.

        In production, this would use elliptic curve point multiplication.
        This is a simplified version.

        Args:
            private_key: Private key

        Returns:
            str: Public key
        """
        # Simplified: hash the private key to get public key
        # Real implementation would use EC multiplication
        return calculate_hash(private_key, "public")

    @staticmethod
    def _derive_address(public_key: str) -> str:
        """
        Derive Ethereum-style address from public key.

        Real Ethereum addresses are derived by:
        1. Taking Keccak-256 hash of public key
        2. Taking last 20 bytes
        3. Prefixing with '0x'

        Args:
            public_key: Public key

        Returns:
            str: Ethereum-style address (0x...)
        """
        # Simplified version
        address_hash = calculate_hash(public_key, "address")
        # Take first 40 characters and prefix with 0x
        return "0x" + address_hash[:40]

    def sign_transaction(self, transaction: Transaction) -> None:
        """
        Sign a transaction with this wallet's private key.

        Args:
            transaction: Transaction to sign

        Raises:
            ValueError: If transaction sender doesn't match wallet address
        """
        if transaction.sender != self.address:
            raise ValueError(
                f"Cannot sign transaction from different address. "
                f"Transaction sender: {transaction.sender}, "
                f"Wallet address: {self.address}"
            )

        transaction.sign(self.private_key)

    def create_transaction(
        self,
        receiver: str,
        amount: float,
        blockchain: 'Blockchain',
        gas_price: float = 20.0,
        gas_limit: int = 21000,
        data: str = ""
    ) -> Optional[Transaction]:
        """
        Create and sign a new transaction.

        Args:
            receiver: Recipient address
            amount: Amount to send (in ETH)
            blockchain: Blockchain instance (to get nonce)
            gas_price: Gas price (default: 20 Gwei)
            gas_limit: Gas limit (default: 21000)
            data: Optional transaction data

        Returns:
            Transaction if successful, None if insufficient balance
        """
        # Get current balance
        balance = blockchain.get_balance(self.address)

        # Calculate nonce (number of transactions from this address)
        transactions = blockchain.get_transactions_by_address(self.address)
        sent_transactions = [tx for tx in transactions if tx.sender == self.address]
        nonce = len(sent_transactions)

        # Create transaction
        tx = Transaction(
            sender=self.address,
            receiver=receiver,
            amount=amount,
            gas_price=gas_price,
            gas_limit=gas_limit,
            nonce=nonce,
            data=data
        )

        # Check if we have enough balance
        if balance < tx.total_cost():
            print(f"Insufficient balance. Required: {tx.total_cost()}, Available: {balance}")
            return None

        # Sign the transaction
        self.sign_transaction(tx)

        return tx

    def get_balance(self, blockchain: 'Blockchain') -> float:
        """
        Get wallet balance from blockchain.

        Args:
            blockchain: Blockchain instance

        Returns:
            float: Balance in ETH
        """
        return blockchain.get_balance(self.address)

    def get_transaction_history(self, blockchain: 'Blockchain') -> list:
        """
        Get all transactions involving this wallet.

        Args:
            blockchain: Blockchain instance

        Returns:
            list: List of transactions
        """
        return blockchain.get_transactions_by_address(self.address)

    def export_private_key(self) -> str:
        """
        Export private key (WARNING: Keep this secret!).

        Returns:
            str: Private key
        """
        return self.private_key

    @classmethod
    def import_from_private_key(cls, private_key: str) -> 'Wallet':
        """
        Import wallet from existing private key.

        Args:
            private_key: Private key to import

        Returns:
            Wallet: Wallet instance
        """
        return cls(private_key=private_key)

    def to_dict(self) -> dict:
        """
        Convert wallet to dictionary (without private key!).

        Returns:
            dict: Wallet data
        """
        return {
            'address': self.address,
            'public_key': self.public_key
        }

    def __str__(self) -> str:
        """String representation of wallet."""
        return f"Wallet(address={self.address})"

    def __repr__(self) -> str:
        """Detailed representation of wallet."""
        return f"Wallet(address={self.address[:10]}...)"


class WalletManager:
    """
    Manage multiple wallets.

    Useful for testing and managing multiple accounts.
    """

    def __init__(self):
        """Initialize wallet manager."""
        self.wallets: dict = {}

    def create_wallet(self, name: str) -> Wallet:
        """
        Create a new wallet with a name.

        Args:
            name: Name for the wallet

        Returns:
            Wallet: New wallet instance
        """
        wallet = Wallet()
        self.wallets[name] = wallet
        return wallet

    def import_wallet(self, name: str, private_key: str) -> Wallet:
        """
        Import existing wallet.

        Args:
            name: Name for the wallet
            private_key: Private key to import

        Returns:
            Wallet: Imported wallet
        """
        wallet = Wallet.import_from_private_key(private_key)
        self.wallets[name] = wallet
        return wallet

    def get_wallet(self, name: str) -> Optional[Wallet]:
        """
        Get wallet by name.

        Args:
            name: Wallet name

        Returns:
            Wallet if found, None otherwise
        """
        return self.wallets.get(name)

    def list_wallets(self) -> dict:
        """
        List all managed wallets.

        Returns:
            dict: Dictionary of wallet names to addresses
        """
        return {name: wallet.address for name, wallet in self.wallets.items()}

    def __len__(self) -> int:
        """Get number of managed wallets."""
        return len(self.wallets)
