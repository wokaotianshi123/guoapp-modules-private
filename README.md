# guoapp 模块合集

guoapp 站源模块的合集仓库，一个仓库发布多个模块。

<<<<<<< HEAD
## 目录结构
=======
| 模块 | 名称 | 内容 | 播放方式 |
| --- | --- | --- | --- |
| `jise` | 基色短剧 | 真人剧、AI 剧、账号登录、自动签到、金币解锁 | 直接取流 |
| `languo` | 蓝果短剧 | 男同短剧、AI 剧、男同 GV、自动找最新域名 | 直接取流 |
| `javboys` | JavBoys | 日本 / 韩国 / 欧美男同影片 | gayporntube 嵌入页取 mp4 |
| `gaypornhot` | GayPornHot | 欧美男同影片与片商合集 | gayporntube 嵌入页取 mp4 |
| `netfuck` | Netfuck | 日本 JAV 男同影片，十余万条目 | gayporntube 嵌入页取 mp4 |
| `horlover` | 4horLover | 日本男同影片合集 | 浏览器验证广告短链后取 MixDrop 直链 |
| `fullboys` | FullBoys | 亚洲男同影片，63 个标签分类 | 取 jwplayer 页里的 R2 直链 |
| `porngay` | PornGay | 欧美男同影片，115 个分类与关键词搜索 | 详情页取 720p mp4 直链 |
>>>>>>> 3975f8dcf690661ef55db1cf5353f35736514f96

每个模块占用根目录下的一个子目录，目录名与模块标识相同：

```
<id>/
  manifest.json
  main.js
```

索引仓库 [zhao-zg/index](https://github.com/zhao-zg/index) 取本仓库最新 Release 的文件：根目录没有 `manifest.json` 与 `main.js` 时，会扫描第一层子目录逐个上架，因此新增模块只需增加一个目录。

## 发版

标签形如 `v1.0.0`，须在 GitHub 上创建 Release。索引取最新 Release，模块目录内 `manifest.json` 的 `version` 用于商店展示，不要求与标签一致。

## 维护记录

已移除无法工作的模块：

- `mangacopy`：拷贝漫画官方 API 全部失效（`code210`），所有镜像均无数据。
- `ruyi`：`cj.rycjapi.com` 停止解析、`ryplay*.com` 全部 NXDOMAIN。
- `tvlive`：默认播放列表取自 `raw.githubusercontent.com`，清单未声明且国内不可达；自訂列表同样会被清单拦下。
- `duanju57`：播放域名 `s.chigua.media` 无法解析，媒体请求返回 403。
- `duanjujui`：唯一播放 CDN `lzv34.com` 的所有分集直链均返回 404。
- `nunuyy`：全部播放线路返回 000 或 502，无可用媒体。
- `wenku8`：站点首页公告正式关闭。

按要求移除的模块：`dreamshorts`（DS短劇）。

已按站点迁移修正域名的模块：`komikindo`（komikindo.blog）、`idj-ffv1`（www.882nnn.com）、`yeshe`（huazhouren.net）。被墙、需 Cloudflare 人机验证、需登录（emby/plex/webdav）的模块保留。

已并入商店新版实现的模块：`yeguo`（2.0.0，api 2，带 `coverDecrypt`）、`heitao`（1.0.1）、`taiquan`（1.0.0）。

原 `guoapp-modules` 组织的单仓已全部退役，本站源合集是唯一来源；`duanju-one` 因 `duanju.one` 解析到 `0.0.0.0`（域名下线）不再收录。

## 来源

- 站源整合包（Hopeapp 133 个站源）中的模块，文本统一为 UTF-8；超长行按字符串拼接或对象换行展开，语义不变。
- 原 zhao-zg 自有模块：`jinying`、`mdzy`、`mg`、`uku`、`zy360`，以及由 4kvm 仓库迁移来的 `fourkvm`。

内置站源 `hongguo`、`zhibo` 不在本仓库，构建安装包时分别从各自仓库根目录获取。

> AI生成
