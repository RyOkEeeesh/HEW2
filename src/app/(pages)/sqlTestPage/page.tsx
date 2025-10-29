'use client';

import { addUser, getBuyHistory, getUsers, getItems } from "@/app/lib/sql/page";
import { users } from "@/app/lib/sql/sql_class";
import { useEffect, useState } from "react";

type User = typeof users.$inferSelect;
type UserWithoutPassword = Omit<User, 'password'>;

export default function Home() {
  const [users, setUsers] = useState<UserWithoutPassword[]>([]);
  const [buyhistory, setBuyHistory] = useState<any[]>([]);
  const [item, setItem] = useState<any[]>([]);

  useEffect(() => {
    getBuyHistory().then(res => {
      setBuyHistory(res);
    })
    getUsers().then(res => {
      console.log(res);
      setUsers(res);
    });
    getItems({ id: 1 }).then(res => {
      setItem(res)
    })

  }, []);

  return (<div>
    <p>sqlテスト</p>
    <div>
      {users.length === 0 ? (
        <p>データを読み込み中...</p>
      ) : (
        <pre style={{
          padding: '15px',
          borderRadius: '5px'
        }}>
          {JSON.stringify(users, null, 2)}
        </pre>
      )}
      {buyhistory.length === 0 ? (
        <p>データを読み込み中...</p>
      ) : (
        <pre style={{
          padding: '15px',
          borderRadius: '5px'
        }}>
          {JSON.stringify(buyhistory, null, 2)}
        </pre>
      )}
      {item.length === 0 ? (
        <p>データを読み込み中...</p>
      ) : (
        <pre style={{
          padding: '15px',
          borderRadius: '5px'
        }}>
          {JSON.stringify(item, null, 2)}
        </pre>
      )}
    </div>
  </div>);
}