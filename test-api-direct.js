// Test API endpoint directly using curl-like approach
const testAPI = async () => {
  console.log('Testing API at http://localhost:3000/api/auth');
  
  try {
    const response = await fetch('http://localhost:3000/api/auth', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        employeeId: 'SAIL_ADMIN',
        password: 'SAIL@2025'
      })
    });

    console.log('Response status:', response.status);
    console.log('Response headers:', response.headers);
    
    const text = await response.text();
    console.log('Response body:', text);
    
    try {
      const json = JSON.parse(text);
      console.log('Parsed JSON:', json);
    } catch (e) {
      console.log('Not JSON response');
    }
    
  } catch (error) {
    console.error('Error:', error);
  }
};

testAPI();
