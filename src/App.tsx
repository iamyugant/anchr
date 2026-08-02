import { BrowserRouter } from 'react-router-dom'

import { PrototypeApp } from '@/prototype/PrototypeApp'

const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || undefined

function App() {
  return (
    <BrowserRouter basename={basename}>
      <PrototypeApp />
    </BrowserRouter>
  )
}

export default App
