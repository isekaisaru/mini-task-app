import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import TaskForm from "@/app/components/TaskForm";

const mockRefresh = jest.fn();


jest.mock("next/navigation", () => ({
    useRouter: () => ({
        refresh: mockRefresh
    })
}));

describe("TaskForm", () => {
    beforeEach(() => {
        mockRefresh.mockClear();
    });

    it("タイトルが空なら案内を表示し、　通信しない", () => {
        const fetchMock = jest.fn();
        global.fetch = fetchMock;

        render(<TaskForm />)
        fireEvent.change(screen.getByLabelText("タイトル"), {
            target: { value: "" }
        });
        fireEvent.click(screen.getByRole("button", { name: "タスクを作成" }));

        expect(screen.getByText("タイトルを入力してください")).toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalled();
    });
    it("タイトルが空白だけなら案内を表示し, 通信をしない", () => {
        const fetchMock = jest.fn();
        global.fetch = fetchMock;

        render(<TaskForm />)
        fireEvent.change(screen.getByLabelText("タイトル"), {
            target: { value: "   " }
        });
        fireEvent.click(screen.getByRole("button", { name: "タスクを作成" }));

        expect(screen.getByText("タイトルを入力してください")).toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalled();
    })
    it("タイトルを入力し直すと送信できる", async () => {
        const fetchMock = jest.fn().mockResolvedValue({ ok: true });
        global.fetch = fetchMock;

        render(<TaskForm />);

        // 空のまま送信すると案内が表示される。
        fireEvent.click(screen.getByRole("button", { name: "タスクを作成" }));
        expect(screen.getByText("タイトルを入力してください")).toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalled();

        // タイトルを入力して、もう一度送信する。
        fireEvent.change(screen.getByLabelText("タイトル"), {
            target: { value: "勉強する" },
        });
        fireEvent.click(screen.getByRole("button", { name: "タスクを作成" }));

        // 非同期通信の処理が待って確認をする。
        await waitFor(() => {
            expect(fetchMock).toHaveBeenCalledTimes(1);
        });

        // 成功メッセージが表示され、タイトル欄が空欄になることを確認する。
        expect(await screen.findByText("タスクが作成されました")).toBeInTheDocument();
        expect(screen.getByLabelText("タイトル")).toHaveValue("");
        expect(mockRefresh).toHaveBeenCalledTimes(1);
    });

    it("ログインしていないなら再ログインしてくださいと表示される", async () => {
        const fetchMock = jest.fn().mockResolvedValue({ ok: false, status: 401 });
        global.fetch = fetchMock;

        render(<TaskForm />);

        fireEvent.change(screen.getByLabelText("タイトル"), {
            target: { value: "勉強する" },
        })
        fireEvent.click(screen.getByRole("button", { name: "タスクを作成" }));
        expect(await screen.findByText("再ログインしてください")).toBeInTheDocument();
        expect(screen.getByLabelText("タイトル")).toHaveValue("勉強する");
        expect(mockRefresh).not.toHaveBeenCalled();
    })
    it("入力内容に問題があれば問題がありますと表示される", async () => {
        const fetchMock = jest.fn().mockResolvedValue({ ok: false, status: 422, json: async () => ({ errors: ["入力内容に問題があります"] }), });
        global.fetch = fetchMock;

        render(<TaskForm />);

        fireEvent.change(screen.getByLabelText("タイトル"), {
            target: { value: "勉強する" },
        })
        fireEvent.click(screen.getByRole("button", { name: "タスクを作成" }));
        expect(await screen.findByText("入力内容に問題があります")).toBeInTheDocument();
        expect(screen.getByLabelText("タイトル")).toHaveValue("勉強する");
        expect(mockRefresh).not.toHaveBeenCalled();
    })
    it("403なら共通の失敗メッセージを表示する", async () => {
        const fetchMock = jest.fn().mockResolvedValue({ ok: false, status: 403, json: async () => ({ error: "不正なリクエストです" }), });
        global.fetch = fetchMock;

        render(<TaskForm />);

        fireEvent.change(screen.getByLabelText("タイトル"), {
            target: { value: "勉強する" },
        })
        fireEvent.click(screen.getByRole("button", { name: "タスクを作成" }));
        expect(await screen.findByText("タスクの作成に失敗しました")).toBeInTheDocument();
        expect(screen.getByLabelText("タイトル")).toHaveValue("勉強する");
        expect(mockRefresh).not.toHaveBeenCalled();
    })
    it("通信が失敗したら共通の失敗メッセージを送る", async () => {
        const fetchMock = jest.fn().mockRejectedValue(new Error("通信エラー"));
        global.fetch = fetchMock

        render(<TaskForm />);

        fireEvent.change(screen.getByLabelText("タイトル"), {
            target: { value: "勉強する" },
        })
        fireEvent.click(screen.getByRole("button", { name: "タスクを作成" }));
        expect(await screen.findByText("タスクの作成に失敗しました")).toBeInTheDocument();
        expect(screen.getByLabelText("タイトル")).toHaveValue("勉強する");
        expect(mockRefresh).not.toHaveBeenCalled();
    })
    it("422でerrorsが配列でなければ共通メッセージを表示する", async () => {
        const fetchMock = jest.fn().mockResolvedValue({ ok: false, status: 422, json: async () => ({ errors: "想定外の形式" }), });
        global.fetch = fetchMock;

        render(<TaskForm />);

        fireEvent.change(screen.getByLabelText("タイトル"), {
            target: { value: "勉強する" },
        })
        fireEvent.click(screen.getByRole("button", { name: "タスクを作成" }));
        expect(await screen.findByText("タスクの作成に失敗しました")).toBeInTheDocument();
        expect(screen.getByLabelText("タイトル")).toHaveValue("勉強する");
        expect(mockRefresh).not.toHaveBeenCalled();
    })
    it("422でerrorsの中身が文字列でなければ共通メッセージを表示する", async () => {
        const fetchMock = jest.fn().mockResolvedValue({ ok: false, status: 422, json: async () => ({ errors: [{}] }), });
        global.fetch = fetchMock;

        render(<TaskForm />);

        fireEvent.change(screen.getByLabelText("タイトル"), {
            target: { value: "勉強する" },
        })
        fireEvent.click(screen.getByRole("button", { name: "タスクを作成" }));
        expect(await screen.findByText("タスクの作成に失敗しました")).toBeInTheDocument();
        expect(screen.getByLabelText("タイトル")).toHaveValue("勉強する");
        expect(mockRefresh).not.toHaveBeenCalled();
    })


});