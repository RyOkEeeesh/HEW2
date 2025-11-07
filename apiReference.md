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
  
  - getAvatar  
    ユーザーのプロフィール画像(生画像)を取得できます  

    ```typescript
    function getAvatar(): Promise<
    {error: null;data: string;} | 
    {error: string;data: null;} | null>
    ```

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
