# ユーザ (/api/user/\*)

- UserInfo(ServerAction)
  - info  
    ユーザアイコンと紹介文を取得できます  

    ```typescript
    function info(): Promise<{
        avatar: {
            error: string | null;
            data: string | null;
        } | null;
        introduction: string | null;
    } | null>
    ```
<<<<<<< HEAD
  
=======

>>>>>>> origin/development_branch
  - getAvatar  
    ユーザーのプロフィール画像(生画像)を取得できます  

    ```typescript
<<<<<<< HEAD
    function getAvatar(): Promise<
=======
    function getAvatar(): Promise<{
>>>>>>> origin/development_branch
    {error: null;data: string;} | 
    {error: string;data: null;} | null>
    ```

<<<<<<< HEAD
=======
  - getPrefecture  
    ユーザーの都道府県情報を取得できます  

    ```typescript
    function getPrefecture(): Promise<Array<{ pref: string }>>
    ```

  - getBuyHistory  
    ユーザーの購入履歴を取得できます（ページネーション対応）  

    ```typescript
    function getBuyHistory(min: number, limit: number): Promise<Array<{
        salesID: number;
        saleDate: string;
        status: string;
        deliveryID: number;
        totalAmount: number;
    }>>
    ```

  - chengeProfile  
    ユーザー情報（ニックネーム、メール、自己紹介、都道府県、支払い情報）を更新できます  

    ```typescript
    function chengeProfile(params: {
        user?: string;
        mail?: string;
        intrd?: string;
        pref?: string;
        paym?: string;
    }): Promise<void>
    ```

>>>>>>> origin/development_branch
- utilities/authentication(ServerAction)
  - getAuth  
    セッションの確認を行います  

    ```typescript
    function getAuth(): Promise<{
        AuthSuccess:{
        error: null;
        errorMessage: null;
        data: number;
        }|
        AuthError:{
        error: number;
        errorMessage: string;
        data: null;
        };
    }>
    ```
<<<<<<< HEAD
=======

# データベース操作 (/api/_sqlcall/\*)

## cart.ts

### getCart
 カート内のアイテム一覧を取得します
**入力値:**
```typescript
params: {
  userID: number;  // ユーザーID
}
```

**戻り値:**
```typescript
Promise<{
  success: true;
  data: Array<{
    quantity: number;           // 数量
    salesDetailsID: number;     // 販売詳細ID
    price: number;             // 価格
    creatorID: number;         // 作成者ID
    productName: string;       // 商品名
    productID: number;         // 商品ID
    materialName: string;      // 素材名
    size: {
      wid: number;            // 幅
      hed: number;            // 高さ
      dep: number;            // 奥行き
    };
    stock: number;            // 在庫数
  }>;
} | {
  success: false;
  error: string;
  data: [];
}>
```

---

### addOrUpdateCartItem
カートにアイテムを追加または数量を更新します

**入力値:**
```typescript
params: {
  userID: number;              // ユーザーID
  productDetailID: number;     // 商品詳細ID
  action: 
    | { quantity: number; }    // 数量変更（正の値で追加、負の値で削減）
    | { remove: boolean; };    // true の場合は削除
}
```

**戻り値:**
```typescript
Promise<{
  success: true;
  data: SalesDetails | null;
  message: string;  // "カートに追加しました" or "カートを更新しました" or "正常に削除されました"
} | {
  success: false;
  error: string;
  data: null;
}>
```

---

### confirmOrder
カートの注文を確定します（deliveryIDを設定）

**入力値:**
```typescript
params: {
  userID: number;      // ユーザーID
  deliveryID: number;  // 配送ID
}
```

**戻り値:**
```typescript
Promise<{
  success: true;
  data: Sales;
  message: string;  // "注文が確定しました"
} | {
  success: false;
  error: string;
  data: null;
}>
```

---

## item.ts

### getItemsByUserId
ユーザーIDから商品一覧を取得します

**入力値:**
```typescript
params: {
  id: number;  // ユーザーID
}
```

**戻り値:**
```typescript
Promise<{
  data: Products[];
  error: null;
} | undefined>
```

---

### getItemByUserAndProductName
ユーザー名と商品名から商品情報を取得します

**入力値:**
```typescript
params: {
  name: string;         // ユーザーのニックネーム
  productName: string;  // 商品名
}
```

**戻り値:**
```typescript
Promise<{
  data: Array<{
    T_products: Products;
    T_users: Users;
  }>;
  error: null;
} | {
  data: null;
  error: any;
}>
```

---

### getProductDetailsById
商品詳細IDから商品詳細情報を取得します

**入力値:**
```typescript
params: {
  id: number;  // 商品詳細ID
}
```

**戻り値:**
```typescript
Promise<{
  data: ProductDetails[];
  error: null;
} | {
  data: null;
  error: any;
}>
```

---

### getUserByProductDetailId
商品詳細IDからユーザー情報を取得します

**入力値:**
```typescript
params: {
  id: number;  // 商品詳細ID
}
```

**戻り値:**
```typescript
Promise<{
  data: Array<{ user: Users }>;
  error: null;
} | {
  data: null;
  error: any;
}>
```

---

### getItemTags
商品IDからタグ情報を取得します

**入力値:**
```typescript
params: {
  productID: number;  // 商品ID
}
```

**戻り値:**
```typescript
Promise<{
  data: Array<{
    T_tags: Tags;
    T_categories: Categories;
  }>;
  error: null;
} | {
  data: null;
  error: any;
}>
```

---

### getProductByDetailId
商品詳細IDから商品詳細情報を取得します

**入力値:**
```typescript
params: {
  id: number;  // 商品詳細ID
}
```

**戻り値:**
```typescript
Promise<{
  data: ProductDetails[];
  error: null;
} | {
  data: null;
  error: any;
}>
```

---

### findProductDetails
商品IDとオブジェクトIDから商品詳細を検索します

**入力値:**
```typescript
params: {
  productID: number;  // 商品ID
  objectID: number;   // オブジェクトID
}
```

**戻り値:**
```typescript
Promise<{
  data: ProductDetails[];
  error: null;
} | {
  data: null;
  error: any;
}>
```

---

### createProductDetails
新しい商品詳細を作成します

**入力値:**
```typescript
params: {
  productID: number;  // 商品ID
  objectID: number;   // オブジェクトID
}
```

**戻り値:**
```typescript
Promise<{
  data: ProductDetails;
  error: null;
} | {
  data: null;
  error: any;
}>
```

---

## material.ts

### getAllMaterials
すべての素材情報を取得します

**入力値:**
なし

**戻り値:**
```typescript
Promise<{
  data: Material[];
  error: null;
} | {
  data: null;
  error: any;
}>
```

---

## sales.ts

### getOrderHistory
ユーザーの注文履歴を取得します

**入力値:**
```typescript
params: {
  id: number;  // ユーザーID
}
```

**戻り値:**
```typescript
Promise<{
  data: Sales[];
  error: null;
} | {
  data: null;
  error: any;
}>
```

---

## user.ts

### getAllUsers
すべてのユーザー情報を取得します（パスワードを除く）

**入力値:**
なし

**戻り値:**
```typescript
Promise<Array<{
  id: number;
  name: string;
  nickName: string;
  email: string;
  birthday: string;
  phone: string;
  introduction: string;
  prefecture: string;
}>>
```

---

### getPurchaseHistory
ユーザーの購入履歴を取得します（ページネーション対応）

**入力値:**
```typescript
params: {
  id: number;   // ユーザーID
  min: number;  // オフセット（開始位置）
  max: number;  // 取得件数の上限
}
```

**戻り値:**
```typescript
Promise<Array<{
  salesID: number;       // 販売ID
  saleDate: string;      // 販売日
  status: string;        // 配送ステータス
  deliveryID: number;    // 配送ID
  totalAmount: number;   // 合計金額
}>>
```

---

### findUserByEmail
メールアドレスからユーザー情報を取得します

**入力値:**
```typescript
email: string;  // メールアドレス
```

**戻り値:**
```typescript
Promise<Users | null>
```

---

### findUserByNickname
ニックネームからユーザー情報を取得します

**入力値:**
```typescript
nickname: string;  // ニックネーム
```

**戻り値:**
```typescript
Promise<Users | null>
```

---

### createUser
新しいユーザーを作成します

**入力値:**
```typescript
params: {
  password: string;  // パスワード（ハッシュ化されます）
  email: string;     // メールアドレス
}
```

**戻り値:**
```typescript
Promise<boolean>  // 成功時: true、失敗時: false
```

**備考:**
- ユニークなニックネームが自動生成されます
- パスワードはbcryptでハッシュ化されます

---

### validateUserLogin
ユーザーのログイン認証を行います

**入力値:**
```typescript
params: {
  email: string;     // メールアドレス
  password: string;  // パスワード
}
```

**戻り値:**
```typescript
Promise<boolean>  // 認証成功: true、失敗: false
```

---

### updateNickname
ユーザーのニックネームを更新します

**入力値:**
```typescript
params: {
  userId: number;        // ユーザーID
  newNickname: string;   // 新しいニックネーム
}
```

**戻り値:**
```typescript
Promise<Users | null>  // 更新後のユーザー情報、失敗時: null
```

**エラー:**
- ニックネームが既に使用されている場合は例外をスロー

---

### getUserIdByEmail
メールアドレスからユーザーIDを取得します

**入力値:**
```typescript
params: {
  email: string;  // メールアドレス
}
```

**戻り値:**
```typescript
Promise<{
  data: number;
  error: null;
} | {
  data: number[] | null;
  error: string;  // "Multiple IDs" または エラーメッセージ
}>
```

---

### getUserIntroduction
ユーザーの自己紹介文を取得します

**入力値:**
```typescript
params: {
  id: number;  // ユーザーID
}
```

**戻り値:**
```typescript
Promise<{
  introduction: string;
} | null>
```

---

### getUserPrefecture
ユーザーの都道府県情報を取得します

**入力値:**
```typescript
params: {
  id: number;  // ユーザーID
}
```

**戻り値:**
```typescript
Promise<Array<{
  pref: string;
}>>
```
>>>>>>> origin/development_branch
