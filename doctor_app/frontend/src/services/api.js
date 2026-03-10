import axios from 'axios';

const API_URL = 'http://localhost:8002';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Interceptor to add auth token to requests
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export const authService = {
    login: async (email, password) => {
        const formData = new FormData();
        formData.append('username', email);
        formData.append('password', password);

        const response = await api.post('/token', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },
    getCurrentUser: async () => {
        const response = await api.get('/users/me');
        return response.data;
    },
    updateLocation: async (lat, lng) => {
        const response = await api.put('/users/location', { latitude: lat, longitude: lng });
        return response.data;
    }
};

export const patientService = {
    getProfile: async () => {
        const response = await api.get('/patient/profile');
        return response.data;
    },
    getVitals: async () => {
        const response = await api.get('/patient/vitals');
        return response.data;
    },
    getMedicalRecords: async () => {
        const response = await api.get('/patient/medical-records');
        return response.data;
    },
    getPrescriptions: async () => {
        const response = await api.get('/patient/prescriptions');
        return response.data;
    },
    addMedicalRecord: async (record) => {
        const response = await api.post('/patient/medical-records', record);
        return response.data;
    },
    updateProfile: async (profileUpdate, userUpdate) => {
        const response = await api.put('/patient/profile', { profile_update: profileUpdate, user_update: userUpdate });
        return response.data;
    }
};

export const doctorService = {
    getPatients: async () => {
        const response = await api.get('/doctor/patients');
        return response.data;
    },
    getPatientById: async (id) => {
        const response = await api.get(`/doctor/patients/${id}`);
        return response.data;
    },
    getPatientProfile: async (id) => {
        const response = await api.get(`/doctor/patients/${id}/profile`);
        return response.data;
    },
    getPatientRecords: async (id) => {
        const response = await api.get(`/doctor/patients/${id}/medical-records`);
        return response.data;
    },
    getPatientPrescriptions: async (id) => {
        const response = await api.get(`/doctor/patients/${id}/prescriptions`);
        return response.data;
    }
};

export const appointmentService = {
    getAppointments: async () => {
        const response = await api.get('/appointments');
        return response.data;
    },
    updateStatus: async (id, status) => {
        const response = await api.patch(`/appointments/${id}/status?status=${status}`);
        return response.data;
    }
};

export default api;
