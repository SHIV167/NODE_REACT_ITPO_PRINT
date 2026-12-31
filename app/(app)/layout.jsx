import RequireAuth from '@/components/RequireAuth';
import Layout from '@/components/Layout';

export default function AppLayout({ children }) {
  return (
    <RequireAuth>
      <Layout>{children}</Layout>
    </RequireAuth>
  );
}
