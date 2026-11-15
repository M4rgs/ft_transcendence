#!/usr/bin/env bash

TOTAL_ENTRIES=100

echo "Starting generation of $TOTAL_ENTRIES entries..."

python3 - << 'EOF'
import urllib.request
import json
import random
import string

url = "http://localhost:5173/api/auth/worker/register"
total_entries = 100

first_names = ["Alex","Taha", "Margus", "Sam", "Jordan", "Taylor", "Morgan", "Casey", "Riley", "Jamie", "Amine", "Sarah"]
last_names = ["Smith", "Johnson", "Modz", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Abbadi", "Martin"]
domains = ["example.com", "test.org", "mail.net", "demo.io"]

def generate_random_string(length=8):
    return "".join(random.choices(string.ascii_lowercase + string.digits, k=length))

for i in range(1, total_entries + 1):
    fname = random.choice(first_names)
    lname = random.choice(last_names)
    email = f"{fname.lower()}.{lname.lower()}_{generate_random_string(5)}@{random.choice(domains)}"
    phone = f"+2126{random.randint(10000000, 99999999)}"
    pwd = "T@ha@1234"

    payload = {
        "firstname": fname,
        "lastname": lname,
        "email": email,
        "phone": phone,
        "password": pwd,
        "confirmPassword": pwd,
        "latitude": "32.88674",
        "location": "Khouribga",
        "longitude": "-6.91147",
        "maximumRate": "200",
        "minimumRate": "100",
        "pricingModel": "HOURLY",
        "primarySkills": "lool",
        "profession": "Electrician",
        "experience": "6"

    }

    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json"}, method="POST")

    try:
        with urllib.request.urlopen(req) as resp:
            print(f"[{i}/{total_entries}] Status: {resp.status} - Registered: {email}")
    except Exception as e:
        print(f"[{i}/{total_entries}] Error: {e} - Email: {email}")
EOF
