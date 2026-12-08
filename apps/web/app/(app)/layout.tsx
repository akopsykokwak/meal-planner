import { ResponsiveShell } from "@/components/layout/ResponsiveShell";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return <ResponsiveShell>{children}</ResponsiveShell>;
}
