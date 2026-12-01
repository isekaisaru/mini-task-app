require "rails_helper"

RSpec.describe "Tasks", type: :request do
  include ActiveSupport::Testing::TimeHelpers
  let(:valid_origin_header) do
    { "Origin" => "http://localhost:3000" }
  end

  describe "GET /tasks" do
    around do |example|
      travel_to(Time.zone.local(2026, 11, 3, 12, 0, 0)) do
        example.run
      end
    end
    it "ログイン中のユーザーの今日のTaskだけ取得できる" do
      #Arrange ログインしておく
      user_a = User.create!(email: "test@example.com", password: "password")
      user_b = User.create!(email: "test2@example.com", password: "password")
      task_a_1 = Task.create!(user: user_a, title: "Task A1", scheduled_on: Date.current)
      task_a_2 = Task.create!(user: user_a, title: "Task A2", scheduled_on: Date.current)
      Task.create!(user: user_b, title: "Task B1", scheduled_on: Date.current)
      Task.create!(user: user_a, title: "Task tomorrow", scheduled_on: Date.current + 1.day)

      post "/sessions", params: {email: "test@example.com",password: "password"}, headers: valid_origin_header
      #Act 自分のタスクを取得
      get "/tasks"
      #Assert 200が返ってくる
      expect(response).to have_http_status(:ok)
      require_ids = JSON.parse(response.body).map { |task| task["id"]}
      expect(require_ids).to match_array([task_a_1.id, task_a_2.id])
    end
    it "自分の今日のTaskがなければ空配列を返す" do
      # 今日のTaskは作らず、明日のTaskだけ作る。
      user = User.create!(email: "empty@example.com", password: "password")
      Task.create!(user: user,title:"Tomorrow Task", scheduled_on: Date.current + 1.day)
      # このユーザーとしてログインする。
      post "/sessions",
           params: { email: user.email, password: "password"}, headers: valid_origin_header
      expect(response).to have_http_status(:ok)

      # 一覧を取得する
      get "/tasks"

      # 明日のTaskは含まれず、正常終了と空配列を返る。
      expect(response).to have_http_status(:ok)
      expect(JSON.parse(response.body)).to eq([])

    end


  end

  describe "GET /tasks/:id" do
    it "他のユーザーのTaskは取得できない" do
      # Arrange　AさんとBさんを作り、　Bさんのタスクを作る
      User.create!(email: "test@example.com", password: "password")
      user_b = User.create!(email: "test2@example.com", password: "password")
      task_b_1 = Task.create!(user: user_b, title: "Task B1", scheduled_on: Date.today)
      # Act user_a でログインして task_b_1を見に行こうとする
      post "/sessions", params: {email: "test@example.com",password: "password"}, headers: valid_origin_header
      get "/tasks/#{task_b_1.id}"
      # Assert 他の人のタスクなので 404( Not Found ) になることを期待する
      expect(response).to have_http_status(:not_found)
    end
  end

  describe "DELETE /tasks/:id" do
    it "他のユーザーのタスクは削除できない"do
    # Arrange　AさんとBさんを作り、　Bさんのタスクを作る
    User.create!(email: "test@example.com", password: "password")
    user_b = User.create!(email: "test2@example.com", password: "password")
    task_b_1 = Task.create!(user: user_b, title: "Task B1", scheduled_on: Date.today)

    # Act Aさんでログインして、Bさんのタスクを削除する
    post "/sessions", params: {email: "test@example.com",password: "password"}, headers: valid_origin_header
    delete "/tasks/#{task_b_1.id}", headers: valid_origin_header

    # Assert 削除できず404を返す
    expect(response).to have_http_status(:not_found)
    # Assert BのタスクがDBに残っていることを確認する
    expect(Task.exists?(task_b_1.id)).to be_truthy
    end
  end

  describe " PATCH /tasks/:id" do
    it "他のユーザーのTaskは更新できない" do
      # Arrange
     User.create!(email: "test@example.com", password: "password")
      user_b = User.create!(email: "test2@example.com", password: "password")
      task_b_1 = Task.create!(user: user_b, title: "Task B1", scheduled_on: Date.today)
      # Act AさんでログインしてBさんのタスクを更新しようとする
      post "/sessions", params: {email: "test@example.com",password: "password"}, headers: valid_origin_header
      patch "/tasks/#{task_b_1.id}", params: {task: {title: "Task B1 Updated"}}, headers: valid_origin_header
      # Assert 他の人のタスクなので404(Not Found)が返ってくる
      expect(response).to have_http_status(:not_found)
      # Assert DBに変更がないことを確認
      expect(Task.find(task_b_1.id).title).to_not eq("Task B1 Updated")
    end
  end

  describe " POST /tasks" do
    it "Aさんでログインしているなら、絶対に「Aさんのタスク」として作られる（他人の名義では作れない）" do
      #Arrange AさんBさん作成
      user_a = User.create!(email: "test@example.com", password: "password")
      user_b = User.create!(email: "test2@example.com", password: "password")
      # Act  Aさんがログインし、わざとBさんのIDを指定してタスクを作成する
      post "/sessions", params: {email: "test@example.com",password: "password"}      , headers: valid_origin_header
      post "/tasks", params: {task: {title: "Task A1", scheduled_on: Date.today, user_id: user_b.id}}, headers: valid_origin_header

      # Assert　　レスポンスは 201 Created で作れること　でも、作られたタスクの持ち主（task.user_id）は、Bではなく必ず「Aさん（ログインしている人）」になっていること！
      expect(response).to have_http_status(:created)
      expect(JSON.parse(response.body)['user_id']).to eq(user_a.id) # ここが超重要！
    end

    it "不正なOriginからはTaskを作成できず403を返す" do
      # Arrange ユーザーを作成
      User.create!(
        email: "csrf-test@example.com", password: "password"
      )
      # Act まず正しいOriginでログインする
      post "/sessions", params: { email: "csrf-test@example.com", password: "password"}, headers: valid_origin_header
      expect(response).to have_http_status(:ok)
      # 悪いOriginサイトを想定したOrigin
      evil_origin_header = { "Origin" => "http://evil.com" }
      # 悪いOriginからTask作成を試みる
      expect { post "/tasks", params: {task: {title: "不正なタスク", scheduled_on: Date.today}}, headers: evil_origin_header}.not_to change(Task, :count)

      # Assert ステータスコードが403 Forbidden であることを検証
      expect(response).to have_http_status(:forbidden)
    end

    it "Originヘッダーなしで POST /tasks → 403 → Task数が増えない" do
      #Arrange
      User.create!(email: "csrf-test@example.com", password: "password")
      # Act まず正しいOriginでログインする
      post "/sessions", params: { email: "csrf-test@example.com", password: "password"} , headers: valid_origin_header
      expect(response).to have_http_status(:ok)
      # Originヘッダーを付けずにTask作成を試みる
      expect  { post "/tasks", params: {task: {title: "不正なタスク", scheduled_on: Date.today}}}.not_to change(Task, :count)
      # Assert ステータスコードが403 Forbidden であることを検証
      expect(response).to have_http_status(:forbidden)
    end
  end
end
