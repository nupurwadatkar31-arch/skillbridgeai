"""
Comprehensive automated API test suite for SkillBridge AI Flask + SQLite backend.
Runs against an isolated temporary SQLite database.
"""

import io
import os
import tempfile
import unittest

from app import create_app


def build_minimal_pdf(text_content):
    """Build a valid minimal single-page PDF containing selectable ASCII text."""
    escaped = text_content.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")
    stream_body = f"BT\n/F1 12 Tf\n72 720 Td\n({escaped}) Tj\nET\n".encode("latin-1")

    objects = [
        b"1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
        b"2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
        (
            b"3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] "
            b"/Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n"
        ),
        b"4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
        (
            f"5 0 obj\n<< /Length {len(stream_body)} >>\nstream\n".encode("latin-1")
            + stream_body
            + b"endstream\nendobj\n"
        ),
    ]

    pdf = bytearray(b"%PDF-1.4\n")
    offsets = [0]
    for obj in objects:
        offsets.append(len(pdf))
        pdf.extend(obj)

    xref_pos = len(pdf)
    pdf.extend(f"xref\n0 {len(offsets)}\n0000000000 65535 f \n".encode("latin-1"))
    for off in offsets[1:]:
        pdf.extend(f"{off:010d} 00000 n \n".encode("latin-1"))
    pdf.extend(
        f"trailer\n<< /Size {len(offsets)} /Root 1 0 R >>\nstartxref\n{xref_pos}\n%%EOF\n".encode(
            "latin-1"
        )
    )
    return bytes(pdf)


class SkillBridgeApiTests(unittest.TestCase):
    def setUp(self):
        self.db_fd, self.db_path = tempfile.mkstemp(suffix=".db")
        self.prev_gemini_key = os.environ.pop("GEMINI_API_KEY", None)
        self.app = create_app()
        self.app.config["TESTING"] = True
        self.app.config["DATABASE"] = self.db_path
        with self.app.app_context():
            from db import init_db

            init_db()
        self.client = self.app.test_client()

    def tearDown(self):
        if self.prev_gemini_key is not None:
            os.environ["GEMINI_API_KEY"] = self.prev_gemini_key
        os.close(self.db_fd)
        if os.path.exists(self.db_path):
            os.remove(self.db_path)

    def register_test_student(self, email="priya@college.edu"):
        res = self.client.post(
            "/api/auth/register",
            json={
                "fullName": "Priya Nair",
                "email": email,
                "password": "TestPassword123",
                "educationLevel": "Bachelor of Technology (B.Tech / B.E.)",
                "collegeName": "State Engineering College",
            },
        )
        self.assertEqual(res.status_code, 201)
        data = res.get_json()
        self.assertIn("token", data)
        return data["token"]

    def test_health_and_auth_guards(self):
        res = self.client.get("/api/health")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.get_json()["service"], "SkillBridge AI Flask Backend")

        unauth = self.client.get("/api/dashboard")
        self.assertEqual(unauth.status_code, 401)

    def test_registration_and_login_validation(self):
        token = self.register_test_student()
        self.assertTrue(token)

        # Duplicate email rejected
        dup = self.client.post(
            "/api/auth/register",
            json={
                "fullName": "Priya Nair",
                "email": "priya@college.edu",
                "password": "TestPassword123",
                "educationLevel": "B.Tech",
                "collegeName": "State Engineering College",
            },
        )
        self.assertEqual(dup.status_code, 409)

        # Wrong password rejected
        bad_login = self.client.post(
            "/api/auth/login",
            json={"email": "priya@college.edu", "password": "WrongPassword"},
        )
        self.assertEqual(bad_login.status_code, 401)

        # Valid login passes
        good_login = self.client.post(
            "/api/auth/login",
            json={"email": "priya@college.edu", "password": "TestPassword123"},
        )
        self.assertEqual(good_login.status_code, 200)

    def test_full_student_workflow(self):
        token = self.register_test_student()
        headers = {"Authorization": f"Bearer {token}"}

        # 1. Dashboard & /me
        me_res = self.client.get("/api/auth/me", headers=headers)
        self.assertEqual(me_res.status_code, 200)
        dash_res = self.client.get("/api/dashboard", headers=headers)
        self.assertEqual(dash_res.status_code, 200)
        self.assertIn("overview", dash_res.get_json())

        # 2. Profile update, skill add/delete, settings update
        prof_res = self.client.put(
            "/api/profile",
            headers=headers,
            json={
                "targetRole": "Python Developer",
                "bio": "Focused on Flask APIs.",
                "careerInterests": ["Python Development", "Backend APIs"],
            },
        )
        self.assertEqual(prof_res.status_code, 200)
        self.assertEqual(prof_res.get_json()["profile"]["targetRole"], "Python Developer")

        skill_res = self.client.post(
            "/api/profile/skills",
            headers=headers,
            json={"name": "APIs & Flask", "score": 78, "level": "Intermediate"},
        )
        self.assertEqual(skill_res.status_code, 200)

        settings_res = self.client.put(
            "/api/settings",
            headers=headers,
            json={"preferredRole": "Python Developer", "weeklyGoalHours": 10},
        )
        self.assertEqual(settings_res.status_code, 200)

        # 3. Interactive assessment fetch and grading (with review explanations)
        list_quiz = self.client.get("/api/assessments", headers=headers)
        self.assertEqual(list_quiz.status_code, 200)
        quiz_res = self.client.get("/api/assessments/assess-python", headers=headers)
        self.assertEqual(quiz_res.status_code, 200)
        submit_res = self.client.post(
            "/api/assessments/assess-python/submit",
            headers=headers,
            json={"answers": {"py-1": 1, "py-2": 1, "py-3": 2, "py-4": 1}},
        )
        self.assertEqual(submit_res.status_code, 200)
        submit_data = submit_res.get_json()["result"]
        self.assertEqual(submit_data["score"], 100)
        self.assertEqual(len(submit_data["review"]), 4)
        self.assertTrue(all(item["explanation"] for item in submit_data["review"]))

        # 4. Dynamic role roadmap generation & toggle (with enriched topics/exercise/miniProject)
        gen_res = self.client.post(
            "/api/roadmap/generate",
            headers=headers,
            json={"role": "Python Developer"},
        )
        self.assertEqual(gen_res.status_code, 200)
        self.assertEqual(gen_res.get_json()["targetRole"], "Python Developer")

        rm_res = self.client.get("/api/roadmap", headers=headers)
        self.assertEqual(rm_res.status_code, 200)
        first_item = rm_res.get_json()["weeks"][0]["milestones"][0]
        self.assertIn("topics", first_item)
        self.assertIn("exercise", first_item)
        self.assertIn("miniProject", first_item)
        toggle_res = self.client.patch(
            f"/api/roadmap/{first_item['id']}/toggle", headers=headers
        )
        self.assertEqual(toggle_res.status_code, 200)

        # 5. Project add & delete
        add_proj = self.client.post(
            "/api/profile/projects",
            headers=headers,
            json={"title": "Flask API Demo", "tools": ["Python", "Flask"]},
        )
        self.assertEqual(add_proj.status_code, 201)
        proj_id = add_proj.get_json()["profile"]["projects"][0]["id"]
        del_proj = self.client.delete(f"/api/profile/projects/{proj_id}", headers=headers)
        self.assertEqual(del_proj.status_code, 200)

        # 6. Skill gap (missing/weak/topics), career recommendations, and progress
        gap_res = self.client.get("/api/skill-gap?role=ml-engineer", headers=headers)
        self.assertEqual(gap_res.status_code, 200)
        gap_json = gap_res.get_json()
        self.assertIn("missingSkills", gap_json)
        self.assertIn("weakSkills", gap_json)
        self.assertIn("recommendedTopics", gap_json)

        careers_res = self.client.get("/api/careers", headers=headers)
        self.assertEqual(careers_res.status_code, 200)
        careers = careers_res.get_json()["careers"]
        self.assertGreaterEqual(len(careers), 4)
        self.assertIn("whySuitable", careers[0])
        self.assertIn("missingSkills", careers[0])
        self.assertIn("nextSteps", careers[0])

        prog_res = self.client.get("/api/progress", headers=headers)
        self.assertEqual(prog_res.status_code, 200)

        # 7. AI Career Assistant status, validation, and safe fallback without API key
        status_res = self.client.get("/api/assistant/status", headers=headers)
        self.assertEqual(status_res.status_code, 200)
        self.assertFalse(status_res.get_json()["configured"])

        empty_chat = self.client.post(
            "/api/assistant/chat", headers=headers, json={"message": "   "}
        )
        self.assertEqual(empty_chat.status_code, 400)

        chat_res = self.client.post(
            "/api/assistant/chat",
            headers=headers,
            json={"message": "Which career is suitable for me?"},
        )
        self.assertEqual(chat_res.status_code, 200)
        chat_json = chat_res.get_json()
        self.assertEqual(chat_json["mode"], "profile-advisor")
        self.assertIn("reply", chat_json)

        # 8. Resume upload: rejects non-PDF, accepts real PDF and extracts skills
        bad_resume = self.client.post(
            "/api/resume/analyze",
            headers=headers,
            data={"resume": (io.BytesIO(b"plain text"), "notes.txt")},
            content_type="multipart/form-data",
        )
        self.assertEqual(bad_resume.status_code, 400)

        pdf_bytes = build_minimal_pdf(
            "B.Tech Computer Science Student. Skills: Python, Flask, SQL, Git, REST API. Built Student Portal Project."
        )
        good_resume = self.client.post(
            "/api/resume/analyze",
            headers=headers,
            data={
                "targetRole": "Python Developer",
                "resume": (io.BytesIO(pdf_bytes), "priya_resume.pdf"),
            },
            content_type="multipart/form-data",
        )
        self.assertEqual(good_resume.status_code, 200)
        analysis = good_resume.get_json()["analysis"]
        self.assertIn("Python", analysis["extractedSkills"])
        self.assertIn("SQL", analysis["extractedSkills"])
        self.assertIn("strengths", analysis["details"])
        self.assertIn("suggestions", analysis["details"])

        history_res = self.client.get("/api/resume/history", headers=headers)
        self.assertEqual(history_res.status_code, 200)
        self.assertEqual(len(history_res.get_json()["history"]), 1)


if __name__ == "__main__":
    unittest.main()
