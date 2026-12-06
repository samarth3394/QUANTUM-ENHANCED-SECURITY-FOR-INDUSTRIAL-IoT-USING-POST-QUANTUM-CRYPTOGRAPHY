"""SaaS multi-tenancy, billing plans, API keys, and telemetry ingest tests."""

import os
import sys
import unittest
import uuid

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app import create_app
from database.database import db_session


class QuantumShieldSaaSTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.app = create_app()
        cls.client = cls.app.test_client()
        cls.created_org_ids = []

    @classmethod
    def tearDownClass(cls):
        with db_session() as conn:
            conn.execute("DELETE FROM sensor_readings WHERE device_id LIKE 'EDGE-%'")
            conn.execute("DELETE FROM iot_devices WHERE device_id LIKE 'EDGE-%'")
            for org_id in cls.created_org_ids:
                conn.execute("DELETE FROM api_keys WHERE org_id = ?", (org_id,))
                conn.execute("DELETE FROM admin_users WHERE org_id = ?", (org_id,))
                conn.execute("DELETE FROM organizations WHERE id = ?", (org_id,))

    def test_01_signup_workspace_and_plan_upgrade(self):
        unique = uuid.uuid4().hex[:8]
        res = self.client.post(
            "/api/signup",
            json={
                "org_name": f"TestOrg-{unique}",
                "full_name": "SaaS Tester",
                "email": f"tester-{unique}@example.com",
                "password": "password123",
                "plan": "starter",
            },
        )
        self.assertEqual(res.status_code, 201)
        data = res.get_json()
        self.created_org_ids.append(data["user"]["org_id"])
        self.assertIn("token", data)
        self.assertEqual(data["user"]["plan"], "starter")
        headers = {"Authorization": f"Bearer {data['token']}"}

        # Check workspace usage
        ws = self.client.get("/api/saas/workspace", headers=headers)
        self.assertEqual(ws.status_code, 200)
        self.assertEqual(ws.get_json()["usage"]["device_limit"], 5)

        # Upgrade to pro
        up = self.client.post("/api/saas/plan", json={"plan": "pro"}, headers=headers)
        self.assertEqual(up.status_code, 200)
        self.assertEqual(up.get_json()["organization"]["device_limit"], 50)

    def test_02_device_provisioning_api_key_and_ingest(self):
        unique = uuid.uuid4().hex[:8]
        res = self.client.post(
            "/api/signup",
            json={
                "org_name": f"EdgeOrg-{unique}",
                "full_name": "Edge Admin",
                "email": f"edge-{unique}@example.com",
                "password": "password123",
                "plan": "starter",
            },
        )
        headers = {"Authorization": f"Bearer {res.get_json()['token']}"}

        # Provision a device
        dev_id = f"EDGE-{unique.upper()}"
        dev_res = self.client.post(
            "/api/devices",
            json={"device_id": dev_id, "name": "Edge Boiler Sensor", "sensor_type": "Temperature", "unit": "°C"},
            headers=headers,
        )
        self.assertEqual(dev_res.status_code, 201)

        # Create API key
        key_res = self.client.post("/api/saas/api-keys", json={"name": "Gateway 1"}, headers=headers)
        self.assertEqual(key_res.status_code, 201)
        plaintext_key = key_res.get_json()["plaintext_key"]
        self.assertTrue(plaintext_key.startswith("qsh_live_"))

        # Ingest telemetry via X-API-Key
        ingest_res = self.client.post(
            "/api/v1/ingest",
            json={"device_id": dev_id, "sensor_type": "Temperature", "value": 42.5, "unit": "°C"},
            headers={"X-API-Key": plaintext_key},
        )
        self.assertEqual(ingest_res.status_code, 202)
        self.assertTrue(ingest_res.get_json()["pqc_protected"])

    def test_03_team_invite_and_seat_limit(self):
        unique = uuid.uuid4().hex[:8]
        res = self.client.post(
            "/api/signup",
            json={
                "org_name": f"TeamOrg-{unique}",
                "full_name": "Owner",
                "email": f"owner-{unique}@example.com",
                "password": "password123",
                "plan": "starter",
            },
        )
        headers = {"Authorization": f"Bearer {res.get_json()['token']}"}

        # Starter allows 2 seats (owner + 1 invite)
        inv1 = self.client.post(
            "/api/saas/team/invite",
            json={"full_name": "Analyst 1", "email": f"a1-{unique}@example.com", "role": "analyst"},
            headers=headers,
        )
        self.assertEqual(inv1.status_code, 201)

        # 3rd seat should hit starter seat limit (403)
        inv2 = self.client.post(
            "/api/saas/team/invite",
            json={"full_name": "Analyst 2", "email": f"a2-{unique}@example.com", "role": "viewer"},
            headers=headers,
        )
        self.assertEqual(inv2.status_code, 403)


if __name__ == "__main__":
    unittest.main()
