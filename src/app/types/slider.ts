export type slider = {
  url: string,
  clickLink?: string
}

export const createSlider = (props: slider): slider => {
  return {
    url: props.url,
    clickLink: props.clickLink
  }
}