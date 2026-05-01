const http = require('http');

async function run() {
  const req = await fetch('http://localhost:5000/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'testplanner', email: 'testplanner@example.com', password: 'password123', role: 'student' })
  });
  let data = await req.json();
  let token = data.token;
  if (!token) {
    const lReq = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'testplanner@example.com', password: 'password123' })
    });
    const lData = await lReq.json();
    token = lData.token;
  }
  
  console.log("Got token", !!token);

  const planReq = await fetch('http://localhost:5000/api/study-plan/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ availableHours: 2 })
  });
  const planData = await planReq.text();
  console.log("Plan generate response:", planReq.status, planData);
}

run().catch(console.error);
