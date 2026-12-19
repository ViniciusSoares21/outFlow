import { Route, Routes } from 'react-router-dom';
import Home from './pages/Home';
import Debt from './pages/DebtCreate';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/debt" element={<Debt />} />
    </Routes>
  )
}
export default App
