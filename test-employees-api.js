// Simple test to trigger API compilation
const testAPI = async () => {
  try {
    console.log('Testing API...');
    const response = await fetch('http://localhost:3000/api/employees', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ employeeId: 'EMP003' })
    });
    
    console.log('Status:', response.status);
    const text = await response.text();
    console.log('Response:', text);
    
    try {
      const json = JSON.parse(text);
      console.log('Parsed:', json);
    } catch (e) {
      console.log('Not JSON response');
    }
  } catch (error) {
    console.error('Error:', error);
  }
};

testAPI();
