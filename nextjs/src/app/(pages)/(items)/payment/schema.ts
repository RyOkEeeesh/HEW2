import { z } from 'zod';

export const paymentSchema = z.object({
  postName: z.string().min(1, '氏名を入力してください'),
  postNumber: z
    .string()
    .min(1, '郵便番号を入力してください')
    .regex(/^\d{3}-?\d{4}$/, '郵便番号は7桁の数字（ハイフン可）で入力してください'),
  phoneNumber: z
    .string()
    .min(1, '電話番号を入力してください')
    .regex(/^0\d{1,4}-?\d{1,4}-?\d{3,4}$/, '電話番号の形式が正しくありません'),
  address: z.string().min(1, '住所を入力してください'),
});

export type PaymentForm = z.infer<typeof paymentSchema>;
