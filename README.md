# 雨夜騎樓

在瀏覽器裡走一條台灣老街：2026 年下著雨的夜晚，以及一百年後被水與榕樹收回的清晨。
Three.js WebGPU，全部以程式生成：沒有模型檔、貼圖檔或音檔。

**直接玩：** https://catttyma.github.io/rainy-arcade/ （需要支援 WebGPU 的 Chrome 或 Edge）

## 在自己的電腦執行

需要 Python 3、支援 WebGPU 的 Chrome 或 Edge，以及網路連線（Three.js 與物理引擎 Rapier 從 jsDelivr 載入）。

```powershell
python tools/serve.py 5326
```

開啟 http://127.0.0.1:5326/ （加上 `?year=2126` 可直接從未來開始）。
這是純靜態網站，沒有建置步驟，放到任何靜態主機都能運作。

雙顯卡筆電請先到 Windows「設定 > 系統 > 顯示器 > 圖形」把瀏覽器設為「高效能」再重開，否則可能會用內建顯示卡而變慢。

## 五個地方

在畫面上按「地點」就能切換；每個地方都有 2026 與 2126 兩個年代。

| 地方 | 網址 | 2026 年 | 2126 年 |
|---|---|---|---|
| 雨夜騎樓 | `/` | 下著雨的老街 | 被水與榕樹收回的清晨 |
| 山城茶屋 | `?place=tea` | 石階、燈籠與雲海上的茶屋 | 山林裡的茶屋 |
| 螢火車站 | `?place=forest` | 月光下的林鐵小站與蒸汽火車 | 長滿青苔的車廂與柳杉 |
| 潮聲燈塔 | `?place=harbor` | 夜裡的小漁港與燈塔光束 | 海退走後的礁石、珊瑚與沙地 |
| 天台鴿舍 | `?place=roofs` | 黃昏的屋頂、燈串與賽鴿 | 屋頂上的花園 |

也可以用走的：在老街從起點轉身走到底，在廟口按 E 選擇要去哪裡；其他地方在入口按 E 回老街。
2026 年做過的事（泡茶、剪票、掛許願牌、放浮球、澆花……）會在 2126 年留下痕跡，關掉分頁後重來。

樹葉和草會隨風搖動，走過時會被撥開；身邊的小東西可以踢動。

## 操作

| 按鍵 | 動作 |
|---|---|
| WASD / 方向鍵、滑鼠 | 走路、看四周 |
| Shift / C | 跑、蹲 |
| E 或點一下 | 使用眼前的東西（門、窗、茶具、燈籠、鐘、絞盤、鴿旗、貓……） |
| T | 穿越 2026 ↔ 2126 |
| 滾輪或右鍵 | 拉近 |
| M / P / F / H | 靜音 / 地點與設定 / 拍照 / 隱藏介面 |
| R | 回到起點 |

視角會直接跟著滑鼠轉，不用按住拖曳。按 Esc 放開視角，點一下畫面繼續。
瀏覽器不允許鎖定滑鼠時，把游標移到畫面左右邊緣就會持續轉動。

手機：左側搖桿走路，右側拖曳看四周。

## 開發

`DESIGN.md` 是老街的空間尺寸與模組契約，`docs/TEA-HOUSE.md` 是茶屋的；物理、風與植物見 `docs/LIVING.md`。截圖檢查：

```powershell
python tools/shot.py demo "year=2026&cam=1.6,1.62,20,3,1"
```

## 致謝

這個專案的起點是 **norio** 的開源作品 [tokyo-platform](https://github.com/norio/tokyo-platform)（MIT License，Copyright (c) 2026 norio）。
謝謝作者公開程式碼：環境光取樣、材質結構、時間抗鋸齒（TAA）、穿越效果、葉片透光和建模工具的寫法，都是從那裡學來的，部分繪圖程式依照其結構改寫。
場景、模型、貼圖、文字與聲音是這個專案自己製作的，沒有使用原作的素材。這是獨立作品，與原作者沒有合作或背書關係。

也謝謝 [Three.js](https://threejs.org/)（MIT）與 [Rapier](https://rapier.rs/)（Apache-2.0）。哪些檔案參考了哪些部分，見 [CREDITS](CREDITS.md)。

程式碼以 [MIT License](LICENSE) 授權；再利用時請一併保留 LICENSE 裡 norio 的版權聲明。

## Blender 模型

五個場景裡近看的東西（廟、機車、貓、銅鐘、茶具、神木、岩石、火車、岩壁、鴿子、水塔配件等）都用 Blender 5.3 做成。腳本在 `tools/blender/`，網頁讀的是 `models/*.bin`（廟的部分另有 `.webp` 顏色圖）。重新產生時把 Blender 放進 PATH（或用環境變數 `BLENDER` 指定位置，`run.py` 只能在 Windows 上跑），腳本會在 `models/` 另存可編輯的 `.blend`：

    python tools/blender/run.py "lion.py male" "tea-cat.py body"      （一次可給好幾個，同時跑兩個）

街上的物件改完後，要再跑 `python tools/blender/street-pack.py` 打包。
