import Hed from "../@hedder/page";
import Navgation from "../@nav/page";


export default function MainNavgation({ children }: { children: React.ReactNode }) {
  return <div className="size-full">
    <Hed login={false} />
    <Navgation>
      {children}
    </Navgation>
  </div>
}