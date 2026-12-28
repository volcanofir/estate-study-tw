# 築學｜台灣不動產經紀人備考 — GitHub 網頁版

本套件由原築學網站已保存的完整原始碼移植（來源 commit `2c474c9fa6a614c0b0abf4160f78be689045112d`）。原網站未被修改。網頁版不是重新製作的精簡版。

## GitHub Pages 部署

1. 在 GitHub 建立 `volcanofir/estate-study-tw` repository，將此套件解壓縮後的**內容**上傳至 repository 根目錄（不要多包一層資料夾）。
2. 開啟 repository 的 Settings → Pages，Build and deployment 選 Deploy from a branch，選 `main` 及 `/docs`，按 Save。
3. 部署成功後，網址預計為 https://volcanofir.github.io/estate-study-tw/ 。

不需要 npm、Node 伺服器或外部 API 即可載入網頁版。登入與私人學習紀錄由獨立的 Supabase Auth 與資料庫提供。

## 包含的功能與資料

- 106–115 年歷屆選擇題 1,100 道、每題 A/B/C/D 四筆解析，共 4,400 筆；其中部分仍是簡短理由（目前測得 469 筆不超過 8 個字元），不能視為完整長篇逐項法條詳解。
- 98 道申論／作文題、原有作答提示，275 張觀念／案例卡（255+20）。
- 20 堂 MP4 影音微課、180 張試題影像。
- 20 個原有法規／主題分類，30／60／100／全部題數、曾答錯／反覆答錯／常錯題型、收藏、計時套卷、申論練習、間隔複習、考點分析、學習排程、深淺色等原有功能。
- `public/learn/` 原版素材；`app/`、`worker/`、`db/`、`drizzle/` 等原版前後端及資料庫結構保留，供後續部署自有後端。
- `docs/` 可直接供 GitHub Pages 使用的完整前端部署版。僅調整雲端同步為本機儲存、增加匯出/匯入、移除網頁上的私人稱呼，沒有刪除教學資料。
- 為避免把原站的部署識別碼綁定到新專案，未附原站的 `.openai/hosting.json`；後續若使用 Sites 部署需重新配置。

## 學習紀錄

登入後以個別帳號同步並暫存在瀏覽器 localStorage。按首頁帳號選單的「備份與匯入學習紀錄」可匯出／匯入個人學習紀錄；進行中的測驗與計時只保留在原瀏覽器。請勿將備份檔或任何私人 SQLite 檔案上傳公開 GitHub。匯入會取代本機紀錄；每日學習計畫重新計算。

若持有原網站私人的 `estate-study-progress.sqlite` 備份，可在自己的電腦以 Python 轉換：

```bash
python scripts/export-progress.py /path/to/estate-study-progress.sqlite /path/to/zhuxue-progress.json
```

再於網站選擇匯入。備份僅為當時快照，不能代表原站最新進度。GitHub Pages 版使用 Supabase Auth 與 RLS 來同步個別帳號。原版 API 仍依賴 ChatGPT Sites 可信身分標頭，不應部署為匿名公開 API。

## 維護

```bash
python scripts/build-pages.py
node scripts/test-question-bank.cjs
node scripts/test-question-bank.cjs docs/learn
node scripts/test-portability.cjs
```

上述測試涵蓋全部 1,100 道題目的四個選項解析顯示、題量選擇及常錯題型等資料／流程測試。完整瀏覽器 smoke test 可在已安裝 Python Playwright 與 Chromium 的環境執行 `python scripts/test-pages.py`。目前環境沒有可執行 Chromium，因此尚未完成真機瀏覽器驗證或 GitHub Pages 上線驗證。

所有題庫及法律資料沿用原站；未在這次移植中重新驗證法律內容、修法或各年度解析正確性。

## 指定帳號登入（新版）
- Pages 前端使用獨立 Supabase Auth（指定帳號／密碼），沒有公開註冊入口。管理者在 Supabase Auth Users 新增並確認帳號後，以 SQL 管理 `study_members` 白名單（綁定 Auth 使用者 UUID）。未列入白名單即使能建立 Auth 帳號，也無法登入築學或讀寫學習紀錄。
- `study_progress` 有 RLS，僅允許已授權、已登入的帳號讀寫自己的紀錄。資料庫結構在 `db/pages-auth/schema.sql`。原版網站不變。
- 帳號登入後，答題、收藏、學習排程等會以版本號比對同步；當前作答題組仍保留本機。舊版本機學習資料可在首次登入時選擇匯入，原本本機資料不會刪除。
- 網頁是公開 GitHub Pages，登入不構成題庫原始檔保密機制。勿在 GitHub 提交真實學習紀錄、管理金鑰、密碼或服務端憑證。
- 內附的 Supabase JavaScript SDK 固定為 2.121.0，以其原有授權發佈。客戶端僅使用 publishable key；授權由資料庫 RLS 執行。
