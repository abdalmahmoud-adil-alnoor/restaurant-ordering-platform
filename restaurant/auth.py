"""Password hashing and session tokens, standard library only.

Developed by Abdalmahmoud Adil Alnoor Suliman.
"""
import hashlib
import hmac
import secrets

ROLES = ("customer", "kitchen", "manager")


def hash_password(password, salt=None):
    salt = salt or secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), bytes.fromhex(salt), 60_000)
    return digest.hex(), salt


def verify_password(password, stored_hash, salt):
    candidate, _ = hash_password(password, salt)
    return hmac.compare_digest(candidate, stored_hash)


def new_token():
    return secrets.token_urlsafe(32)
