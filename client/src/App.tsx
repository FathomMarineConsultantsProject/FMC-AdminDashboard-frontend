import { Outlet } from 'react-router-dom'
import './App.css'
import Header from './components/layout/Header'
import Sidebar from './components/layout/Sidebar'

function App() {

  return (
    
    <div className='flex flex-col h-screen bg-gray-50 overflow-hidden'>
      
      <Header/>

      <div className='flex flex-1 overflow-hidden relative'>
        
        {/* Sidebar */}
        <Sidebar/>

        {/* Main Content: Sits on the right */}
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto">
            <Outlet/>
          </div>
        </main>
      </div>
    </div>
  )
}

export default App 