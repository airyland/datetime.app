import type { AdventLocale } from "./content"

type UI = {
  creating: string; errName: string; errRate: string; errGeneric: string; errNetwork: string
  shareLbl: string; ownerLbl: string; ownerWarn: string; copy: string; copied: string; openCal: string
  loading: string; notFound: string; calTitle: string; calSub: string
  doorN: string; sealedFull: string; emptyOpen: string; emptyPast: string; fromLbl: string; opensOn: string
  yourName: string; yourNote: string; seal: string; saving: string; saved: string; update: string; remove: string; mine: string
  ownerHello: string; copyShare: string; reminders: string; reminderTitle: string; makeOwn: string; hint: string
  lgFree: string; lgTaken: string; lgOpen: string; lgToday: string; lgEmpty: string
  errors: Record<string, string>
}

const en: UI = {
  creating: "Creating…", errName: "Please enter your first name.", errRate: "Too many requests. Try again in a little while.", errGeneric: "Something went wrong. Please try again.", errNetwork: "Could not reach the server. Check your connection.",
  shareLbl: "Share link (send this to friends)", ownerLbl: "Your private link (keep it to yourself)", ownerWarn: "Save the private link. It is the only way back to your calendar from another device.", copy: "Copy", copied: "Copied", openCal: "Open my calendar",
  loading: "Loading calendar…", notFound: "We could not find this calendar. Check the link and try again.", calTitle: "{name}’s advent calendar 2026", calSub: "Pick a free door and leave a sealed note. It opens on its day.",
  doorN: "Door {n}", sealedFull: "Sealed until December {n} at 00:00 in your time zone. A friend has already filled it.", emptyOpen: "Nobody left a note behind this door.", emptyPast: "This door is open and empty.", fromLbl: "From", opensOn: "Opens December {n}",
  yourName: "Your name", yourNote: "Your note", seal: "Seal this note", saving: "Saving…", saved: "Sealed. It will open on December {n}.", update: "Save changes", remove: "Remove my note", mine: "This is your note. You can edit it until the door opens.",
  ownerHello: "This is your calendar", copyShare: "Copy share link", reminders: "Add reminders (.ics)", reminderTitle: "Open advent door {n}", makeOwn: "Make my own calendar", hint: "Notes up to 200 characters.",
  lgFree: "Free door", lgTaken: "Note inside", lgOpen: "Opened", lgToday: "Today", lgEmpty: "Opened, empty",
  errors: { door_already_open: "This door has already opened somewhere, so it can no longer be filled.", door_taken: "Someone already left a note behind this door.", rate_limited: "Too many requests. Try again in a little while.", author_and_message_required: "Please add your name and a note.", forbidden: "You cannot change this note.", not_found: "Not found." },
}
const zh: UI = {
  creating: "创建中…", errName: "请输入你的名字。", errRate: "请求过于频繁，请稍后再试。", errGeneric: "出了点问题，请重试。", errNetwork: "无法连接服务器，请检查网络。",
  shareLbl: "分享链接（发给朋友）", ownerLbl: "你的私密链接（请自己保管）", ownerWarn: "请保存私密链接，换设备时只能靠它回到你的日历。", copy: "复制", copied: "已复制", openCal: "打开我的日历",
  loading: "日历加载中…", notFound: "找不到这个日历，请检查链接后重试。", calTitle: "{name}的 2026 圣诞倒数日历", calSub: "挑一扇空门，留下一张封存的小纸条，到了那天才会打开。",
  doorN: "第 {n} 扇门", sealedFull: "在你所在时区 12 月 {n} 日零点前一直封存。已有朋友填好了。", emptyOpen: "这扇门后没有人留言。", emptyPast: "这扇门已开启，里面是空的。", fromLbl: "来自", opensOn: "12 月 {n} 日开启",
  yourName: "你的名字", yourNote: "你的留言", seal: "封存这张纸条", saving: "保存中…", saved: "已封存，将在 12 月 {n} 日开启。", update: "保存修改", remove: "删除我的留言", mine: "这是你的留言，门打开之前都可以修改。",
  ownerHello: "这是你的日历", copyShare: "复制分享链接", reminders: "添加提醒（.ics）", reminderTitle: "打开降临节第 {n} 扇门", makeOwn: "创建我自己的日历", hint: "留言最多 200 字。",
  lgFree: "空门", lgTaken: "已有留言", lgOpen: "已开启", lgToday: "今天", lgEmpty: "已开启，无留言",
  errors: { door_already_open: "这扇门已在世界某地开启，无法再填写。", door_taken: "这扇门后已经有人留言了。", rate_limited: "请求过于频繁，请稍后再试。", author_and_message_required: "请填写名字和留言。", forbidden: "你无法修改这条留言。", not_found: "未找到。" },
}
const ja: UI = {
  creating: "作成中…", errName: "お名前を入力してください。", errRate: "リクエストが多すぎます。しばらくしてからお試しください。", errGeneric: "問題が発生しました。もう一度お試しください。", errNetwork: "サーバーに接続できません。通信環境を確認してください。",
  shareLbl: "共有リンク（友だちに送る）", ownerLbl: "プライベートリンク（自分だけで保管）", ownerWarn: "プライベートリンクを保存してください。別の端末からカレンダーに戻る唯一の方法です。", copy: "コピー", copied: "コピーしました", openCal: "カレンダーを開く",
  loading: "カレンダーを読み込み中…", notFound: "このカレンダーが見つかりません。リンクを確認してください。", calTitle: "{name}さんの 2026 年アドベントカレンダー", calSub: "空いている扉を選んで、封印したメッセージを残しましょう。その日になると開きます。",
  doorN: "扉 {n}", sealedFull: "お住まいのタイムゾーンで 12 月 {n} 日 0 時まで封印されています。友だちがすでに書きました。", emptyOpen: "この扉にはメッセージがありません。", emptyPast: "この扉は開きましたが、空でした。", fromLbl: "From", opensOn: "12 月 {n} 日に開きます",
  yourName: "お名前", yourNote: "メッセージ", seal: "このメッセージを封印する", saving: "保存中…", saved: "封印しました。12 月 {n} 日に開きます。", update: "変更を保存", remove: "メッセージを削除", mine: "あなたのメッセージです。扉が開くまで編集できます。",
  ownerHello: "あなたのカレンダー", copyShare: "共有リンクをコピー", reminders: "リマインダーを追加（.ics）", reminderTitle: "アドベントの扉 {n} を開ける", makeOwn: "自分のカレンダーを作る", hint: "メッセージは 200 文字までです。",
  lgFree: "空き扉", lgTaken: "メッセージあり", lgOpen: "開いた", lgToday: "今日", lgEmpty: "開いた（空）",
  errors: { door_already_open: "この扉は世界のどこかですでに開いているため、書けません。", door_taken: "この扉にはすでにメッセージがあります。", rate_limited: "リクエストが多すぎます。しばらくしてからお試しください。", author_and_message_required: "お名前とメッセージを入力してください。", forbidden: "このメッセージは変更できません。", not_found: "見つかりません。" },
}
const ko: UI = {
  creating: "만드는 중…", errName: "이름을 입력해 주세요.", errRate: "요청이 너무 많습니다. 잠시 후 다시 시도하세요.", errGeneric: "문제가 생겼어요. 다시 시도해 주세요.", errNetwork: "서버에 연결할 수 없습니다. 네트워크를 확인하세요.",
  shareLbl: "공유 링크 (친구에게 보내세요)", ownerLbl: "내 비공개 링크 (혼자만 보관)", ownerWarn: "비공개 링크를 저장하세요. 다른 기기에서 내 캘린더로 돌아오는 유일한 방법입니다.", copy: "복사", copied: "복사됨", openCal: "내 캘린더 열기",
  loading: "캘린더 불러오는 중…", notFound: "이 캘린더를 찾을 수 없습니다. 링크를 확인해 주세요.", calTitle: "{name}님의 2026 어드벤트 캘린더", calSub: "빈 문을 골라 봉인된 쪽지를 남기세요. 그날이 되면 열립니다.",
  doorN: "{n}번 문", sealedFull: "내 시간대로 12월 {n}일 00:00까지 봉인되어 있습니다. 친구가 이미 채웠어요.", emptyOpen: "이 문 뒤에는 쪽지가 없습니다.", emptyPast: "이 문은 열렸지만 비어 있습니다.", fromLbl: "From", opensOn: "12월 {n}일에 열립니다",
  yourName: "이름", yourNote: "쪽지", seal: "이 쪽지 봉인하기", saving: "저장 중…", saved: "봉인했어요. 12월 {n}일에 열립니다.", update: "변경 저장", remove: "내 쪽지 삭제", mine: "내가 쓴 쪽지예요. 문이 열리기 전까지 고칠 수 있어요.",
  ownerHello: "내 캘린더", copyShare: "공유 링크 복사", reminders: "알림 추가 (.ics)", reminderTitle: "어드벤트 {n}번 문 열기", makeOwn: "내 캘린더 만들기", hint: "쪽지는 200자까지 쓸 수 있어요.",
  lgFree: "빈 문", lgTaken: "쪽지 있음", lgOpen: "열림", lgToday: "오늘", lgEmpty: "열림, 비어 있음",
  errors: { door_already_open: "이 문은 세계 어딘가에서 이미 열려서 더 이상 채울 수 없습니다.", door_taken: "이 문 뒤에는 이미 쪽지가 있어요.", rate_limited: "요청이 너무 많습니다. 잠시 후 다시 시도하세요.", author_and_message_required: "이름과 쪽지를 입력해 주세요.", forbidden: "이 쪽지는 수정할 수 없습니다.", not_found: "찾을 수 없습니다." },
}
export const ADVENT_UI: Record<AdventLocale, UI> = { en, "zh-hans": zh, ja, ko }
export const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""))

type ShareUI = { title: string; lead: string; msg: string; native: string; copyMsg: string; link: string; priv: string; privWarn: string; next: string[]; dismiss: string; show: string }
export const ADVENT_SHARE: Record<AdventLocale, ShareUI> = {
  en: { title: "Your calendar is ready. Now send it to your friends.", lead: "One link is all they need. Each friend picks a free door and seals a note.", msg: "I made an advent calendar for 2026. Pick a free door and leave me a note, it opens on its day: {url}", native: "Share…", copyMsg: "Copy message", link: "Share link", priv: "Your private link", privWarn: "Only you should have this one. It is the only way back to your calendar from another device.", next: ["Paste the message into every group chat.", "Check back: doors with a red ribbon already hold a note.", "From December 1, open one door a day."], dismiss: "Got it", show: "Share this calendar" },
  "zh-hans": { title: "日历创建好了，现在发给朋友吧。", lead: "朋友只需要这一个链接：挑一扇空门，封存一张纸条。", msg: "我做了一个 2026 圣诞倒数日历，挑一扇空门给我留言吧，到那天才会打开：{url}", native: "分享…", copyMsg: "复制文案", link: "分享链接", priv: "你的私密链接", privWarn: "只能自己保存。换设备时，这是回到你日历的唯一方式。", next: ["把这段话发到每一个群里。", "回来看看：系红丝带的门里已经有纸条了。", "从 12 月 1 日起，每天打开一扇门。"], dismiss: "知道了", show: "分享这个日历" },
  ja: { title: "カレンダーができました。友だちに送りましょう。", lead: "必要なのはこのリンクだけ。友だちは空いている扉を選んでメッセージを封印します。", msg: "2026 年のアドベントカレンダーを作りました。空いている扉にメッセージを残してね。その日になると開きます：{url}", native: "共有…", copyMsg: "文面をコピー", link: "共有リンク", priv: "プライベートリンク", privWarn: "自分だけで保管してください。別の端末から戻る唯一の方法です。", next: ["この文面をグループチャットに貼り付ける。", "ときどき確認：赤いリボンの扉にはメッセージが入っています。", "12 月 1 日から 1 日 1 つ扉を開ける。"], dismiss: "OK", show: "このカレンダーを共有" },
  ko: { title: "캘린더가 준비됐어요. 친구들에게 보내세요.", lead: "링크 하나면 충분해요. 친구들이 빈 문을 골라 쪽지를 봉인합니다.", msg: "2026 어드벤트 캘린더를 만들었어요. 빈 문에 쪽지를 남겨 주세요. 그날이 되면 열려요: {url}", native: "공유…", copyMsg: "메시지 복사", link: "공유 링크", priv: "내 비공개 링크", privWarn: "혼자만 보관하세요. 다른 기기에서 돌아오는 유일한 방법입니다.", next: ["이 메시지를 모든 단톡방에 붙여 넣으세요.", "가끔 확인하세요: 빨간 리본이 있는 문에는 쪽지가 있어요.", "12월 1일부터 하루에 문 하나씩 여세요."], dismiss: "확인", show: "이 캘린더 공유하기" },
}
