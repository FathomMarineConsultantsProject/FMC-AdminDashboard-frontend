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
              <h1 className="text-2xl font-bold text-slate-800">Dashboard Home</h1>
              <p className="mt-2 text-slate-600">Start building your application here.</p>
              
              {/* Example content */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                
              </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default App