import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import Login from './components/Login.jsx'
import { AuthProvider, useAuth } from './contexts/AuthContext.jsx'

function AppWrapper() {
  const { currentUser } = useAuth()
  
  return currentUser ? <App /> : <Login />
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <AppWrapper />
    </AuthProvider>
  </StrictMode>,
)

