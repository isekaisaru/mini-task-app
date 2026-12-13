// 1.Homeをインポートする
import Home from '@/app/page';
// 2. redirectのモック関数を作る
const mockRedirect = jest.fn((_url: string) => {
    throw new Error("NEXT_REDIRECT");
});
// 3. Next.jsの機能をモック化する
jest.mock("next/navigation", () => ({
    redirect: (url: string) => mockRedirect(url),
}));
jest.mock("next/headers", () => ({
    headers: async () => ({
        get: () => null,
    }),

}));
describe("Home", () => {
    // 4. テストの準備をする
    beforeEach(() => {
        mockRedirect.mockClear();
    });

    it("401が返った時はログイン画面へリダイレクトする",
        async () => {
            // 5. APIが401を返す状況を作る
            global.fetch =
                jest.fn().mockResolvedValue({
                    ok: false,
                    status: 401,
                });

            // 6. Homeを実行する
            await
                expect(Home()).rejects.toThrow("NEXT_REDIRECT");
            // 7. ログイン画面への誘導を確認する
            expect(mockRedirect).toHaveBeenCalledWith("/login");

        });

});

