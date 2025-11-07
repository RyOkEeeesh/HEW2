export type Slider = {
  url: string;
  clickLink?: string;
}

const slider: Slider = {
  url: 'http//...',
  clickLink: 'http//'
}

export function createSlider(props: Slider): Slider {
  const { url, clickLink } = props;
  return { url, clickLink };
}

console.log(createSlider(slider));