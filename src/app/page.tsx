import Hed from "./@hedder/page";
import Navgation from "./@nav/page";

export default function Home() {
  return (
    <div className="size-full">
      <Hed login={false} />
      <Navgation />
    </div>
  );
}
