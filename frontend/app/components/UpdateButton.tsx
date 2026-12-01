"use client"

import { useRouter } from "next/navigation";
import { useState } from "react";

type Props = {
    id: number;
    title: string;
}

export default function UpdateButton({ id, title }: Props) {
    const router = useRouter();
    const [editedTitle, setEditedTitle] = useState(title);
    const [errorMessage, setErrorMessage] = useState("");
    const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";
    // タスクの更新をして成功したら一覧を更新して更新に失敗したら更新に失敗しましたと表示する
    const handleUpdate = async () => {
        try {
            setErrorMessage("")
            const res = await fetch(`${apiUrl}/tasks/${id}`, {
                method: "PATCH",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    task: {
                        title: editedTitle
                    }
                }),
            });

            if (res.ok) {
                router.refresh();
            } else {
                setErrorMessage("タスクの更新に失敗しました");
            }
        } catch {
            setErrorMessage("タスクの更新に失敗しました");
        }

    }
    return (
        <div>
            <input
                value={editedTitle}
                onChange={(e) => setEditedTitle(e.target.value)}
            />
            <button onClick={handleUpdate}>更新</button>
            {errorMessage && <p style={{ color: "red" }}>{errorMessage}</p>}
        </div>
    )
}