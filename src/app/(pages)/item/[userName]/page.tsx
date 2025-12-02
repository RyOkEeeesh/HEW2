import MainNavgation from "@/app/lib/@MainNavgation/page";

type Props = {
  params: Promise<{
    userName: string;
  }>;
};

export default async function ItemPage({ params }: Props) {
  const { userName } = await params;
  const decodedUserName = decodeURIComponent(userName);

  return (
    <MainNavgation>
      <div className="p-10">
        <h1 className="text-2xl font-bold">ユーザーページ</h1>
        <p className="mt-4">ユーザー名: {decodedUserName}</p>
      </div>
    </MainNavgation>
  );
}