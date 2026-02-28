export type Slider = {
  url: string;
  clickLink: string;
};

export function createSlider(props: Partial<Slider> = {}): Slider {
  const { url = "http//...", clickLink = "http//" } = props;
  return { url, clickLink };
}
