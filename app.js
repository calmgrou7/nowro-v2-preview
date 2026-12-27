'use strict';

// Keep translator keys aligned. Values are always plain text.
const langs = ['ko', 'en', 'zh-Hant'];
const STRINGS = Object.fromEntries(langs.map(l => [l, {}]));
const lexicon = `
nav.today|오늘|Today|今天
nav.eat|먹거리|Eat|美食
nav.go|이동|Go|交通
nav.stay|숙소|Stay|住宿
nav.help|도움|Help|求助
nav.hosts|호스트 미리보기|Host preview|房東預覽
nav.address|택시 주소 카드|Taxi address card|計程車地址卡
nav.departure|출국 타임라인|Departure timeline|離境時間表
nav.main|주 메뉴|Main navigation|主選單
nav.lang|언어 선택|Language|選擇語言
nav.skip|본문 바로가기|Skip to content|跳至內容
nav.back|이동으로 돌아가기|Back to transport|返回交通
tour.checked|행사 진행 기간에 해당합니다.|The festival is underway.|目前為活動期間。
hero.checked|오늘 확인했어요.|Checked today.|今天確認過。
hero.here|바로 이 동네.|Right here.|就在這一帶。
hero.place|부산 광안리|Gwangalli, Busan|釜山廣安里
status.checked|오늘 확인|Checked today|今日已確認
status.changed|변경|Changed|有變更
status.cancelled|취소|Cancelled|已取消
status.unconfirmed|미확인|Not confirmed|尚未確認
status.last|지난 확인|Last checked|上次確認
status.update|상태를 갱신했어요|Status updated|狀態已更新
status.before|가기 전에 확인하세요|Check before you go|出發前請確認
status.by|확인자|Checked by|確認人
status.reviewer|쿠키(공식 페이지 확인)|Cookie (official site)|Cookie（官網查核）
status.info|기준 정보|Reference info|基準資訊
status.reviewerPublic|쿠키(공개 자료 확인)|Cookie (public sources)|Cookie（公開資料查核）
go.info|관광안내소|Tourist info|觀光諮詢處
go.pharmacy|약국·심야|Pharmacy|藥局・深夜
food.halal|할랄|Halal|清真
food.halalNo|불가|No|否
food.halalSelf|이용자 제보(미확인)|User report (unverified)|使用者回報（未確認）
food.halalFriendly|무슬림 프렌들리|Muslim-friendly|穆斯林友善
food.vegOption|채식 조정 가능|Vegetarian option|可調整素食
help.medicalTitle|응급·야간 의료 안내|Emergency & late-night care|緊急・夜間醫療資訊
status.ad|광고|Ad|廣告
demo.banner|시연용 샘플 · 실제 확인 아님|Demo sample · not verified|示範資料・未經確認
demo.tag|샘플|Sample|範例
demo.foot|AI 생성 이미지 포함|Includes AI-generated images|包含 AI 生成圖片
demo.ai|AI 생성 이미지|AI-generated image|AI 生成圖片
empty.none|아직 확인한 정보가 없어요|Nothing confirmed yet|尚無已確認資訊
error|정보를 불러오지 못했어요|Couldn’t load the guide|無法載入資料
retry|다시 시도|Try again|重試
loading|안내를 불러오는 중입니다|Loading the guide|載入指南中
info|정보 기준일|As of|資料日期
original|원문|Original|原文
official|공식 안내|Official guide|官方資訊
notice|공식 공지|Official notice|官方公告
source|근거 보기|Source|資料來源
new|새 창|opens in a new tab|在新分頁開啟
close|닫기|Close|關閉
copy|복사|Copy|複製
copied|복사했어요|Copied|已複製
copyFail|아래 내용을 선택해 복사하세요|Select and copy the text below|請選取下方文字並複製
reset|초기화|Reset|重設
map.naver|네이버 지도|Naver Map|Naver 地圖
map.kakao|카카오맵|Kakao Map|Kakao 地圖
board|오늘의 행사|What’s on|今日活動
board.stale|오늘 확인한 항목은 없어요 · 지난 확인 {d}|Nothing confirmed today · Last checked {d}|今天沒有已確認的項目 · 上次確認 {d}
weekly|정기 행사|Weekly schedule|每週活動
winter|동절기 토요일 예정|Winter Saturdays · scheduled|冬季週六預定場次
scheduled|예정 시간은 당일 진행을 보장하지 않습니다.|Scheduled times can change. Check the notice before leaving.|預定時間可能變動，出發前請查看公告。
countdown|새해 카운트다운|New Year countdown|跨年倒數
planb.rain_button|비가 와요|It’s raining|下雨了
planb.title|대신 이렇게|Try this instead|改試試這個
planb.action|Plan B 보기|View Plan B|查看備案
planb.hide|대안 접기|Hide alternatives|收起備案
planb.rain|비 오는 날의 실내 코스|Indoor stops for a rainy day|雨天室內行程
planb.empty|확인해 둔 대안이 없어요|No alternatives listed yet|目前沒有可用的備案
planb.show|대안 {n}개 표시|Showing {n} alternatives|顯示 {n} 個備案
planb.original|원래 일정|Original plan|原定行程
courses|광안리 산책 코스|Gwangalli walks|廣安里散步路線
course.rain|비 오는 날|Rainy day|雨天
course.hour|1시간|One hour|一小時
course.night|밤|Night|夜晚
course.empty|이 코스는 확인 중이에요|We’re checking this route|此路線正在確認中
course.walk|도보 약 {n}분|Est. {n} min walk|預計步行 {n} 分鐘
course.total|전체 예상 {n}분|About {n} min in total|全程預計 {n} 分鐘
course.start|출발|Start|起點
food.title|광안리에서 한 끼|Eating in Gwangalli|在廣安里用餐
food.filter|식사 조건|Dining preferences|用餐條件
food.filter.card|카드결제|Card payment|可刷卡
food.filter.solo|1인 식사|Solo dining|一人用餐
food.filter.vegetarian|채식|Vegetarian|素食
food.filter.allergy|알레르기 메모 있음|Allergy note available|有過敏原備註
food.price|가격대|Price range|價格區間
food.unknown|미확인 포함|Include unknowns|包含未確認
food.allergy_warn|주문 전에 직원에게 꼭 확인하세요|Always ask staff before ordering|點餐前請務必向店員確認
food.allergy|메모가 있어도 알레르기 안전을 보장하지 않습니다.|An allergy note does not guarantee safety.|有備註也無法保證不含過敏原。
food.rule|선택한 조건은 모두, 가격대는 하나라도 맞으면 표시합니다. 미확인 값은 기본 제외합니다.|All preferences and any selected price must match. Unknown values are hidden by default.|須符合所有條件及任一所選價格。預設排除未確認的資料。
food.results|{n}곳|Places · {n}|共 {n} 家
food.empty|조건에 맞는 확인 정보가 없어요|No verified matches for these filters|沒有符合條件的已確認資料
food.order|주문 문장 보여주기|Show order in Korean|出示韓文點餐用語
food.staff|전화·현장 확인|Call or ask on site|請致電或現場確認
food.foreign|해외카드|Foreign cards|海外信用卡
food.pay|알리페이·위챗페이|Alipay & WeChat Pay|支付寶與微信支付
food.book|한국 번호 없이 예약|Booking without a Korean number|免韓國門號訂位
food.vegan|비건|Vegan|純素
food.changed|휴무 변경|Hours changed|休息日有變更
food.cancelled|오늘 휴무|Closed today|今日休息
yes|가능|Yes|可以
no|불가|No|不可以
go.title|광안리 오가는 길|Getting around|往返廣安里
go.arrive|부산 도착 체크리스트|Arrival checklist|抵達釜山清單
go.entry|전자입국신고 대상과 공지 확인|Check e-Arrival Card requirements and notices|查閱電子入境申報規定與公告
go.map|지도 앱에 목적지 찾기|Find your destination in a map app|在地圖搜尋目的地
go.transit|교통카드 구입·충전 방법 확인|Check where to buy and load a transit card|確認交通卡購買與加值方式
go.airport|김해공항에서 광안리까지|Gimhae Airport to Gwangalli|金海機場至廣安里
go.taxi|택시|Taxi|計程車
go.metro|지하철|Metro|地鐵
go.bus|리무진|Airport bus|機場巴士
go.taxiInfo|약 70분 예상. 심야에는 택시 승강장에서 승차 가능 여부를 확인하세요.|Allow about 70 min. Late at night, check availability at the taxi stand.|預計約 70 分鐘。深夜請至計程車招呼站確認是否有車。
go.metroInfo|공항역 경전철 → 사상역에서 2호선 환승. 막차는 출발 전에 확인하세요.|Take the light rail from Airport Station and change to Line 2 at Sasang. Check the last train.|機場站搭輕軌，在沙上站轉乘 2 號線。請先確認末班車。
go.busInfo|정류장·시간표·요금·막차는 공항 공식 안내를 확인하세요.|Check stops, fares and last departures with the airport.|請向機場查詢停靠站、票價、時刻表及末班車。
go.public|공식 안내 확인|Check official details|查閱官方資訊
go.convenience|동네 생활편의|Local essentials|附近生活服務
go.luggage|짐 보관|Luggage|行李寄放
go.laundry|세탁|Laundry|洗衣
go.exchange|환전·ATM|Exchange & ATM|換匯與 ATM
go.taxrefund|택스리펀드|Tax refund|退稅
go.transitCard|대중교통|Public transit|大眾運輸
go.empty|이 분류는 조사 중입니다|We’re checking this category|此分類正在調查中
go.sample|지도는 주변 업종을 검색합니다. 샘플 주소는 길찾기에 사용할 수 없습니다.|Maps search for nearby services. Sample addresses aren’t directions.|地圖搜尋附近同類服務。範例地址無法用於導航。
go.fee|요금|Fees|費用
go.hours|이용 시간|Hours|營業時間
go.pass|모바일 패스에는 교통카드 기능이 없습니다. NOWRO는 패스를 판매하거나 대신 구매하지 않습니다.|Mobile passes have no transit card function. NOWRO does not sell or purchase passes for you.|手機版不含交通卡功能。NOWRO 不販售或代購通行證。
go.outside|패스 외에 할 일|Walks without a pass|不需通行證的散步路線
address.title|한국어 주소 카드|Address in Korean|韓文地址卡
address.show|기사님께 보여주기|Show your driver|出示給司機
address.edit|목적지 주소를 한국어로 입력하세요|Enter your destination in Korean|請輸入韓文目的地地址
address.input|목적지 주소|Destination address|目的地地址
address.local|입력한 주소는 저장하거나 전송하지 않습니다. 지도 앱에 직접 붙여 넣으세요.|This address stays on this screen. Paste it into your map app yourself.|地址不會儲存或傳送。請自行貼到地圖中。
address.unknown|주소를 직접 확인하세요|Check the address yourself|請自行核對地址
address.sample|샘플 주소|Sample address|範例地址
address.copy|주소 복사|Copy address|複製地址
address.stop|이 주소는 사용이 중지되었습니다.|This address is no longer in use.|此地址已停用。
departure.date|항공편 출발일|Flight date|航班日期
departure.time|출발 시각|Flight time|起飛時間
departure.type|항공편|Flight|航班
departure.transport|이동수단|Transport|交通方式
departure.international|국제선|International|國際線
departure.domestic|국내선|Domestic|國內線
departure.arrival|공항 도착 여유|Airport buffer|抵達機場預留時間
departure.travel|이동 시간|Travel time|車程
departure.extra|추가 여유|Extra buffer|額外預留時間
departure.refund|택스리펀드 여유|Tax refund time|退稅時間
departure.check|택스리펀드 예정|I need a tax refund|需要退稅
departure.min|분|min|分鐘
departure.enter|최신값 입력|Enter duration|輸入最新時間
departure.empty|비행 시각을 넣어 주세요|Enter your flight time|請輸入起飛時間
departure.missing|예상 소요 시간을 분 단위로 입력하세요|Enter the estimated times in minutes|請輸入預計所需分鐘數
departure.estimate|예상 일정|Estimated timeline|預計行程
departure.first|숙소 출발|Leave your stay|離開住宿處
departure.at|공항 도착|Arrive at airport|抵達機場
departure.fly|항공편 출발|Flight departs|航班起飛
departure.day|전날|Previous day|前一天
departure.note|한국 시간 기준 예상치입니다. 항공사 수속 마감과 교통 상황을 확인하세요.|Estimates use Korean time. Check traffic and your airline’s check-in deadline.|依韓國時間估算。請確認路況及航空公司報到截止時間。
departure.todo|면세품 수령·교통카드 잔액 환불도 확인하세요.|Remember duty-free pickup and any transit card refund.|別忘了領取免稅品及辦理交通卡退費。
stay.qr|숙소 QR로 들어오면 안내가 보여요|Scan your accommodation’s QR code for guest information|掃描住宿處的 QR 碼查看指南
stay.bad|등록된 숙소 코드가 아닙니다. 숙소에서 QR을 다시 확인하세요.|Unknown code. Check the QR code with your host.|找不到此住宿代碼，請向房東確認 QR 碼。
stay.demo|숙소 시연 보기|Open sample stay|查看住宿示範
stay.mine|내 숙소|My stay|我的住宿
stay.checkin|체크인|Check-in|入住
stay.checkout|체크아웃|Check-out|退房
stay.rules|쓰레기 배출|Waste disposal|垃圾處理
stay.quiet_hours|조용한 시간|Quiet hours|安靜時段
stay.luggage|짐 보관|Luggage|行李寄放
stay.host_contact|호스트 연락|Contact host|聯絡房東
stay.approved|숙소 안내 기준일|Guest guide as of|住宿指南日期
stay.long|장기 체류 안내|Longer stays|長期住宿指南
stay.intro|체류 기간에 필요한 생활 정보를 확인하세요.|Find practical information for your stay.|查看住宿期間所需的生活資訊。
stay.link|생활 안내 보기|View local guide|查看生活指南
stay.soon|준비 중|Coming soon|準備中
help.title|긴급 전화와 도움|Emergency & help|緊急求助
help.call_119|구급·소방|Ambulance & fire|救護與消防
help.call_112|경찰|Police|警察
help.call_1330|관광 통역·안내|Travel help & interpreting|旅遊諮詢與口譯
help.call_051-120|부산시 민원 안내|Busan city helpline|釜山市民服務
help.show|주변 사람에게 보여 주세요|Show someone nearby|請向身邊的人出示
help.search|응급실·약국 검색|Find emergency rooms or pharmacies|搜尋急診室或藥局
help.disclaimer|NOWRO는 병원을 소개·추천·예약하거나 알선하지 않습니다. 아래는 공식 기관이 공개한 운영 정보이며, 응급 상황은 119에 전화하세요. 진료 가능 여부는 방문 전에 직접 확인하세요.|NOWRO does not refer you to hospitals, recommend them, book appointments or arrange care. The operating information below comes from official sources. In an emergency, call 119. Contact the facility directly before visiting to confirm it can see you.|NOWRO 不介紹、推薦、代約或仲介醫院。以下為官方機構公布的服務資訊。緊急情況請撥打 119。前往前請直接向院方確認是否可看診。
host.open|행사 상태 미리보기|Preview event status|預覽活動狀態
host.intro|행사를 선택해 상태와 대안을 미리 보세요. 변경 내용은 현재 브라우저 탭에서만 적용되며 새로고침하면 초기화됩니다.|Choose an event to preview its status and alternatives. Changes stay in this tab and reset on reload.|選擇活動以預覽狀態和備案。變更僅在此分頁生效，重新整理後即還原。
host.select|미리 볼 행사|Event to preview|選擇預覽活動
host.check|확인|Confirm|確認
host.reason|변경·취소 사유|Reason for change or cancellation|變更或取消原因
host.next|하루 뒤 보기|View a day later|查看隔天
host.now|현재로 돌아가기|Back to now|返回現在
host.empty|미리 볼 행사가 없어요|No events to preview|目前沒有可預覽的活動
host.choose|표시 상태|Display status|顯示狀態
host.step1|시각과 근거를 함께 기록합니다.|Record the time and source.|記錄時間與依據。
host.step2|일정이 바뀌면 사유를 남깁니다.|Explain what changed.|留下變更原因。
host.step3|취소하면 대안을 표시합니다.|Cancellations show alternative plans.|取消時顯示備案。
host.draft|게시용 JSON 만들기|Prepare JSON for publication|建立發布用 JSON
host.real|실제 행사|Public event|公開活動
host.copy|게시용 JSON 복사|Copy JSON for publication|複製發布用 JSON
host.kind|근거 종류|Evidence type|依據類型
host.url|근거 링크|Evidence URL|依據連結
host.note|실제 확인한 내용만 입력하세요. 복사해도 사이트는 바뀌지 않습니다.|Use verified information only. Copying does not publish changes.|僅輸入核實資訊。複製不會變更網站。
host.expiry|만료 시각|Expiry time|到期時間
host.invalid|확인자·근거·유효한 만료 시각을 입력하세요.|Add a reviewer, a source and a valid expiry time.|請輸入確認人、依據及有效的到期時間。
host.onsite|현장|On site|現場
host.official_notice|공식 공지|Official notice|官方公告
host.phone|전화|Phone|電話
host.owner|운영자|Operator|營運者
image.hero-gwangan|광안리 해변과 광안대교를 표현한 이미지|Illustration of Gwangalli Beach and Gwangan Bridge|廣安里海灘與廣安大橋示意圖
image.drone-night|광안리 밤하늘에 펼쳐진 드론 조명|Drone lights over Gwangalli at night|廣安里夜空中的無人機燈光
image.rainy-cafe|빗방울 맺힌 카페 창가|A café window on a rainy day|雨天的咖啡廳窗邊
image.coastal-walk|광안리 해안 산책로|The Gwangalli waterfront promenade|廣安里海濱步道
`;
for (const row of lexicon.trim().split('\n')) {
  const [key, ...words] = row.split('|');
  langs.forEach((l,i) => { if (words[i]) STRINGS[l][key] = words[i]; });
}
const keys = new Set(langs.flatMap(l => Object.keys(STRINGS[l])));
for (const l of langs) for (const k of keys) if (!STRINGS[l][k]) console.error(l, k);

const $ = (s, p=document) => p.querySelector(s);
const $$ = (s, p=document) => Array.from(p.querySelectorAll(s));
const main = $('#main'), dialog = $('#overlay'), nav = $('#nav');
const initial = (navigator.language||'en').toLowerCase().split('-')[0];
let lang = ({ko:'ko', zh:'zh-Hant'})[initial] || 'en';
try {
  const saved = localStorage.getItem('nowro-lang');
  if (langs.includes(saved)) lang = saved;
} catch {}
const t = (key,n='') => STRINGS[lang][key].replace('{n}',String(n));
const esc = s => String(s ?? '').replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[x]);
function content(v) {
  if (!v) return '';
  if (typeof v === 'string') return esc(v);
  if (v[lang]) return esc(v[lang]);
  const origin = langs.find(l => v[l]);
  return origin ? `<span lang="${origin}">${esc(v[origin])}</span> (${t('original')})` : t('status.unconfirmed');
}
const kstDay = d => new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul'}).format(d);
function effectiveStatus(item, now = new Date()) {
  const s = item.status;
  if (!['checked','changed','cancelled'].includes(s)) return 'unconfirmed';
  const at = new Date(item.checked_at);
  if (!item.checked_at || isNaN(at) || at > now) return 'unconfirmed';
  if (kstDay(at) !== kstDay(now)) return 'unconfirmed';
  if (!item.checked_by || !item.evidence?.kind) return 'unconfirmed';
  if (!item.expires_at || new Date(item.expires_at) <= now) return 'unconfirmed';
  return s;
}
const clock = d => new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(d);
const nowKst = (d=new Date()) => new Date(d.getTime()+32400000).toISOString().slice(0,19)+'+09:00';
const statusOf = (item,d=new Date()) => Number.isFinite(Date.parse(item.expires_at)) &&
  typeof item.checked_by==='string' && item.checked_by.trim() &&
  typeof item.evidence?.kind==='string' && item.evidence.kind.trim()
  ? effectiveStatus(item,d) : 'unconfirmed';
const mmdd = d => kstDay(d).slice(5).replace('-', '/');
const dayLabel = d => new Intl.DateTimeFormat(lang,{timeZone:'Asia/Seoul',weekday:'short',year:'numeric',month:'short',day:'numeric'}).format(d);
const states = ['checked','changed','cancelled','unconfirmed'];
let db, route, stayCode, savedFocus, renderKey='', failed=false, rain=false, course='rain', category='luggage';
let chosen='', tomorrow=false, pendingCourse=false, firstHero=true;
const filters = new Set(), prices = new Set(), expanded = new Map(), edits = new Map();
const visibleEvents = () => db.events.map(i => edits.get(i.id) || i);
const activeStay = () => stayCode && db?.stays.find(s=>s.code===stayCode);
const sampleEvents = () => visibleEvents();
const hostNow = () => new Date(Date.now() + (tomorrow ? 86400000 : 0));
const notice = text => { $('#announce').textContent=text; };
try { stayCode = sessionStorage.getItem('nowro-stay'); } catch {}

const paths = {
  today:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
  eat:'M3 3v5a4 4 0 0 0 8 0V3M7 3v18M20 21V3c-4 1-5 7-5 11h5',
  go:'M3 10 21 3l-7 18-3-8z', stay:'M2 20V5m0 12h20v3m-20-8h20v5M5 12V8h5v4m3 0V7h6c1.6 0 3 1.4 3 3v2',
  help:'M21 12a9 9 0 1 0-18 0 9 9 0 1 0 18 0M16 12a4 4 0 1 0-8 0 4 4 0 0 0 8 0M5.6 5.6l3.6 3.6m5.6 5.6 3.6 3.6M5.6 18.4l3.6-3.6m5.6-5.6 3.6-3.6',
  pin:'M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 1 1 16 0M15 10a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
  calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18',
  rain:'M5 14a4 4 0 0 1 0-8A6.2 6.2 0 0 1 17 8a3.5 3.5 0 0 1 1.5 6.7M8 13l-2 5m7-5-3 8m7-5-2 5',
  next:'M3 12h17m-7-7 7 7-7 7', back:'M21 12H4m7-7-7 7 7 7', out:'M5 19 19 5M6 5h13v13',
  plus:'M4 12h16M12 4v16',minus:'M4 12h16',checked:'M4 12l5 5L20 6',
  cancelled:'M5 5l14 14M5 19 19 5', changed:'M3 7h4c4 0 6 10 10 10h4l-3-3m3 3-3 3M3 17h4q1 0 3-2m4-6q2-2 3-2h4l-3-3m3 3-3 3',
  unconfirmed:'M7 8a5 5 0 1 1 7 4.7q-2 1-2 3M12 20v.2',
  copy:'M8 8h12v13H8zM4 16V3h12',phone:'M4 3h4l2 5-2.5 2a15 15 0 0 0 6.5 6.5l2-2.5 5 2v4q0 2-4 1C9 19 5 15 3 7q-1-4 1-4Z',
  clock:'M21 12a9 9 0 1 0-18 0 9 9 0 1 0 18 0M12 7v5l3 2'
};
const icon = id => `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[id]}"/></svg>`;
const hasDemo = rows => rows.some(i=>i?.demo===true);
const banner = rows => rows && !hasDemo(rows)?'':`<div class="banner"><i class="dot"></i>${t('demo.banner')}</div>`;
const info = date => `<span class="meta">${t('info')} ${esc(date||db.meta.info_date)}</span>`;
const safeUrl = value => { try { const u=new URL(value); return u.protocol==='https:' && !u.username && !u.password ? u.href : ''; } catch { return ''; } };
function external(url,label,context='') {
  const href = safeUrl(url);
  return href ? `<a class="external" target="_blank" rel="noopener noreferrer" href="${esc(href)}">${esc(label)}${icon('out')}<span class="sr"> ${esc(context)} · ${t('new')}</span></a>` : '';
}
function sourceLinks(i) {
  const src=safeUrl(i.evidence?.url), official=safeUrl(i.official_url);
  const name=i.title?.[lang] || i.title?.ko || '';
  const links=external(src,t('source'),name)+
    (official && official!==src?external(official,t('official'),name):'');
  return stamp(i)+(links?`<div class="actions">${links}</div>`:'');
}
function maps(query) {
  const q = query ? encodeURIComponent(query) : '';
  return `<div class="actions maps">${external('https://map.naver.com/'+(q?'p/search/'+q:''),t('map.naver'),query)}
  ${external('https://map.kakao.com/'+(q?'link/search/'+q:''),t('map.kakao'),query)}</div>`;
}
const visit = () => external('https://visitbusan.app/en/events','Visit Busan');
const airportUrl = 'https://www.airport.co.kr/gimhaeeng/cms/frCon/index.do?CONTENTS_NO=1&MENU_ID=110';
const button = (act,label,glyph='',cls='btn') => `<button class="${cls}" data-act="${act}">${label}${glyph?icon(glyph):''}</button>`;
const back = () => `<a href="#/go" class="back">${icon('back')}${t('nav.back')}</a>`;
const title = label => `<h1 tabindex="-1">${label}</h1>`;
const area = (html,cls='') => `<div class="wrap page ${cls}">${html}</div>`;
const prop = (key,value) => `<div><dt>${key}</dt><dd>${value}</dd></div>`;
function chip(item,d=new Date(),food=false) {
  const demo=item.demo!==false;
  const state=demo?'unconfirmed':statusOf(item,d);
  const real=state==='checked';
  const ref=!demo && state==='unconfirmed';
  const word=demo?t('demo.tag')+' · '+t('status.unconfirmed'):
    ref?t('status.info'):t((food && ['cancelled','changed'].includes(state)?'food.':'status.')+state);
  return `<span class="status ${real?'valid':''}" data-state="${state}" data-sample="${demo}">
    ${demo || real ? '<i class="dot"></i>':''}${icon(ref?'clock':state)}${word}</span>${item.ad?` <b>${t('status.ad')}</b>`:''}`;
}
function stamp(item,d=new Date()) {
  if (item.demo===true) return '';
  const reviewer=item.checked_by===STRINGS.ko['status.reviewer']?t('status.reviewer'):
    item.checked_by===STRINGS.ko['status.reviewerPublic']?t('status.reviewerPublic'):esc(item.checked_by);
  const at=new Date(item.checked_at);
  if(item.status==='unconfirmed' && item.checked_at && at<=d && kstDay(at)===kstDay(d)) return '';
  if (!item.checked_at || !(at<=d) || !item.evidence?.kind || !item.checked_by) return '';
  return statusOf(item,d)==='unconfirmed'
    ? `<small>${t('status.last')} ${mmdd(at)}</small>`
    : `<small>${clock(at)} KST · <span class="sr">${t('status.by')} </span><span>${reviewer}</span></small>`;
}

// The line drawing stays visible until a real local photo has loaded.
const photoPaths = {
  'hero-gwangan':'images/hero-gwangan.webp','drone-night':'images/drone-night.webp',
  'rainy-cafe':'images/rainy-cafe.webp','coastal-walk':'images/coastal-walk.webp'
};
function photo(key) {
  const hero=key==='hero-gwangan';
  if (!Object.hasOwn(photoPaths,key)) return '';
  return `<figure class="photo ${hero?'hero-photo':''}" hidden>
    <img data-path="${photoPaths[key]}" width="${hero?1600:1200}" height="${hero?900:800}"
      alt="${t('image.'+key)}" loading="${hero?'eager':'lazy'}" decoding="async">
    <figcaption>${t('demo.ai')}</figcaption></figure>`;
}
const knownPhotos = new Map();
const waitingPhotos = new Map();
function loadPhotos() {
  if (!db?.meta.images_ready && !navigator.serviceWorker?.controller) return;
  for (const [image,observer] of waitingPhotos) {
    if (!image.isConnected) { observer.disconnect(); waitingPhotos.delete(image); }
  }
  for (const img of $$('img[data-path]:not([src])')) {
    if (waitingPhotos.has(img)) continue;
    const path=img.dataset.path, frame=img.parentElement;
    if (knownPhotos.get(path)===false) continue;
    // Reserve no space for empty slots. Observe the surrounding content for lazy loads.
    const load=()=>{
      if(!img.isConnected) return;
      img.onload=()=>{
        const show=img.naturalWidth>1;
        knownPhotos.set(path,show);
        frame.classList.remove('checking');
        frame.hidden=!show;
      };
      img.onerror=()=>{frame.classList.remove('checking');frame.hidden=true;};
      img.srcset=path+' 1x';
      img.src=path;
      // Native lazy loading waits for boxes with layout. Hidden slots are pre-screened below.
      if(img.loading==='lazy') frame.classList.add('checking');
    };
    if(img.loading==='eager'|| !('IntersectionObserver' in window)) load();
    else {
      const observer=new IntersectionObserver(entries=>{
        if(!img.isConnected || entries.some(e=>e.isIntersecting)){observer.disconnect();waitingPhotos.delete(img);load();}
      },{rootMargin:'250px'});
      waitingPhotos.set(img,observer);
      observer.observe(frame.parentElement);
    }
  }
}
function watchPhotos() {
  if (location.protocol!=='file:' && 'serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('controllerchange',loadPhotos);
    navigator.serviceWorker.register('./sw.js').catch(()=>{});
  }
}

function bridge() {
  // A schematic suspension span, in the same two inks as the masthead.
  const series=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const ripple=(n,shade,draw)=>series(3,j=>`<path stroke="${shade(j)}" stroke-width="${j+1}" d="${series(n,i=>i%3===j?draw(i):'')}"/>`);
  const towers = [146,464].map(x=>`<g transform="translate(${x} 0)">
    <path d="M-9 227-5 56H5L9 227M-6 79H6m-13 9H7m-14 70H7m-15 30H8" fill="none" stroke="#f4edcf" stroke-width="4"/>
    <path d="M-14 226H14v8H-14z" fill="#90bba9"/></g>`).join('');
  return `<svg class="bridge" aria-hidden="true" viewBox="0 0 664 322" fill="none">
    <circle cx="381" cy="122" r="76" fill="#f4cd8c"/>
    <path d="M2 227 62 192 106 201 194 150 227 177 240 173 294 199 353 181 397 193 462 133 519 175 577 151 664 200V232H0" fill="#30675b"/>
    <path d="M0 227 57 212 100 214 220 177 310 214 349 210 418 215 480 182 512 194 604 170 664 177V233H0" fill="#1d5147"/>
    <g fill="#669584">${series(17,i=>`<path d="M${490+i*10} 232v-${25+(i*47)%69+(i%4===0?38:0)}h8V232Z"/>`)}</g>
    <g fill="#b1d1bc">${series(8,i=>`<path d="M${10+i*12} 232v-${21+(i*33)%61}h9V232Z"/>`)}
    ${series(36,i=>`<path d="M${490+(i*97)%170} ${195+(i*37)%32}h4v2h-4z"/>`)}</g>
    <g stroke="#c1dacc" stroke-width="1.15">
      ${series(25,i=>`<path d="M${161+i*12} 195V${156-99*((i-12)/13.25)**2}"/>`)}
      ${series(11,i=>`<path d="M${14+i*12} 195V${170-112*((i+1)/12)**2} M${476+i*15} 195V${172-114*((11-i)/12)**2}"/>`)}
      <path d="M0 170Q73 170 146 57Q305 255 464 57Q554 183 664 172" stroke-width="3"/>
      <path d="M0 194H664M0 201H664" stroke-width="3"/>
      ${series(55,i=>`<path d="M${i*12} 201l6-7 6 7"/>`)}
      <path d="M64 202v30m8 0v-30m496 0v30m8 0v-30M0 232H664" stroke-width="2"/>
    </g>${towers}
    <g stroke="#f7f6f0" stroke-width="2.2" stroke-linecap="round">
      <path d="M223 62q10-1 15 7 5-11 17-12m-42 30q6-3 12 3 3-8 10-9m26-46q7-1 12 5 4-8 12-8"/>
    </g>
    ${ripple(58,j=>j?'#578e7e':'#94bfae',i=>`M${(71*i)%630} ${239+(17*i)%71}h${8+(29*i)%49}`)}
    ${ripple(11,()=>'#f4cd8c',i=>`M${320+((i*17)%35)+i*3} ${239+i*6}h${110-i*8}`)}
    <path fill="#f7f6f0" d="M193 275h54l-8 7h-39zm26-4h-21l21-35zm4 0v-28l15 28z"/>
  </svg>`;
}

function rainContent(items) {
  const original=items.find(i=>i.weekday!=null)||items[0];
  return `<div class="between"><h3>${t('planb.rain')}</h3>${banner([rainPlan(),...alternativePlaces(rainPlan())])}</div>
    ${original?`<p>${t('planb.original')} · ${content(original.title)}</p>`:''}
    ${alternatives(rainPlan(),new Date(),true)}`;
}
const placeFor = id => db.places.find(p=>p.id===id);
function alternativePlaces(pb) {
  return (pb?.option_place_ids||[]).map(placeFor).filter(Boolean);
}
function alternatives(pb,d=new Date(),withPhoto=false) {
  const options=alternativePlaces(pb);
  if(!options.length) return `<p>${t('planb.empty')}</p><div class="actions"><a href="tel:051-120">051-120</a><a href="tel:1330">1330</a></div>`;
  return `${pb.body?`<p class="note">${content(pb.body)}</p>`:''}<div class="options">${withPhoto?photo('rainy-cafe'):''}${options.map(p=>`<article>
    ${chip(p,d)}<h4>${content(p.title)}</h4><p>${content(p.body)}</p>${maps(p.map_query)}</article>`).join('')}</div>`;
}
const rainPlan = () => db.planb.find(p=>p.trigger==='rain');
function planPanel(plan,d) {
  return `<div class="between"><h3>${t('planb.title')}</h3>${banner([plan,...alternativePlaces(plan)])}</div>${alternatives(plan,d)}`;
}
const eventPlan = (i,s) => (i.demo===true && s==='cancelled' && db.planb.find(p=>p.trigger==='cancel')) ||
 db.planb.find(p=>i.planb_ids?.includes(p.id) && (s!=='cancelled'||p.trigger==='cancel')) ||
 db.planb.find(p=>i.planb_ids?.includes(p.id));
const bodyLines = v => String(typeof v==='string'?v:(v?.[lang]||v?.[langs.find(l=>v?.[l])]||'')).split(' · ').map(s=>s.trim()).filter(Boolean).map(s=>`<span class="b-line">${esc(s)}</span>`).join('');
function eventRow(i,d=new Date(),preview=false) {
  const s=statusOf(i,d), plan=eventPlan(i,s), key=(preview?'host-':'ev-')+i.id;
  const active = expanded.get(key+'-'+s) ?? (s==='cancelled');
  const name=content(i.title), reason=['changed','cancelled'].includes(s);
  const source = i.evidence?.url, label=i.title[lang]||i.title.ko;
  const detail=edits.get(i.id)?.reason;
  const place = i.place_id ? placeFor(i.place_id) : null;
  const area = place && place.id!=='pl-gwangalli' ? `<p class="event-place">${content(place.title)}</p>` : '';
  return `<article class="event" data-event="${esc(i.id)}">
    <div class="status-col">${chip(i,d)}${stamp(i,d)}</div>
    <div class="event-copy">${area}<h3>${name}</h3>${i.demo===false&&i.id==='ev-light'&&s==='checked'?`<p>${t('tour.checked')}</p>`:''}<p class="event-body">${bodyLines(i.body)}</p>
    ${reason?`<p class="reason ${s}">${detail?'<span data-user-reason></span>':content(i.change_note)||t('status.'+s)}</p>`:''}
    ${s==='unconfirmed'?`<small>${t('status.before')} · ${info(i.info_date)}</small>`:''}
    ${source||i.official_url?`<div class="actions">${external(source,t('source'),label)}
      ${i.official_url!==source?external(i.official_url,t('notice'),label):''}</div>`:''}</div>
    <button class="plan-trigger ${reason?'strong':''}" data-plan="${esc(key)}" aria-expanded="${active}" aria-controls="${esc(key)}">
      ${active?t('planb.hide'):t('planb.action')}${icon(active?'minus':'plus')}</button>
    <div class="alt" id="${esc(key)}" ${active?'':'hidden'}>${active?planPanel(plan,d):''}</div></article>`;
}
function paintReasons() {
  for(const e of $$('[data-user-reason]')) e.textContent=edits.get(e.closest('[data-event]').dataset.event)?.reason||'';
}
function coursePanel() {
  const c=db.courses.find(x=>x.mode===course);
  if(!c?.stops.length) return `<p>${t('course.empty')}</p>${visit()}`;
  return `<div class="route-grid"><div>${banner([c,...c.stops.map(s=>placeFor(s.place_id))])}${photo(c.image)}
    <h3>${content(c.title)}</h3><p>${content(c.body)}</p><strong>${t('course.total',Number(c.total_min))}</strong></div>
    <ol class="stops">${c.stops.map(stop=>{
      const p=placeFor(stop.place_id);
      if(!p) return `<li>${t('course.empty')}</li>`;
      const substitute=statusOf(p)==='cancelled'?alternativePlaces(db.planb.find(x=>x.trigger==='cancel')).find(x=>statusOf(x)!=='cancelled'&&x.id!==p.id):null;
      return `<li><small>${t('course.walk',Number(stop.minutes))}</small><h4>${content(p.title)}</h4>${chip(p)}
        ${substitute?`<p>Plan B · ${content(substitute.title)}</p>${chip(substitute)}`:''}${maps((substitute||p).map_query)}</li>`;
    }).join('')}</ol></div>`;
}
function today() {
  const items=visibleEvents(), stay=activeStay();
  const all=items.length && items.every(i=>i.demo===false&&statusOf(i)==='checked');
  const todayChecked=items.filter(i=>i.demo===false&&statusOf(i)==='checked').length;
  const lastChecked=items.filter(i=>i.demo===false&&i.checked_at).map(i=>i.checked_at).sort().pop();
  const effects=firstHero?'intro':'';
  firstHero=false;
  const weekly=items.filter(i=>i.weekday!=null);
  const modes=['rain','hour','night'];
  return `${stay?`<a href="#/stay" class="wrap stay-strip">${icon('stay')}${t('stay.mine')} · ${esc(stay.name)} ${icon('next')}</a>`:''}
    <section class="hero"><div class="wrap hero-inner"><div class="hero-copy">
      <div class="where">${icon('pin')} ${t('hero.place')}</div>
      ${title(`<span class="${effects}">${all?t('hero.checked')+'<br>':''}${t('hero.here')}</span>`)}
      <div class="date">${icon('calendar')}<time datetime="${kstDay(new Date())}">${dayLabel(new Date())}</time> · KST</div>
    </div><div class="scene">${photo('hero-gwangan')}${bridge()}</div></div></section>
    <div class="wrap">
      <section class="board"><div class="between board-title"><h2>${t('board')}</h2>
        <button id="rain" aria-pressed="${rain}" aria-controls="rain-plan" aria-expanded="${rain}">${icon('rain')}${t('planb.rain_button')}<i class="switch"></i></button></div>
        ${items.length&&todayChecked===0&&lastChecked?`<p class="board-note">${icon('clock')}<span>${t('board.stale').replace('{d}',mmdd(new Date(lastChecked)))}</span></p>`:''}
        <div id="rain-plan" class="alt" ${rain?'':'hidden'}>${rain?rainContent(items):''}</div>
        ${items.length?`<div id="events" class="${rain?'muted':''}">
          ${items.filter(i=>i.demo===false).map(i=>eventRow(i)).join('')}
          ${items.some(i=>i.demo!==false)?banner():''}
          ${items.filter(i=>i.demo!==false).map(i=>eventRow(i)).join('')}</div>`:
          `<p>${t('empty.none')}</p>${visit()}${button('walk',t('courses'),'next')}`}
      </section>
      <section id="courses" class="block"><div class="between"><h2>${t('courses')}</h2></div>
        <div class="tabs" role="tablist" aria-label="${t('courses')}">
          ${modes.map(m=>`<button role="tab" data-mode="${m}" id="tab-${m}" tabindex="${m===course?0:-1}" aria-selected="${m===course}" aria-controls="walk-panel">${t('course.'+m)}</button>`).join('')}
          <i class="nav-ind"></i></div>
        <div role="tabpanel" id="walk-panel" aria-labelledby="tab-${course}">${coursePanel()}</div></section>
      ${weekly.length?`<section class="block weekly"><h2>${t('weekly')}</h2>${weekly.map(i=>`<article>
        ${photo('drone-night')}<div><h3>${content(i.title)}</h3>
        <p>${t('winter')} · ${esc(i.sessions.join(' / '))}</p>
        ${Object.entries(i.sessions_override||{}).map(([day,hours])=>`<p>${esc(day)} · ${t('countdown')} ${esc(hours.join(' / '))}</p>`).join('')}
        <small>${t('scheduled')} ${info(i.info_date)}</small>${external(i.official_url,t('notice'),i.title[lang])}</div>
      </article>`).join('')}</section>`:''}
    </div>`;
}

const values=['card','solo','vegetarian'];
const rule = k => 'food.filter.'+k;
function foodMatches(i) {
  const unknown = filters.has('unknown');
  if(!unknown && [...values,'price_band'].some(k=>i[k]==null)) return false;
  if(prices.size && !prices.has(i.price_band) && !(unknown && i.price_band==null)) return false;
  if(filters.has('allergy') && !langs.some(l=>i.allergen_note?.[l]?.trim())) return false;
  return values.every(k=>!filters.has(k) || (i[k]==null?unknown:!!i[k]));
}
const yn = value => t(value==null?'status.unconfirmed':value==='vegan'?'food.vegan':
  value==='option'?'food.vegOption':value?'yes':'no');
const halal = value => t(value===false?'food.halalNo':value==='self'?'food.halalSelf':
  value==='friendly'?'food.halalFriendly':'status.unconfirmed');
const won = value => [1,2,3].includes(value)?'₩'.repeat(value):t('status.unconfirmed');
const priceBand = value => [1,2,3].includes(value)
  ? `<span class="price-band">${t('food.price')} ${won(value)}</span>`
  : `<span class="price-band is-unknown">${won(value)}</span>`;
function foodList(list) {
  return list.length?list.map(i=>`<article class="listing">
    <div class="between">${chip(i,new Date(),true)}${priceBand(i.price_band)}</div>
    <h3>${content(i.title)}</h3><p>${content(i.body)}</p>
    <dl class="attributes">${values.map(k=>prop(t(rule(k)),yn(i[k]))).join('')}
      ${prop(t('food.halal'),halal(i.halal))}
      ${prop(t('food.foreign'),yn(i.foreign_pay))}${prop(t('food.pay'),yn(i.wallet_pay))}${prop(t('food.book'),yn(i.reservation_no_local))}</dl>
    ${i.allergen_note?`<p class="note">${content(i.allergen_note)}</p>`:''}
    <small>${info(i.info_date)} · ${t('food.staff')}</small>${sourceLinks(i)}
    <button class="btn" data-act="order" data-id="${esc(i.id)}">${t('food.order')}${icon('next')}</button>
  </article>`).join(''):`<div class="empty"><h3>${t('food.empty')}</h3><div class="actions">${button('reset-food',t('reset'))}${button('include',t('food.unknown'))}</div></div>`;
}
function eat() {
  const list=db.food.filter(foodMatches);
  const filterBtn=k=>`<button data-filter="${k}" aria-pressed="${filters.has(k)}">${t(k==='unknown'?'food.unknown':rule(k))}</button>`;
  return area(`${title(t('food.title'))}<div id="food-demo">${banner(list)}</div>
    <div class="filters"><fieldset><legend>${t('food.filter')}</legend>
      <div class="actions">${[...values,'allergy'].map(filterBtn).join('')}</div></fieldset>
    <fieldset><legend>${t('food.price')}</legend><div class="actions">
      ${[1,2,3].map(n=>`<button data-price="${n}" aria-pressed="${prices.has(n)}" aria-label="${t('food.price')} ${n}">${won(n)}</button>`).join('')}
    </div></fieldset></div>
    <div class="actions">${filterBtn('unknown')}${button('reset-food',t('reset'),'','link')}</div>
    <small>${t('food.rule')}</small><p class="caution">${t('food.allergy')} ${t('food.allergy_warn')}.</p>
    <h2 id="count" aria-live="polite">${t('food.results',list.length)}</h2>
    <div class="list-grid" id="foods">${foodList(list)}</div>`);
}
function updateFood() {
  const list=db.food.filter(foodMatches);
  for(const b of $$('[data-filter],[data-price]')) b.setAttribute('aria-pressed',b.dataset.filter?filters.has(b.dataset.filter):prices.has(+b.dataset.price));
  $('#count').textContent=t('food.results',list.length);
  $('#food-demo').innerHTML=banner(list);
  refresh($('#foods'),foodList(list));
}

const categories=['luggage','exchange','taxrefund','transit','info','pharmacy'];
const addressBtn = () => button('address',t('address.show'),'next','btn primary');
function serviceList() {
  const items=db.convenience.filter(i=>i.category===category || (category==='exchange' && i.category==='atm'));
  const note=hasDemo(items)?`${banner()}<small>${t('go.sample')}</small>`:'';
  const cards=items.map(i=>`<article class="listing">
    ${chip(i)}<h3>${content(i.title)}</h3><p>${content(i.body)}</p>
    <dl class="attributes">${prop(t('go.fee'),content(i.fee_text))}${prop(t('go.hours'),content(i.hours_text))}</dl>
    ${info(i.info_date)}<p>${i.demo?t('address.sample'):esc(i.address_ko)}</p>
    <button class="link" data-act="copy-service" data-id="${esc(i.id)}">${icon('copy')}${t('address.copy')}</button>
    ${maps(i.map_query)}${sourceLinks(i)}</article>`).join('')||`<p>${t('go.empty')}</p>${visit()}`;
  return `${note}<div class="list-grid">${cards}</div>`;
}
function go() {
  return area(`${title(t('go.title'))}<div class="tools">${addressBtn()}
    <a class="btn" href="#/departure">${icon('clock')}${t('nav.departure')}${icon('next')}</a></div>
    <div class="split"><section><h2>${t('go.arrive')}</h2><ol class="checklist">
      <li>${t('go.entry')}${external('https://www.e-arrivalcard.go.kr/','e-Arrival Card')}</li>
      <li>${t('go.map')}${maps('광안리해수욕장')}</li>
      <li>${t('go.transit')}${external('https://www.busan.go.kr/eng/public-transportation',t('go.public'))}</li></ol></section>
    <section><h2>${t('go.airport')}</h2>${info()}<dl class="guide">
      ${['taxi','metro','bus'].map(k=>prop(t('go.'+k),t('go.'+k+'Info'))).join('')}</dl>
      <div class="actions">${external('https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=140654','VISITKOREA')}${external(airportUrl,t('go.public'))}</div>
    </section></div>
    <section class="block"><div class="between"><h2>${t('go.convenience')}</h2></div>
      <div class="actions categories">${categories.map(k=>`<button aria-pressed="${category===k}" data-category="${k}">${t('go.'+(k==='transit'?'transitCard':k))}</button>`).join('')}</div>
      <div id="services">${serviceList()}</div></section>
    <section class="block pass"><h2>Visit Busan Pass</h2>${info()}
      <dl>${[['24H','55,000'],['48H','85,000'],['BIG3','45,000'],['BIG5','65,000']].map(([k,v])=>prop(k,'₩'+v)).join('')}</dl>
      <p>${t('go.pass')}</p><div class="actions">${external('https://www.visitbusanpass.com/pass/',t('go.public'))}${button('walk',t('go.outside'),'next','link')}</div>
    </section>`);
}

function phoneLinks() {
  return ['119','112','1330','051-120'].map(n=>{
    const e=db?.emergency.find(i=>i.phone===n), label=t('help.call_'+n);
    return `<div class="call"><a href="tel:${n}" aria-label="${n} ${label}"><b>${n}</b><span>${label}</span>${icon('phone')}</a>
      ${e?`<small>${content(e.hours_text)}</small>${['changed','cancelled'].includes(statusOf(e))?chip(e):''}
        ${e.source_hours_17_url?`<div class="actions">${external(e.source_hours_24_url,'VISITKOREA')}${external(e.source_hours_17_url,'KDCA')}</div>`:''}
        ${e.language_url?`<div class="actions">${external(e.official_url,t('official'))}${external(e.language_url,'EN / 中文')}</div>`:''}`:''}</div>`;
  }).join('');
}
function medicalCard(i) {
  const phone=String(i.phone||'').trim();
  const tel=phone.replace(/[()\s-]/g,'');
  return `<article class="listing">
    ${chip(i)}<h3>${content(i.title)}</h3><p>${content(i.body)}</p>
    <p>${content(i.hours_text)}</p>
    ${/^\+?\d+$/.test(tel)?`<a class="btn" href="tel:${tel}">${icon('phone')}${esc(phone)}</a>`:''}
    ${sourceLinks(i)}
  </article>`;
}
function help() {
  const e=db.emergency.find(i=>i.category==='search');
  const medical=db.emergency.filter(i=>['clinic','er','pharmacy'].includes(i.category) && !i.hidden);
  return area(`${title(t('help.title'))}${info()}<div class="phones">${phoneLinks()}</div>
    <section class="phrase"><h2>${t('help.show')}</h2><p lang="ko">119를 불러 주세요.</p></section>
    <section><h2>${t('help.search')}</h2>${external('https://www.e-gen.or.kr',content(e?.title)||'E-Gen')}
    ${external(db.emergency.find(i=>i.phone==='119')?.official_url,'VISITKOREA')}</section>
    <section class="block"><h2>${t('help.medicalTitle')}</h2>
      <p>${t('help.disclaimer')}</p>
      <div class="list-grid">${medical.map(medicalCard).join('')}</div>
    </section>`,'help');
}
function stayB() {
  if (db.meta.feature_flags?.show_stayb !== true) return '';
  const rows=db.stayb.filter(i=>!i.medical && i.site.includes('stayb'));
  if(!rows.length) return '';
  const link=rows.find(i=>safeUrl(i.external_url) && statusOf(i)!=='cancelled')?.external_url;
  return `<section class="block stayb"><h2>${t('stay.long')}</h2><p>${t('stay.intro')}</p>${rows.some(i=>i.demo)?banner():''}
    <dl class="guide">${rows.map(i=>prop(esc(i.phase),`<strong>${content(i.title)}</strong> ${chip(i)}<p>${content(i.body)}</p>`)).join('')}</dl>
    ${info(rows[0].info_date)}<div class="actions">${link?external(link,t('stay.link')):`<strong>${t('stay.soon')}</strong>`}
    ${external(rows[0].official_url,t('official'))}</div></section>`;
}
function stay() {
  const s=activeStay();
  if(!s) return area(`${title(t('nav.stay'))}<p>${t(route.startsWith('s/')?'stay.bad':'stay.qr')}</p>
    <a class="btn primary" href="#/s/demo">${t('stay.demo')}${icon('next')}</a>${stayB()}`);
  const qr = route.startsWith('s/') ? `<img class="qr-logo" src="images/logo-nowro-full.png" alt="NOWRO · Your Korea. Right Now." width="280" height="67" decoding="async">` : '';
  return area(`${qr}${title(esc(s.name))}${s.demo?banner():''}
    <div class="actions">${chip(s)}<small>${t('stay.approved')} ${esc(s.approved_at||s.info_date)}</small></div>
    <p>${content(s.body)}</p>${addressBtn()}
    <dl class="guide house">
      ${['checkin','checkout','wifi_name','rules','quiet_hours','luggage','host_contact'].map(k=>prop(k==='wifi_name'?'Wi-Fi':t('stay.'+k),
        k==='wifi_name'?`<div class="actions">${esc(s.wifi_name)}${button('wifi',t('copy'),'copy','link')}</div>`:
        content(s[k])+(k==='host_contact'?external(s.host_contact_url,t('stay.host_contact')):''))).join('')}
    </dl>${stayB()}`);
}
function address() {
  const s=activeStay(), stopped=s && statusOf(s)==='cancelled';
  const usable=s && !stopped && s.approved_at && s.address_ko && !s.address_ko.includes('[필요');
  return area(`${back()}${title(t('address.title'))}${s?.demo?banner():''}
    ${s?`<h2>${esc(s.name)}</h2>${chip(s)} ${info(s.info_date)}`:''}
    <p>${stopped?t('address.stop'):usable?t('stay.approved')+' '+esc(s.approved_at):t('status.unconfirmed')+' · '+t('address.unknown')}</p>
    <label for="destination">${t('address.edit')}</label>
    <textarea id="destination" lang="ko" autocomplete="off" spellcheck="false" maxlength="220" rows="3">${usable?esc(s.address_ko):''}</textarea>
    <p>${t('address.local')}</p>${button('show',t('address.show'),'next','btn primary')}`,'address');
}
const flight = { 'flight-time':'','flight-date':'',type:'international',travel:'taxi',international:120,domestic:60,taxi:70,metro:'',bus:'',extra:30,refund:30,'refund-check':false };
function select(id,key,opts,value,prefix) {
  return `<label>${t(key)}<select id="${id}">${opts.map(k=>`<option value="${k}" ${k===value?'selected':''}>${t(prefix+k)}</option>`).join('')}</select></label>`;
}
function departure() {
  if(!flight['flight-date']) flight['flight-date']=kstDay(new Date());
  const minute=k=>`<label>${t('departure.'+k)} (${t('departure.min')})
    <input type="number" min="${k==='travel'?1:0}" max="1440" step="1" required inputmode="numeric" id="mins-${k}" placeholder="${t('departure.enter')}" value="${esc(flight[k==='travel'?flight.travel:k])}"></label>`;
  return area(`${back()}${title(t('nav.departure'))}<p>${t('departure.note')}</p>
    <div class="split depart"><div id="fields" class="fields">
      <label>${t('departure.date')} (KST)<input type="date" id="flight-date" value="${esc(flight['flight-date'])}"></label>
      <label>${t('departure.time')} (KST)<input type="time" id="flight-time" value="${esc(flight['flight-time'])}"></label>
      ${select('type','departure.type',['international','domestic'],flight.type,'departure.')}
      ${select('travel','departure.transport',['taxi','metro','bus'],flight.travel,'go.')}
      <fieldset class="wide"><legend>${t('departure.arrival')}</legend><div class="fields">${minute('international')}${minute('domestic')}</div></fieldset>
      ${minute('travel')}${minute('extra')}${minute('refund')}
      <label class="check"><input type="checkbox" id="refund-check" ${flight['refund-check']?'checked':''}>${t('departure.check')}</label>
      <div class="wide">${external(airportUrl,t('go.public'))}</div></div>
    <section class="result"><h2>${t('departure.estimate')}</h2><small>${t('departure.transport')} · ${t('status.unconfirmed')}</small>
      <div id="timeline" role="status"></div><p>${t('departure.todo')}</p></section></div>`);
}
function updateTimeline(e) {
  const f=flight, field=e?.target;
  if(field) {
    let key=field.id.replace('mins-','');
    if(field.id==='mins-travel') key=f.travel;
    f[key]=field.type==='checkbox'?field.checked:field.value;
    if(field.id==='travel') $('#mins-travel').value=f[f.travel];
  }
  const panel=$('#timeline'), date=f['flight-date'], time=f['flight-time'];
  const start=Date.parse(date+'T'+time+':00+09:00');
  if(!Number.isFinite(start)) {panel.textContent=t('departure.empty');return;}
  const refund=f['refund-check']?+f.refund:0;
  if([f.type,'travel','extra',...(f['refund-check']?['refund']:[])].some(k=>!$('#mins-'+k).validity.valid)){
    panel.textContent=t('departure.missing');return;
  }
  const airport=start-(+f[f.type]+refund)*60000;
  const leave=airport-(+f[f.travel]+ +f.extra)*60000;
  const steps=[['first',leave],['at',airport],['fly',start]];
  refresh(panel,`<ol>${steps.map(([k,ms])=>{
    const day=kstDay(new Date(ms)),prev=kstDay(new Date(start-86400000));
    return `<li><span>${t('departure.'+k)}</span><strong>${clock(new Date(ms))}</strong>
        <small>${day===prev?t('departure.day')+' · ':''}${day} KST</small></li>`;
  }).join('')}</ol>`);
}

function openDialog(trigger,heading,html,style='sheet') {
  savedFocus=trigger;
  dialog.className=style;
  dialog.innerHTML=`<div class="dialog-head"><h2 id="dialog-title">${heading}</h2>
    ${button('close',t('close'),'cancelled','close')}</div><div class="dialog-content">${html}
    <div id="dialog-live" role="status"></div></div>`;
  document.body.classList.add('locked');
  dialog.showModal();
  dialog.scrollTop=0;
  $('.close',dialog).focus({preventScroll:true});
}
dialog.addEventListener('close',()=>{
  document.body.classList.remove('locked');
  dialog.replaceChildren();
  if(savedFocus?.isConnected) savedFocus.focus({preventScroll:true});
  savedFocus=null;
});
dialog.addEventListener('keydown',e=>{
  if(e.key!=='Tab') return;
  const list=$$('a,button,input,textarea,select,summary',dialog).filter(u=>!u.disabled&&u.getClientRects().length);
  if(e.shiftKey && document.activeElement===list[0]) {e.preventDefault();list.at(-1).focus();}
  else if(!e.shiftKey && document.activeElement===list.at(-1)){e.preventDefault();list[0].focus();}
});
function showAddress(trigger) {
  const value=$('#destination').value.trim();
  if(!value) {$('#destination').focus();notice(t('address.edit'));return;}
  const s=activeStay();
  openDialog(trigger,t('address.title'),`<div class="showcase">
    ${s?.demo?banner():''}<p>${s && s.address_ko===value?esc(s.name):t('address.input')} · ${t('address.unknown')}</p>
    <strong lang="ko" id="display-address"></strong><p lang="ko" class="korean">여기로 가 주세요.</p>
    ${button('copy-address',t('address.copy'),'copy')}${maps('')}<small>${t('address.local')}</small></div>`);
  $('#display-address').textContent=value;
}
function showOrder(trigger) {
  const i=db.food.find(x=>x.id===trigger.dataset.id);
  openDialog(trigger,content(i.title),`<div class="showcase">${i.demo?banner():''}
    <strong lang="ko">${esc(i.order_phrase.ko)}</strong>${lang!=='ko'?`<p>${content(i.order_phrase)}</p>`:''}
    <p>${content(i.allergen_note)}</p><p>${t('food.allergy_warn')}</p></div>`);
}
async function copyValue(trigger,value) {
  const msg=document.createElement('div');
  msg.setAttribute('role','status');msg.className='feedback';
  trigger.parentNode.querySelector('.feedback')?.remove();
  trigger.after(msg);
  try {
    await navigator.clipboard.writeText(value);
    msg.textContent=t('copied');
    setTimeout(()=>msg.remove(),3000);
  } catch {
    msg.textContent=t('copyFail');
    const text=document.createElement('textarea');
    text.value=value;text.readOnly=true;text.setAttribute('aria-label',t('copy'));
    msg.append(text);text.focus();text.select();
  }
}

function hosts() {
  return area(`${title(t('nav.hosts'))}${banner()}<p>${t('host.intro')}</p>
    <div class="host-story"><div class="host-cta">${sampleEvents().length?`<button id="open-host" class="btn primary" aria-haspopup="dialog" data-act="host">${t('host.open')}${icon('next')}</button>`:t('host.empty')}</div>
    <ol>${['host.check','status.changed','planb.title'].map((k,i)=>`<li><h2>${t(k)}</h2><p>${t('host.step'+(i+1))}</p></li>`).join('')}</ol></div>`);
}
const eventSelect = (id,items,key) => `<label>${t(key)}<select id="${id}">${items.map(x=>`<option value="${esc(x.id)}" ${x.id===chosen?'selected':''}>${content(x.title)}</option>`).join('')}</select></label>`;
function draftTools() {
  const actual=db.events.filter(i=>i.demo===false);
  if(!actual.length) return '';
  return `<details id="draft"><summary>${t('host.draft')}</summary><p>${t('host.note')}</p>
    ${eventSelect('actual',actual,'host.real')}
    ${select('draft-status','host.choose',states,'checked','status.')}
    <label>${t('status.by')}<input id="by" maxlength="80" autocomplete="off"></label>
    ${select('kind','host.kind',['official_notice','onsite','owner','phone'],'official_notice','host.')}
    <label>${t('host.url')}<input id="url" type="url" autocomplete="off" placeholder="https://"></label>
    <label>${t('host.reason')}<input id="draft-reason" maxlength="160" autocomplete="off"></label>
    <label>${t('host.expiry')} (KST)<input type="datetime-local" id="expiry" value="${kstDay(new Date(Date.now()+86400000))}T00:00"></label>
    ${button('publish-copy',t('host.copy'),'copy')}</details>`;
}
function draftCopy(b) {
  const i=db.events.find(x=>x.demo===false && x.id===$('#actual').value);
  const s=$('#draft-status').value, by=$('#by').value.trim(), kind=$('#kind').value;
  const url=safeUrl($('#url').value), expiry=$('#expiry').value+':00+09:00';
  const reason=$('#draft-reason').value.trim(), reasonNeeded=['cancelled','changed'].includes(s);
  const live=$('#dialog-live');
  if(!i || (s!=='unconfirmed' && (!by||!url||!(Date.parse(expiry)>Date.now())||(reasonNeeded&&!reason)))) {
    live.textContent=t('host.invalid');return;
  }
  const valid=s!=='unconfirmed';
  live.textContent='';
  copyValue(b,JSON.stringify({...i,status:s,checked_at:valid?nowKst():null,checked_by:valid?by:null,
    evidence:valid?{kind,url,note:reason}:null,expires_at:valid?expiry:null,change_note:reasonNeeded?{[lang]:reason}:null},null,2));
}
function hostDialog(trigger) {
  const samples=sampleEvents();
  if(!samples.some(i=>i.id===chosen))chosen=samples[0]?.id;
  if(!chosen) return;
  openDialog(trigger,t('nav.hosts'),`${banner()}${eventSelect('host-item',samples,'host.select')}
    <label>${t('host.reason')}<input id="reason" maxlength="150" autocomplete="off"></label>
    <fieldset><legend>${t('host.choose')}</legend><div class="actions">
    ${states.map(s=>`<button data-set="${s}">${t(s==='checked'?'host.check':'status.'+s)}</button>`).join('')}</div></fieldset>
    <div class="actions">${button('tomorrow',t('host.next'),'clock')}${button('reset-host',t('reset'),'','link')}</div>
    <div id="preview" role="status"></div>${draftTools()}`,'drawer');
  hostPreview(true);
}
function hostPreview(reset=false) {
  const item=visibleEvents().find(i=>i.id===chosen), d=hostNow();
  if (!item) return;
  if(reset) $('#reason').value=edits.get(item.id)?.reason||'';
  for(const b of $$('[data-set]')) b.setAttribute('aria-pressed',b.dataset.set===statusOf(item,d));
  const next=$('[data-act=tomorrow]');
  next.innerHTML=t(tomorrow?'host.now':'host.next')+icon('clock');
  next.setAttribute('aria-pressed',tomorrow);
  refresh($('#preview'),`<small>${dayLabel(d)} KST</small>${eventRow({...item,demo:true},d,true)}`,'swap');
  paintReasons();
}
function editState(s) {
  const item=db.events.find(i=>i.id===chosen);
  if(!item || !states.includes(s)) return;
  tomorrow=false;
  const reason=$('#reason').value.trim();
  edits.set(chosen,{...item,status:s,checked_by:'demo',checked_at:nowKst(),demo:true,
    expires_at:kstDay(new Date(Date.now()+86400000))+'T00:00:00+09:00',
    evidence:{kind:'demo',note:reason},reason,change_note:s===item.status?item.change_note:null});
  expanded.clear();hostPreview();
}

const noMotion=matchMedia('(prefers-reduced-motion: reduce)');
// First scroll to walks → reveal just this section → leave it visible for the session.
let walksSeen=false;
const walkObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries=>{
  for(const e of entries) if(e.isIntersecting && e.target.isConnected) {
    if(!noMotion.matches && !walksSeen) e.target.classList.add('reveal');
    walksSeen=true; walkObserver.disconnect();
  }
}) : null;
const pulseObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries=>{
  for(const e of entries) if(e.isIntersecting) {
    pulseObserver.unobserve(e.target);
    if(!noMotion.matches) e.target.classList.add('pulse');
  }
}) : null;
function observe() {
  loadPhotos();
  walkObserver?.disconnect();
  if(!walksSeen && $('#courses')) walkObserver?.observe($('#courses'));
  pulseObserver?.disconnect();
  for(const el of $$('.status.valid:not(.pulse)')) pulseObserver?.observe(el);
}
function refresh(node,html,motion='fade') {
  node.innerHTML=`<div class="${motion}">${html}</div>`;
}
function indicator(link) {
  if(!link) return;
  const parent=link.parentElement;
  const w=link.offsetWidth, x=link.offsetLeft;
  parent.style.setProperty('--w',w);
  parent.style.setProperty('--x',x+'px');
}
function positionIndicators() {
  indicator($('[aria-current]',nav));
  indicator($('.tabs [aria-selected=true]'));
}
const routes={today,eat,go,stay,help,address,departure,hosts};
const tabs=['today','eat','go','stay','help'];
const hashRoute = () => {
  const sub=location.hash.slice(2);
  if(!location.hash.startsWith('#/')||(!Object.hasOwn(routes,sub)&&!/^s\/[\w-]+$/.test(sub))) {
    history.replaceState(null,'','#/today');return 'today';
  }
  return sub;
};
function shell() {
  const section=route.startsWith('s/')?'stay':['address','departure'].includes(route)?'go':route;
  document.documentElement.lang=lang;
  document.body.dataset.page=section;
  document.title=t('nav.'+(route.startsWith('s/')?'stay':route))+' · NOWRO';
  $('.skip').textContent=t('nav.skip');
  $('#languages').setAttribute('aria-label',t('nav.lang'));
  for(const b of $$('[data-lang]')) b.setAttribute('aria-pressed',b.dataset.lang===lang);
  nav.setAttribute('aria-label',t('nav.main'));
  nav.innerHTML=tabs.map(k=>`<a href="#/${k}" ${section===k?'aria-current="page"':''}>${icon(k)}${t('nav.'+k)}</a>`).join('')+'<i class="nav-ind" aria-hidden="true"></i>';
  $('#footer').innerHTML=`<img class="foot-logo" src="images/logo-nowro.png" alt="NOWRO" width="108" height="24" decoding="async"><small>${t('demo.foot')}</small><a href="#/hosts" ${route==='hosts'?'aria-current="page"':''}>${t('nav.hosts')}${icon('next')}</a>`;
  if(section==='hosts') nav.classList.add('no-active'); else nav.classList.remove('no-active');
}
function signature() {
  if(!db) return '';
  const d=new Date();
  return kstDay(d)+[visibleEvents(),db.food,db.places,db.stays,db.stayb,db.emergency,db.convenience].flat().map(i=>statusOf(i,d)).join(',');
}
function render(mode='route') {
  route=hashRoute();
  if(dialog.open && mode==='route') dialog.close();
  if (mode==='route' && route!=='departure') {
    flight['flight-time']=''; flight['flight-date']='';
  }
  if(route.startsWith('s/') && db) {
    stayCode=db.stays.find(i=>i.code===route.slice(2))?.code;
    try {
      if(stayCode) sessionStorage.setItem('nowro-stay',stayCode);
      else sessionStorage.removeItem('nowro-stay');
    } catch {}
  }
  if(mode!=='timer') shell();
  $('#footer').hidden=!db && !failed;
  if(!db) {
    main.innerHTML=failed?area(`${title(t('error'))}${button('retry',t('retry'))}<div class="phones">${phoneLinks()}</div>`)
      :`<div role="status" class="sr">${t('loading')}</div>`;
    if(!failed) main.insertAdjacentHTML('beforeend',area(`<div class="phones">${phoneLinks()}</div>`));
    positionIndicators();return;
  }
  const old=document.activeElement, focusIdx=$$('button,a,input,textarea,select',main).indexOf(old);
  const destination=$('#destination')?.value;
  const current=route.startsWith('s/')?'stay':route;
  main.className=mode==='route' && current!=='help'?'enter':'';
  main.innerHTML=routes[current]();
  if(current==='departure') updateTimeline();
  if(current==='today' && !db.events.length) notice(t('empty.none'));
  if(current==='address' && mode!=='route' && destination!=null) $('#destination').value=destination;
  paintReasons();
  renderKey=signature();
  if(mode==='route') {
    document.body.classList.remove('scrolling');
    if(window.scrollY) window.scrollTo(0,0);
    $('h1',main)?.focus({preventScroll:true});
    if(pendingCourse && current==='today') {
      pendingCourse=false;
      focusCourses();
    }
  } else if(!dialog.open && focusIdx>=0) {
    const el=old.id?document.getElementById(old.id):$$('button,a,input,textarea,select',main)[focusIdx];
    el?.focus({preventScroll:true});
  }
  positionIndicators();
  observe();
}
async function load() {
  failed=false;
  // Do not lay out the navigation twice on a fast local response.
  const waiting=setTimeout(()=>{if(!db&&!failed)render();},250);
  try {
    const reply=await fetch('data.json',{cache:'no-store'});
    if(!reply.ok) throw Error();
    const data=await reply.json();
    if(!data.meta || !['events','places','food','convenience','planb','courses','emergency','stays','stayb'].every(k=>Array.isArray(data[k]))) throw Error();
    db=data;
  } catch { failed=true; }
  clearTimeout(waiting);
  render();
  if(db) watchPhotos();
}
function checkAgain() {
  if(!db||document.hidden) return;
  if(signature()!==renderKey) {
    if(['today','eat','go','stay','help'].includes(route)||route.startsWith('s/')) render('timer');
    else renderKey=signature();
    if($('#preview')) hostPreview();
    notice(t('status.update'));
  }
}
function focusCourses() {
  const el=$('.tabs [aria-selected=true]');
  el.focus({preventScroll:true});$('#courses').scrollIntoView({block:'start'});
}
function togglePlan(b) {
  const row=b.closest('.event'), id=b.dataset.plan;
  const event=visibleEvents().find(i=>i.id===row.dataset.event);
  const d=dialog.open?hostNow():new Date(), state=statusOf(event,d);
  const on=b.getAttribute('aria-expanded')!=='true', box=document.getElementById(id);
  expanded.set(id+'-'+state,on);
  b.setAttribute('aria-expanded',on);
  b.innerHTML=t(on?'planb.hide':'planb.action')+icon(on?'minus':'plus');
  box.hidden=!on;
  box.innerHTML=on?planPanel(eventPlan(event,state),d):'';
  if(on) observe();
  const msg=on?t('planb.show',$$('article',box).length):t('planb.hide');
  if(dialog.open) $('#dialog-live').textContent=msg; else notice(msg);
}
function changeCourse(tab) {
  course=tab.dataset.mode;
  for(const b of $$('[data-mode]')){
    b.setAttribute('aria-selected',b===tab);b.tabIndex=b===tab?0:-1;
  }
  indicator(tab);
  $('#walk-panel').setAttribute('aria-labelledby',tab.id);
  refresh($('#walk-panel'),coursePanel());
  observe();
}
function togglePressed(set,k) {if(set.has(k))set.delete(k);else set.add(k);}
function rainToggle(b) {
  rain=!rain;
  b.setAttribute('aria-pressed',rain);b.setAttribute('aria-expanded',rain);
  const plan=$('#rain-plan');
  plan.hidden=!rain;
  plan.innerHTML=rain?rainContent(visibleEvents()):'';
  if(rain) observe();
  $('#events')?.classList.toggle('muted',rain);
  notice(rain?t('planb.show',$$('#rain-plan article').length):t('planb.hide'));
}
const actions={
  close:()=>dialog.close(),retry:load,
  walk:()=>{if(route==='today')focusCourses();else {pendingCourse=true;location.hash='#/today';}},
  'reset-food':()=>{filters.clear();prices.clear();if($('#foods').contains(document.activeElement)) $('[data-act=reset-food]').focus();updateFood();},
  include:()=>{filters.add('unknown');$('[data-filter=unknown]').focus();updateFood();},
  order:showOrder, address:()=>{location.hash='#/address';},show:showAddress,
  'copy-address':b=>copyValue(b,$('#display-address').textContent),
  'copy-service':b=>{
    const i=db.convenience.find(x=>x.id===b.dataset.id);
    copyValue(b,i.demo?t('address.sample'):i.address_ko);
  },
  wifi:b=>copyValue(b,activeStay().wifi_name),
  host:hostDialog,tomorrow:()=>{tomorrow=!tomorrow;hostPreview();},
  'reset-host':()=>{edits.clear();expanded.clear();tomorrow=false;chosen=db.events[0]?.id||'';$('#host-item').value=chosen;hostPreview(true);},
  'publish-copy':draftCopy
};
document.addEventListener('click',e=>{
  if(e.target.closest('.skip')){e.preventDefault();main.focus();return;}
  const b=e.target.closest('button');
  if(!b) return;
  const a=b.dataset;
  if(a.lang) {
    lang=a.lang;
    try {localStorage.setItem('nowro-lang',lang);} catch {}
    render('lang');
  } else if(b.id==='rain') rainToggle(b);
  else if(a.mode) changeCourse(b);
  else if(a.plan) togglePlan(b);
  else if(a.filter||a.price) {
    if(a.filter) togglePressed(filters,a.filter);else togglePressed(prices,+a.price);
    updateFood();
  } else if(a.category){
    category=a.category;
    for(const other of $$('[data-category]'))other.setAttribute('aria-pressed',other===b);
    refresh($('#services'),serviceList());
    notice(b.textContent);
  } else if(a.set) editState(a.set);
  else if(a.act) actions[a.act](b);
});
document.addEventListener('input',e=>{if(e.target.closest('#fields'))updateTimeline(e);});
document.addEventListener('change',e=>{
  if(e.target.id==='host-item'){chosen=e.target.value;hostPreview(true);}
});
document.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
  const group=e.target.closest('.tabs,#nav,#languages,.categories');
  if(!group)return;
  const list=$$('button,a',group), i=list.indexOf(e.target);
  if(i<0)return;
  e.preventDefault();
  const n=e.key==='Home'?0:e.key==='End'?list.length-1:(i+list.length+(e.key==='ArrowLeft'?-1:1))%list.length;
  list[n].focus();
  if(group.classList.contains('tabs')) changeCourse(list[n]);
});
for(const event of ['pointerover','focusin']) nav.addEventListener(event,e=>indicator(e.target.closest('a')));
for(const event of ['pointerleave','focusout']) nav.addEventListener(event,positionIndicators);
window.addEventListener('resize',positionIndicators);
window.addEventListener('hashchange',()=>render());
document.addEventListener('visibilitychange',checkAgain);
window.addEventListener('pageshow',checkAgain);
setInterval(checkAgain,60000);
let lastScroll=0,waiting=false;
window.addEventListener('scroll',()=>{
  if(waiting)return;
  waiting=true;
  requestAnimationFrame(()=>{
    waiting=false;
    if(Math.abs(scrollY-lastScroll)<6 && scrollY>80) return;
    document.body.classList.toggle('scrolling',scrollY>80 && scrollY>lastScroll && !document.activeElement.closest('#top,#nav'));
    lastScroll=scrollY;
  });
},{passive:true});
document.addEventListener('focusin',e=>{if(e.target.closest('#top,#nav'))document.body.classList.remove('scrolling');});
load();
