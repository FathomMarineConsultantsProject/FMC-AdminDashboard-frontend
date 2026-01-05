import axios from 'axios'

const api = axios.create({
    //Backend port
    //baseURL:'http://localhost:4000',
    baseURL:'https://fmc-lms-backend.vercel.app',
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
    Asks refresh token on expiration and update the token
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
                const refreshResponse = await axios.post('http://localhost:4000/auth/refresh', {
                    // Backend expects 'refresh_token'
                    refresh_token: localStorage.getItem('refreshToken'), 
                });
                
                // Backend returns 'access_token'
                const { access_token } = refreshResponse.data; 
                localStorage.setItem('token', access_token);

                originalRequest.headers.Authorization = `Bearer ${access_token}`;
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