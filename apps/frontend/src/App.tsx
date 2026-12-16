import { Route, Routes } from 'react-router';
import HomePage from '@/pages/HomePage';
import QuestPage from '@/pages/QuestPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/quest" element={<QuestPage />} />
    </Routes>
  );
}
