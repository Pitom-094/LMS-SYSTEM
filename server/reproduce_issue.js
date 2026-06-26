const http = require('http');

function request(path, method, data, token) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 5000,
            path: '/api' + path,
            method: method,
            headers: {
                'Content-Type': 'application/json',
            }
        };

        if (token) {
            options.headers['Authorization'] = 'Bearer ' + token;
        }

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                try {
                    resolve({ status: res.statusCode, data: JSON.parse(body) });
                } catch (e) {
                    resolve({ status: res.statusCode, data: body });
                }
            });
        });

        req.on('error', (e) => reject(e));

        if (data) {
            req.write(JSON.stringify(data));
        }
        req.end();
    });
}

async function run() {
    try {
        console.log('--- Starting Reproduction Script ---');

        // 1. Login as Learner
        console.log('Logging in as Learner...');
        const learnerRes = await request('/auth/login', 'POST', { username: 'learner1', password: 'pass123', role: 'learner' });
        if (!learnerRes.data.success) throw new Error('Learner login failed: ' + learnerRes.data.message);
        const learnerToken = learnerRes.data.data.token;
        console.log('Learner logged in.');

        // 2. Get Courses
        console.log('Fetching courses...');
        const coursesRes = await request('/courses', 'GET');
        const course = coursesRes.data.data[0];
        if (!course) throw new Error('No courses found');
        console.log(`Found course: ${course.title} (${course._id})`);

        // 3. Process Payment
        console.log('Processing payment...');
        const processRes = await request('/payments/process', 'POST', { courseId: course._id, secret: 'pass123' }, learnerToken);

        let transactionId;
        if (processRes.data.success) {
            transactionId = processRes.data.data.transaction._id;
            console.log('Payment processed. Transaction ID:', transactionId);
        } else {
            console.log('Payment process msg:', processRes.data.message);
            if (processRes.data.message.includes('already enrolled')) {
                console.log('Learner already enrolled. Searching for existing pending transaction...');
                // We need to login as instructor to find pending transactions? No, learner can see history.
                const historyRes = await request('/payments/history', 'GET', null, learnerToken);
                const pending = historyRes.data.data.find(t => t.status === 'pending_validation' && (t.course._id === course._id || t.course === course._id));
                if (pending) {
                    transactionId = pending._id;
                    console.log('Found existing pending transaction:', transactionId);
                } else {
                    console.log('No pending transaction found for this course.');
                    return;
                }
            } else if (processRes.data.message.includes('already pending')) {
                // Try to grab it roughly? Or just proceed if we can find it.
                console.log('It is already pending. We need to find the ID.');
                const historyRes = await request('/payments/history', 'GET', null, learnerToken);
                const pending = historyRes.data.data.find(t => t.status === 'pending_validation'); // Just get any
                if (pending) {
                    transactionId = pending._id;
                    console.log('Found a pending transaction:', transactionId);
                }
            }
        }

        if (!transactionId) {
            console.log('Could not get transaction ID');
            return;
        }

        // 4. Login as Instructor
        console.log('Logging in as Instructor...');
        const instructorRes = await request('/auth/login', 'POST', { username: 'instructor1', password: 'pass123', role: 'instructor' });
        if (!instructorRes.data.success) throw new Error('Instructor login failed: ' + instructorRes.data.message);
        const instructorToken = instructorRes.data.data.token;
        console.log('Instructor logged in.');

        // 5. Validate
        console.log(`Validating transaction ${transactionId}...`);
        const validateRes = await request('/payments/validate', 'POST', { transactionId }, instructorToken);
        console.log('--- Validation Response ---');
        console.log('Status:', validateRes.status);
        console.log(JSON.stringify(validateRes.data, null, 2));

    } catch (error) {
        console.error('Script Error:', error);
    }
}

run();
