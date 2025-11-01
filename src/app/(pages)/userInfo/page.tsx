"use client"

import { useSession } from "next-auth/react"

export default function Info() {
  const { data: session, status } = useSession();
  return (<div>{status} </div>)
}