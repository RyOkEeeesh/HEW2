import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    // TODO: ここでデータベースからユーザーを検証する
    // 例: データベースクエリ、パスワードのハッシュ比較など

    // デモ用の簡単な検証 (実際の本番環境では使用しないでください)
    if (email && password) {
      // 成功時にユーザー情報を返す
      return NextResponse.json({
        id: '1',
        email: email,
        name: 'Test User',
      })
    }

    // 認証失敗
    return NextResponse.json(
      { error: 'Invalid credentials' },
      { status: 401 }
    )
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
