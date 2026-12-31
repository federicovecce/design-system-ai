import { Navigate, Outlet, Route, Routes, useHref, useLocation, useNavigate } from 'react-router';
import { Sidebar, TopBar } from '@federicovecce/design-system';
import { useAppTranslator, type MessageKey } from './i18n/translator';
import { OrderList } from './pages/OrderList';
import { EditOrder, NewOrder } from './pages/OrderForm';
import { OrderDetail } from './pages/OrderDetail';
import { Preferences } from './pages/Preferences';
import { Title } from './pages/Title';
import { SignIn } from './pages/SignIn';
import { Logo } from './brand/Logo';
import { useSession } from './session/SessionProvider';

// The sections of the sidebar: the router path and the label key.
const SECTIONS: { path: string; labelKey: MessageKey }[] = [
  { path: '/orders', labelKey: 'list.title' },
  { path: '/preferences', labelKey: 'menu.preferences' },
];

// The package sidebar does not know the router. It receives the full addresses
// (with the GitHub Pages base, thanks to useHref) and, with onNavigate, leaves the page
// change to the router. The current section is the one whose path starts the current address:
// /orders/O-1001 belongs to Orders.
function Navigation() {
  const { t } = useAppTranslator();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const ordersHref = useHref('/orders');
  const preferencesHref = useHref('/preferences');
  const href = [ordersHref, preferencesHref];
  const items = SECTIONS.map((s, i) => ({ href: href[i], label: t(s.labelKey) }));
  const current = SECTIONS.findIndex((s) => pathname === s.path || pathname.startsWith(`${s.path}/`));
  return (
    <Sidebar
      items={items}
      current={current >= 0 ? href[current] : undefined}
      onNavigate={(destination) => navigate(SECTIONS[href.indexOf(destination)].path)}
    />
  );
}

// The package header, with the Acme brand and the session. Sign in leads to the sign-in
// page; Sign out ends the session and goes back there.
function Header() {
  const { t } = useAppTranslator();
  const { user, signOut } = useSession();
  const navigate = useNavigate();
  const homeHref = useHref('/orders');
  return (
    <TopBar
      brand={
        <>
          <Logo />
          <span>{t('brand.name')}</span>
        </>
      }
      brandHref={homeHref}
      onNavigate={() => navigate('/orders')}
      user={user}
      onSignIn={() => navigate('/sign-in')}
      onSignOut={() => {
        signOut();
        navigate('/sign-in', { replace: true });
      }}
    />
  );
}

// Every page has the header at the top and the content below, at least as tall as the window.
function WithHeader() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <div className="flex flex-1 flex-col">
        <Outlet />
      </div>
    </div>
  );
}

// The application pages require a signed-in user. Without one, you go to the sign-in page,
// which brings you back here after signing in.
function Protected() {
  const { user } = useSession();
  const { pathname, search } = useLocation();
  if (!user) return <Navigate to="/sign-in" replace state={{ from: pathname + search }} />;
  return <Outlet />;
}

// Above the md breakpoint the sidebar is a column on the left, as wide as the
// layout.column.min token, and the content fills the rest. Below, the bar sits above the content.
function Layout() {
  return (
    <div className="flex-1 md:flex">
      <div className="md:w-(--container-column-min) md:shrink-0">
        <Navigation />
      </div>
      <div className="flex-1 p-lg">
        <Outlet />
      </div>
    </div>
  );
}

// The sign-in page has no sidebar: the sections cannot be reached yet.
function SignInPage() {
  return (
    <div className="p-lg">
      <SignIn />
    </div>
  );
}

function NotFound() {
  const { t } = useAppTranslator();
  return (
    <main>
      <Title messageKey="page.notFound" />
      <p>{t('page.notFoundText')}</p>
    </main>
  );
}

export function App() {
  return (
    <Routes>
      <Route element={<WithHeader />}>
        <Route path="sign-in" element={<SignInPage />} />
        <Route element={<Protected />}>
          <Route element={<Layout />}>
            <Route index element={<Navigate to="/orders" replace />} />
            <Route path="orders" element={<OrderList />} />
            <Route path="orders/new" element={<NewOrder />} />
            <Route path="orders/:id" element={<OrderDetail />} />
            <Route path="orders/:id/edit" element={<EditOrder />} />
            <Route path="preferences" element={<Preferences />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}
