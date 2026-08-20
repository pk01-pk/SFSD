import React from 'react';
import { AppProvider, useApp } from './context/AppContext.jsx';
import Sidebar from './components/Sidebar.jsx';
import Topbar from './components/Topbar.jsx';
import LoginPage from './pages/LoginPage.jsx';
import LandingPage from './pages/LandingPage.jsx';
import AdminDashboard   from './pages/admin/AdminDashboard.jsx';
import StudentsPage     from './pages/admin/StudentsPage.jsx';
import DonorsPage       from './pages/admin/DonorsPage.jsx';
import ApplicationsPage from './pages/admin/ApplicationsPage.jsx';
import MatchingPage     from './pages/admin/MatchingPage.jsx';
import AnalyticsPage    from './pages/admin/AnalyticsPage.jsx';
import StudentDashboard   from './pages/student/StudentDashboard.jsx';
import ApplyPage          from './pages/student/ApplyPage.jsx';
import MyApplicationsPage from './pages/student/MyApplicationsPage.jsx';
import DonorDashboard    from './pages/donor/Donordashboard.jsx';
import DonorMatchingPage from './pages/donor/DonorMatchingPage.jsx';
import ImpactPage        from './pages/donor/ImpactPage.jsx';
import PaymentsPage from './pages/shared/PaymentsPage.jsx';
import ProfilePage  from './pages/shared/ProfilePage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';

const ROLE_PAGES = {
  admin: {
    dashboard: AdminDashboard, students: StudentsPage, donors: DonorsPage,
    applications: ApplicationsPage, matching: MatchingPage, analytics: AnalyticsPage,
    payments: PaymentsPage, profile: ProfilePage,
  },
  student: {
    dashboard: StudentDashboard, apply: ApplyPage, myapps: MyApplicationsPage,
    payments: PaymentsPage, profile: ProfilePage,
  },
  donor: {
    dashboard: DonorDashboard, matching: DonorMatchingPage, impact: ImpactPage,
    payments: PaymentsPage, profile: ProfilePage,
  },
};

function Router() {
  const { currentUser, activePage, authView, setAuthView } = useApp();

  // Logged in — always show dashboard regardless of authView
  if (currentUser) {
    const pages = ROLE_PAGES[currentUser.role] || {};
    const Page  = pages[activePage] || pages.dashboard;
    return (
      <div className="app-shell">
        <Sidebar />
        <div className="main-area">
          <Topbar />
          <main className="page-scroll">
            <Page />
          </main>
        </div>
      </div>
    );
  }

  // Not logged in
  if (authView === 'login') {
    return <LoginPage onBack={() => setAuthView('landing')} />;
  }

  if (authView === 'register') {
    return <RegisterPage onBack={() => setAuthView('landing')} onDone={() => setAuthView('login')} />;
  }

  return <LandingPage onLogin={() => setAuthView('login')} onRegister={() => setAuthView('register')} />;
}
export default function App() {
  return (
    <AppProvider>
      <Router />
    </AppProvider>
  );
}