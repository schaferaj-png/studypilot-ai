// App.tsx — decides which screen to show for each web address.
//   /                  the public landing page
//   /login, /signup    log in and create an account
//   /forgot-password, /reset-password   password help
//   /app …             the app itself (only when logged in)
import { Route, Routes } from 'react-router';
import { AuthProvider } from './lib/auth';
import { RequireAuth } from './components/RequireAuth';
import { Landing } from './pages/Landing';
import { AppLayout } from './pages/AppLayout';
import { ForgotPasswordPage, LoginPage, ResetPasswordPage, SignupPage } from './pages/AuthPages';
import { NotFound } from './pages/NotFound';

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/app/*" element={<RequireAuth><AppLayout /></RequireAuth>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AuthProvider>
  );
}
