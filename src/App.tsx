// App.tsx — decides which screen to show for each web address.
//   /                 the public landing page
//   /app              the dashboard
//   /app/subjects …   the other app pages
import { Route, Routes } from 'react-router';
import { Landing } from './pages/Landing';
import { AppLayout } from './pages/AppLayout';
import { NotFound } from './pages/NotFound';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/app/*" element={<AppLayout />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
