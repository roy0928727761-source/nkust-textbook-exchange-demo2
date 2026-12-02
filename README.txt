# 高科大二手教科書交換平台（改版展示版）

## 檔案
- `index.html`：頁面結構
- `style.css`：響應式視覺設計
- `script.js`：登入展示、書籍刊登、搜尋篩選、交換意願名單

## 部署
將三個檔案放在 GitHub Repository 根目錄，覆蓋原本同名檔案，Commit 到 Pages 使用的分支即可。

## 展示版限制
- 帳號、書籍、交換意願都存在目前瀏覽器的 localStorage。
- 不同同學的裝置不會共用資料。
- 登入只檢查 `@nkust.edu.tw` 信箱格式，沒有真正寄送驗證信。
- 密碼以展示用途儲存，不可用真實或重要密碼。
- 若要正式會員系統，需加入後端與資料庫、密碼雜湊及真正的校園信箱驗證。

## 重置展示資料
在瀏覽器開發者工具 Console 執行：
`localStorage.removeItem("nkust_exchange_redesign_v1"); localStorage.removeItem("nkust_exchange_session_v1"); location.reload();`
