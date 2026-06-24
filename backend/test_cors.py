import urllib.request
import json
import urllib.error

url = 'http://localhost:8000/auth/register'
data = {
    'name': 'Test User',
    'email': 'test@loadlink.com',
    'phone': '555-0199',
    'password': 'password123',
    'role': 'customer'
}

req = urllib.request.Request(
    url,
    data=json.dumps(data).encode('utf-8'),
    headers={
        'Origin': 'http://localhost:5173',
        'Content-Type': 'application/json'
    }
)

try:
    response = urllib.request.urlopen(req)
    print("Success status:", response.status)
    print("Success headers:")
    for k, v in response.headers.items():
        print(f"  {k}: {v}")
except urllib.error.HTTPError as e:
    print("Error status:", e.status)
    print("Error headers:")
    for k, v in e.headers.items():
        print(f"  {k}: {v}")
    print("Error body:", e.read().decode('utf-8'))
except Exception as e:
    print("General exception:", e)
