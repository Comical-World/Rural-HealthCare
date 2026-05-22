import axios from 'axios'

const BASE_URL = 'http://localhost:8080/api'

// ── Axios instance ────────────────────────────────────────────────────────────
const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

// ── Request interceptor: attach JWT ──────────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('jwtToken')
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  },
  (error) => Promise.reject(error)
)

// ── Response interceptor: handle 401 globally ────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('jwtToken')
      localStorage.removeItem('userData')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authService = {
  login:    (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  health:   ()     => api.get('/health'),
}

// ── Doctors ───────────────────────────────────────────────────────────────────
export const doctorService = {
  getAll:             (params)     => api.get('/doctors', { params }),
  getById:            (id)         => api.get(`/doctors/${id}`),
  create:             (data)       => api.post('/doctors', data),
  update:             (id, data)   => api.put(`/doctors/${id}`, data),
  delete:             (id)         => api.delete(`/doctors/${id}`),
  getSpecializations: ()           => api.get('/doctors/specializations'),
}

// ── Patients ──────────────────────────────────────────────────────────────────
export const patientService = {
  getAll:        (params)                 => api.get('/patients', { params }),
  getById:       (id)                     => api.get(`/patients/${id}`),
  create:        (data)                   => api.post('/patients', data),
  update:        (id, data)               => api.put(`/patients/${id}`, data),
  delete:        (id)                     => api.delete(`/patients/${id}`),
  getRecords:    (patientId)              => api.get(`/patients/${patientId}/records`),
  createRecord:  (patientId, data)        => api.post(`/patients/${patientId}/records`, data),
  updateRecord:  (patientId, recId, data) => api.put(`/patients/${patientId}/records/${recId}`, data),
  deleteRecord:  (patientId, recId)       => api.delete(`/patients/${patientId}/records/${recId}`),
}

// ── Records (flat view across all patients) ───────────────────────────────────
export const recordsService = {
  getAll: () => api.get('/records'),
}

// ── AI Consultation ───────────────────────────────────────────────────────────
export const aiService = {
  consult: (data) => api.post('/ai/consult', data),
  status:  ()     => api.get('/ai/status'),
}

export default api

// ── Platform Stats ────────────────────────────────────────────────────────────
export const statsService = {
  get: () => api.get('/stats'),
}
