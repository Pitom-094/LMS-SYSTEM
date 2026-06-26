// API Configuration
const API_URL = 'http://localhost:5000/api';

// Helper for API calls
async function apiCall(endpoint, method = 'GET', data = null) {
    const token = localStorage.getItem('lms_token');

    const headers = {
        'Content-Type': 'application/json'
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const config = {
        method,
        headers
    };

    if (data) {
        config.body = JSON.stringify(data);
    }

    try {
        console.log(`[API REQUEST] ${method} ${endpoint}`, data ? 'with data' : 'no data');
        const response = await fetch(`${API_URL}${endpoint}`, config);

        let result;
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
            result = await response.json();
        } else {
            result = { success: false, message: 'Invalid response from server' };
        }

        console.log(`[API RESPONSE] ${method} ${endpoint}:`, response.status, result);

        if (!response.ok) {
            const errorMsg = result.message || `HTTP ${response.status}: ${response.statusText}`;
            console.error(`[API ERROR] ${method} ${endpoint}:`, errorMsg);
            throw new Error(errorMsg);
        }

        return result;
    } catch (error) {
        console.error(`[API FETCH FAILURE] ${method} ${endpoint}:`, error);
        throw error;
    }
}

// Auth API
const auth = {
    login: (username, password, role) => apiCall('/auth/login', 'POST', { username, password, role }),
    register: (userData) => apiCall('/auth/register', 'POST', userData),
    getMe: () => apiCall('/auth/me'),
};

// Courses API
const courses = {
    getAll: (search = '') => apiCall(`/courses${search ? `?search=${search}` : ''}`),
    getOne: (id) => apiCall(`/courses/${id}`),
    create: (data) => apiCall('/courses', 'POST', data),
    enroll: (id) => apiCall(`/courses/${id}/enroll`, 'POST'),
};

// Users API
const users = {
    getAll: () => apiCall('/users'),
    getEnrolled: () => apiCall('/users/enrolled'),
    setupBank: (data) => apiCall('/users/bank', 'PUT', data),
    getBank: () => apiCall('/users/bank'),
    getCertificates: () => apiCall('/users/certificates'),
    getOneCertificate: (id) => apiCall(`/users/certificates/${id}`),
    addCertificate: (data) => apiCall('/users/certificates', 'POST', data),
};

// Upload API
const upload = {
    file: (formData) => {
        const token = localStorage.getItem('lms_token');
        return fetch(`${API_URL}/upload`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        }).then(res => res.json());
    }
};

// Payments API
const payments = {
    getInstructorHistory: () => apiCall('/payments/instructor-history'),
    process: (courseId, secret) => apiCall('/payments/process', 'POST', { courseId, secret }),
    validate: (id) => apiCall(`/payments/validate/${id}`, 'POST'),
};

// Export to window
window.API = {
    auth,
    courses,
    users,
    payments,
    upload
};
