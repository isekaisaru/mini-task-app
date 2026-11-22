'use client'
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function TaskForm() {
    const [title, setTitle] = useState('');
    const [durationMinutes, setDurationMinutes] = useState("15");
    const [scheduledOn, setScheduledOn] = useState('');
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const router = useRouter();
    const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

    const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (isSubmitting) return;

        if (title.trim() === "") {
            setMessage("タイトルを入力してください");
            return;
        }
        setIsSubmitting(true);
        const task = {
            title,
            duration_minutes: Number(durationMinutes),
            scheduled_on: scheduledOn,
        };
        try {

            const res = await fetch(`${apiUrl}/tasks`, {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ task }),
            });
            if (res.ok) {
                setTitle('');
                setDurationMinutes("15");
                setScheduledOn('');
                setMessage('タスクが作成されました');
                router.refresh();
            } else {
                if (res.status === 401) {
                    setMessage("再ログインしてください");
                } else {
                    const data = await res.json();
                    if (res.status === 422 && Array.isArray(data.errors) && typeof data.errors[0] === 'string') {
                        setMessage(data.errors[0] || 'タスクの作成に失敗しました');
                    } else {
                        setMessage('タスクの作成に失敗しました');
                    }
                }
            }
        } catch {
            setMessage("タスクの作成に失敗しました");
        } finally {
            setIsSubmitting(false);

        }
    };



    return (
        <form onSubmit={handleSubmit} >
            <label htmlFor="title">タイトル</label>
            <input id="title" name="title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} />
            <label htmlFor="duration_minutes">実行時間</label>
            <input id="duration_minutes" name="duration_minutes" type="number" value={durationMinutes} onChange={(e) => setDurationMinutes(e.target.value)} />
            <label htmlFor="scheduled_on">実行日</label>
            <input id="scheduled_on" name="scheduled_on" type="date" value={scheduledOn} onChange={(e) => setScheduledOn(e.target.value)} />
            <button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'タスクを作成中...' : 'タスクを作成'}</button>
            {message && <p>{message}</p>}
        </form>
    );
}