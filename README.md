# HEW2 マンホール本舗

## 企画概要

中にあるマンホール売ります  
カスタムマンホールも作れます

## 現状の課題

- バックエンド何にするか
- ご当地マンホールの種類が多い
- マンホールの種類（大きさ、丸・角蓋、プリントシール蓋）＝＞全部採用するのか
- 値段
- [ChatGPT](https://chatgpt.com/s/t_685a164e1a4c819188618e0c2d64d22c)

## プロジェクトのゴール設定

- ご当地マンホールの販売
- マイカスタムマンホールが作成できるようになる
- 自分でデザインしたマンホールを売ることができる
- js を理解し、自分である程度かけるようになる

## 業務要件

### 現状のフロー

- [敷地内マンホール売ってるサイト](https://www.gaikou.yamato8.biz/manh1/?yclid=YSS.1001169419.EAIaIQobChMI4NOEmP-IjgMVmugWBR3o8wETEAAYASAAEgKM0vD_BwE&sa_p=YSA&sa_cc=1001169419&sa_t=1750732049332&sa_ra=87)
- [マンホールの作り方](https://www.nagashima-imono.co.jp/wp/wp-content/uploads/2019/12/HowToMakeManholeCovers.pdf)
- [御当地マンホールミニ](https://ageless-goods.com/SHOP/19172/106539/list.html)
- [埼玉県ご当地マンホール img データ](https://www.pref.saitama.lg.jp/c1501/manhole/designmanhole.html)

### 構築後のフロー

- 自分の好きなマンホールを家に置くことができる
- 好きなご当地マンホールを買うことができる
- 2Dcad,3Dcad を利用しなくてもデザイン制作できる

## 機能要件

- デザインを出品できる
- カスタムできる
  - マウス手書き、ベジェ曲線補助、オブジェクトの設置が可能
- 買える
- ユーザ情報登録
- 注文管理

## 非機能要件

- モバイル UI
- ライト/ダークモード
- 商品タグ / 商品カテゴリ

## 予算

なし

#技術的リンク

- [approuter](https://zenn.dev/yamadadayo123/articles/6cb4f586de0183)
