import 'server-only';
import { MainNavigation } from '@/app/components';
import ClientRendering from './clientRendering';

type Props = {
  params: Promise<{
    userName: string;
  }>;
};

export default async function Home({ params }: Props) {
  const t = await params;
  return (
    <MainNavigation>
      <div className="h-auto w-full bg-white">
        <ClientRendering userName={t.userName}></ClientRendering>
      </div>
    </MainNavigation>
  );
}
