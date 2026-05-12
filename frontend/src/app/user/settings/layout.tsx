import { SettingsLayout } from '@/components/layouts/SettingsLayout';

export default function UserSettingsLayout({ children }: { children: React.ReactNode }) {
  return <SettingsLayout role="user">{children}</SettingsLayout>;
}
