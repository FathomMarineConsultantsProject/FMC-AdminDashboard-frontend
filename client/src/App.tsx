import './App.css'
import Header from './components/layout/Header'
import Sidebar from './components/layout/Sidebar'

function App() {

  return (
    // 1. Top Level Container: Flex Column (Header Top, Body Bottom)
    <div className='flex flex-col h-screen bg-gray-50 overflow-hidden'>
      
      {/* 2. Header: Now spans full width at the very top */}
      <Header/>

      {/* 3. Body Container: Flex Row (Sidebar Left | Content Right) */}
      {/* 'flex-1' ensures this section takes up all remaining height below the header */}
      <div className='flex flex-1 overflow-hidden relative'>
        
        {/* Sidebar: Sits on the left, below the header */}
        <Sidebar/>

        {/* Main Content: Sits on the right */}
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto">
              <h1 className="text-2xl font-bold text-slate-800">Dashboard Home</h1>
              <p className="mt-2 text-slate-600">Start building your application here.</p>
              
              {/* Example content */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="h-40 bg-white rounded-xl shadow-sm border border-slate-200"></div>
                  <div className="h-40 bg-white rounded-xl shadow-sm border border-slate-200"></div>
                  <div className="h-40 bg-white rounded-xl shadow-sm border border-slate-200"></div>
              </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default App