type Customize = {
    image: string[];
    productName: string;
    productDesc: string;
    tag: string[];
    price: number;
};

type products = {
    product: Pick<customize, "image" | "product_name" | "price">
    similar: string[]
    hoge: string[]
    recommand: string[]
}