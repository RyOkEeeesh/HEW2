import OpenStorePage from "../page";
import "server-only";
import { isMyManhole } from "./action";
type Props = {
  params: Promise<{
    publicID: string;
  }>;
};
export default async function Listing({ params }: Props) {
  const { publicID } = await params;
  const q = await isMyManhole({ publicID });
  if (q) {
    return <OpenStorePage publicID={publicID}></OpenStorePage>;
  } else return <OpenStorePage></OpenStorePage>;
}
