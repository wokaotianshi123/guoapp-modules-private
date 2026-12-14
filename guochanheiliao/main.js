// 国产黑料（优）· 小果影视模块，由 Legado RSS 源转换。MacCMS 站点。
// v1.0.416 改动（2026-12-08，商店首发；原上传版 v1.1.0 的 tag 已被 Emby 占用）：
//  1) 目录卡片标题改用 h4 文字（title 属性带 SEO 推广尾巴）；
//  2) 卡片 remark 改取 pic-text（“第N集 - 日期”），集数由 pic-text 解析，
//     不再写死 1 集；
//  3) 详情页封面：og:image 不存在，改从 .stui-content__thumb 的
//     data-original 抓；补 tags（类型）、badges（年份）、remark（更新日）；
//  4) 集数标题只用纯数字（1、2、3…）；
//  5) 新增 filters：排序（时间／人气／评分，站方 vodshow 自带链接已实测）；
//  6) manifest 补实测到的封面／串流 CDN（qfwyshwxsw、guzwiayz、sghiwygwns）。
//  原因（逐行核对了小果影视 main 分支 module_script.go、
//  provider_media.go、app_stream.go、provider_web.go 后确认）：
//  host.prepareWebMedia() 会把 media.Playlist 整个重拉一遍：
//  只要 url 以 .m3u8 结尾，它就用 fetchMediaPlaylist 从 url
//  重新抓一份原始播放列表覆盖掉 Playlist。v1.0.9 是先填好
//  清理后的 playlist 再调 prepareWebMedia，等于亲手把广告
//  又请了回来；而且 jsMedia 只有 credentials/url/referer/
//  playlist/hlsKey/cencKey/quality/durationMs/variants 这 9 个
//  字段，startTime 这类起播位置字段根本不存在，JSON 往返时
//  会被直接丢掉，所以 v1.0.9 的 startTime 兜底也是无效的。
//  正确顺序是：先调 prepareWebMedia（校验地址、填时长），
//  再把清理后的 playlist、variant 地址、清理后时长写回去，
//  之后不再调它，直接返回。Go 核心收到带 Playlist 的媒体后，
//  本地代理直接用内存里的这份播放列表服务，不再向上游拉取。
// v1.0.9 改动（2026-12-08，本地 harness 通过，真机无效，见 v1.1.0）：
//  用 host.fetchPlaylist() 抓播放列表，清理后放 media.playlist，
//  但顺序错了——先填 playlist 再调 prepareWebMedia，被它重拉覆盖。
// v1.0.8 改动（2026-12-08 实测，本地 harness 通过，真机无效，见 v1.0.9）：
//  3) 去片头广告。m3u8 里每部片都被插了同一段约 17.6 秒的广告，
//     开头、中间、结尾各一次，共 3 次（6 个 .ts，KEY=NONE，
//     路径是另一条 /20261119/<广告id>/…，正片是 AES-128 加密的
//     /20260410/<片id>/…）。resolveMedia() 会先抓主播放列表，
//     按“同一组分片在多个 #EXT-X-DISCONTINUITY 段里原样重复出现
//     + 未加密 + 短于 60 秒”认出广告段，全部删掉后重组播放列表。
//     只认重复出现的广告段，不会误伤正片；mp4 直链无法这样切，
//     只能原样返回。
// v1.0.7 改动（2026-12-08 实测）：
//  1) 不再写死单一域名。启动时按 缓存 > 内置候选 > 站内发现 的顺序
//     逐个探测 /heiliao/（真首页），只有返回 MacCMS 正文才算可用；
//     探测成功后会从该页 HTML 里再抓 guochanheiliao / heiliao 系域名，
//     存入缓存供下次优先试，下次域名再换也能自己续上。
//     注意：站点的 / 根路径是伪装页（百度新闻），不能拿 / 做验证，
//     必须用 /heiliao/ 或 /vodshow/24-----------/ 验证。
//  2) 分类不再只靠写死表。categories() 先读缓存的在线分类，
//     再抓 /heiliao/ 一次解析全部 vodshow/vodtype + /topic/，
//     与内置表合并：在线名字优先、内置表兜底、新分类自动追加。
//     实测 2026-12-08：内置表缺 show-169“AI短剧”，在线抓到了，
//     其余 127 个 show + 7 个 type 均在线，topic 不在导航里，仍走内置。

const CHANNEL = '国产黑料';
const DEFAULT_BASE = 'https://vj3v0-49267-7bejnw.guochanheiliao131a-5.com';
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1';
// 内置候选：实测 2026-12-08 只有带子域名的两个能通，裸域会直接断连，
// 仍保留在候选里，探测失败会被自动跳过，不影响使用。
// heiliao999.guochanheiliao131a-8.com 是从本站页面里发现的新地址，
// 与原地址内容一致（/heiliao/ 均为 92531 字节、同标题）。
const CANDIDATE_HOSTS = [
  'vj3v0-49267-7bejnw.guochanheiliao131a-5.com',
  'heiliao999.guochanheiliao131a-8.com',
  'heiliao.guochanheiliao131a.com',
  'guochanheiliao131a-5.com',
  'guochanheiliao131a.com',
  'xn--0pv66iisfq28b.wxbaooovvv8s501.cc'
];
const BASE_CACHE_KEY = 'base:v2';
const BASE_CACHE_TTL = 6 * 60 * 60 * 1000;
const HOSTS_CACHE_KEY = 'hosts:v2';
const HOSTS_CACHE_TTL = 24 * 60 * 60 * 1000;
const CATS_CACHE_KEY = 'cats:v2';
const CATS_CACHE_TTL = 12 * 60 * 60 * 1000;

// 分类来自原 Legado RSS 源 sortUrl（约120个，全部保留，同名加 id 后缀区分）。
// 分页未实测：vodshow 按 MacCMS 标准 /vodshow/{id}--------{page}---/ 推导；
// vodtype 选 /vodtype/{id}-{page}/；搜索 /vodsearch/{key}----------{page}---/（原源 searchUrl）。
// v1.0.7 补：show-169（在线分类里有，旧表缺）。
const CATEGORIES = [["type-168", "AI短剧"],
   ["type-20", "奥斯卡"],
   ["show-24", "国产视频"],
   ["show-25", "中文字幕(25)"],
   ["show-26", "国产传媒(26)"],
   ["show-27", "日本有码(27)"],
   ["show-28", "日本无码(28)"],
   ["show-29", "欧美无码"],
   ["show-30", "强奸乱伦(30)"],
   ["show-31", "制服诱惑"],
   ["show-32", "国产主播"],
   ["show-33", "激情动漫(33)"],
   ["show-34", "明星换脸"],
   ["show-35", "抖阴视频"],
   ["show-36", "女优明星(36)"],
   ["show-40", "网曝黑料"],
   ["show-41", "伦理三级"],
   ["show-42", "AV解说(42)"],
   ["show-43", "SM调教(43)"],
   ["show-45", "萝莉少女"],
   ["show-46", "极品媚黑"],
   ["show-47", "女同性恋(47)"],
   ["show-48", "网红头条"],
   ["show-51", "韩国主播"],
   ["show-50", "人妖系列"],
   ["show-52", "VR视角(52)"],
   ["type-110", "黄瓜"],
   ["show-111", "国产精品(111)"],
   ["show-112", "绿帽淫妻"],
   ["show-113", "国产探花"],
   ["show-114", "美女主播(114)"],
   ["show-115", "明星淫梦"],
   ["show-116", "TS人妖"],
   ["show-117", "麻豆传媒(117)"],
   ["show-118", "兔子先生"],
   ["show-119", "天美传媒"],
   ["show-120", "SA国际传媒"],
   ["show-121", "性世界"],
   ["show-122", "扣扣传媒"],
   ["show-123", "精东影业"],
   ["show-124", "蜜桃传媒"],
   ["show-125", "网曝门事件"],
   ["show-139", "杏吧传媒"],
   ["show-126", "果冻传媒"],
   ["show-127", "星空无限"],
   ["show-128", "葫芦影业"],
   ["show-129", "起点传媒"],
   ["show-130", "SWAG(130)"],
   ["show-131", "其他传媒"],
   ["show-132", "中文字幕(132)"],
   ["show-133", "欧美专区"],
   ["show-134", "日本有码(134)"],
   ["show-135", "日本无码(135)"],
   ["show-136", "精品素人"],
   ["show-137", "精品动漫"],
   ["show-138", "AV解说(138)"],
   ["type-21", "JKUN"],
   ["show-66", "国产传媒(66)"],
   ["show-53", "中文字幕(53)"],
   ["show-54", "日本有码(54)"],
   ["show-55", "日本无码(55)"],
   ["show-56", "AV解说(56)"],
   ["show-57", "cosplay"],
   ["show-58", "黑丝诱惑"],
   ["show-59", "SWAG(59)"],
   ["show-60", "自拍偷拍(60)"],
   ["show-61", "激情动漫(61)"],
   ["show-62", "网红主播"],
   ["show-63", "探花系列"],
   ["show-64", "三级伦理(64)"],
   ["show-65", "VR视角(65)"],
   ["show-67", "素人搭讪"],
   ["show-68", "门事件"],
   ["type-22", "奶香香"],
   ["show-72", "国产自拍(72)"],
   ["show-73", "主播诱惑"],
   ["show-74", "探花约炮"],
   ["show-75", "偷拍偷窥"],
   ["show-76", "网曝吃瓜"],
   ["show-77", "抖阴短片"],
   ["show-78", "传媒剧情"],
   ["show-80", "日韩无码"],
   ["show-81", "中文字幕(81)"],
   ["show-82", "AV解说(82)"],
   ["show-83", "换脸明星"],
   ["show-84", "强奸乱伦(84)"],
   ["show-85", "女优明星(85)"],
   ["show-86", "欧美激情"],
   ["show-87", "重口激情"],
   ["show-92", "VR视角(92)"],
   ["show-89", "剧情动漫"],
   ["show-90", "SM调教(90)"],
   ["show-91", "女同性恋(91)"],
   ["type-23", "siwa"],
   ["show-93", "亚洲无码"],
   ["show-94", "亚洲有码"],
   ["show-95", "欧美情色(95)"],
   ["show-96", "中文字幕(96)"],
   ["show-97", "动漫卡通"],
   ["show-98", "美女主播(98)"],
   ["show-99", "人妻熟女"],
   ["show-101", "日韩伦理"],
   ["show-102", "国产自拍(102)"],
   ["show-103", "精选口爆"],
   ["show-104", "同性同志"],
   ["show-105", "重口味"],
   ["show-107", "91大神"],
   ["show-108", "AV解说(108)"],
   ["type-140", "玉兔"],
   ["show-141", "精品推荐"],
   ["show-142", "国产精品(142)"],
   ["show-143", "主播秀色"],
   ["show-144", "日本有码(144)"],
   ["show-145", "日本无码(145)"],
   ["show-146", "中文字幕(146)"],
   ["show-147", "童颜巨乳"],
   ["show-148", "性感人妻"],
   ["show-149", "强奸乱伦(149)"],
   ["show-150", "欧美情色(150)"],
   ["show-151", "三级伦理(151)"],
   ["show-152", "卡通动漫"],
   ["show-153", "丝袜OL"],
   ["show-154", "自拍偷拍(154)"],
   ["show-155", "日本片商"],
   ["show-156", "网曝系列(156)"],
   ["show-157", "剧情介绍"],
   ["show-158", "网曝系列(158)"],
   ["show-159", "麻豆传媒(159)"],
   ["show-163", "国产丝袜"],
   ["show-162", "国产乱伦"],
   ["show-164", "国产SM"],
   ["show-165", "国产人妻"],
   ["show-166", "探花嫖娼"],
   ["show-167", "同性恋"],
   ["show-169", "AI短剧"],
   ["topic", "top300"]];

function cleanText(v){return String(v==null?'':v).replace(/&nbsp;/gi,' ').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();}
function decodeHtml(t){return String(t==null?'':t).replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');}
function pageNumber(v){const n=Number(v);return Number.isFinite(n)&&n>0?Math.floor(n):1;}
function categoryPath(id,page,order){
  const p=pageNumber(page);
  const ord=String(order||'');
  const okOrd=(ord==='hits'||ord==='score'||ord==='time')?ord:'';
  if(!id||id==='home'||id==='all'){
    if(okOrd) return p>1?'/vodshow/24--'+okOrd+'------'+p+'---/':'/vodshow/24--'+okOrd+'---------/';
    return p>1?'/vodshow/24--------'+p+'---/':'/vodshow/24-----------/';
  }
  if(id==='topic') return '/topic/';
  let m=String(id).match(/^show-(\d+)$/);
  if(m){
    if(okOrd) return p>1?'/vodshow/'+m[1]+'--'+okOrd+'------'+p+'---/':'/vodshow/'+m[1]+'--'+okOrd+'---------/';
    return p>1?'/vodshow/'+m[1]+'--------'+p+'---/':'/vodshow/'+m[1]+'-----------/';
  }
  m=String(id).match(/^type-(\d+)$/);
  if(m) return p>1?'/vodtype/'+m[1]+'-'+p+'/':'/vodtype/'+m[1]+'/';
  return '/vodshow/24-----------/';
}
function searchPath(key,page){return '/vodsearch/'+encodeURIComponent(key)+'----------'+pageNumber(page)+'---/';}
function detailPath(id){return '/voddetail/'+id;}
function playPath(id,sid,nid){return '/vodplay/'+id+'-'+(sid||1)+'-'+(nid||1);}
function extractStream(html){
  const h=String(html||'').replace(/\\\//g,'/');
  let m=h.match(/player_(?:aaaa|data)\s*=\s*(\{[\s\S]*?\})\s*<\//);
  if(m){try{const j=JSON.parse(m[1]);const u=decodeHtml(j.url||'');if(/\.(m3u8|mp4)/i.test(u))return u;}catch(e){}}
  m=h.match(/"url"\s*:\s*"([^"]+\.(?:m3u8|mp4)[^"]*)"/i);
  if(m)return decodeHtml(m[1]);
  m=h.match(/https?:\/\/[^\s"'<>]+\.(?:m3u8|mp4)(?:\?[^\s"'<>]*)?/i);
  return m?decodeHtml(m[0]):'';
}
// ---------- 去 m3u8 里的插播广告（纯函数，可单测） ----------
// 输入一段 variant 播放列表，返回 {cleaned, adDuration, removed}；
// 认不出广告、或删后不安全时返回 null（调用方退回原地址）。
function stripAdSegments(playlist){
  const text=String(playlist||'');
  if(text.indexOf('#EXTM3U')<0||text.indexOf('#EXTINF:')<0) return null;
  const lines=text.split(/\r?\n/);
  const header=[];let hasEndlist=false;let i=0;
  // 头部：#EXTM3U 起，到第一个 #EXTINF / #EXT-X-KEY 之前
  for(;i<lines.length;i++){
    const ln=lines[i].trim();
    if(/^#EXTINF:/.test(ln)||/^#EXT-X-KEY:/.test(ln)||/^#EXT-X-DISCONTINUITY/.test(ln)) break;
    if(ln) header.push(ln);
  }
  if(lines.slice(i).join('\n').indexOf('#EXT-X-ENDLIST')>=0) hasEndlist=true;
  // 按 #EXT-X-DISCONTINUITY 切块，每块 = 若干标签 + EXTINF/分片对
  const blocks=[];let cur={tags:[],segs:[]};
  for(;i<lines.length;i++){
    const ln=lines[i].trim();
    if(!ln) continue;
    if(/^#EXT-X-DISCONTINUITY/.test(ln)){
      if(cur.tags.length||cur.segs.length) blocks.push(cur);
      cur={tags:[],segs:[]};continue;
    }
    if(/^#EXT-X-ENDLIST/.test(ln)) continue;
    if(/^#EXTINF:/.test(ln)){
      const dur=parseFloat(ln.replace(/^#EXTINF:/,'').split(',')[0]);
      const uri=(lines[++i]||'').trim();
      if(uri) cur.segs.push({dur:isFinite(dur)?dur:0,uri:uri,inf:ln});
      continue;
    }
    cur.tags.push(ln);
  }
  if(cur.tags.length||cur.segs.length) blocks.push(cur);
  if(!blocks.length) return null;
  function blockDur(b){let s=0;b.segs.forEach(function(x){s+=x.dur;});return s;}
  function blockKey(b){
    for(let k=0;k<b.tags.length;k++){
      const m=b.tags[k].match(/^#EXT-X-KEY:METHOD=([^,]+)/);
      if(m) return m[1];
    }
    return '';
  }
  const totalDur=blocks.reduce(function(s,b){return s+blockDur(b);},0);
  // 广告块判定：未加密、短（<=60 秒、<=10 个分片）、且同一组分片
  // 在另一块里原样重复出现（本站把同一段广告在开头/中间/结尾插 3 次）。
  // 三个条件同时满足才删，避免误伤正片。
  const sig={};
  blocks.forEach(function(b,idx){
    const key=b.segs.map(function(x){return x.uri;}).join('|');
    if(key){(sig[key]=sig[key]||[]).push(idx);}
  });
  const removed=[];const kept=[];
  blocks.forEach(function(b,idx){
    const key=b.segs.map(function(x){return x.uri;}).join('|');
    const repeated=key&&sig[key]&&sig[key].length>1;
    const isAd=repeated&&blockKey(b)==='NONE'&&blockDur(b)<=60&&b.segs.length<=10&&b.segs.length>0;
    if(isAd) removed.push(b);else kept.push(b);
  });
  // 没有广告段可删时，走“无分段”的兜底：删掉开头连续的未加密分片，
  // 直到第一个加密分片；只在删得少、剩下多时才认。
  // adDuration 取第一段广告的时长（片头那段，约 17.6 秒），不是三段
  // 之和——起播提示只需要跳过片头一段。
  let adDuration=removed.length?blockDur(removed[0]):0;
  if(!removed.length){
    const first=blocks[0];
    if(first&&blockKey(first)==='NONE'&&first.segs.length){
      let cut=0;let cutDur=0;
      while(cut<first.segs.length&&cutDur<60){cutDur+=first.segs[cut].dur;cut++;}
      if(cut>0&&cut<first.segs.length&&totalDur-cutDur>=60){
        first.segs=first.segs.slice(cut);
        adDuration=cutDur;
        if(!first.segs.length){/* 块空了，后面 kept 会跳过 */}
      }else{return null;}
    }else{return null;}
  }
  const keptNonEmpty=kept.filter(function(b){return b.segs.length>0;});
  if(!keptNonEmpty.length) return null;
  const keptDur=keptNonEmpty.reduce(function(s,b){return s+blockDur(b);},0);
  if(keptDur<60||keptDur<totalDur*0.5) return null;
  // data: 播放列表下相对地址会失效：剩下分片必须全是绝对地址才敢用。
  // 不是绝对地址时不直接判“无广告”，而是把广告时长带回去，
  // 调用方还能用 startTime 跳过片头广告。
  for(let k=0;k<keptNonEmpty.length;k++){
    for(let s=0;s<keptNonEmpty[k].segs.length;s++){
      if(!/^https?:\/\//i.test(keptNonEmpty[k].segs[s].uri)) return {cleaned:'',adDuration:adDuration,removed:removed.length,unsafe:true,duration:keptDur};
    }
  }
  let maxDur=0;
  keptNonEmpty.forEach(function(b){b.segs.forEach(function(x){if(x.dur>maxDur)maxDur=x.dur;});});
  const out=['#EXTM3U','#EXT-X-VERSION:3','#EXT-X-TARGETDURATION:'+Math.max(1,Math.ceil(maxDur)),'#EXT-X-MEDIA-SEQUENCE:0','#EXT-X-PLAYLIST-TYPE:VOD'];
  keptNonEmpty.forEach(function(b,idx){
    if(idx>0) out.push('#EXT-X-DISCONTINUITY');
    b.tags.forEach(function(t){if(/^#EXT-X-KEY:/.test(t)) out.push(t);});
    b.segs.forEach(function(x){out.push(x.inf);out.push(x.uri);});
  });
  if(hasEndlist) out.push('#EXT-X-ENDLIST');
  return {cleaned:out.join('\n')+'\n',adDuration:adDuration,removed:removed.length,duration:keptDur};
}
function resolveRelativeUrl(base,rel){
  try{return host.resolveUrl(base,rel);}catch(e){
    const b=String(base||'').replace(/[^\/]*$/,'');
    return /^https?:\/\//i.test(rel)?rel:(b+String(rel||'').replace(/^\//,''));
  }
}
// 取一段 m3u8 文本。优先用 host.fetchPlaylist()——宿主专为取播放列表
// 准备的接口；它返回的形状未在文档里写死，这里把字符串、{body}、
// {playlist}、{text} 几种都认。没有它或它失败时，再试 fetchText。
// 注意：fetchText 对 m3u8 的 CDN 域名走白名单，真机上基本会被拦，
// 所以它只是兜底，不能当主力。
function fetchPlaylistText(url,referer,credentials){
  try{
    if(host.fetchPlaylist){
      // 按 module_script.go：请求只认 url/referer/credentials 三个字段，
      // userAgent 不认，放在 credentials 里才会被 Go 核心透传。
      const r=host.fetchPlaylist({url:url,referer:referer,credentials:credentials||{referer:referer,origin:BASE,userAgent:UA}});
      if(typeof r==='string'&&r.indexOf('#EXTM3U')>=0) return {body:r,url:url};
      if(r&&typeof r.body==='string'&&r.body.indexOf('#EXTM3U')>=0) return {body:r.body,url:String(r.url||url)};
      if(r&&typeof r.playlist==='string'&&r.playlist.indexOf('#EXTM3U')>=0) return {body:r.playlist,url:String(r.url||url)};
      if(r&&typeof r.text==='string'&&r.text.indexOf('#EXTM3U')>=0) return {body:r.text,url:String(r.url||url)};
    }
  }catch(e){}
  try{
    const r=host.fetchText({url:url,referer:referer,userAgent:UA});
    const body=String((r&&r.body)||'');
    if(body.indexOf('#EXTM3U')>=0) return {body:body,url:String((r&&r.url)||url)};
  }catch(e){}
  return null;
}
// 抓 m3u8（主列表 -> 分辨率列表），去广告后返回清理后的播放列表文本；
// 任何一步失败返回 null，调用方退回原地址。
function fetchCleanedM3U8(masterUrl,referer,credentials){
  if(!/\.m3u8/i.test(String(masterUrl||''))) return null;
  let variantUrl=String(masterUrl);
  let variantText='';
  try{
    const mRes=fetchPlaylistText(masterUrl,referer,credentials);
    if(!mRes) return null;
    const masterText=mRes.body;
    if(/#EXT-X-STREAM-INF/.test(masterText)){
      const mLines=masterText.split(/\r?\n/);
      let found='';
      for(let k=0;k<mLines.length;k++){
        if(/^#EXT-X-STREAM-INF/.test(mLines[k].trim())){
          for(let j=k+1;j<mLines.length;j++){
            const ln=mLines[j].trim();
            if(ln&&ln.charAt(0)!=='#'){found=ln;break;}
          }
          break;
        }
      }
      if(!found) return null;
      variantUrl=resolveRelativeUrl(masterUrl,found);
      const vRes=fetchPlaylistText(variantUrl,referer,credentials);
      if(!vRes) return null;
      variantText=vRes.body;
    }else{
      variantText=masterText;
    }
  }catch(e){return null;}
  const stripped=stripAdSegments(variantText);
  if(!stripped) return null;
  if(stripped.unsafe||!stripped.cleaned) return {playlist:'',variantUrl:variantUrl,adDuration:stripped.adDuration,removed:stripped.removed,duration:stripped.duration||0};
  return {playlist:stripped.cleaned,variantUrl:variantUrl,adDuration:stripped.adDuration,removed:stripped.removed,duration:stripped.duration||0};
}
function parseEpisodes(html,videoId){
  const eps=[];const seen={};
  const re=/<a\b[^>]*href=["'][^"']*vodplay\/(\d+)-(\d+)-(\d+)[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi;let m;
  while((m=re.exec(String(html||'')))!==null){
    if(videoId&&m[1]!==String(videoId))continue;
    const key=m[2]+'-'+m[3];if(seen[key])continue;seen[key]=1;
    eps.push({sid:m[2],nid:m[3],name:cleanText(decodeHtml(m[4]))||('第'+m[3]+'集')});
  }
  if(!eps.length)eps.push({sid:'1',nid:'1',name:'正片'});
  const byNid={};const uniq=[];
  for(const e of eps){if(byNid[e.nid])continue;byNid[e.nid]=1;uniq.push(e);}
  return uniq;
}
function metaContent(html,prop){
  const re=new RegExp('<meta[^>]+(?:property|name)=["\']'+prop+'["\'][^>]+content=["\']([^"\']*)["\']','i');
  const m=String(html||'').match(re);return m?decodeHtml(m[1]):'';
}

var _base = null;
function cacheGet(key){try{return host.cacheGet(key)||'';}catch(e){return '';}}
function cacheSet(key,val,ttl){try{host.cacheSet(key,val,ttl);}catch(e){}}
function safeJson(s){try{return JSON.parse(s);}catch(e){return null;}}
function baseFromUrl(u){
  const m=String(u||'').match(/^(https?:\/\/[^\/]+)/i);
  return m?m[1].replace(/\/$/,''): '';
}
function isValidSiteHtml(html){
  const h=String(html||'');
  if(!h||h.length<2000) return false;
  if(/百度新闻|海量资讯服务平台/.test(h)&&!/国产黑料/.test(h)) return false;
  return /国产黑料/.test(h)&&(/stui-vodlist|voddetail\/|vodshow\//.test(h));
}
function fetchTextRaw(url){
  const res=host.fetchText({url:url,referer:DEFAULT_BASE+'/',userAgent:UA});
  return {body:String((res&&res.body)||''),url:String((res&&res.url)||url)};
}
function discoverHostsFromHtml(html){
  const out=[];const seen={};
  const re=/https?:\/\/([A-Za-z0-9._-]*guochanheiliao[A-Za-z0-9._-]*|[A-Za-z0-9._-]*heiliao[A-Za-z0-9._-]*\.(?:com|cc|net|one))/gi;
  let m;
  while((m=re.exec(String(html||'')))!==null){
    const h=String(m[1]).toLowerCase().replace(/\.$/,'');
    if(!h||seen[h]) continue;
    if(/img|cdn|static/.test(h)) continue;
    seen[h]=1;out.push(h);
  }
  return out;
}
function loadCachedHosts(){
  const j=safeJson(cacheGet(HOSTS_CACHE_KEY));
  if(j&&j.ts&&Date.now()-j.ts<HOSTS_CACHE_TTL&&Array.isArray(j.hosts)) return j.hosts;
  return [];
}
function saveDiscoveredHosts(list){
  if(!list||!list.length) return;
  cacheSet(HOSTS_CACHE_KEY,JSON.stringify({ts:Date.now(),hosts:list}),HOSTS_CACHE_TTL);
}
function probeHost(hostname){
  try{
    const r=fetchTextRaw('https://'+hostname+'/heiliao/');
    if(!isValidSiteHtml(r.body)) return null;
    const real=baseFromUrl(r.url);
    const base=real&&real.indexOf(hostname)>=0?real:'https://'+hostname;
    return {base:base,body:r.body};
  }catch(e){return null;}
}
function saveBase(base){
  _base=base;
  cacheSet(BASE_CACHE_KEY,JSON.stringify({ts:Date.now(),base:base}),BASE_CACHE_TTL);
}
function resolveBase(force){
  if(_base&&!force) return _base;
  if(!force){
    const j=safeJson(cacheGet(BASE_CACHE_KEY));
    if(j&&j.base){
      const hostOnly=String(j.base).replace(/^https?:\/\//,'').replace(/\/$/,'');
      const hit=probeHost(hostOnly);
      if(hit){saveBase(hit.base);return _base;}
    }
  }
  const tried={};
  const queue=loadCachedHosts().concat(CANDIDATE_HOSTS);
  for(let i=0;i<queue.length;i++){
    const h=String(queue[i]||'').toLowerCase();
    if(!h||tried[h]) continue;tried[h]=1;
    const hit=probeHost(h);
    if(hit){
      const found=discoverHostsFromHtml(hit.body).filter(function(x){return x!==h;});
      if(found.length) saveDiscoveredHosts([h].concat(found));
      saveBase(hit.base);
      return _base;
    }
  }
  _base=DEFAULT_BASE;
  return _base;
}
function getBase(){
  if(!_base) resolveBase(false);
  return _base||DEFAULT_BASE;
}
function fetchPage(path,noCache){
  const base=getBase();
  const url=base+path;
  let res;
  try{
    const r=host.fetchText({url:url,referer:base+'/',userAgent:UA,noCache:noCache===true});
    res={body:String((r&&r.body)||''),url:String((r&&r.url)||url)};
  }catch(e){
    _base=null;resolveBase(true);
    const b2=getBase();
    const r2=host.fetchText({url:b2+path,referer:b2+'/',userAgent:UA,noCache:noCache===true});
    return {body:String((r2&&r2.body)||''),url:String((r2&&r2.url)||(b2+path))};
  }
  const real=baseFromUrl(res.url);
  if(real&&real!==base&&isValidSiteHtml(res.body)) saveBase(real);
  if(res.body&&/百度新闻|海量资讯服务平台/.test(res.body)&&!/国产黑料/.test(res.body)){
    _base=null;resolveBase(true);
    const b2=getBase();
    if(b2!==base){
      const r2=host.fetchText({url:b2+path,referer:b2+'/',userAgent:UA,noCache:noCache===true});
      return {body:String((r2&&r2.body)||''),url:String((r2&&r2.url)||(b2+path))};
    }
  }
  return res;
}

function parseCategoriesFromHtml(html){
  const out=[];const seen={};
  const re=/<a\b[^>]*href=["']\/(vodshow|vodtype)\/(\d+)[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while((m=re.exec(String(html||'')))!==null){
    const name=cleanText(decodeHtml(m[3]));
    if(!name||/^(全部|时间|人气|评分|更多)$/.test(name)) continue;
    const id=(m[1]==='vodshow'?'show-':'type-')+m[2];
    if(seen[id]) continue;seen[id]=1;
    out.push([id,name]);
  }
  if(/href=["']\/topic\//.test(String(html||''))&&!seen.topic){out.push(['topic','TOP300']);}
  return out;
}
function loadLiveCategories(){
  const cached=safeJson(cacheGet(CATS_CACHE_KEY));
  if(cached&&cached.ts&&Date.now()-cached.ts<CATS_CACHE_TTL&&Array.isArray(cached.list)&&cached.list.length>=20){
    return cached.list;
  }
  let live=[];
  try{
    const res=fetchPage('/heiliao/');
    live=parseCategoriesFromHtml(res.body);
    if(live.length<20){
      const ids=['168','20','110','21','22','23','140'];
      const seen={};live.forEach(function(r){seen[r[0]]=1;});
      for(let i=0;i<ids.length;i++){
        try{
          const part=parseCategoriesFromHtml(fetchPage('/vodtype/'+ids[i]+'/').body);
          part.forEach(function(r){if(!seen[r[0]]){seen[r[0]]=1;live.push(r);}});
        }catch(e){}
      }
    }
  }catch(e){live=[];}
  if(live.length>=20) cacheSet(CATS_CACHE_KEY,JSON.stringify({ts:Date.now(),list:live}),CATS_CACHE_TTL);
  return live;
}
function cachedLiveCategories(){
  const cached=safeJson(cacheGet(CATS_CACHE_KEY));
  if(cached&&Array.isArray(cached.list)) return cached.list;
  return [];
}
function mergedCategories(){
  const live=loadLiveCategories();
  const byId={};const order=[];
  CATEGORIES.forEach(function(r){byId[r[0]]=r[1];order.push(r[0]);});
  live.forEach(function(r){
    if(byId[r[0]]!==undefined){byId[r[0]]=r[1];}
    else{byId[r[0]]=r[1];order.push(r[0]);}
  });
  return order.map(function(id){return {id:id,name:byId[id]};});
}
function absolute(value){
  const base=getBase();
  const v=decodeHtml(String(value||'').trim());
  if(!v)return '';
  if(/^https?:\/\//i.test(v))return v;
  if(v.indexOf('//')===0)return 'https:'+v;
  try{return host.resolveUrl(base+'/',v);}catch(e){return base+'/'+v.replace(/^\//,'');}
}
function attrOf(tag,name){
  const m=String(tag||'').match(new RegExp(name+'=["\']([^"\']*)["\']','i'));
  return m?decodeHtml(m[1]):'';
}
function parseCards(html){
  const items=[];const seen={};
  const blocks=String(html||'').split(/stui-vodlist__box/);
  for(let i=1;i<blocks.length;i++){
    const block=blocks[i].slice(0,3000);
    const link=block.match(/<a\b[^>]*href=["'][^"']*voddetail\/(\d+)[^"']*["'][^>]*>/i);
    if(!link)continue;
    const id=link[1];if(seen[id])continue;
    const tag=link[0];
    // h4 标题比 title 属性干净：title 属性带 SEO 推广尾巴
    let title='';
    const h4=block.match(/<h4[^>]*>\s*<a[^>]*>([\s\S]*?)<\/a>/i);
    if(h4) title=cleanText(decodeHtml(h4[1]));
    if(!title) title=attrOf(tag,'title');
    if(!title){const t=block.match(/<a\b[^>]*>([\s\S]*?)<\/a>/i);title=t?cleanText(decodeHtml(t[1])):'';}
    if(!title)continue;
    seen[id]=1;
    const cover=absolute(attrOf(tag,'data-original')||attrOf(tag,'data-src'));
    // pic-text 是“第N集 - YYYY/MM/DD”；第一個 span 是空的 play 图标，不能用
    const pic=block.match(/<span class="pic-text[^>]*>([\s\S]*?)<\/span>/i);
    const remark=pic?cleanText(decodeHtml(pic[1])):'';
    let epCount=1;
    const epM=remark.match(/第\s*(\d+)\s*集/);
    if(epM) epCount=Math.max(1,parseInt(epM[1],10)||1);
    items.push({id:host.dramaId(id),source:host.source,sourceId:id,title:title,name:title,
      cover:cover,coverUrl:cover,remarks:remark,remark:remark,
      categoryName:CHANNEL,channelName:CHANNEL,totalEpisode:epCount,episodeCount:epCount});
  }
  return items;
}
function hasNext(html){return /下一页|class=["'][^"']*next/i.test(String(html||''));}
function categories(){return [{id:'home',name:'首页'}].concat(mergedCategories());}
function validCategory(c){
  const v=String(c||'');
  if(v===''||v==='home') return true;
  if(CATEGORIES.some(function(r){return r[0]===v;})) return true;
  return cachedLiveCategories().some(function(r){return r[0]===v;});
}
function filters(category){
  const id=String(category||'');
  // 排序只在 vodshow 分类（home 即 show-24）有站方链接；vodtype/topic 没有
  if(!id||id==='home'||id==='all'||/^show-\d+$/.test(id)){
    return [{id:'sort',name:'排序',options:[{id:'',name:'时间'},{id:'hits',name:'人气'},{id:'score',name:'评分'}]}];
  }
  return [];
}
function catalogPage(page,category,opts){
  const p=pageNumber(page);const id=String(category||'home');
  const order=opts&&opts.sort?String(opts.sort):'';
  const res=fetchPage(categoryPath(id,p,order));
  const items=parseCards(res.body);
  return {items:items,hasMore:items.length>0&&hasNext(res.body)};
}
function search(page,query){
  const key=String(query||'').trim();if(!key)return{items:[],hasMore:false};
  const res=fetchPage(searchPath(key,page));
  const items=parseCards(res.body);
  return {items:items,hasMore:items.length>0&&hasNext(res.body)};
}
function detail(sourceId){
  const base=getBase();
  const id=String(sourceId||'').replace(/\D/g,'');
  if(!id)throw new Error(CHANNEL+'内容 ID 无效');
  const pageUrl=base+detailPath(id);
  const res=fetchPage(detailPath(id));
  const html=res.body;
  const h1=html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const title=cleanText(decodeHtml(h1?h1[1]:''))||metaContent(html,'og:title')||CHANNEL;
  // og:image 不存在：封面从 .stui-content__thumb 的 data-original 抓
  let cover='';
  const thumb=html.match(/stui-content__thumb[\s\S]{0,800}?data-original=["']([^"']+)["']/i);
  if(thumb) cover=absolute(thumb[1]);
  if(!cover) cover=absolute(metaContent(html,'og:image'));
  const desc=metaContent(html,'og:description')||metaContent(html,'description')||title;
  const typeM=html.match(/类型：([^\/<]+)/);
  const type=typeM?cleanText(decodeHtml(typeM[1])):'';
  const yearM=html.match(/年份：(\d{4})/);
  const year=yearM?yearM[1]:'';
  const updM=html.match(/更新：([\d-]+)/);
  const updated=updM?updM[1]:'';
  const chapters=parseEpisodes(html,id).map(function(ep,i){
    return {id:host.chapterId(id,ep.sid+'-'+ep.nid),source:host.source,title:String(parseInt(ep.nid,10)||(i+1)),
      currentEpisode:i+1,sid:ep.sid,nid:ep.nid,pageUrl:base+playPath(id,ep.sid,ep.nid),referer:pageUrl};
  });
  const drama={id:host.dramaId(id),source:host.source,sourceId:id,title:title,name:title,
    desc:desc,intro:desc,cover:cover,coverUrl:cover,categoryName:CHANNEL,channelName:CHANNEL,
    tags:type?[type]:[],badges:year?[year]:[],remark:updated?('更新：'+updated):'',
    totalEpisode:chapters.length,episodeCount:chapters.length};
  return {drama:drama,chapters:chapters};
}
function resolveMedia(task){
  const base=getBase();
  const chapter=(task&&task.chapter)||{};
  let id=String((task&&task.dramaId)||'');const at=id.indexOf(':');if(at>=0)id=id.slice(at+1);
  id=id.replace(/\D/g,'');
  let sid=String(chapter.sid||'1'),nid=String(chapter.nid||'1');
  const cm=String(chapter.id||'').match(/:(\d+)-(\d+)$/);
  if(cm){sid=cm[1];nid=cm[2];}
  const pageUrl=base+playPath(id,sid,nid);
  let address='';
  const ck='stream:'+id+'-'+sid+'-'+nid;
  try{address=host.cacheGet(ck)||'';}catch(e){}
  if(!address){try{address=extractStream(fetchPage(playPath(id,sid,nid),true).body);}catch(e){address='';}
    if(address){try{host.cacheSet(ck,address,25*60*1000);}catch(e){}}}
  if(!address)address=pageUrl;
  // 去片头/片中/片尾广告：m3u8 才切，mp4 直链切不了，原样返回。
  let media={url:address,referer:pageUrl,credentials:{referer:pageUrl,origin:base,userAgent:UA}};
  // 关键顺序（对照 provider_web.go 确认）：prepareWebMedia 只要
  // url 以 .m3u8 结尾，就会从 url 重新抓一份原始播放列表覆盖
  // Playlist。所以必须先调它（校验地址、填时长），再把清理后
  // 的 playlist 写回去，之后不再调它，直接返回。jsMedia 只有
  // credentials/url/referer/playlist/hlsKey/cencKey/quality/
  // durationMs/variants 这 9 个字段，没有 startTime 之类的起播
  // 位置字段，写了也会被 JSON 往返丢掉，所以不设兜底。
  let prepared=media;
  try{prepared=host.prepareWebMedia(media,CHANNEL)||media;}catch(e){prepared=media;}
  if(/\.m3u8/i.test(address)){
    const cleaned=fetchCleanedM3U8(address,pageUrl,media.credentials);
    if(cleaned&&cleaned.playlist){
      // 清理后的播放列表直接放在 playlist 里：Go 核心收到带
      // Playlist 的媒体后，本地代理直接用内存里的这份播放列表
      // 服务，不再向上游拉取。url 改成 variant 地址，和 playlist
      // 保持一致；durationMs 改成清理后的时长。
      prepared.playlist=cleaned.playlist;
      prepared.url=cleaned.variantUrl;
      if(cleaned.duration>0)prepared.durationMs=Math.round(cleaned.duration*1000);
    }
    // 清理失败（抓不到播放列表、或分片是相对地址没法内联）：
    // 直接返回 prepared 原样播放，广告还在但能播，不报错。
  }
  return prepared;
}
module.exports={categories:categories,validCategory:validCategory,filters:filters,catalogPage:catalogPage,search:search,detail:detail,resolveMedia:resolveMedia};
