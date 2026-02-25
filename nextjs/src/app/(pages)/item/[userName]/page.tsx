import "server-only";
import MainNavgation from "@/app/lib/@MainNavgation/page";
import ClientRendering from "./clientRendering";

type Props = {
  params: Promise<{
    userName: string;
  }>;
};

export default async function Home({ params }: Props) {
  const t = await params;
  return (
    <MainNavgation>
      <ClientRendering userName={t.userName}></ClientRendering>
    </MainNavgation>
  );
}
