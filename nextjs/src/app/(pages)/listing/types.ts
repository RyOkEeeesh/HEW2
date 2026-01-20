import z from "zod";

z.config(z.locales.ja());
const ja = /^[ぁ-んァ-ン一-龥]+$/;
const en = /^[a-zA-Z0-9]+$/;
export const titleZod = z
  .string()
  .min(3, "商品名は3文字以上で入力してください")
  .max(20, "商品名は20文字以内で入力してください")
  .refine((val) => ja.test(val) || en.test(val), {
    message: "商品名は日本語または英数字のみが許可されています",
  });
export const descriptionZod = z
  .string()
  .min(3, "商品詳細は3文字以上で入力してください")
  .max(250, "商品詳細は250文字以内で入力してください")
  .refine((val) => ja.test(val) || en.test(val), {
    message: "商品詳細は日本語または英数字のみが許可されています",
  });
export const tagZod = z
  .string()
  .min(3, "タグは3文字以上で入力してください")
  .max(10, "タグは10文字以内で入力してください")
  .refine((val) => ja.test(val) || en.test(val), {
    message: "タグは日本語または英数字のみが許可されています",
  });

export const priceZod = z
  .number()
  .min(100, "価格は100円以上で入力してください")
  .max(1000000, "価格は100万円以内で入力してください");

export type tagType = z.infer<typeof tagZod>;
