const axios = require('axios');

async function repro() {
    const API_URL = 'http://localhost:5000/api';

    try {
        console.log('1. Logging in as instructor...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            username: 'instructor1',
            password: 'pass123',
            role: 'instructor'
        });

        const token = loginRes.data.token;
        const instructorId = loginRes.data.user.id;
        console.log(`LoggedIn as: ${instructorId}`);

        console.log('2. Finding a pending transaction...');
        // We'll just try to validate the first pending one we find if any, 
        // OR we can create one if we had a direct DB script.
        // For now, let's assume we have one from seed.

        // Actually, let's just try a random ID to see if it gives 404 or 500
        const fakeId = '65c3f8e5f2a1b2c3d4e5f6a7';

        console.log(`3. Attempting validation of ${fakeId}...`);
        try {
            const valRes = await axios.post(`${API_URL}/payments/validate`,
                { transactionId: fakeId },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            console.log('Validation Result:', valRes.data);
        } catch (err) {
            console.log('Validation FAILED with status:', err.response ? err.response.status : 'No response');
            console.log('Response Data:', err.response ? err.response.data : 'N/A');
        }

    } catch (error) {
        console.error('Repro script failed:', error.message);
        if (error.response) console.log(error.response.data);
    }
}
repro();
