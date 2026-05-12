import { SettingsLayout } from '@/components/layouts/SettingsLayout';

export default function AdminSettingsLayout({ children }: { children: React.ReactNode }) {
  return <SettingsLayout role="admin">{children}</SettingsLayout>;
}
