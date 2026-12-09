// App.tsx — decides which screen to show for each web address.
//   /                  the public landing page
//   /login, /signup    log in and create an account
//   /forgot-password, /reset-password   password help
//   /tools …           free grade calculators (no account needed)
//   /app …             the app itself (only when logged in)
import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router';
import { AuthProvider } from './lib/auth';
import { RequireAuth } from './components/RequireAuth';
import { Landing } from './pages/Landing';
import { AppLayout } from './pages/AppLayout';
import { ForgotPasswordPage, LoginPage, ResetPasswordPage, SignupPage } from './pages/AuthPages';
import { NotFound } from './pages/NotFound';

const tools = () => import('./pages/tools/Tools');
const ToolsIndex = lazy(() => tools().then((m) => ({ default: m.ToolsIndex })));
const FinalGrade = lazy(() => tools().then((m) => ({ default: m.FinalGradeCalculator })));
const Gpa = lazy(() => tools().then((m) => ({ default: m.GpaCalculator })));
const wait = (el: React.ReactNode) => <Suspense fallback={null}>{el}</Suspense>;

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/tools" element={wait(<ToolsIndex />)} />
        <Route path="/tools/final-grade-calculator" element={wait(<FinalGrade />)} />
        <Route path="/tools/gpa-calculator" element={wait(<Gpa />)} />
        <Route path="/app/*" element={<RequireAuth><AppLayout /></RequireAuth>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AuthProvider>
  );
}
