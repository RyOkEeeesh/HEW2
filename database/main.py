import subprocess
import shutil
import time
import os

CONTAINER_NAME = "my_postgres"
DB_ROOT_PASSWORD = "qqq"
BACKUP_FILE = "main.sql"
DB_DATA_DIR = "./db_data"


def run_command(command: list[str] | str, shell: bool = False, capture: bool = False):
    if isinstance(command, str):
        print(f"\n> {command}")
    else:
        print(f"\n> {' '.join(command)}")

    try:
        result = subprocess.run(
            command, shell=shell, check=True, capture_output=capture, text=True
        )
        return result
    except subprocess.CalledProcessError as e:
        print(f"エラー: コマンド実行中にエラーが発生しました。")
        print(f"コマンド: {e.cmd}")
        print(f"リターンコード: {e.returncode}")
        exit(1)
    except FileNotFoundError:
        print(
            f"エラー: コマンドが見つかりません。Dockerやdocker-composeはインストールされていますか？"
        )
        exit(1)


def startup():
    """コンテナのクリーンアップと起動を行う"""
    print("--- データベース環境をリセット＆起動します ---")
    # 1. 既存のコンテナを停止・削除
    run_command(["docker", "compose", "down", "--volumes"])
    # 2. 古いデータボリュームを削除
    print(f"\n> Deleting directory: {DB_DATA_DIR}")
    if os.path.exists(DB_DATA_DIR):
        shutil.rmtree(DB_DATA_DIR)
        print(f"'{DB_DATA_DIR}' を削除しました。")
    else:
        print(f"'{DB_DATA_DIR}' は存在しないため、削除をスキップしました。")
    run_command(["docker", "compose", "up", "-d"])
    print("\n> データベースの起動を待っています...")
    time.sleep(15)
    print("--- 起動完了 ---")

    # 3. バックアップファイルが存在する場合、リストアを試みる
    if os.path.exists(BACKUP_FILE):
        print(f"\n--- '{BACKUP_FILE}' が見つかりました。リストアを実行します ---")
        restore_backup()
    else:
        print(
            f"\n--- '{BACKUP_FILE}' が見つかりません。クリーンな状態で起動しました ---"
        )


def restore_backup():
    """バックアップファイルからデータベースをリストアする"""
    print(f"バックアップファイルをコンテナにコピーしています...")

    # バックアップファイルをコンテナにコピー
    copy_command = [
        "docker",
        "cp",
        BACKUP_FILE,
        f"{CONTAINER_NAME}:/tmp/restore.sql",
    ]
    run_command(copy_command)

    # psql でリストアを実行
    print(f"データベースをリストアしています...")
    restore_command = [
        "docker",
        "exec",
        "-i",
        "-e",
        f"PGPASSWORD={DB_ROOT_PASSWORD}",
        CONTAINER_NAME,
        "psql",
        "-U",
        "postgres",
        "-f",
        "/tmp/restore.sql",
    ]

    try:
        result = subprocess.run(
            restore_command, check=False, capture_output=True, text=True
        )
        # pg_dumpall の出力には既存ロールに関する警告が含まれる可能性があるため、
        # エラーがあっても続行する
        if result.returncode != 0:
            print(f"警告: リストア中に一部エラーがありました（通常は無視できます）")
            if result.stderr:
                # ERRORのみ表示（WARNINGは除外）
                errors = [
                    line
                    for line in result.stderr.split("\n")
                    if "ERROR" in line and "already exists" not in line
                ]
                if errors:
                    print("\n".join(errors[:5]))  # 最初の5つのエラーのみ表示
        print(f"--- リストア完了 ---")
    except Exception as e:
        print(f"リストア中に予期しないエラーが発生しました: {e}")
        print("データベースはクリーンな状態で起動されています。")


def interactive_session():
    print("\n--- Postgres の CUI (psql) に接続します ---")
    print("セッションを終了するには '\\q' と入力するか、Ctrl+C を押してください。")

    # psql は PGPASSWORD 環境変数でパスワードを渡すのが簡単です
    command = [
        "docker",
        "exec",
        "-it",
        "-e",
        f"PGPASSWORD={DB_ROOT_PASSWORD}",
        CONTAINER_NAME,
        "psql",
        "-U",
        "postgres",
    ]

    subprocess.run(command)


def shutdown_and_backup():
    """データベースをバックアップし、コンテナを停止する"""
    print("--- セッションが終了しました ---")
    print(f"--- データベースを '{BACKUP_FILE}' にバックアップします ---")

    # Postgres: ユーザーデータベース一覧を取得（template を除外）
    show_databases_command = [
        "docker",
        "exec",
        "-e",
        f"PGPASSWORD={DB_ROOT_PASSWORD}",
        CONTAINER_NAME,
        "psql",
        "-U",
        "postgres",
        "-t",
        "-c",
        "SELECT datname FROM pg_database WHERE datistemplate = false;",
    ]

    result = run_command(show_databases_command, capture=True)

    all_databases = result.stdout.splitlines() if result and result.stdout else []
    # psql の出力には空行や余分な空白が入るので正規化してフィルタ
    user_databases = [
        db.strip()
        for db in all_databases
        if db.strip() and db.strip() not in ["postgres"]
    ]

    if not user_databases:
        print(
            "\nバックアップ対象のユーザーデータベースが見つかりませんでした。全データベースをダンプします。"
        )
    else:
        print(f"\nバックアップ対象: {', '.join(user_databases)}")

    # コンテナ内でダンプファイルを作成してから、ホストにコピーする方式
    # （PowerShell のリダイレクトでアクセス拒否エラーが出るため）
    temp_dump_path = "/tmp/backup.sql"

    # 1. コンテナ内でダンプを作成
    dump_command = [
        "docker",
        "exec",
        "-e",
        f"PGPASSWORD={DB_ROOT_PASSWORD}",
        CONTAINER_NAME,
        "sh",
        "-c",
        f"pg_dumpall -U postgres > {temp_dump_path}",
    ]
    run_command(dump_command)

    # 2. コンテナからホストにコピー
    copy_command = [
        "docker",
        "cp",
        f"{CONTAINER_NAME}:{temp_dump_path}",
        BACKUP_FILE,
    ]
    run_command(copy_command)
    print(f"\n--- バックアップ完了 ---")
    print(f"\n> Deleting directory: {DB_DATA_DIR}")
    if os.path.exists(DB_DATA_DIR):
        shutil.rmtree(DB_DATA_DIR)
        print(f"'{DB_DATA_DIR}' を削除しました。")
    print(f"--- コンテナを停止します ---")
    run_command(["docker", "compose", "down"])
    print("\n--- すべての処理が完了しました ---")


if __name__ == "__main__":
    try:
        startup()
        interactive_session()
    except KeyboardInterrupt:
        # CUI接続中にCtrl+Cが押された場合、ここに飛んでくる
        print("\nCtrl+Cを検知しました。シャットダウン処理を開始します。")
    finally:
        shutdown_and_backup()
