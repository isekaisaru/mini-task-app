import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import UpdateButton from "../app/components/UpdateButton"
const mockRefresh = jest.fn();
jest.mock("next/navigation", () => ({
    useRouter: () => ({
        refresh: mockRefresh,
    })
}));

describe("UpdateButton", () => {
    beforeEach(() => {
        mockRefresh.mockClear();
    });

    it("更新に成功したら一覧を更新する", async () => {
        const fetchMock = jest.fn().mockResolvedValue({ ok: true });

        global.fetch = fetchMock;
        render(<UpdateButton id={1} title="元のタイトル" />)
        fireEvent.click(screen.getByText("更新"));

        await waitFor(() => {
            expect(fetchMock).toHaveBeenCalled();
            expect(mockRefresh).toHaveBeenCalled();
        })
    })

    it("更新に失敗したら案内を表示し、入力を残す", async () => {
        const fetchMock = jest.fn().mockResolvedValue({ ok: false, status: 422 });

        global.fetch = fetchMock;
        render(<UpdateButton id={1} title="元のタイトル" />)

        fireEvent.change(screen.getByRole("textbox"), {
            target: {
                value: "変更後のタイトル"
            }
        });
        fireEvent.click(screen.getByText("更新"));

        await waitFor(() => {
            expect(fetchMock).toHaveBeenCalled();
            expect(mockRefresh).not.toHaveBeenCalled();
            expect(screen.getByText("タスクの更新に失敗しました")).toBeInTheDocument();
            expect(screen.getByRole("textbox")).toHaveValue("変更後のタイトル");
        })
    })
    it("通信に失敗したら案内を表示し、入力を残す", async () => {
        const fetchMock = jest.fn().mockRejectedValue(new Error("通信エラー"))

        global.fetch = fetchMock;
        render(<UpdateButton id={1} title="元のタイトル" />)
        fireEvent.change(screen.getByRole("textbox"), {
            target: {
                value: "変更後のタイトル"
            }
        })

        fireEvent.click(screen.getByText("更新"));

        await waitFor(() => {
            expect(fetchMock).toHaveBeenCalled();
            expect(mockRefresh).not.toHaveBeenCalled();
            expect(screen.getByText("タスクの更新に失敗しました")).toBeInTheDocument();
            expect(screen.getByRole("textbox")).toHaveValue("変更後のタイトル");
        })
    })

    it("失敗後に再送して成功したらエラー表示が消える", async () => {
        const fetchMock = jest.fn().mockResolvedValueOnce({ ok: false }).mockResolvedValueOnce({ ok: true });

        global.fetch = fetchMock;
        render(<UpdateButton id={1} title="元のタイトル" />)
        fireEvent.click(screen.getByText("更新"));

        await waitFor(() => {
            expect(fetchMock).toHaveBeenCalled();
            expect(mockRefresh).not.toHaveBeenCalled();
            expect(screen.getByText("タスクの更新に失敗しました")).toBeInTheDocument();
        })
        fireEvent.click(screen.getByText("更新"))
        await waitFor(() => {
            expect(mockRefresh).toHaveBeenCalled();
            expect(screen.queryByText("タスクの更新に失敗しました")).not.toBeInTheDocument();
        })
    })
})