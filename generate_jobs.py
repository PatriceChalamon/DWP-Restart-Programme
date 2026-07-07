import json
import random

jobs = [
    {"title": "Software Developer", "city": "Manchester", "postcode": "M1 1AE", "salary": 45000, "pattern": "Hybrid", "contract": "Permanent", "date": "2025-08-15", "disability": True},
    {"title": "Nurse", "city": "Birmingham", "postcode": "B1 1BB", "salary": 32000, "pattern": "On-site", "contract": "Full-Time", "date": "2025-11-20", "disability": True},
    {"title": "Civil Engineer", "city": "Liverpool", "postcode": "L1 8JQ", "salary": 52000, "pattern": "Hybrid", "contract": "Permanent", "date": "2026-02-10", "disability": False},
    {"title": "Data Analyst", "city": "Leeds", "postcode": "LS1 1UR", "salary": 38000, "pattern": "Remote", "contract": "Full-Time", "date": "2026-01-05", "disability": True},
    {"title": "Teacher", "city": "Bristol", "postcode": "BS1 1JG", "salary": 34000, "pattern": "On-site", "contract": "Permanent", "date": "2025-09-01", "disability": False},
    {"title": "Warehouse Operative", "city": "Edinburgh", "postcode": "EH1 1RE", "salary": 24000, "pattern": "On-site", "contract": "Part-Time", "date": "2026-03-18", "disability": True},
    {"title": "Project Manager", "city": "Cardiff", "postcode": "CF10 1EP", "salary": 58000, "pattern": "Hybrid", "contract": "Permanent", "date": "2025-06-22", "disability": False},
    {"title": "HR Advisor", "city": "Newcastle", "postcode": "NE1 4ST", "salary": 35000, "pattern": "Remote", "contract": "Fixed-Term", "date": "2026-04-12", "disability": True},
    {"title": "Accountant", "city": "Sheffield", "postcode": "S1 2BJ", "salary": 42000, "pattern": "Hybrid", "contract": "Contract", "date": "2025-12-08", "disability": False},
    {"title": "Marketing Manager", "city": "Nottingham", "postcode": "NG1 5FW", "salary": 48000, "pattern": "Remote", "contract": "Permanent", "date": "2026-05-30", "disability": True},
]

print(json.dumps(jobs, indent=2))
