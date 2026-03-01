// Direct API test
async function testAPI() {
  try {
    console.log('🧪 Testing API endpoint directly...');
    
    const response = await fetch('http://localhost:3001/api/auth', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        employeeId: 'SAIL_ADMIN',
        password: 'SAIL@2025'
      })
    });
    
    console.log('📊 Response status:', response.status);
    const data = await response.json();
    console.log('📋 Response data:', data);
    
  } catch (error) {
    console.error('❌ API Test failed:', error.message);
  }
}

testAPI();
