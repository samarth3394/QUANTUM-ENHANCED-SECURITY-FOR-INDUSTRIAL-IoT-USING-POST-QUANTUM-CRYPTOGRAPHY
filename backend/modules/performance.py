"""Cryptographic Performance Benchmarking: Traditional (RSA/AES) vs Post-Quantum (ML-KEM/ML-DSA)."""

import os
import time
from datetime import datetime, timezone

from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding, rsa
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from pqcrypto.kem import ml_kem_768
from pqcrypto.sign import ml_dsa_65

from database.database import db_session

BENCHMARK_DISCLAIMER = (
    "Measurements are captured on the current local CPU, OS, and library versions. "
    "They depend on hardware and test conditions and do not prove one algorithm is universally faster or more secure."
)


def run_benchmarks():
    """Benchmark RSA-2048, ML-KEM-768, ML-DSA-65, and AES-256-GCM, and store results."""
    results = []
    now = datetime.now(timezone.utc).isoformat()
    sample_payload = b'{"device_id":"IIOT-TEMP-01","value":48.25,"unit":"C","seq":101}' * 16  # ~1 KB

    # 1. RSA-2048 Key Transport (Traditional)
    t0 = time.perf_counter()
    rsa_priv = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    rsa_pub = rsa_priv.public_key()
    rsa_keygen_ms = round((time.perf_counter() - t0) * 1000, 3)

    rsa_pub_bytes = rsa_pub.public_bytes(
        encoding=serialization.Encoding.DER,
        format=serialization.PublicFormat.SubjectPublicKeyInfo,
    )
    aes_secret = os.urandom(32)

    t0 = time.perf_counter()
    rsa_ct = rsa_pub.encrypt(
        aes_secret,
        padding.OAEP(
            mgf=padding.MGF1(algorithm=hashes.SHA256()),
            algorithm=hashes.SHA256(),
            label=None,
        ),
    )
    rsa_enc_ms = round((time.perf_counter() - t0) * 1000, 3)

    t0 = time.perf_counter()
    _ = rsa_priv.decrypt(
        rsa_ct,
        padding.OAEP(
            mgf=padding.MGF1(algorithm=hashes.SHA256()),
            algorithm=hashes.SHA256(),
            label=None,
        ),
    )
    rsa_dec_ms = round((time.perf_counter() - t0) * 1000, 3)

    results.append(
        {
            "algorithm": "RSA-2048 (OAEP Key Transport)",
            "category": "Key Exchange",
            "keygen_ms": rsa_keygen_ms,
            "operation_ms": rsa_enc_ms,
            "verify_or_decrypt_ms": rsa_dec_ms,
            "public_key_bytes": len(rsa_pub_bytes),
            "ciphertext_or_sig_bytes": len(rsa_ct),
            "notes": "Traditional asymmetric key transport (vulnerable to Shor's algorithm)",
        }
    )

    # 2. ML-KEM-768 (Post-Quantum FIPS 203)
    t0 = time.perf_counter()
    kem_pk, kem_sk = ml_kem_768.keygen()
    kem_keygen_ms = round((time.perf_counter() - t0) * 1000, 3)

    t0 = time.perf_counter()
    kem_ct, _ = ml_kem_768.encaps(kem_pk)
    kem_encaps_ms = round((time.perf_counter() - t0) * 1000, 3)

    t0 = time.perf_counter()
    _ = ml_kem_768.decaps(kem_sk, kem_ct)
    kem_decaps_ms = round((time.perf_counter() - t0) * 1000, 3)

    results.append(
        {
            "algorithm": "ML-KEM-768 (NIST FIPS 203)",
            "category": "Key Exchange",
            "keygen_ms": kem_keygen_ms,
            "operation_ms": kem_encaps_ms,
            "verify_or_decrypt_ms": kem_decaps_ms,
            "public_key_bytes": len(kem_pk),
            "ciphertext_or_sig_bytes": len(kem_ct),
            "notes": "Post-quantum lattice-based Key Encapsulation Mechanism",
        }
    )

    # 3. RSA-2048 PSS Digital Signature (Traditional)
    t0 = time.perf_counter()
    rsa_sig = rsa_priv.sign(
        sample_payload,
        padding.PSS(mgf=padding.MGF1(hashes.SHA256()), salt_length=padding.PSS.MAX_LENGTH),
        hashes.SHA256(),
    )
    rsa_sign_ms = round((time.perf_counter() - t0) * 1000, 3)

    t0 = time.perf_counter()
    rsa_pub.verify(
        rsa_sig,
        sample_payload,
        padding.PSS(mgf=padding.MGF1(hashes.SHA256()), salt_length=padding.PSS.MAX_LENGTH),
        hashes.SHA256(),
    )
    rsa_verify_ms = round((time.perf_counter() - t0) * 1000, 3)

    results.append(
        {
            "algorithm": "RSA-2048 (PSS Signature)",
            "category": "Digital Signature",
            "keygen_ms": rsa_keygen_ms,
            "operation_ms": rsa_sign_ms,
            "verify_or_decrypt_ms": rsa_verify_ms,
            "public_key_bytes": len(rsa_pub_bytes),
            "ciphertext_or_sig_bytes": len(rsa_sig),
            "notes": "Traditional signature (vulnerable to quantum attacks)",
        }
    )

    # 4. ML-DSA-65 Digital Signature (Post-Quantum FIPS 204)
    t0 = time.perf_counter()
    dsa_pk, dsa_sk = ml_dsa_65.keygen()
    dsa_keygen_ms = round((time.perf_counter() - t0) * 1000, 3)

    t0 = time.perf_counter()
    dsa_sig = ml_dsa_65.sign(dsa_sk, sample_payload)
    dsa_sign_ms = round((time.perf_counter() - t0) * 1000, 3)

    t0 = time.perf_counter()
    ml_dsa_65.verify(dsa_pk, sample_payload, dsa_sig)
    dsa_verify_ms = round((time.perf_counter() - t0) * 1000, 3)

    results.append(
        {
            "algorithm": "ML-DSA-65 (NIST FIPS 204)",
            "category": "Digital Signature",
            "keygen_ms": dsa_keygen_ms,
            "operation_ms": dsa_sign_ms,
            "verify_or_decrypt_ms": dsa_verify_ms,
            "public_key_bytes": len(dsa_pk),
            "ciphertext_or_sig_bytes": len(dsa_sig),
            "notes": "Post-quantum lattice-based Digital Signature Algorithm",
        }
    )

    # 5. AES-256-GCM Symmetric Encryption (~1 KB payload)
    aesgcm = AESGCM(aes_secret)
    nonce = os.urandom(12)

    t0 = time.perf_counter()
    aes_ct = aesgcm.encrypt(nonce, sample_payload, None)
    aes_enc_ms = round((time.perf_counter() - t0) * 1000, 3)

    t0 = time.perf_counter()
    _ = aesgcm.decrypt(nonce, aes_ct, None)
    aes_dec_ms = round((time.perf_counter() - t0) * 1000, 3)

    results.append(
        {
            "algorithm": "AES-256-GCM",
            "category": "Symmetric Encryption",
            "keygen_ms": 0.0,
            "operation_ms": aes_enc_ms,
            "verify_or_decrypt_ms": aes_dec_ms,
            "public_key_bytes": 32,
            "ciphertext_or_sig_bytes": len(aes_ct),
            "notes": "Authenticated encryption for 1 KB sensor payload (256-bit key)",
        }
    )

    with db_session() as conn:
        conn.execute("DELETE FROM performance_results")
        for row in results:
            conn.execute(
                """
                INSERT INTO performance_results (
                    algorithm, category, keygen_ms, operation_ms,
                    verify_or_decrypt_ms, public_key_bytes,
                    ciphertext_or_sig_bytes, notes, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    row["algorithm"],
                    row["category"],
                    row["keygen_ms"],
                    row["operation_ms"],
                    row["verify_or_decrypt_ms"],
                    row["public_key_bytes"],
                    row["ciphertext_or_sig_bytes"],
                    row["notes"],
                    now,
                ),
            )

    return {
        "results": results,
        "measured_at": now,
        "disclaimer": BENCHMARK_DISCLAIMER,
    }
