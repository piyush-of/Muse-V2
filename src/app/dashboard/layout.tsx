import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { Providers } from '@/providers/providers';
import DashboardShell from '@/components/dashboard/DashboardShell';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) {
    redirect('/');
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { latitude: true, longitude: true },
  });

  return (
    <Providers>
      <DashboardShell
        user={session.user}
        hasLocation={Boolean(dbUser?.latitude != null && dbUser?.longitude != null)}
      >
        {children}
      </DashboardShell>
    </Providers>
  );
}
