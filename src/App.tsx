import { BrowserRouter, HashRouter } from 'react-router-dom'

import { PrototypeApp } from '@/prototype/PrototypeApp'

/** GitHub Pages project sites use a subpath; hash routing avoids SPA 404 issues. */
const isGitHubPages = import.meta.env.BASE_URL !== '/'

function AppRouter({ children }: { children: React.ReactNode }) {
  if (isGitHubPages) {
    return <HashRouter>{children}</HashRouter>
  }
  return <BrowserRouter>{children}</BrowserRouter>
}

function App() {
  return (
    <AppRouter>
      <PrototypeApp />
    </AppRouter>
  )
}

export default App
