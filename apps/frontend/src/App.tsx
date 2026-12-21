import { Route, Routes } from 'react-router';
import { LanguageToggle } from '@/components/LanguageToggle';
import HomePage from '@/pages/HomePage';
import QuestPage from '@/pages/QuestPage';
import ResultPage from '@/pages/ResultPage';

export default function App() {
  return (
    <>
      <LanguageToggle />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/quest" element={<QuestPage />} />
        <Route path="/result" element={<ResultPage />} />
      </Routes>
    </>
  );
}
