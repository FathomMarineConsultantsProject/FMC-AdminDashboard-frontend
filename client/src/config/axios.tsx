import axios from 'axios'

const api = axios.create({
    //Backend port
    baseURL:'http://localhost:4000',
});

//Request Interceptor:- Attaching token to every request

api.interceptors.request.use((config)=>{
    const token = localStorage.getItem('token');
    if(token)
    {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config;
});

{/**
User clicks "Get Users" (token expired)
↓
api.get('/users') → 401 from backend
↓
Interceptor: "Catch! Refreshing token..."
↓
POST /auth/refresh → New token received
↓
localStorage updated → Retry api.get('/users')
↓
Success! User sees data, unaware of refresh
 */}
api.interceptors.response.use(
    (response)=>response,
    async(error) => {
        const originalRequest = error.config;

        //If backend returns 401 and we haven't retried yet then
        if(error.response?.status===401 && !originalRequest._retry===false)
        {
            originalRequest._retry=true;

            try {
                const refreshResponse = await axios.post('http://localhost:4000/auth/refresh',{
                    token: localStorage.getItem('refreshToken'),
                });
                const {token} = refreshResponse.data;
                localStorage.setItem('token', token);

                originalRequest.headers.Authorization = `Bearer ${token}`;
                return api(originalRequest);
            } catch (refreshError) {
                localStorage.clear();
                window.location.href='/login';
                return Promise.reject(refreshError);
            }
        }
        return Promise.reject(error)
    }
)


export default api;