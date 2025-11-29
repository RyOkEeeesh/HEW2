'use client';

import { getItem } from "@/app/api/_sqlcall/item";
import { getOrderHistory } from "@/app/api/_sqlcall/sales";
import { getAllUsers } from "@/app/api/_sqlcall/user";
import { users } from "@/app/lib/_sql/_schema";
import { useEffect, useState } from "react";


type User = typeof users.$inferSelect;
type UserWithoutPassword = Omit<User, 'password'>;

export default function Home() {
  const [users, setUsers] = useState<UserWithoutPassword[]>([]);
  const [buyhistory, setBuyHistory] = useState<any[]>([]);
  const [itemUser, setItemUser] = useState<any[]>([]);
  const [item, setItem] = useState<any[]>([]);
  useEffect(() => {
    // getOrderHistory().then(res => {
    //   setBuyHistory(res);
    // })
    getAllUsers().then(res => {
      console.log(res);
      setUsers(res);
    });
    getItem({ limit: 10 }).then(res => {
      if(res.error){
        console.log(res.error);
      }
      setItem(res.data || [])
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
      {itemUser.length === 0 ? (
        <p>データを読み込み中...</p>
      ) : (
        <pre style={{
          padding: '15px',
          borderRadius: '5px'
        }}>
          {JSON.stringify(item, null, 2)}
        </pre>
      )}

      {item.length === 0 ? (
        <p>データを読み込み中...</p>
      ) : (
        <div>
          <pre style={{
            padding: '15px',
            borderRadius: '5px'
          }}>
            {JSON.stringify(item, null, 2)}
          </pre>
        </div>

      )}
    </div>
  </div>);
}