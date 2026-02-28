import OpenStorePage from '../page';
import 'server-only';
import { isMyManhole } from './action';
type Props = {
  params: Promise<{
    publicID: string;
  }>;
};
export default async function Listing({ params }: Props) {
  const t = await (await params).publicID;
  const q = await isMyManhole({ publicID: t });
  if (q) {
    return <OpenStorePage publicID={t}></OpenStorePage>;
  } else return <OpenStorePage></OpenStorePage>;
}
