import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {loginUser} from '../features/auth/api'

interface LoginData {
  username: string;
  password: string;
}


const Login: React.FC = () => {

  const [data, setData] = useState<LoginData>({
    username: "",
    password: "",
  });

  
  const [error,setError] = useState<string | null>(null);


  const navigate = useNavigate();

  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setData((prev) => ({ ...prev, [name]: value }));
    if(error) setError(null);
  };

  const handleSubmit = async(e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
   // console.log(data);

    try {
      const result = await loginUser(data);
      console.log("Login successful: ",result);
      if(result.token)
      {
        localStorage.setItem('token', result.token);
      }
      navigate('/dashboard');
    } catch (error: unknown) {
      if(error instanceof Error)
      {
        setError(error.message)
      }
      setError( "An unexpected error occured")
    }
  };
  

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-8">
          Welcome Back
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Username Field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Username
            </label>
            <input
              type="text"
              name="username"
              value={data.username}
              placeholder="Enter Username"
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            />
          </div>

          {/* Password Field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password" 
              name="password"
              value={data.password}
              placeholder="Enter the password"
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md transition-colors duration-200"
          >
            Sign In
          </button>
        </form>
        
        {/*<p className="mt-4 text-center text-sm text-gray-600">
          Don't have an account? <span className="text-blue-600 cursor-pointer hover:underline">Sign up</span>
        </p>*/}
      </div>
    </div>
  );
};

export default Login;