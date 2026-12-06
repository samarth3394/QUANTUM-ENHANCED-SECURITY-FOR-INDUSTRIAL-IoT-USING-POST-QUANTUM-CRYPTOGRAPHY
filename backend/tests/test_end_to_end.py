"""Comprehensive 14-case end-to-end test suite for Quantum-Enhanced IIoT Security."""

import base64
import os
import sys
import unittest

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app import app
from database.database import get_db_connection


class QuantumIIoTSecurityTests(unittest.TestCase):
    """Covers all 14 functional, cryptographic, security, and API integration test cases."""

    @classmethod
    def setUpClass(cls):
        cls.client = app.test_client()
        resp = cls.client.post(
            "/api/login",
            json={"username": "admin", "password": "Admin@IIoT2026"},
        )
        assert resp.status_code == 200
        cls.token = resp.get_json()["token"]
        cls.headers = {"Authorization": f"Bearer {cls.token}"}

    def test_01_virtual_sensor_data_generation(self):
        resp = self.client.post("/api/simulation/start", json={"interval_seconds": 1.0}, headers=self.headers)
        self.assertEqual(resp.status_code, 200)
        data = resp.get_json()
        self.assertTrue(data["status"]["running"])
        self.assertEqual(len(data["initial_readings"]), 5)
        self.client.post("/api/simulation/stop", headers=self.headers)

    def test_02_multiple_iot_device_simulation_and_toggle(self):
        devs = self.client.get("/api/devices", headers=self.headers).get_json()["devices"]
        self.assertEqual(len(devs), 5)
        off = self.client.post("/api/devices/IIOT-GAS-05/toggle", json={"status": "offline"}, headers=self.headers)
        self.assertEqual(off.get_json()["device"]["status"], "offline")
        on = self.client.post("/api/devices/IIOT-GAS-05/toggle", json={"status": "online"}, headers=self.headers)
        self.assertEqual(on.get_json()["device"]["status"], "online")

    def test_03_ml_kem_key_establishment(self):
        resp = self.client.post("/api/pqc/key-exchange", json={"device_id": "IIOT-TEMP-01"}, headers=self.headers)
        self.assertEqual(resp.status_code, 200)
        kem = resp.get_json()
        self.assertEqual(kem["derived_aes_key_bits"], 256)
        self.assertEqual(kem["public_key_bytes"], 1184)
        self.assertNotIn("secret_key", kem)
        self.assertNotIn("aes_key", kem)

    def test_04_and_05_aes_gcm_encrypt_and_decrypt(self):
        payload = {"device_id": "IIOT-TEMP-01", "value": 44.8, "unit": "°C"}
        enc = self.client.post("/api/encryption/encrypt", json={"payload": payload}, headers=self.headers).get_json()
        self.assertIn("nonce", enc)
        self.assertIn("ciphertext", enc)
        dec = self.client.post(
            "/api/encryption/decrypt",
            json={"nonce": enc["nonce"], "ciphertext": enc["ciphertext"]},
            headers=self.headers,
        )
        self.assertEqual(dec.status_code, 200)
        self.assertTrue(dec.get_json()["verified"])
        self.assertEqual(dec.get_json()["plaintext"], payload)

    def test_06_and_07_ml_dsa_sign_and_verify(self):
        msg = {"device_id": "IIOT-PRES-02", "value": 5.1, "unit": "bar"}
        sig = self.client.post("/api/signature/sign", json={"message": msg}, headers=self.headers).get_json()
        self.assertEqual(sig["signature_bytes"], 3309)
        ver = self.client.post(
            "/api/signature/verify",
            json={"message": msg, "signature": sig["signature"]},
            headers=self.headers,
        )
        self.assertEqual(ver.status_code, 200)
        self.assertTrue(ver.get_json()["verified"])

    def test_08_modified_sensor_data_detection(self):
        resp = self.client.post(
            "/api/attack/simulate",
            json={"attack_type": "modified_message", "device_id": "IIOT-TEMP-01"},
            headers=self.headers,
        )
        self.assertEqual(resp.status_code, 200)
        self.assertTrue(resp.get_json()["detected"])
        self.assertEqual(resp.get_json()["violation_type"], "INVALID_SIGNATURE")

    def test_09_unauthorized_device_rejection(self):
        resp = self.client.post(
            "/api/attack/simulate",
            json={"attack_type": "unauthorized_device", "device_id": "IIOT-TEMP-01"},
            headers=self.headers,
        )
        self.assertEqual(resp.status_code, 200)
        self.assertTrue(resp.get_json()["detected"])
        self.assertEqual(resp.get_json()["violation_type"], "UNAUTHORIZED_DEVICE")

    def test_10_replay_attack_detection(self):
        resp = self.client.post(
            "/api/attack/simulate",
            json={"attack_type": "replay_attack", "device_id": "IIOT-TEMP-01"},
            headers=self.headers,
        )
        self.assertEqual(resp.status_code, 200)
        self.assertTrue(resp.get_json()["detected"])
        self.assertEqual(resp.get_json()["violation_type"], "REPLAY_ATTACK")

    def test_11_invalid_authentication_tag_rejection(self):
        enc = self.client.post(
            "/api/encryption/encrypt",
            json={"payload": {"value": 25.0}},
            headers=self.headers,
        ).get_json()
        raw = bytearray(base64.b64decode(enc["ciphertext"]))
        raw[0] ^= 0xFF
        tampered = base64.b64encode(bytes(raw)).decode("ascii")
        dec = self.client.post(
            "/api/encryption/decrypt",
            json={"nonce": enc["nonce"], "ciphertext": tampered},
            headers=self.headers,
        )
        self.assertEqual(dec.status_code, 400)
        self.assertFalse(dec.get_json()["verified"])

    def test_12_database_tables_exist(self):
        conn = get_db_connection()
        tables = {
            r[0]
            for r in conn.execute(
                "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"
            ).fetchall()
        }
        conn.close()
        expected = {
            "admin_users",
            "api_keys",
            "iot_devices",
            "organizations",
            "sensor_readings",
            "cryptographic_events",
            "security_alerts",
            "attack_logs",
            "performance_results",
        }
        self.assertEqual(tables, expected)

    def test_13_cors_and_api_integration_headers(self):
        resp = self.client.get(
            "/api/health",
            headers={"Origin": "http://localhost:5173"},
        )
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.headers.get("Access-Control-Allow-Origin"), "http://localhost:5173")

    def test_14_dashboard_and_performance_endpoints(self):
        alerts = self.client.get("/api/security/alerts", headers=self.headers)
        logs = self.client.get("/api/security/logs", headers=self.headers)
        perf = self.client.get("/api/performance/results?run=true", headers=self.headers)
        self.assertEqual(alerts.status_code, 200)
        self.assertEqual(logs.status_code, 200)
        self.assertEqual(perf.status_code, 200)
        self.assertEqual(len(perf.get_json()["results"]), 5)


if __name__ == "__main__":
    unittest.main(verbosity=2)
