// use built-in fetch
const jwt = require('jsonwebtoken');

async function test() {
  const token = jwt.sign({ id: 'dummy_user_id', role: 'student' }, 'inclusivelearn_super_secret_jwt_key_2024');
  
  const res = await fetch('http://localhost:5000/api/exams/course001', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  
  const text = await res.text();
  console.log(`Status: ${res.status}`);
  console.log(`Body: ${text}`);
}

test();
