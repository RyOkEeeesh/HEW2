type customize = {
    image: string[]
    product_name: string
    product_desc: string
    tag: string[]
    price: number 
}

type products = {
    product: Pick<customize, "image" | "product_name" | "price">
    similar: string[]
    hoge: string[]
    recommand: string[]
}