// 低端影視 (ddys) module for Hopeapp.
// Independent curated video site (not a MacCMS front-end): category
// pages are server-rendered HTML lists (/{movie,series,variety,anime}
// [/page/N], homepage list at / and /page/N), search uses the site's
// HTML search page /search?q= (the /api/search-suggest JSON API is
// only a fallback — it caps at 8 results), and detail pages carry
// the play sources inline
// as switchSource(<id>, '<payload>', 'm3u8') calls whose payload is
// either a single m3u8 URL or "name$url#name$url" episode lists.
// The canonical domain ddys.io sits behind a Cloudflare managed
// challenge that datacenter egress cannot pass, so page fetches walk
// the site's own published domain list (ddys.cloud first — verified
// 200 with real content from the VM egress 2026-12-06 — then
// ddys.fyi / ddys.ceo / ddys.io), remembering whichever host answered.
// When every host returns the challenge page the fetch throws
// CF_CHALLENGE so the app can surface it; core-thrown blocked/403
// errors are converted the same way (jmcomic 1.0.356 lesson).
// Detail keeps one chapter list (the first source whose first episode
// probes live, else the first source); resolveMedia re-reads the
// detail page and returns the same episode from every live source as
// media.variants so the player offers a line picker.
// Filters (1.0.362): the site's own list filter bar (verified live
// 2026-12-06 on ddys.cloud) composes paths as
// [/{rating|popular}]/{section}[/genre/{g}][/region/{r}][/year/{y}]
// [/page/N]; home uses no section segment. The site's "type" select
// only switches section, which is exactly our category, so it is not
// re-declared as a filter group. The site search ignores
// genre/region/year/sort params (verified), so search() accepts the
// filters argument but cannot apply it. Covers are validated
// against the site's poster URL shape (ad-image defense; see
// posterOf) and card status badges （熱門/新片/推薦/已更新/已完結）
// are passed through as item badges. The site has no actor pages
// and no tag elements (verified 2026-12-06: cast is plain text,
// /actor etc. 404, detail meta line is plain text); actor-name
// search does return the actor's works, so the app's name-search
// fallback covers cast taps.
// 1.0.365 fixes (user report 2026-12-06): poster file names need
// not equal the slug (1.0.362 required it and produced 404 covers
// -> placeholders), and search now retries Traditional queries in
// Simplified (the site only matches Simplified) and declares
// missed query words as tags on cast/director hits so the app
// keyword filter keeps them (see search()).
// 1.0.367 fix (user report 2026-12-06: half the search-result
// covers were placeholders): the search-suggest API carries no
// cover field, so search items used the {slug}.webp shape, which
// 404s whenever the poster file name differs from the slug
// (verified live: 永野芽郁 search, 4 of 7 slug covers 404). The
// site's HTML search page (/search?q=, verified live 2026-12-06)
// renders the same cards as the catalog with real poster file
// names, so search() overlays covers from it by slug (one extra
// fetch per search; failure keeps the slug shape). coverAddress()
// (the app's cover-repair hook, called when a cover load fails)
// now reads the detail page's real poster instead of returning
// the item's existing cover, which for search items was the very
// URL that had just failed.
// 1.0.369 fix (user report 2026-12-06: actor search always returns
// only 8 results; site search page shows 找到 16 个结果 for 魏大勋
// while the app showed 8): /api/search-suggest is an autocomplete
// endpoint capped at 8 items (verified live: 爱情/战争/成龙 all
// return exactly 8). search() now reads the HTML search page in
// its 查看全部 form, /search?q=&type=movie (same cards as the
// catalog, real covers included — the 1.0.367 cover overlay is
// gone). The default 全部 page only previews a shuffled subset
// per section (verified live: refetching it yields a different
// mix), while type=movie returns the full stable result set on
// one page (verified live: 魏大勋 total 16 = 16 cards, 爱情
// total 50 = 50 cards, refetch identical; &page=N is ignored).
// Results are followed by a 不如看看 recommendation filler grid
// (6 unrelated cards) which must be cut off, and the parsed
// 找到 N 个结果 total is used as a slice guard. The suggest API
// remains as a fallback when the HTML page cannot be fetched.
var SITE_HOSTS = ["ddys.cloud", "ddys.fyi", "ddys.ceo", "ddys.io"];
var IMG_HOST = "https://img.ddys.cloud";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

// 繁→簡對照（由 app Go 端 app_zh_map.go 嘅簡→繁表反轉生成，雙字串
// 等長對應）。站方係簡體站，search-suggest 只認簡體（實測 2026-12-06：
// 繁體查詢回空、簡體有結果，片名同演員名都係），所以搜尋要將查詢
// 轉簡再打；歸一比較亦用同一張表。
var T2S_T = "傌㑶偑㑳倲㑯儸𠗣劏劃劚噚喎㘚㜄媰𡞵𡢃㜏孋𡠹㠏𡾱嵾幓㥮懤慺掆㩳撝擓擽㩜棡椲𣙎樢樫殰殨瀇濧灡澾濄𣾷瀰潚鸂燶煱獱璯𤫩𤪺䁻瞜碽磾稏穇𥢢筴籔䊷紬縳絅䋙䋚綐綵䋻䋹繿繸䍦䎱膞𦪙薵薳藭罃螮𧝞𧜗𧜵䙡襬訢鿁𧩙䜀讌貙𧵳䝼𧶧賰躎𨊰𨊸𨋢釾鏺䥱𨯅𨦫𨧜䥇鐯鐥钁䦛䦟靦𩞯𩣑騧䯀䱽𩶘鮣鰆鰌鰧䱷鳾鵁鴷鶄鶪鷉鸊龑萬與醜專業叢東絲丟兩嚴喪個豐臨為麗舉麼義烏樂喬習鄉書買亂爭於虧雲亙亞產畝親褻嚲億僅僕從侖倉儀們價衆優夥會傴傘偉傳俥俔傷倀倫傖偽佇體餘傭僉俠侶僥偵側僑儈儕儂儘俁儔儼倆儷倈儉債傾傯僂僨償儎儻儐儲儺兒兌兗黨蘭關興茲養獸囅內岡冊寫軍農馮沖決況凍淨悽準涼減湊凜幾鳳鳧憑凱兇擊鑿芻劉則剛創刪別剗剄製剎劊㓨劌剴劑剮劍剝劇勸辦務勱動勵勁勞勢勳勩勻匭匱區醫華協單賣佔盧滷臥衛卻巹廠廳歷厲壓厭厙龎廁釐廂厴廈廚廄廝縣叄參靉靆雙發變敘疊臺葉號嘆嘰籲喫後嚇呂嗎噸聽啟吳吶嘸囈嘔嚦唄員咼嗆嗚詠嚨嚀噝吒諮鹹響啞噠嘵嗶噦譁噲嚌噥喲脣嘜嗊嘮啢嗩喚嘖嗇囀齧嘓囉嘽嘯噴嘍嚳囁噯噓嚶囑嚕囂團園囪圍圇國圖圓聖壙場壞塊堅壇壢壩塢墳墜壟壠壚壘墾堊墊埡墶壋塏堖塒壎堝塹墮壪牆壯聲殼壺壼處備複夠頭誇夾奪奩奐奮獎奧妝婦媽嫵嫗嬀姍奼婁婭嬈嬌孌娛媧嫺嫿嬰嬋嬸媼嬃嬡嬪嬙嬤孫學孿寧寶實寵審憲宮寬賓寢對尋導壽將爾塵嘗堯尷屍盡層屓屜屆屬屢屨嶼歲豈嶇崗峴嵐島巖嶺嶽崬巋嶨嶧峽嶢嶠崢巒峯嶗崍嶮嶄嶸嶔嶁巔鞏巰幣帥師幃帳簾幟帶幀幫幬幘幗冪乾並廣莊慶牀廬廡庫應廟龐廢廎廩開異棄弒張彌弳彎彈強歸當錄彠彥彲徹徵徑徠憶懺憂愾懷態慫憮慪悵愴憐總懟懌戀恆懇惡慟懨愷惻惱惲悅愨懸慳悞憫驚懼慘懲憊愜慚憚慣慍憤憒願懾憖懣懶懍戇戔戲戧戰戩戱戶撲執擴捫掃揚擾撫拋摶摳掄搶護報擔擬攏揀擁攔擰撥擇掛摯攣掗撾撻挾撓擋撟掙擠揮" +
  "撏挩撈損撿換搗據擄摑擲撣摻摜攬搵撳攙擱摟揯攪攜攝攄擺搖擯攤攖撐攆擷擼攛㩵擻攢敵敓斂斆數齋斕鬥斬斷無舊時曠暘曇暱晝曨顯晉曬曉曄暈暉暫𣈶曖術樸機殺雜權槓條來楊榪傑極構樅樞棗櫪梘棖槍楓梟櫃檸檉梔柵標棧櫛櫳棟櫨櫟欄樹棲樣欒椏橈楨檔榿橋樺檜槳樁樳夢檮棶槤檢梲欞槨槼櫝槧槶欏樿橢槮樓欖榲櫬櫚櫸樧檟檻檳櫧橫檣櫻櫫櫥櫓櫞檁歡歟歐殲歿殤殘殞殮殫殯毆毀轂畢斃氈毿𣯶氌氣氫氬氳匯漢湯洶澐溝沒灃漚瀝淪滄渢潙滬濘淚澩瀧瀘濼瀉潑澤涇潔灑窪浹淺漿澆湞溮濁測澮濟瀏滻渾滸濃潯濜塗湧涗濤澇淶漣潿渦溳渙滌潤澗漲澀澱淵淥漬瀆漸澠漁瀋滲溫遊灣溼濚潰濺漵漊潷滾滯灩灄滿瀅濾濫灤濱灘澦瀠瀟瀲濰潛瀦瀂瀾瀨瀕灝滅燈靈竈災燦煬爐燉煒熗點煉熾爍爛烴燭煙煩燒燁燴燙燼熱煥燜燾熅燻愛爺牘犛牽犧犢狀獷獁猶狽獮獰獨狹獅獪猙獄猻獫獵獼玀豬貓蝟獻獺璣璵瑒瑪瑋環現瑲璽琺瓏璫琿璡璉瑣瓊瑤璦璸瓔瓚甕甌電畫暢疇癤療瘧癘瘍癧瘲瘡瘋皰痾癰痙癢瘂癆瘓癇癡癉瘮瘞瘻癟癱癮癭癩癬癲皁皚皺皸盞鹽監蓋盜盤瞘眥矓睜睞瞼瞶瞞矚矯磯礬礦碭碼磚硨硯碸礪礱礫礎硜碩硤磽磑礄確磠礙磧磣鹼禮禡禕禰禎禱禍稟祿禪離禿稈種祕積稱穢穠穭稅穌穩穡窮竊竅窵窯竄窩窺竇窶豎競篤筍筆筧箋籠籩築篳篩簹箏籌篔籤篠簡籙簀篋籜籮簞簫簣簍籃籛籬籪籟糴類秈糶糲粵糞糧糉糝餱餈係緊縶縕緪糹糾紆紅紂纖紇約級紈纊紀紉緯紜紘純紕紗綱納紝縱綸紛紙紋紡紵紖紐紓線紺紲紱練組紳細織終縐絆紼絀紹繹經紿綁絨結絝繞絰絎繪給絢絳絡絕絞統綆綃絹繡綌綏絛繼綈績緒綾緓續綺緋綽鞝緄繩維綿綬繃綢綯綹綣綜綻綰綠綴緇緙緗緘緬纜緹緲緝繢緦綞緞緶緱縋緩締縷編緡緣縉縛縟縝縫縗縞纏縭縊縑繽縹縵縲纓縮繆繅纈繚繕繒繮繾繰繯繳纘罌網羅罰罷羆羈羥羨羣翹翽翬耮耬聳恥聶聾職聹聯" +
  "聵聰肅腸膚骯餚腎腫脹脅膽勝朧腖臚脛膠脈膾髒臍腦膿臠腳脫腡臉臘醃膕齶膩膃騰臏羶臢輿艤艦艙艫艱豔藝節羋薌蕪蘆蓯葦藶莧萇蒼苧蘇薴蘋範莖蘢蔦塋煢繭荊薦薘莢蕘蓽萴蕎薈薺蕩榮葷滎犖熒蕁藎蓀蔭蕒葒葤藥蒞萊蓮蒔萵薟獲蕕瑩鶯蓴蘀蘿螢營縈蕭薩蔥蒕蕆蕢蔣蔞醟藍薊蘺蕷鎣驀虆薔蘞藺藹薀蘄蘊藪蘚櫱虜慮虛蟲虯蟣蝨雖蝦蠆蝕蟻螞蠁蠶蠔蜆蠱蠣蟶蠻蟄蛺蟯螄蠐蛻蝸蠟蠅蟈蟬蠍螻蠑螿蟎蠨釁銜補襯袞襖嫋褘襪襲襏裝襠褌褳襝褲襉褸襤襴見觀覎規覓視覘覽覺覬覡覿覥覦覯覲覷觴觸觶誾讋譽謄訁計訂訃認譏訐訌討讓訕訖託訓議訊記訒講諱謳詎訝訥許訛論訩訟諷設訪訣證詁訶評詛識詗詐訴診詆謅詞詘詔詖譯詒誆誄試詿詩詰詼誠誅詵話誕詬詮詭詢詣諍該詳詫諢詡譸誡誣語誚誤誥誘誨誑說誦誒請諸諏諾讀諑誹課諉諛誰諗調諂諒諄誶談讅誼謀諶諜謊諫諧謔謁謂諤諭諼讒諳諺諦謎諞諝謨讜謖謝謠謗諡謙謐謹謾謫譾謬譚譖譙讕譜譎讞譴譫讖豶貝貞負貟貢財責賢敗貨質販貪貧貶購貯貫貳賤賁貰貼貴貺貸貿費賀貽賊贄賈賄貲賃賂贓資賅贐賕賑賚賒賦賭齎贖賞賜贔賙賡賠賧賴賵贅賻賺賽賾贗贊贇贈贍贏贛赬趙趕趨趲躉躍蹌蹠躒踐躂蹺蹕躚躋躊蹤躓躑躡蹣躕躥躪躦軀轀車軋軌軒軑軔轉軛輪軟轟軲軻轤軸軹軼軤軫轢軺輕軾載輊轎輈輇輅較輒輔輛輦輩輝輥輞輬輟輜輳輻輯輸轡轅轄輾轆轍轔辭闢辯辮邊遼達遷過邁運還這進遠違連遲邇逕跡適選遜遞邐邏遺遙鄧鄺鄔郵鄒鄴鄰鬱郟鄶鄭鄆酈鄖鄲酇醞醱醬釅釃釀採釋裏鑑鑾鏨釒釓釔針釘釗釙釕釷釺釧釤鈒釩釣鍆釹鍚釵鈃鈣鈈鈦鉅鈍鈔鐘鈉鋇鋼鈑鈐鑰欽鈞鎢鉤鈧鈁鈥鈄鈕鈀鈺錢鉦鉗鈷鉢鈳鉕鈽鈸鉞鑽鉬鉭鉀鈿鈾鐵鉑鈴鑠鉛鉚鉋鈰鉉鉈鉍鈮鈹鐸鉶銬銠鉺鋩錏銪鋮鋏鋣鐃銍鐺銅鋁銱銦鎧鍘銖銑鋌銩銛鏵銓鎩鉿銚鉻銘錚銫鉸銥鏟銃鐋銨銀銣鑄鐒鋪鋙錸鋱鏈鏗銷" +
  "鎖鋰鋥鋤鍋鋯鋨鏽銼鋝鋒鋅鋶鐦鐧銳銻鋃鋟鋦錒錆鍺鍩錯錨錛錡鍀錁錕錩錫錮鑼錘錐錦鑕鍁錈鍃錇錟錠鍵鋸錳錙鍥鍈鍇鏘鍶鍔鍤鍬鍾鍛鎪鍠鍰鎄鍍鎂鏤鎡鐨鎇鏌鎮鎛鎘鑷钂鐫鎳鎿鎦鎬鎊鎰鎵鑌鎔鏢鏜鏝鏍鏰鏞鏡鏑鏃鏇鏐鐔鐐鏷鑥鐓鑭鐠鑹鏹鐙鑊鐳鐶鐲鐮鐿鑔鑣鑞鑱鑲長門閂閃閆閈閉問闖閏闈閒閎間閔閌悶閘鬧閨聞闥閩閭闓閥閣閡閫鬮閱閬闍閾閹閶鬩閿閽閻閼闡闌闃闠闊闋闔闐闒闕闞闤隊陽陰陣階際陸隴陳陘陝隯隉隕險隨隱隸雋難僱雛讎靂霧霽黴霢靄靚靝靜靨韃鞽韉韝韋韌韍韓韙韞韜韻頁頂頃頇項順須頊頑顧頓頎頒頌頏預顱領頗頸頡頰頲頜潁熲頦頤頻頮頹頷頴穎顆題顒顎顓顏額顳顢顛顙顥纇顫顬顰顴風颺颭颮颯颶颸颼颻飀飄飆飈飛饗饜飠飣飢飥餳飩餼飪飫飭飯飲餞飾飽飼飿飴餌饒餉餄餎餃餏餅餑餖餓餒餕餜餛餡館餷饋餶餿饞饁饃餺餾饈饉饅饊饌饢馬馭馱馴馳驅馹駁驢駔駛駟駙駒騶駐駝駑駕驛駘驍罵駰驕驊駱駭駢驫驪騁驗騂駸駿騏騎騍騅騌驌驂騙騭騤騷騖驁騮騫騸驃騾驄驏驟驥驦驤髏髖髕鬢鬹魘魎魚魛魢魷魨魯魴䰾魺鮁鮃鮎鱸鮋鮓鮒鮊鮑鱟鮍鮐鮭鮚鮳鮪鮞鮦鰂鮜鱠鱭鮫鮮鮺鯗鱘鯁鱺鰱鰹鯉鰣鰷鯀鯊鯇鮶鯽鯒鯖鯪鯕鯫鯡鯤鯧鯝鯢鯰鯛鯨鰺鯴鯔鱝鰈鰏鱨鯷鰮鰃鰓鱷鰍鰒鰉鰁鱂鯿鰠鰲鰭鰨鰥鰩鰟鰜鰳鰾鱈鱉鰻鰵鱅䲁鰼鱖鱔鱗鱒鱯鱤鱧鱣䲘鳥鳩雞鳶鳴鳲鷗鴉鶬鴇鴆鴣鶇鸕鴨鴞鴦鴒鴟鴝鴛鷽鴕鷥鷙鴯鴰鵂鴴鵃鴿鸞鴻鵐鵓鸝鵑鵠鵝鵒鷳鵜鵡鵲鶓鵪鵾鵯鵬鵮鶉鶊鵷鷫鶘鶡鶚鶻鶖鷀鶥鶩鷊鷂鶲鶹鶺鷁鶼鶴鷖鸚鷓鷚鷯鷦鷲鷸鷺䴉鸇鷹鸌鸏鸛鸘鹺麥麩麴麪黃黌黶黷黲黽黿鼂鼉鼴齊齏齒齔齕齗齟齡齙齠齜齦齬齪齲齷龍龔龕龜䃮䥑鿓鎶𠁞儣𠌥俓㒓𠏢儭𠠎剾𠞆𪟖勑嗰哯噅㘉嚧囃𡅏𡃕𡄔𡄣㗲𡓾𡑭壗𡔖壈㜷㜗㜢孎孻𡮉𡮣𡳳𦘧嵼𡽗嶈嶘㢝㦛𢤱𢣚𢣭愻憹𢠼憢懀㦎懎𤢻𢷮𢶫摋擫𢹿擣斅斸曥𣋋𦢈腪脥臗槫桱欍" +
  "𣠲楇橯樤樠欓㰙㯤𣞻檭𣝕欘𣠩殢𣯴𣯩氭湋潕㵗澅𣿉𪷓𤅶濆灙𤁣瀃熓㷍爄熌爖熚熉㷿𤒎𤓩熡𤓎𤑳𤛮𤢟獩玁㺏瓕瓛𤳸癐𤸫㿗㿧皟麬䀉𥌃䀹𥊝瞤䁪䂎礒𥖅𥕥碙𥞵𥨐竚𥪂籅䉙籋篘𥵊𥸠䉲篸𥵃𥼽䊭𥽖𥿊緷綇綀繟緍縺緸𦂅䋿縎緰䌈𦃄䌋䌰縬繓䌖繏䌟䌝䌥繻䍽朥膢𦣎𦪽蓧䕳爇𦾟蘟𧕟䗿𧎈蠙蠀蠾𧔥䙱襰𧟀詀𧳟䞈𧶔賬䝻賟贃𨇁躘𨄣𨅍𨈊𨈌䠱𨇞躝軉軗𨊻𨏠輄𨎮𨏥䢨𨣞𨣧𨢿𨣈𨤻鎷釳𨥛鈠鈋鈲鈯鉁龯銶鋉鍄𨧱錂鏆鎯鍮鎝𨫒鐄鏉鐎鐏𨮂䥩䦳𨳕𨳑閍閐䦘𨴗𨵩𨵸𨶀𨶏𨶲𨶮𨷲𨽏䧢䪏𩏪𩎢䪘䪗顂𩓣顃䫴颰𩗀䬞𩘹𩘀颷颾𩘺𩘝䬘䬝𩙈𩚛𩚥𩚵𩛆𩛩𩟐𩜦䭀䭃𩜇𩜵𩝔餸𩞄𩞦𩠴𩡣𩡺駎𩤊䮾駚𩢡䭿𩢾驋䮝𩥉駧𩢸駩𩢴𩣏𩣫駶𩣵𩣺䮠騔䮞騝騪𩤸𩤙䮫騟𩤲騚𩥄𩥑𩥇龭䮳𩧆䯤𩭙𩰀鬖𩯳𩰹𩳤𩴵魥𩵩𩵹鯶𩶱鮟𩶰鯄䲖鮸𩷰𩸃𩸦鯱䱙䱬䱰鱇𩽇䲰鳼𩿪𪀦鴲鴜𪁈鷨𪀾𪁖鵚𪂆𪃏𪃍鷔𪄕𪄆𪇳䴬麲麨䴴麳䵳𪔵𪘀𪘯𠿕凙㔋勣𧷎㓄𠬙唓㖮嚛𠽃噹嘺嘪噞嗹㗿嘳𡃄㘓𡃤𡂡嚽𡅯囒圞墲埬堚塿𡓁壣𧹈孇嬣嬻孾寠㞞屩崙𡸗輋巗𡹬㟺巊巘𡿖幝幩㢗廧𢍰彃徿𢤩㦞憸𢣐𢤿𢯷摐擟𢶒掚撊㨻㩋撧𢺳攋㪎曊膹梖櫅欐檵櫠欇𣜬欑毊霼濿溡𤄷𣽏㵾灒熂煇𤑹𤓌爥𤒻𤘀𤜆犞獊𤠮㺜猌瑽瓄瑻璝㻶𤬅畼𤳷痮𤷃㿖𤺔瘱盨睍眝矑矉𥏝𥖲礮𥗇𥜰𥜐䅐䅳𥢷䆉竱鴗𥶽䉑𥯤䉶𥴼簢簂䉬𥴨𥻦𩏷糺䊺紟䋃𥾯䋔絁絙絧絥繷繨纚𦀖綖絺䋦𦅇綟緤緮䋼𦃩縍繬縸縰繂𦅈繈繶纁纗䍤羵𦒀䎙𦔖聻𦟼𦡝𦧺艣𦱌蔿蒭蕽蕳葝蔯蕝薆藷䗅蠦蟜𧒯蟳蟂蟘䙔襗襓襘襀襵𧞫覼覛𧡴𧢄覹䚩𧭹訑訞訜詓𧦝𧦧䛄詑譊詷譑誂譨誺誫諣誋䛳誷𧩕誳諴諰諯謏諥謱謸𧩼謉謆謯𧫝譆𧬤譞𧭈豵貗贚䝭𧸘賝䞋贉贑䞓䟐䟆𧽯䟃䠆蹳蹻𨂐蹔𨇽𨆪𨇰𨇤軏軕轣軜軷軨軬𨎌軿𨌈輢輖輗輨輷輮𨍰轊轇轐轗轠遱鄟鄳醶釟釨鈇鈛鏦鈆𨥟鉔鉠𨪕銈銊鐈銁𨰋鉾鋠鋗𫒡錽錤鐪錜𨨛錝錥𨨢鍊鐼鍉𨰲鍒鎍䥯鎞鎙𨰃鏥䥗鏾鐇鐍𨬖𨭸𨭖𨮳𨯟鑴𨰥𨲳閗閞𨴹閵䦯闑𨼳𩀨霣𩅙靧䪊鞾𩎖韠𩏂韛𩏠𩑔" +
  "䪴䪾𩒎顗頫䫂䫀䫟頵𩔳𩓥顅𩔑顣䫶䫻𩗓𩗴䬓飋𩟗飦䬧餦𩚩飵飶𩛌餫餔餗𩛡饠餧餬餪餵餭䭔䭑𩝽饘饟馯馼駃駞駊駤駫駻騃騉騊騄騠騜騵騴騱騻䮰驓驙驨鬠𩯁鱮魟鰑鱄魦魵𩶁䱁䱀鮅鮄鮤鮰鰤鮆鮯𩻮鯆鮿鮵䲅𩸄鯬𩸡䱧鯞鰋鯾鰦鰕鰫鰽𩻗𩻬鱊鱢𩼶鱲鳽鳷鴀鴅鴃鸗𩿤鴔鸋鴥鴐鵊鴮𪀖鵧鴳鴽鶰䳜鵟䳤鶭䳢鵫鵰鵩鷤鶌鶒鶦鶗𪃧䳧𪃒䳫鷅𪆷鷐鷩𪅂鷣鷷䴋𪉸麷䴱𪌭䴽𪍠䵴𪓰䶕齩𫜦齰齭齴𪙏齾龓䶲㑮𠐊㛝㜐媈嬦𡟫婡嬇孆孄嶹𦠅潣澬㶆灍爧爃𤛱㹽珼璾𤩂璼璊𥢶絍綋綡緟𦆲䖅䕤訨詊譂誴䜖䡐䡩䡵𨞺𨟊釚釲鈖鈗銏鉝鉽鉷䤤銂鐽𨧰𨩰鎈䥄鑉閝韚頍𩖰䫾䮄騼𩦠𩵦魽䱸鱆𩿅齯僤𣍐𪋿噁㘔塸埨𡑍墠娙㠣嵽廞彄暐晛梜櫍澫浿漍熰燖燀瓅璗璕礐𥗽篢紃紞絪綎綄綪綝綧縯纆纕蔄䓣虉蝀訏詝諓詪諲諟譓軝輶鄩醲釴錀鋹釿鉥鉮鑪鉊鉧𨧀鋐錞𨨏鍭鎓鏏鏚䥕𨭎𨭆鏻鐩闉隑隮隤頔頠駓駉駪駼騑騞驎鮈鮀鮠鮡鯻鰊鱀鰶鱚鵏鶠鸑鶱鷟鷭鷿齘齮齼繐菕譅𰻞鋂鑀𪈼";
var T2S_S = "㐷㐹㐽㑇㑈㑔㑩㓆㓥㓰㔉㖊㖞㘎㚯㛀㛟㛠㛣㛤㛿㟆㟜㟥㡎㤘㤽㥪㧏㧐㧑㧟㧰㨫㭎㭏㭣㭤㭴㱩㱮㲿㳔㳕㳠㳡㳢㳽㴋㶉㶶㶽㺍㻅㻏㻘䀥䁖䂵䃅䅉䅟䅪䇲䉤䌶䌷䌸䌹䌺䌻䌼䌽䌾䌿䍀䍁䍠䎬䏝䑽䓓䓕䓖䓨䗖䘛䘞䙊䙌䙓䜣䜤䜥䜧䜩䝙䞌䞍䞎䞐䟢䢀䢁䢂䥺䥽䥾䥿䦀䦁䦂䦃䦅䦆䦶䦷䩄䭪䯃䯄䯅䲝䲞䲟䲠䲡䲢䲣䴓䴔䴕䴖䴗䴘䴙䶮万与丑专业丛东丝丢两严丧个丰临为丽举么义乌乐乔习乡书买乱争于亏云亘亚产亩亲亵亸亿仅仆从仑仓仪们价众优伙会伛伞伟传伡伣伤伥伦伧伪伫体余佣佥侠侣侥侦侧侨侩侪侬侭俣俦俨俩俪俫俭债倾偬偻偾偿傤傥傧储傩儿兑兖党兰关兴兹养兽冁内冈册写军农冯冲决况冻净凄准凉减凑凛几凤凫凭凯凶击凿刍刘则刚创删别刬刭制刹刽刾刿剀剂剐剑剥剧劝办务劢动励劲劳势勋勚匀匦匮区医华协单卖占卢卤卧卫却卺厂厅历厉压厌厍厐厕厘厢厣厦厨厩厮县叁参叆叇双发变叙叠台叶号叹叽吁吃后吓吕吗吨听启吴呐呒呓呕呖呗员呙呛呜咏咙咛咝咤咨咸响哑哒哓哔哕哗哙哜哝哟唇唛唝唠唡唢唤啧啬啭啮啯啰啴啸喷喽喾嗫嗳嘘嘤嘱噜嚣团园囱围囵国图圆圣圹场坏块坚坛坜坝坞坟坠垄垅垆垒垦垩垫垭垯垱垲垴埘埙埚堑堕塆墙壮声壳壶壸处备复够头夸夹夺奁奂奋奖奥妆妇妈妩妪妫姗姹娄娅娆娇娈娱娲娴婳婴婵婶媪媭嫒嫔嫱嬷孙学孪宁宝实宠审宪宫宽宾寝对寻导寿将尔尘尝尧尴尸尽层屃屉届属屡屦屿岁岂岖岗岘岚岛岩岭岳岽岿峃峄峡峣峤峥峦峰崂崃崄崭嵘嵚嵝巅巩巯币帅师帏帐帘帜带帧帮帱帻帼幂干并广庄庆床庐庑库应庙庞废庼廪开异弃弑张弥弪弯弹强归当录彟彦彨彻征径徕忆忏忧忾怀态怂怃怄怅怆怜总怼怿恋恒恳恶恸恹恺恻恼恽悦悫悬悭悮悯惊惧惨惩惫惬惭惮惯愠愤愦愿慑慭懑懒懔戆戋戏戗战戬戯户扑执扩扪扫扬扰抚抛抟抠抡抢护报担拟拢拣拥拦拧拨择挂挚挛挜挝挞挟挠挡挢挣挤挥" +
  "挦捝捞损捡换捣据掳掴掷掸掺掼揽揾揿搀搁搂搄搅携摄摅摆摇摈摊撄撑撵撷撸撺擜擞攒敌敚敛敩数斋斓斗斩断无旧时旷旸昙昵昼昽显晋晒晓晔晕晖暂暅暧术朴机杀杂权杠条来杨杩杰极构枞枢枣枥枧枨枪枫枭柜柠柽栀栅标栈栉栊栋栌栎栏树栖样栾桠桡桢档桤桥桦桧桨桩桪梦梼梾梿检棁棂椁椝椟椠椢椤椫椭椮楼榄榅榇榈榉榝槚槛槟槠横樯樱橥橱橹橼檩欢欤欧歼殁殇残殒殓殚殡殴毁毂毕毙毡毵毶氇气氢氩氲汇汉汤汹沄沟没沣沤沥沦沧沨沩沪泞泪泶泷泸泺泻泼泽泾洁洒洼浃浅浆浇浈浉浊测浍济浏浐浑浒浓浔浕涂涌涚涛涝涞涟涠涡涢涣涤润涧涨涩淀渊渌渍渎渐渑渔渖渗温游湾湿溁溃溅溆溇滗滚滞滟滠满滢滤滥滦滨滩滪潆潇潋潍潜潴澛澜濑濒灏灭灯灵灶灾灿炀炉炖炜炝点炼炽烁烂烃烛烟烦烧烨烩烫烬热焕焖焘煴熏爱爷牍牦牵牺犊状犷犸犹狈狝狞独狭狮狯狰狱狲猃猎猕猡猪猫猬献獭玑玙玚玛玮环现玱玺珐珑珰珲琎琏琐琼瑶瑷瑸璎瓒瓮瓯电画畅畴疖疗疟疠疡疬疭疮疯疱疴痈痉痒痖痨痪痫痴瘅瘆瘗瘘瘪瘫瘾瘿癞癣癫皂皑皱皲盏盐监盖盗盘眍眦眬睁睐睑瞆瞒瞩矫矶矾矿砀码砖砗砚砜砺砻砾础硁硕硖硗硙硚确硵碍碛碜碱礼祃祎祢祯祷祸禀禄禅离秃秆种秘积称秽秾稆税稣稳穑穷窃窍窎窑窜窝窥窦窭竖竞笃笋笔笕笺笼笾筑筚筛筜筝筹筼签筿简箓箦箧箨箩箪箫篑篓篮篯篱簖籁籴类籼粜粝粤粪粮粽糁糇糍系紧絷緼縆纟纠纡红纣纤纥约级纨纩纪纫纬纭纮纯纰纱纲纳纴纵纶纷纸纹纺纻纼纽纾线绀绁绂练组绅细织终绉绊绋绌绍绎经绐绑绒结绔绕绖绗绘给绚绛络绝绞统绠绡绢绣绤绥绦继绨绩绪绫绬续绮绯绰绱绲绳维绵绶绷绸绹绺绻综绽绾绿缀缁缂缃缄缅缆缇缈缉缋缌缍缎缏缑缒缓缔缕编缗缘缙缚缛缜缝缞缟缠缡缢缣缤缥缦缧缨缩缪缫缬缭缮缯缰缱缲缳缴缵罂网罗罚罢罴羁羟羡群翘翙翚耢耧耸耻聂聋职聍联" +
  "聩聪肃肠肤肮肴肾肿胀胁胆胜胧胨胪胫胶脉脍脏脐脑脓脔脚脱脶脸腊腌腘腭腻腽腾膑膻臜舆舣舰舱舻艰艳艺节芈芗芜芦苁苇苈苋苌苍苎苏苧苹范茎茏茑茔茕茧荆荐荙荚荛荜荝荞荟荠荡荣荤荥荦荧荨荩荪荫荬荭荮药莅莱莲莳莴莶获莸莹莺莼萚萝萤营萦萧萨葱蒀蒇蒉蒋蒌蒏蓝蓟蓠蓣蓥蓦蔂蔷蔹蔺蔼蕰蕲蕴薮藓蘖虏虑虚虫虬虮虱虽虾虿蚀蚁蚂蚃蚕蚝蚬蛊蛎蛏蛮蛰蛱蛲蛳蛴蜕蜗蜡蝇蝈蝉蝎蝼蝾螀螨蟏衅衔补衬衮袄袅袆袜袭袯装裆裈裢裣裤裥褛褴襕见观觃规觅视觇览觉觊觋觌觍觎觏觐觑觞触觯訚詟誉誊讠计订讣认讥讦讧讨让讪讫讬训议讯记讱讲讳讴讵讶讷许讹论讻讼讽设访诀证诂诃评诅识诇诈诉诊诋诌词诎诏诐译诒诓诔试诖诗诘诙诚诛诜话诞诟诠诡询诣诤该详诧诨诩诪诫诬语诮误诰诱诲诳说诵诶请诸诹诺读诼诽课诿谀谁谂调谄谅谆谇谈谉谊谋谌谍谎谏谐谑谒谓谔谕谖谗谙谚谛谜谝谞谟谠谡谢谣谤谥谦谧谨谩谪谫谬谭谮谯谰谱谲谳谴谵谶豮贝贞负贠贡财责贤败货质贩贪贫贬购贮贯贰贱贲贳贴贵贶贷贸费贺贻贼贽贾贿赀赁赂赃资赅赆赇赈赉赊赋赌赍赎赏赐赑赒赓赔赕赖赗赘赙赚赛赜赝赞赟赠赡赢赣赪赵赶趋趱趸跃跄跖跞践跶跷跸跹跻踌踪踬踯蹑蹒蹰蹿躏躜躯輼车轧轨轩轪轫转轭轮软轰轱轲轳轴轵轶轷轸轹轺轻轼载轾轿辀辁辂较辄辅辆辇辈辉辊辋辌辍辎辏辐辑输辔辕辖辗辘辙辚辞辟辩辫边辽达迁过迈运还这进远违连迟迩迳迹适选逊递逦逻遗遥邓邝邬邮邹邺邻郁郏郐郑郓郦郧郸酂酝酦酱酽酾酿采释里鉴銮錾钅钆钇针钉钊钋钌钍钎钏钐钑钒钓钔钕钖钗钘钙钚钛钜钝钞钟钠钡钢钣钤钥钦钧钨钩钪钫钬钭钮钯钰钱钲钳钴钵钶钷钸钹钺钻钼钽钾钿铀铁铂铃铄铅铆铇铈铉铊铋铌铍铎铏铐铑铒铓铔铕铖铗铘铙铚铛铜铝铞铟铠铡铢铣铤铥铦铧铨铩铪铫铬铭铮铯铰铱铲铳铴铵银铷铸铹铺铻铼铽链铿销" +
  "锁锂锃锄锅锆锇锈锉锊锋锌锍锎锏锐锑锒锓锔锕锖锗锘错锚锛锜锝锞锟锠锡锢锣锤锥锦锧锨锩锪锫锬锭键锯锰锱锲锳锴锵锶锷锸锹锺锻锼锽锾锿镀镁镂镃镄镅镆镇镈镉镊镋镌镍镎镏镐镑镒镓镔镕镖镗镘镙镚镛镜镝镞镟镠镡镣镤镥镦镧镨镩镪镫镬镭镮镯镰镱镲镳镴镵镶长门闩闪闫闬闭问闯闰闱闲闳间闵闶闷闸闹闺闻闼闽闾闿阀阁阂阃阄阅阆阇阈阉阊阋阌阍阎阏阐阑阒阓阔阕阖阗阘阙阚阛队阳阴阵阶际陆陇陈陉陕陦陧陨险随隐隶隽难雇雏雠雳雾霁霉霡霭靓靔静靥鞑鞒鞯鞲韦韧韨韩韪韫韬韵页顶顷顸项顺须顼顽顾顿颀颁颂颃预颅领颇颈颉颊颋颌颍颎颏颐频颒颓颔颕颖颗题颙颚颛颜额颞颟颠颡颢颣颤颥颦颧风飏飐飑飒飓飔飕飖飗飘飙飚飞飨餍饣饤饥饦饧饨饩饪饫饬饭饮饯饰饱饲饳饴饵饶饷饸饹饺饻饼饽饾饿馁馂馃馄馅馆馇馈馉馊馋馌馍馎馏馐馑馒馓馔馕马驭驮驯驰驱驲驳驴驵驶驷驸驹驺驻驼驽驾驿骀骁骂骃骄骅骆骇骈骉骊骋验骍骎骏骐骑骒骓骔骕骖骗骘骙骚骛骜骝骞骟骠骡骢骣骤骥骦骧髅髋髌鬓鬶魇魉鱼鱽鱾鱿鲀鲁鲂鲃鲄鲅鲆鲇鲈鲉鲊鲋鲌鲍鲎鲏鲐鲑鲒鲓鲔鲕鲖鲗鲘鲙鲚鲛鲜鲝鲞鲟鲠鲡鲢鲣鲤鲥鲦鲧鲨鲩鲪鲫鲬鲭鲮鲯鲰鲱鲲鲳鲴鲵鲶鲷鲸鲹鲺鲻鲼鲽鲾鲿鳀鳁鳂鳃鳄鳅鳆鳇鳈鳉鳊鳋鳌鳍鳎鳏鳐鳑鳒鳓鳔鳕鳖鳗鳘鳙鳚鳛鳜鳝鳞鳟鳠鳡鳢鳣鳤鸟鸠鸡鸢鸣鸤鸥鸦鸧鸨鸩鸪鸫鸬鸭鸮鸯鸰鸱鸲鸳鸴鸵鸶鸷鸸鸹鸺鸻鸼鸽鸾鸿鹀鹁鹂鹃鹄鹅鹆鹇鹈鹉鹊鹋鹌鹍鹎鹏鹐鹑鹒鹓鹔鹕鹖鹗鹘鹙鹚鹛鹜鹝鹞鹟鹠鹡鹢鹣鹤鹥鹦鹧鹨鹩鹪鹫鹬鹭鹮鹯鹰鹱鹲鹳鹴鹾麦麸麹麺黄黉黡黩黪黾鼋鼌鼍鼹齐齑齿龀龁龂龃龄龅龆龇龈龉龊龋龌龙龚龛龟鿎鿏鿒鿔𠀾𠆲𠆿𠇹𠉂𠉗𠋆𠚳𠛅𠛆𠛾𠡠𠮶𠯟𠯠𠰱𠰷𠱞𠲥𠴛𠴢𠵸𠵾𡋀𡋗𡋤𡍣𡒄𡝠𡞋𡞱𡠟𡥧𡭜𡭬𡳃𡳒𡶴𡸃𡺃𡺄𢋈𢗓𢘙𢘝𢘞𢙏𢙐𢙑𢙒𢙓𢛯𢠁𢢐𢫊𢫞𢫬𢬍𢬦𢭏𢽾𣃁𣆐𣈣𣍨𣍯𣍰𣎑𣏢𣐕𣐤" +
  "𣑶𣒌𣓿𣔌𣗊𣗋𣗙𣘐𣘓𣘴𣘷𣚚𣞎𣨼𣭤𣯣𣱝𣲗𣲘𣳆𣶩𣶫𣶭𣷷𣸣𣺼𣺽𣽷𤆡𤆢𤇃𤇄𤇭𤇹𤈶𤈷𤊀𤊰𤋏𤎺𤎻𤙯𤝢𤞃𤞤𤠋𤦀𤩽𤳄𤶊𤶧𤻊𤽯𤾀𤿲𥁢𥅘𥅴𥅿𥆧𥇢𥎝𥐟𥐯𥐰𥐻𥞦𥧂𥩟𥩺𥫣𥬀𥬞𥬠𥭉𥮋𥮜𥮾𥱔𥹥𥺅𥺇𦈈𦈉𦈋𦈌𦈎𦈏𦈐𦈑𦈒𦈓𦈔𦈕𦈖𦈗𦈘𦈙𦈚𦈛𦈜𦈝𦈞𦈟𦈠𦈡𦍠𦛨𦝼𦟗𦨩𦰏𦰴𦶟𦶻𦻕𧉐𧉞𧌥𧏖𧏗𧑏𧒭𧜭𧝝𧝧𧮪𧳕𧹑𧹓𧹔𧹕𧹖𧹗𧿈𨀁𨀱𨁴𨂺𨄄𨅛𨅫𨅬𨉗𨐅𨐆𨐇𨐈𨐉𨐊𨑹𨟳𨠨𨡙𨡺𨤰𨰾𨰿𨱀𨱁𨱂𨱃𨱄𨱅𨱆𨱇𨱈𨱉𨱊𨱋𨱌𨱍𨱎𨱏𨱐𨱑𨱒𨱓𨱔𨱕𨱖𨷿𨸀𨸁𨸂𨸃𨸄𨸅𨸆𨸇𨸉𨸊𨸋𨸌𨸎𨸘𨸟𩏼𩏽𩏾𩏿𩐀𩓋𩖕𩖖𩖗𩙥𩙦𩙧𩙨𩙩𩙪𩙫𩙬𩙭𩙮𩙯𩙰𩟿𩠀𩠁𩠂𩠃𩠅𩠆𩠇𩠈𩠉𩠊𩠋𩠌𩠎𩠏𩠠𩡖𩧦𩧨𩧩𩧪𩧫𩧬𩧭𩧮𩧯𩧰𩧱𩧲𩧳𩧴𩧵𩧶𩧸𩧺𩧻𩧼𩧿𩨀𩨁𩨃𩨄𩨅𩨆𩨇𩨈𩨉𩨊𩨋𩨌𩨍𩨎𩨏𩨐𩩈𩬣𩬤𩭹𩯒𩰰𩲒𩴌𩽹𩽺𩽻𩽼𩽽𩽾𩽿𩾁𩾂𩾃𩾄𩾅𩾆𩾇𩾈𩾊𩾋𩾌𩾎𪉂𪉃𪉄𪉅𪉆𪉈𪉉𪉊𪉋𪉌𪉍𪉎𪉏𪉐𪉑𪉒𪉔𪉕𪎈𪎉𪎊𪎋𪎌𪑅𪔭𪚏𪚐𪜎𪞝𪟎𪟝𪠀𪠟𪠡𪠳𪠵𪠸𪠺𪠽𪡀𪡃𪡋𪡏𪡛𪡞𪡺𪢌𪢐𪢒𪢕𪢖𪢠𪢮𪢸𪣆𪣒𪣻𪤄𪤚𪥠𪥫𪥰𪥿𪧀𪧘𪨊𪨗𪨧𪨩𪨶𪨷𪨹𪩇𪩎𪩘𪩛𪩷𪩸𪪑𪪞𪪴𪪼𪫌𪫡𪫷𪫺𪬚𪬯𪭝𪭢𪭧𪭯𪭵𪭾𪮃𪮋𪮖𪮳𪮶𪯋𪰶𪱥𪱷𪲎𪲔𪲛𪲮𪳍𪳗𪴙𪵑𪵣𪵱𪶄𪶒𪶮𪷍𪷽𪸕𪸩𪹀𪹠𪹳𪹹𪺣𪺪𪺭𪺷𪺸𪺻𪺽𪻐𪻨𪻲𪻺𪼋𪼴𪽈𪽝𪽪𪽭𪽮𪽴𪽷𪾔𪾢𪾣𪾦𪾸𪿊𪿞𪿫𪿵𫀌𫀓𫀨𫀬𫀮𫁂𫁟𫁡𫁱𫁲𫁳𫁷𫁺𫂃𫂆𫂈𫂖𫂿𫃗𫄙𫄚𫄛𫄜𫄝𫄞𫄟𫄠𫄡𫄢𫄣𫄤𫄥𫄦𫄧𫄨𫄩𫄪𫄫𫄬𫄭𫄮𫄯𫄰𫄱𫄲𫄳𫄴𫄵𫄶𫄷𫄸𫄹𫅅𫅗𫅥𫅭𫅼𫆏𫆝𫆫𫇘𫇛𫇪𫇭𫇴𫇽𫈉𫈎𫈟𫈵𫉁𫉄𫊪𫊮𫊸𫊹𫊻𫋇𫋌𫋲𫋷𫋹𫋻𫌀𫌇𫌋𫌨𫌪𫌫𫌬𫌭𫌯𫍐𫍙𫍚𫍛𫍜𫍞𫍟𫍠𫍡𫍢𫍣𫍤𫍥𫍦𫍧𫍨𫍩𫍪𫍫𫍬𫍭𫍮𫍯𫍰𫍱𫍲𫍳𫍴𫍵𫍶𫍷𫍸𫍹𫍺𫍻𫍼𫍽𫍾𫎆𫎌𫎦𫎧𫎨𫎩𫎪𫎫𫎬𫎭𫎱𫎳𫎸𫎺𫏃𫏆𫏋𫏌𫏐𫏑𫏕𫏞𫏨𫐄𫐅𫐆𫐇𫐈𫐉𫐊𫐋𫐌𫐍𫐎𫐏𫐐𫐑𫐒𫐓𫐔𫐕𫐖𫐗𫐘𫐙𫐷𫑘𫑡𫑷𫓥𫓦𫓧𫓨𫓩𫓪𫓫𫓬𫓭𫓮𫓯𫓰𫓱𫓲𫓳𫓴𫓵𫓶𫓷𫓸𫓹𫓺𫓻𫓼𫓽𫓾𫓿𫔀𫔁𫔂𫔃𫔄𫔅𫔆𫔇𫔈𫔉𫔊𫔋𫔌𫔍𫔎𫔏𫔐𫔑𫔒𫔓𫔔𫔕𫔖𫔯𫔰𫔲𫔴𫔵𫔶𫔽𫕚𫕥𫕨𫖃𫖅𫖇𫖑𫖒𫖓𫖔𫖖𫖪" +
  "𫖫𫖬𫖭𫖮𫖯𫖰𫖱𫖲𫖳𫖴𫖵𫖶𫖷𫖹𫖺𫗇𫗈𫗉𫗊𫗋𫗚𫗞𫗟𫗠𫗡𫗢𫗣𫗤𫗥𫗦𫗧𫗨𫗩𫗪𫗫𫗬𫗭𫗮𫗰𫗱𫗳𫗴𫗵𫘛𫘜𫘝𫘞𫘟𫘠𫘡𫘣𫘤𫘥𫘦𫘧𫘨𫘩𫘪𫘫𫘬𫘭𫘮𫘯𫘰𫘱𫘽𫙂𫚈𫚉𫚊𫚋𫚌𫚍𫚎𫚏𫚐𫚑𫚒𫚓𫚔𫚕𫚖𫚗𫚘𫚙𫚚𫚛𫚜𫚝𫚞𫚟𫚠𫚡𫚢𫚣𫚤𫚥𫚦𫚧𫚨𫚩𫚪𫚫𫚬𫚭𫛚𫛛𫛜𫛝𫛞𫛟𫛠𫛡𫛢𫛣𫛤𫛥𫛦𫛧𫛨𫛩𫛪𫛫𫛬𫛭𫛮𫛯𫛰𫛱𫛲𫛳𫛴𫛵𫛶𫛷𫛸𫛹𫛺𫛻𫛼𫛽𫛾𫜀𫜁𫜂𫜃𫜄𫜅𫜊𫜑𫜒𫜓𫜔𫜕𫜙𫜟𫜨𫜪𫜫𫜬𫜭𫜮𫜯𫜰𫜲𫜳𫝈𫝋𫝦𫝧𫝨𫝩𫝪𫝫𫝬𫝭𫝮𫝵𫞅𫞗𫞚𫞛𫞝𫞠𫞡𫞢𫞣𫞥𫞦𫞧𫞨𫞩𫞷𫟃𫟄𫟅𫟆𫟇𫟑𫟕𫟞𫟟𫟠𫟡𫟢𫟤𫟥𫟦𫟫𫟬𫟲𫟳𫟴𫟵𫟶𫟷𫟸𫟹𫟺𫟻𫟼𫟽𫟾𫟿𫠀𫠁𫠂𫠅𫠆𫠇𫠈𫠊𫠋𫠌𫠏𫠐𫠑𫠒𫠖𫠜𫢸𫧃𫧮𫫇𫬐𫭟𫭢𫭼𫮃𫰛𫵷𫶇𫷷𫸩𬀩𬀪𬂩𬃊𬇕𬇙𬇹𬉼𬊈𬊤𬍛𬍡𬍤𬒈𬒗𬕂𬘓𬘘𬘡𬘩𬘫𬘬𬘭𬘯𬙂𬙊𬙋𬜬𬜯𬟁𬟽𬣙𬣞𬣡𬣳𬤇𬤊𬤝𬨂𬨎𬩽𬪩𬬩𬬭𬬮𬬱𬬸𬬹𬬻𬬿𬭁𬭊𬭎𬭚𬭛𬭤𬭩𬭬𬭭𬭯𬭳𬭶𬭸𬭼𬮱𬮿𬯀𬯎𬱖𬱟𬳵𬳶𬳽𬳿𬴂𬴃𬴊𬶋𬶍𬶏𬶐𬶟𬶠𬶨𬶭𬶮𬷕𬸘𬸚𬸣𬸦𬸪𬸯𬹼𬺈𬺓𰬸𰰨𰶎𰻝𰾄𰾭𱊜";
var T2S_MAP = null;
function toSimplified(text) {
  if (!T2S_MAP) {
    // Array.from splits by code point: the tables contain astral
    // characters (surrogate pairs in UTF-16), so plain [i] indexing
    // would misalign the two strings.
    var tChars = Array.from(T2S_T);
    var sChars = Array.from(T2S_S);
    T2S_MAP = {};
    for (var i = 0; i < tChars.length; i++) {
      T2S_MAP[tChars[i]] = sChars[i];
    }
  }
  var out = "";
  var chars = Array.from(String(text || ""));
  for (var j = 0; j < chars.length; j++) {
    out += T2S_MAP[chars[j]] || chars[j];
  }
  return out;
}

// 搜尋歸一比較：轉簡＋去空白標點＋小寫（同 app 過濾嘅繁簡歸一方向
// 相反但效果一致：兩邊都歸一去同一形先比較）。
function searchNorm(text) {
  return toSimplified(String(text || ""))
    .replace(/[\s\u3000，。、；：？！·・\-—_~`'"“”‘’「」『』（）()【】\[\]《》<>〈〉/\\|@#$%^&*+=]+/g, "")
    .toLowerCase();
}

var CATEGORIES = [
  { id: "home", name: "首頁" },
  { id: "movie", name: "電影" },
  { id: "series", name: "劇集" },
  { id: "variety", name: "綜藝" },
  { id: "anime", name: "動漫" }
];

// Filter groups mirror the site's own filter bar (verified live
// 2026-12-06 on ddys.cloud home + every section page): sort values
// become a /rating or /popular path prefix, genre/region/year become
// /genre/{v} /region/{v} /year/{v} segments after the section.
// Option ids are the site's own slugs; names are the site's labels
// (app zh() converts 繁簡). The site's year select varies slightly
// per section (home 2028-2019, movie 2027-2018); the union below is
// accepted by every section (verified 200).
var SORT_OPTIONS = [
  { id: "", name: "最新更新" },
  { id: "rating", name: "豆瓣评分" },
  { id: "popular", name: "近期热门" }
];

var GENRE_OPTIONS = [
  { id: "", name: "全部" },
  { id: "action", name: "动作" },
  { id: "comedy", name: "喜剧" },
  { id: "romance", name: "爱情" },
  { id: "scifi", name: "科幻" },
  { id: "thriller", name: "悬疑" },
  { id: "drama", name: "剧情" },
  { id: "horror", name: "恐怖" },
  { id: "suspense", name: "惊悚" },
  { id: "adventure", name: "冒险" },
  { id: "war", name: "战争" },
  { id: "history", name: "历史" },
  { id: "biography", name: "传记" },
  { id: "crime", name: "犯罪" },
  { id: "western", name: "西部" },
  { id: "fantasy", name: "奇幻" },
  { id: "music", name: "音乐" },
  { id: "musical", name: "歌舞" },
  { id: "family", name: "家庭" },
  { id: "sport", name: "运动" },
  { id: "costume", name: "古装" },
  { id: "martial", name: "武侠" },
  { id: "urban", name: "都市" },
  { id: "disaster", name: "灾难" },
  { id: "documentary", name: "纪录片" },
  { id: "animation", name: "动画" },
  { id: "short", name: "短片" },
  { id: "realityshow", name: "真人秀" },
  { id: "talkshow", name: "脱口秀" },
  { id: "darkcomedy", name: "黑色幽默" },
  { id: "apocalypse", name: "末日" },
  { id: "espionage", name: "谍战" },
  { id: "workplace", name: "职场" },
  { id: "campus", name: "校园" },
  { id: "mystery", name: "推理" },
  { id: "erotic", name: "情色" },
  { id: "other", name: "其他" }
];

var REGION_OPTIONS = [
  { id: "", name: "全部" },
  { id: "china", name: "中国" },
  { id: "usa", name: "美国" },
  { id: "japan", name: "日本" },
  { id: "korea", name: "韩国" },
  { id: "uk", name: "英国" },
  { id: "france", name: "法国" },
  { id: "germany", name: "德国" },
  { id: "india", name: "印度" },
  { id: "italy", name: "意大利" },
  { id: "spain", name: "西班牙" },
  { id: "canada", name: "加拿大" },
  { id: "australia", name: "澳大利亚" },
  { id: "russia", name: "俄罗斯" },
  { id: "thailand", name: "泰国" },
  { id: "hongkong", name: "中国香港" },
  { id: "taiwan", name: "中国台湾" },
  { id: "macau", name: "中国澳门" },
  { id: "brazil", name: "巴西" },
  { id: "mexico", name: "墨西哥" },
  { id: "turkey", name: "土耳其" },
  { id: "sweden", name: "瑞典" },
  { id: "denmark", name: "丹麦" },
  { id: "norway", name: "挪威" },
  { id: "netherlands", name: "荷兰" },
  { id: "iran", name: "伊朗" },
  { id: "poland", name: "波兰" },
  { id: "singapore", name: "新加坡" },
  { id: "malaysia", name: "马来西亚" },
  { id: "vietnam", name: "越南" },
  { id: "philippines", name: "菲律宾" },
  { id: "indonesia", name: "印度尼西亚" },
  { id: "argentina", name: "阿根廷" },
  { id: "southafrica", name: "南非" },
  { id: "other", name: "其他" }
];

var YEAR_OPTIONS = [
  { id: "", name: "全部" },
  { id: "2028", name: "2028" },
  { id: "2027", name: "2027" },
  { id: "2026", name: "2026" },
  { id: "2025", name: "2025" },
  { id: "2024", name: "2024" },
  { id: "2023", name: "2023" },
  { id: "2022", name: "2022" },
  { id: "2021", name: "2021" },
  { id: "2020", name: "2020" },
  { id: "2019", name: "2019" },
  { id: "2018", name: "2018" }
];

function filters() {
  // Same groups on every section, matching the site's filter bar
  // (its "type" select only switches section = our category).
  return [
    { id: "sort", name: "排序", options: SORT_OPTIONS.slice() },
    { id: "genre", name: "分類", options: GENRE_OPTIONS.slice() },
    { id: "region", name: "地區", options: REGION_OPTIONS.slice() },
    { id: "year", name: "年份", options: YEAR_OPTIONS.slice() }
  ];
}

// Only declared option values are accepted; anything else = unselected.
function pickedOption(filtersObj, groupId, options) {
  if (!filtersObj || typeof filtersObj !== "object") {
    return "";
  }
  var value = filtersObj[groupId];
  if (typeof value !== "string" || value === "") {
    return "";
  }
  for (var i = 0; i < options.length; i++) {
    if (options[i].id === value) {
      return value;
    }
  }
  return "";
}

function str(value) {
  return value === undefined || value === null ? "" : String(value).trim();
}

function decodeHtml(text) {
  if (!text) {
    return "";
  }
  var value = String(text);
  value = value.replace(/&#(\d+);/g, function (m, n) {
    return String.fromCharCode(parseInt(n, 10));
  });
  value = value.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  value = value.replace(/&quot;/g, "\"").replace(/&#39;|&apos;/g, "'");
  value = value.replace(/&nbsp;/g, " ");
  return value.trim();
}

function stripTags(text) {
  return decodeHtml(String(text || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

function isChallenge(body) {
  var head = String(body || "").slice(0, 32768);
  return head.indexOf("Just a moment") >= 0 && head.indexOf("challenges.cloudflare.com") >= 0;
}

function isChallengeError(error) {
  var text = String((error && error.message) || error || "");
  return /403|blocked|challenge|cloudflare|人机|人機/i.test(text);
}

var preferredHost = "";

function hostOrder() {
  var order = [];
  var cached = preferredHost;
  if (!cached) {
    try {
      cached = str(host.cacheGet("ddys:host"));
    } catch (error) {}
  }
  if (cached && SITE_HOSTS.indexOf(cached) >= 0) {
    order.push(cached);
  }
  for (var i = 0; i < SITE_HOSTS.length; i++) {
    if (order.indexOf(SITE_HOSTS[i]) < 0) {
      order.push(SITE_HOSTS[i]);
    }
  }
  return order;
}

function rememberHost(name) {
  preferredHost = name;
  try {
    host.cacheSet("ddys:host", name, 24 * 3600 * 1000);
  } catch (error) {}
}

// Fetch a site path, walking the published domain list. Cross-origin
// redirects are followed so a future domain rotation keeps working.
function fetchSite(path) {
  var order = hostOrder();
  var challenged = 0;
  var lastError = null;
  for (var i = 0; i < order.length; i++) {
    var siteHost = order[i];
    var url = "https://" + siteHost + path;
    try {
      var res = host.fetch({
        url: url,
        headers: { Referer: "https://" + siteHost + "/", "User-Agent": USER_AGENT },
        timeoutMs: 25000,
        limit: 6 * 1024 * 1024,
        followRedirects: true,
        acceptStatus: [403, 404, 500]
      });
      var body = String(res.body || "");
      if (isChallenge(body)) {
        challenged++;
        continue;
      }
      if (res.status === 200 && body) {
        rememberHost(siteHost);
        return body;
      }
      lastError = new Error("HTTP " + res.status + " from " + siteHost);
    } catch (error) {
      if (isChallengeError(error)) {
        challenged++;
      }
      lastError = error;
    }
  }
  if (challenged >= order.length) {
    throw new Error("低端影視 CF_CHALLENGE：全部域名均返回 Cloudflare 人机验证页，請完成人机验证後重試");
  }
  throw lastError || new Error("低端影視 網絡請求失敗");
}

function validCategory(category) {
  for (var i = 0; i < CATEGORIES.length; i++) {
    if (CATEGORIES[i].id === String(category)) {
      return true;
    }
  }
  return false;
}

function categories() {
  return CATEGORIES.slice();
}

function coverOfSlug(slug) {
  return IMG_HOST + "/movies/" + slug + ".webp";
}

function slugOfUrl(url) {
  var t = String(url || "").replace(/\/+$/, "");
  return t.slice(t.lastIndexOf("/") + 1);
}

// Canonical poster for a slug. The site may serve ad images in card
// slots to some regions (user report 2026-12-06: gambling ads in
// place of posters); from our egresses the HTML is clean, so this is
// defense in depth. Verified live 2026-12-06: real posters live at
// img.ddys.*/movies/{file}.{ext} but the file name does NOT always
// equal the slug (e.g. slug fate-strange-fake -> poster
// fatestrangefakefatestrangefakewhispersofdawn.webp, slug
// xiao-cheng-da-shi -> zaochengzhesmalltownaffairs.webp), while the
// site's own ad images live under /promo/ (detail pages carry
// /promo/ad_*.webp). 1.0.362 required file name == slug and fell
// back to {slug}.webp, which 404s for those items (user report
// 2026-12-06: covers turned into placeholders). So accept the
// site's poster shape (img host + /movies/ path + image extension)
// with any file name, normalized to img.ddys.cloud (all four img
// mirrors verified byte-identical 2026-12-06); anything else
// (foreign host, /promo/ or other paths) falls back to the
// canonical {slug}.webp rather than showing an ad.
function posterOf(slug, src) {
  var value = decodeHtml(src || "");
  var match = /^https:\/\/img\.ddys\.(?:cloud|fyi|ceo|io)\/movies\/([a-z0-9-]+\.[a-z0-9]+)$/i.exec(value);
  if (match) {
    return IMG_HOST + "/movies/" + match[1].toLowerCase();
  }
  return coverOfSlug(slug);
}

// Own poster from a detail page: the img inside the flex-shrink-0
// cover block (ad images use /promo/, recommendation posters come
// later in the page). File name need not equal the slug (see
// posterOf). Falls back to the first /movies/ image, then the
// canonical {slug}.webp shape.
function posterFromDetailHtml(slug, html) {
  var blockMatch = /flex-shrink-0[^>]*>[\s\S]{0,400}?<img[^>]*src="(https:\/\/img\.ddys\.(?:io|cloud|fyi|ceo)\/movies\/[a-z0-9-]+\.[a-z0-9]+)"/i.exec(html);
  if (blockMatch) {
    return posterOf(slug, blockMatch[1]);
  }
  var firstMatch = /https:\/\/img\.ddys\.(?:io|cloud|fyi|ceo)\/movies\/[a-z0-9-]+\.[a-z0-9]+/i.exec(html);
  return firstMatch ? posterOf(slug, firstMatch[0]) : coverOfSlug(slug);
}

// Site card status badges (badge-top-left: 熱門/新片/推薦,
// badge-bottom-right: 已更新/已完結). The badge-top-right slot is
// the numeric rating and already goes into remark.
function badgesFromWin(win) {
  var badges = [];
  var pattern = /poster-badge badge-(?:top-left|bottom-right)[^"]*">\s*([^<]+?)\s*</g;
  var match;
  while ((match = pattern.exec(win)) !== null) {
    var text = stripTags(match[1]);
    if (text && !/^[\d.]+$/.test(text) && badges.indexOf(text) < 0) {
      badges.push(text);
    }
  }
  return badges;
}

// List cards: <a href="/movie/{slug}" ...><img src="..."> then an <h3>
// title link, a "YYYY · 類型" meta line and a badge-top-right rating.
function cardsFromHtml(html) {
  var items = [];
  var seen = {};
  var pattern = /<a href="\/movie\/([a-z0-9-]+)"[^>]*>\s*<img[^>]*src="([^"]+)"/g;
  var match;
  while ((match = pattern.exec(html)) !== null) {
    var slug = match[1];
    if (seen[slug]) {
      continue;
    }
    seen[slug] = true;
    var cover = posterOf(slug, match[2]);
    var win = html.slice(match.index + match[0].length, match.index + match[0].length + 2000);
    var titleMatch = /<h3[^>]*>\s*<a[^>]*>([^<]+)<\/a>/.exec(win);
    var title = titleMatch ? stripTags(titleMatch[1]) : "";
    if (!title) {
      continue;
    }
    var remark = "";
    var metaMatch = /(\d{4})\s*·\s*(电影|劇集|剧集|綜藝|综艺|動漫|动漫)/.exec(win);
    if (metaMatch) {
      remark = metaMatch[1] + " · " + metaMatch[2];
    }
    var ratingMatch = /badge-top-right">\s*([\d.]+)/.exec(win);
    if (ratingMatch && ratingMatch[1] && ratingMatch[1] !== "0.0") {
      remark = (remark + " " + ratingMatch[1]).trim();
    }
    var item = {
      id: host.dramaId(slug),
      source: host.source,
      sourceId: slug,
      title: title,
      name: title,
      cover: cover,
      coverUrl: cover,
      remark: remark
    };
    var badges = badgesFromWin(win);
    if (badges.length) {
      item.badges = badges;
    }
    items.push(item);
  }
  return items;
}

function itemsFromApi(obj) {
  var items = [];
  var arr = obj && typeof obj === "object" && Array.isArray(obj.data) ? obj.data : [];
  for (var i = 0; i < arr.length; i++) {
    var it = arr[i];
    if (!it || typeof it !== "object") {
      continue;
    }
    var title = str(it.title);
    var url = str(it.url);
    if (!title || !url) {
      continue;
    }
    var slug = str(it.slug) || slugOfUrl(url);
    var year = it.year === undefined || it.year === null || it.year === 0 || it.year === "0" ? "" : String(it.year);
    var typ = str(it.type);
    var rating = it.rating === undefined || it.rating === null ? "" : String(it.rating);
    var remark = "";
    if (year) {
      remark += year;
    }
    if (typ) {
      remark += (remark ? " · " : "") + typ;
    }
    if (rating && rating !== "0.0") {
      remark += (remark ? " " : "") + rating;
    }
    items.push({
      id: host.dramaId(slug),
      source: host.source,
      sourceId: slug,
      title: title,
      name: title,
      cover: coverOfSlug(slug),
      coverUrl: coverOfSlug(slug),
      remark: remark
    });
  }
  return items;
}

function parseJson(text) {
  try {
    return JSON.parse(text || "{}");
  } catch (error) {
    return {};
  }
}

function catalogPage(page, category, filtersObj) {
  var tid = str(category) || "home";
  if (!validCategory(tid)) {
    throw new Error("低端影視 没有分类 " + tid);
  }
  var current = page > 0 ? page : 1;
  // Site filter path composition (verified live 2026-12-06):
  // [/{rating|popular}] + (home ? "" : "/{section}") +
  // [/genre/{g}] [/region/{r}] [/year/{y}] [/page/{n}].
  // With no filters picked the paths are byte-identical to 1.0.360.
  var sort = pickedOption(filtersObj, "sort", SORT_OPTIONS);
  var genre = pickedOption(filtersObj, "genre", GENRE_OPTIONS);
  var region = pickedOption(filtersObj, "region", REGION_OPTIONS);
  var year = pickedOption(filtersObj, "year", YEAR_OPTIONS);
  var base = (sort ? "/" + sort : "") + (tid === "home" ? "" : "/" + tid);
  if (genre) {
    base += "/genre/" + genre;
  }
  if (region) {
    base += "/region/" + region;
  }
  if (year) {
    base += "/year/" + year;
  }
  var path = current <= 1 ? (base || "/") : base + "/page/" + current;
  var html = fetchSite(path);
  var items = cardsFromHtml(html);
  if (items.length === 0 && tid === "home" && current <= 1 && !sort && !genre && !region && !year) {
    // Homepage markup drift fallback: the hot-movies JSON API.
    items = itemsFromApi(parseJson(fetchSite("/api/hot-movies")));
  }
  var nextPath = base + "/page/" + (current + 1);
  var hasMore = items.length > 0 && html.indexOf("href=\"" + nextPath + "\"") >= 0;
  return { items: items, hasMore: hasMore };
}

function searchHtmlPage(q) {
  // The 查看全部 form of the site search page: type=movie returns
  // the full stable 影视 result set on one page (the default 全部
  // page only previews a shuffled subset per section). Real
  // results are followed by a 不如看看 recommendation filler grid
  // of unrelated cards, so cut the HTML there; the parsed
  // 找到 N 个结果 total slices as a second guard.
  var html = fetchSite("/search?q=" + encodeURIComponent(q) + "&type=movie");
  var cut = html.indexOf("不如看看");
  var items = cardsFromHtml(cut >= 0 ? html.slice(0, cut) : html);
  var totalMatch = /找到\s*<span[^>]*>(\d+)<\/span>\s*个结果/.exec(html);
  if (totalMatch) {
    var total = parseInt(totalMatch[1], 10);
    if (total >= 0 && items.length > total) {
      items = items.slice(0, total);
    }
  }
  return items;
}

// Actor/director hits: the site matches cast names, so result
// titles usually do not contain the keyword, and the app keyword
// filter (title + series + tags) would drop them all (same class
// of bug as MissAV tag search, fixed there in 1.0.357). Per item:
// if the normalized title already contains every query word, the
// filter passes on its own and nothing is declared; otherwise
// the missed words are declared as tags — these items are the
// site's own matches for exactly those words (cast/director
// hits), so declaring them is truthful, not filter evasion.
function declareSearchTags(items, keyword) {
  var words = keyword.split(/\s+/).filter(function (w) { return searchNorm(w) !== ""; });
  if (!words.length || !items.length) {
    return;
  }
  for (var i = 0; i < items.length; i++) {
    var titleNorm = searchNorm(items[i].title);
    var missed = [];
    for (var w = 0; w < words.length; w++) {
      if (titleNorm.indexOf(searchNorm(words[w])) < 0) {
        missed.push(words[w]);
      }
    }
    if (missed.length) {
      items[i].tags = missed;
    }
  }
}

function search(page, query, filtersObj) {
  // The site search ignores genre/region/year/sort params
  // (verified live 2026-12-06: identical results with and without),
  // so the filters argument is accepted but cannot be applied.
  var keyword = str(query);
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = page > 0 ? page : 1;
  if (current > 1) {
    // The site search has no pagination: type=movie returns the
    // full result set on one page and &page=N is ignored
    // (verified live 2026-12-06).
    return { items: [], hasMore: false };
  }
  var items;
  try {
    // Primary: the HTML search page in 查看全部 form (type=movie,
    // catalog-style cards with real poster file names). The JSON
    // suggest API caps at 8 results (verified live 2026-12-06),
    // which is what limited actor search to 8 before 1.0.369.
    items = searchHtmlPage(keyword);
    if (items.length === 0) {
      // The site is Simplified-only: a Traditional query (typed by
      // hand, or a cast name shown in Traditional) returns nothing
      // (verified live 2026-12-06: 竹野內豐 -> 0 cards, 竹野内丰
      // -> 7 cards; same for titles). Retry once with the query
      // converted to Simplified when that changes anything.
      var simplified = toSimplified(keyword);
      if (simplified !== keyword) {
        items = searchHtmlPage(simplified);
      }
    }
  } catch (error) {
    // HTML search page unavailable (e.g. every host challenged):
    // fall back to the suggest API (site-capped at 8, slug-shape
    // covers that coverAddress can repair on demand).
    items = itemsFromApi(parseJson(fetchSite("/api/search-suggest?q=" + encodeURIComponent(keyword))));
    if (items.length === 0) {
      var simplifiedFallback = toSimplified(keyword);
      if (simplifiedFallback !== keyword) {
        items = itemsFromApi(parseJson(fetchSite("/api/search-suggest?q=" + encodeURIComponent(simplifiedFallback))));
      }
    }
    items = items.slice(0, 60);
    declareSearchTags(items, keyword);
    return { items: items, hasMore: false };
  }
  declareSearchTags(items, keyword);
  return { items: items, hasMore: false };
}

// switchSource payload: "name$url#name$url" or a bare m3u8 URL.
function parseSourcePayload(payload, kind) {
  var out = [];
  if (kind !== "m3u8" || String(payload || "").indexOf(".m3u8") < 0) {
    return out;
  }
  var clean = String(payload).replace(/\\t/g, "");
  if (clean.indexOf("$") < 0) {
    var single = clean.trim();
    if (single.indexOf(".m3u8") >= 0) {
      out.push({ name: "正片", url: single });
    }
    return out;
  }
  var parts = clean.split("#");
  for (var i = 0; i < parts.length; i++) {
    var part = parts[i];
    var idx = part.indexOf("$");
    if (idx < 0) {
      continue;
    }
    var name = part.slice(0, idx).trim();
    var url = part.slice(idx + 1).trim();
    if (name && url.indexOf(".m3u8") >= 0) {
      out.push({ name: name, url: url });
    }
  }
  return out;
}

function parseSources(html) {
  var sources = [];
  var pattern = /switchSource\(\d+,\s*'([^']+)',\s*'([^']+)'\)/g;
  var match;
  while ((match = pattern.exec(html)) !== null) {
    var eps = parseSourcePayload(match[1], match[2]);
    if (eps.length) {
      sources.push(eps);
    }
  }
  return sources;
}

function m3u8Live(url, referer) {
  try {
    var res = host.fetch({
      url: url,
      headers: { Referer: referer, "User-Agent": USER_AGENT },
      timeoutMs: 15000,
      limit: 512 * 1024,
      followRedirects: true,
      acceptStatus: [403, 404, 500]
    });
    if (res.status !== 200) {
      return false;
    }
    return String(res.body || "").indexOf("#EXTM3U") >= 0;
  } catch (error) {
    return false;
  }
}

function pickSource(sources, referer) {
  if (!sources.length) {
    return [];
  }
  for (var i = 0; i < sources.length; i++) {
    if (sources[i].length && m3u8Live(sources[i][0].url, referer)) {
      return sources[i];
    }
  }
  return sources[0];
}

function cleanDetailTitle(raw) {
  var t = str(raw);
  var p = t.indexOf("免费在线观看");
  if (p >= 0) {
    t = t.slice(0, p).trim();
  }
  p = t.indexOf(" - 低端影视");
  if (p >= 0) {
    t = t.slice(0, p).trim();
  }
  p = t.indexOf("_高清网盘下载");
  if (p >= 0) {
    t = t.slice(0, p).trim();
  }
  return t;
}

function metaSpan(html, label) {
  var pattern = new RegExp(label + "：</span>\\s*<span>([^<]+)</span>");
  var match = pattern.exec(html);
  return match ? stripTags(match[1]) : "";
}

function episodeNumberOf(label) {
  var text = String(label || "").trim();
  if (!text) {
    return null;
  }
  var match = /第\s*(\d+)\s*[集話话期回]/.exec(text);
  if (match) {
    return parseInt(match[1], 10);
  }
  match = /(?:EP|E)\s*(\d+)/i.exec(text);
  if (match) {
    return parseInt(match[1], 10);
  }
  if (/^\d+$/.test(text)) {
    return parseInt(text, 10);
  }
  match = /(\d+)/.exec(text);
  if (match) {
    var value = parseInt(match[1], 10);
    if ([480, 720, 1080, 1440, 2160].indexOf(value) < 0) {
      return value;
    }
  }
  return null;
}

function detail(sourceId) {
  var slug = str(sourceId);
  if (!slug) {
    throw new Error("低端影視 條目 ID 無效");
  }
  var html = fetchSite("/movie/" + slug);
  if (!html || html.indexOf("switchSource") < 0) {
    throw new Error("低端影視 没有找到这一部影片");
  }
  var titleMatch = /<title>([^<]+)<\/title>/.exec(html);
  var title = titleMatch ? cleanDetailTitle(decodeHtml(titleMatch[1])) : "";
  if (!title) {
    throw new Error("低端影視 詳情頁沒有標題");
  }
  var cover = posterFromDetailHtml(slug, html);
  var descMatch = /<meta name="description" content="([^"]*)"/.exec(html);
  var desc = descMatch ? stripTags(descMatch[1]).slice(0, 400) : "";
  var actorsText = metaSpan(html, "主演");
  var directorText = metaSpan(html, "导演") || metaSpan(html, "導演");
  var intro = desc;
  var castLines = [];
  if (actorsText) {
    castLines.push("主演：" + actorsText);
  }
  if (directorText) {
    castLines.push("导演：" + directorText);
  }
  if (castLines.length && intro) {
    intro = castLines.join("\n") + "\n\n" + intro;
  } else if (castLines.length) {
    intro = castLines.join("\n");
  }
  var cast = [];
  if (actorsText) {
    var names = actorsText.split(/[,，、\/]+/);
    for (var a = 0; a < names.length && cast.length < 30; a++) {
      var actorName = names[a].trim();
      if (actorName) {
        cast.push({ name: actorName });
      }
    }
  }
  var sources = parseSources(html);
  if (!sources.length) {
    throw new Error("低端影視 这一部影片暂无可播放的线路");
  }
  var referer = "https://" + (preferredHost || SITE_HOSTS[0]) + "/";
  var eps = pickSource(sources, referer);
  var chapters = [];
  for (var c = 0; c < eps.length; c++) {
    var extracted = episodeNumberOf(eps[c].name);
    var number = extracted !== null ? extracted : (c + 1);
    // Display titles are plain episode numbers only (user convention
    // 2026-12-03); a single-item list is "1".
    var episodeTitle = eps.length === 1 ? "1" : String(number);
    chapters.push({
      id: host.chapterId(slug, String(c)),
      source: host.source,
      title: episodeTitle,
      currentEpisode: number,
      pageUrl: eps[c].url,
      referer: referer,
      vip: false
    });
  }
  chapters.sort(function (x, y) {
    return x.currentEpisode - y.currentEpisode;
  });
  var drama = {
    id: host.dramaId(slug),
    source: host.source,
    sourceId: slug,
    title: title,
    name: title,
    intro: intro,
    desc: intro,
    cover: cover,
    coverUrl: cover,
    totalEpisode: chapters.length,
    episodeCount: chapters.length
  };
  if (cast.length > 0) {
    drama.cast = cast;
  }
  return { drama: drama, chapters: chapters };
}

function chapterIndex(chapter) {
  var id = chapter && chapter.id ? String(chapter.id) : "";
  var pos = id.lastIndexOf(":");
  var n = Number(pos >= 0 ? id.slice(pos + 1) : id);
  return Number.isFinite(n) ? n : -1;
}

var RESOLVE_BUDGET_MS = 40000;

function resolveMedia(task) {
  var chapter = (task && task.chapter) || {};
  var ownUrl = str(chapter.pageUrl);
  var referer = str(chapter.referer) || ("https://" + (preferredHost || SITE_HOSTS[0]) + "/");
  var dramaId = String((task && task.dramaId) || "");
  var prefix = host.source + ":";
  var slug = dramaId.indexOf(prefix) === 0 ? dramaId.slice(prefix.length) : "";
  var index = chapterIndex(chapter);
  var startedAt = Date.now();

  // Line picker: same episode index from every source on the detail
  // page, probed live; the chapter's own URL goes first.
  var options = [];
  var seen = {};
  function addOption(url, label) {
    if (!/^https?:\/\//i.test(url) || seen[url]) {
      return;
    }
    seen[url] = true;
    options.push({ url: url, referer: referer, quality: 0, label: label });
  }

  if (slug && index >= 0) {
    var sources = [];
    try {
      sources = parseSources(fetchSite("/movie/" + slug));
    } catch (error) {
      sources = [];
    }
    var ownInSources = false;
    for (var s = 0; s < sources.length; s++) {
      var ep = sources[s][index];
      if (!ep) {
        continue;
      }
      if (ep.url === ownUrl) {
        ownInSources = true;
      }
      if (options.length > 0 && Date.now() - startedAt > RESOLVE_BUDGET_MS) {
        break;
      }
      if (m3u8Live(ep.url, referer)) {
        addOption(ep.url, "線路" + (s + 1));
      }
    }
    if (ownUrl && !seen[ownUrl] && (ownInSources || options.length === 0)) {
      // Keep the chapter's own URL reachable even when its probe just
      // failed transiently, unless another live line already covers it.
      if (options.length === 0) {
        addOption(ownUrl, "線路1");
      } else if (ownInSources) {
        options.unshift({ url: ownUrl, referer: referer, quality: 0, label: "線路1" });
        seen[ownUrl] = true;
      }
    }
  }
  if (options.length === 0 && ownUrl) {
    addOption(ownUrl, "");
  }
  if (options.length === 0) {
    throw new Error("低端影視 播放信息無效，請刷新詳情");
  }
  // Fresh root object (never hang variants off options[0] itself).
  var primary = options[0];
  var media = { url: primary.url, referer: primary.referer, quality: primary.quality, label: primary.label };
  if (options.length > 1) {
    media.variants = options.slice();
  }
  return host.prepareWebMedia(media, "低端影視");
}

module.exports = {
  validCategory: validCategory,
  categories: categories,
  filters: filters,
  catalogPage: catalogPage,
  search: search,
  detail: detail,
  resolveMedia: resolveMedia
};

// —— Extended API: cover / metadata (same shapes as kkys). ——

function extStr(value) {
  return value === undefined || value === null ? "" : String(value);
}

function extIsRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function extSourceIdOf(drama, id) {
  var sid = extStr(id);
  if (!sid && extIsRecord(drama)) {
    sid = extStr(drama.sourceId);
  }
  if (!sid && extIsRecord(drama)) {
    var full = extStr(drama.id);
    var prefix = host.source + ":";
    if (full.indexOf(prefix) === 0) {
      sid = full.slice(prefix.length);
    }
  }
  return sid;
}

function coverAddress(drama, id) {
  var sid = extSourceIdOf(drama, id);
  if (!/^[a-z0-9-]+$/.test(sid)) {
    throw new Error("低端影視 條目 ID 無效");
  }
  // The app calls this when a cover load has already failed, so
  // returning the item's existing cover (for search items the
  // {slug}.webp shape, which 404s when the poster file name
  // differs from the slug) would repair nothing. Read the real
  // poster from the detail page instead; any failure falls back
  // to the canonical slug shape.
  try {
    var html = fetchSite("/movie/" + sid);
    if (html) {
      return posterFromDetailHtml(sid, html);
    }
  } catch (error) {
    // Fall through to the slug shape.
  }
  return coverOfSlug(sid);
}

function needsExtraMetadata(drama) {
  if (!extIsRecord(drama)) {
    return false;
  }
  var desc = extStr(drama.description) || extStr(drama.intro) || extStr(drama.desc);
  return !desc;
}

function extraMetadata(drama, id) {
  try {
    var sid = extSourceIdOf(drama, id);
    if (!/^[a-z0-9-]+$/.test(sid)) {
      return null;
    }
    var d = detail(sid).drama;
    var patch = { id: host.dramaId(sid), sourceId: sid, source: host.source };
    if (d.title) {
      patch.title = d.title;
      patch.name = d.title;
    }
    if (d.intro) {
      patch.desc = d.intro;
      patch.intro = d.intro;
    }
    if (d.cover) {
      patch.cover = d.cover;
      patch.coverUrl = d.cover;
    }
    if (d.totalEpisode) {
      patch.totalEpisode = d.totalEpisode;
    }
    return patch;
  } catch (error) {
    return null;
  }
}

module.exports.coverAddress = coverAddress;
module.exports.needsExtraMetadata = needsExtraMetadata;
module.exports.extraMetadata = extraMetadata;
