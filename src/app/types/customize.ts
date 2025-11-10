type Customize = {
    image: string[];
    productName: string;
    productDesc: string;
    tag: string[];
    price: number;
};

type Products = {
    product: Pick<Customize, "image" | "productName" | "price">;
    similar: string[];
    hoge: string[];
    recommand: string[];
};