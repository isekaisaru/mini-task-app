"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

export default function SignUpPage() {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [passwordConfirmation, setPasswordConfirmation] = useState("")
    const [message, setMessage] = useState("")
    const [isSubmitting, setIsSubmitting] = useState(false)

    const router = useRouter()
    const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001"
    const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (isSubmitting) return
        setIsSubmitting(true)
        setMessage("")

        try {
            const res = await fetch(`${apiUrl}/users`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
                body: JSON.stringify({
                    user: {
                        email,
                        password,
                        password_confirmation:
                            passwordConfirmation,
                    },
                }),
            })
            if (res.ok) {
                router.push("/login")
            } else {
                const data = await res.json()
                if (Array.isArray(data.errors) && typeof data.errors[0] === "string") {
                    setMessage(data.errors[0])
                } else {
                    setMessage("ユーザー登録に失敗しました")
                }
            }
        } catch {
            setMessage("通信エラーが発生しました")
        } finally {
            setIsSubmitting(false)
        }
    }
    return (
        <div>
            <h1>ユーザー登録</h1>
            <form onSubmit={handleSubmit}>
                <label>Email:<input type="email" value={email}
                    onChange={(e) => setEmail(e.target.value)} />
                </label>
                <br />
                <label>password:<input type="password" value={password} onChange={(e) =>
                    setPassword(e.target.value)} />
                </label>
                <br />
                <label>password_confirmation:<input type="password" value={passwordConfirmation}
                    onChange={(e) => setPasswordConfirmation(e.target.value)} />
                </label>
                <br />
                {message && <p style={{ color: "red" }}>{message}</p>}
                <button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "登録中..." : "登録"}
                </button>
            </form>
            <p>
                すでにアカウントをお持ちですか？
                <Link href="/login">ログイン</Link>
            </p>
        </div>
    )
}