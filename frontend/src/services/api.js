import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach JWT bearer token from localStorage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('loadlink_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: trap 401 errors, extract backend error messages
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // trapping unauthorized token validation errors
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('loadlink_token');
      localStorage.removeItem('loadlink_user');
      // If we are on a page that needs authentication, redirect
      if (window.location.pathname !== '/' && window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        window.location.href = '/login?expired=true';
      }
    }
    
    // Normalize and extract error message for UI consumption
    const message = error.response?.data?.detail || 'An unexpected connection error occurred.';
    return Promise.reject(new Error(message));
  }
);

// Helper to map backend load request properties to frontend formats
const mapLoad = (load) => {
  if (!load) return load;
  return {
    ...load,
    origin: load.pickupLocation,
    destination: load.dropLocation,
    cargo: load.materialType,
    type: load.trailerType,
    payout: load.budget,
    weight: typeof load.weight === 'number' ? `${load.weight.toLocaleString()} kg` : load.weight,
    assignedDriver: load.driverName || null,
  };
};

// API Endpoint Actions
export const authApi = {
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },
  register: async (name, email, phone, password, role) => {
    const response = await api.post('/auth/register', { name, email, phone, password, role });
    return response.data;
  },
  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  },
  updateProfile: async (data) => {
    const response = await api.put('/auth/profile', data);
    return response.data;
  },
};

export const truckApi = {
  getTruck: async () => {
    const response = await api.get('/truck/my-truck');
    return response.data;
  },
  createTruck: async (data) => {
    // Map capacity from string to integer
    const backendData = {
      ...data,
      capacity: parseInt(data.capacity, 10)
    };
    const response = await api.post('/truck/create', backendData);
    return response.data;
  },
  updateTruck: async (data) => {
    const backendData = {
      ...data,
    };
    if (data.capacity) {
      backendData.capacity = parseInt(data.capacity, 10);
    }
    const response = await api.put('/truck/update', backendData);
    return response.data;
  },
};

export const tripApi = {
  getTrips: async () => {
    const response = await api.get('/trip/my-trips');
    return response.data;
  },
  createTrip: async (data) => {
    const response = await api.post('/trip/create', data);
    return response.data;
  },
};

export const loadApi = {
  getAllLoads: async () => {
    const response = await api.get('/load/all');
    return response.data.map(mapLoad);
  },
  getMyLoads: async () => {
    const response = await api.get('/load/my-loads');
    return response.data.map(mapLoad);
  },
  createLoad: async (data) => {
    const backendData = {
      pickupLocation: data.origin,
      dropLocation: data.destination,
      materialType: data.cargo,
      trailerType: data.type,
      weight: parseInt(data.weight, 10),
      budget: parseInt(data.payout, 10)
    };
    const response = await api.post('/load/create', backendData);
    return mapLoad(response.data);
  },
  updateLoad: async (id, data) => {
    const backendData = {};
    if (data.origin) backendData.pickupLocation = data.origin;
    if (data.destination) backendData.dropLocation = data.destination;
    if (data.cargo) backendData.materialType = data.cargo;
    if (data.type) backendData.trailerType = data.type;
    if (data.weight) backendData.weight = parseInt(data.weight, 10);
    if (data.payout) backendData.budget = parseInt(data.payout, 10);
    if (data.status) backendData.status = data.status;
    if (data.driverId) backendData.driverId = data.driverId;

    const response = await api.put(`/load/update/${id}`, backendData);
    return mapLoad(response.data);
  },
  deleteLoad: async (id) => {
    const response = await api.delete(`/load/delete/${id}`);
    return response.data;
  },
  getDriverLoads: async () => {
    const response = await api.get('/load/my-trips');
    return response.data.map(mapLoad);
  },
  completeLoad: async (id) => {
    const response = await api.put(`/load/complete/${id}`);
    return mapLoad(response.data);
  },
};

export const matchingApi = {
  getRecommendations: async () => {
    const response = await api.get('/matching/recommendations');
    return response.data.map(rec => ({
      ...rec,
      load: mapLoad(rec.load),
    }));
  },
  acceptLoad: async (loadId) => {
    const response = await api.post(`/matching/accept/${loadId}`);
    return mapLoad(response.data);
  },
  releaseLoad: async (loadId) => {
    const response = await api.post(`/matching/release/${loadId}`);
    return mapLoad(response.data);
  },
};

export default api;
