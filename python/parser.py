import sys
import json
import re
import time
import os
from openai import OpenAI

client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=os.getenv("OPENROUTER_API_KEY"),
)

file_path = sys.argv[1]

# 👉 You already fixed extraction earlier
def extract_text(file_path):
    import pdfplumber
    from docx import Document
    import os

    ext = os.path.splitext(file_path)[1].lower()

    if ext == ".pdf":
        with pdfplumber.open(file_path) as pdf:
            return "\n".join([p.extract_text() or "" for p in pdf.pages])

    elif ext == ".docx":
        doc = Document(file_path)
        return "\n".join([p.text for p in doc.paragraphs])

    return ""


text = extract_text(file_path)

# 🔥 Strong prompt (VERY IMPORTANT)
prompt = f"""
Extract structured data from this resume.

Return ONLY valid JSON (no explanation, no markdown).

Format:
{{
  "name": "",
  "skills": [],
  "experience_years": 0,
  "education": {{
    "degree": "",
    "cgpa": 0
  }},
  "projects": []
}}

Rules:
- skills must be lowercase
- experience must be total years (float)
- cgpa out of 10
- if missing, use empty or 0

Resume:
{text[:6000]}
"""

# 🔥 Retry logic
def call_ai():
    for i in range(5):
        try:
            res = client.chat.completions.create(
                model="nvidia/nemotron-3-nano-30b-a3b:free",
                messages=[{"role": "user", "content": prompt}],
            )
            return res.choices[0].message.content

        except Exception as e:
            print("Retry:", i, str(e))
            time.sleep(2 ** i)

    return None


output = call_ai()

if not output:
    print(json.dumps({
        "name": "failed",
        "skills": [],
        "experience_years": 0,
        "education": {"degree": "", "cgpa": 0},
        "projects": []
    }))
    exit()


# 🔥 CLEAN JSON (critical)
clean = re.sub(r"```json|```", "", output).strip()

try:
    parsed = json.loads(clean)
    print(json.dumps(parsed))
except:
    print(json.dumps({
        "name": "invalid",
        "skills": [],
        "experience_years": 0,
        "education": {"degree": "", "cgpa": 0},
        "projects": []
    }))