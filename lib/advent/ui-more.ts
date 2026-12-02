import type { AdventLocale } from "./content"

export type MoreUI = {
  inviteBadge: string; inviteTitle: string; inviteLead: string; step1: string; step2: string; step3: string; privacy: string; start: string
  progress: string; surprise: string; ideas: string; ideaList: string[]; preview: string; previewOn: string; previewOff: string
  ownerRemove: string; removeTitle: string; removeBody: string; removeYes: string; removeNo: string; removed: string
  nudge: string; nudgeMsg: string; nudgeNone: string
  manage: string; manageName: string; manageTheme: string; themes: Record<string, string>; save: string; savedOk: string
  rotate: string; rotateHelp: string; rotated: string; rotateNew: string
  del: string; delHelp: string; delConfirm: string; deleted: string
  ownerBadge: string; privLabel: string; privTag: string; copyPriv: string; privHelp: string
}

export const ADVENT_MORE: Record<AdventLocale, MoreUI> = {
  en: {
    ownerBadge: "Owner view · friends see the page without these controls", privLabel: "Your private link", privTag: "Only you", copyPriv: "Copy my private link", privHelp: "Open this on another phone or computer to manage the calendar there. Never send it to friends.",
    inviteBadge: "You are invited", inviteTitle: "{name}’s Advent Calendar 2026", inviteLead: "{name} built a calendar of 24 doors and wants a little note from you behind one of them.",
    step1: "Pick any free door. Door N opens on December N.", step2: "Write a note up to 200 characters. No account needed.", step3: "Yours appears on its day.", privacy: "Notes stay sealed until their door opens. Nobody can read yours early, not even {name}.", start: "Pick a door",
    progress: "{a} of 24 doors filled", surprise: "Surprise me", ideas: "Need an idea?", ideaList: ["Thank you for…", "A memory I love of us…", "My wish for you next year…"], preview: "Preview", previewOn: "Preview how it will look", previewOff: "Hide preview",
    ownerRemove: "Remove this note", removeTitle: "Remove this note?", removeBody: "It disappears for everyone. The door becomes empty and cannot be filled again once it has opened.", removeYes: "Remove note", removeNo: "Keep it", removed: "Note removed.",
    nudge: "Nudge friends ({n} doors still free)", nudgeMsg: "{n} doors are still free in my advent calendar. Leave me a note: {url}", nudgeNone: "Every door is taken.",
    manage: "Manage calendar", manageName: "Calendar name", manageTheme: "Theme", themes: { pine: "Pine", snow: "Snow", candy: "Candy" }, save: "Save changes", savedOk: "Saved.",
    rotate: "Make a new private link", rotateHelp: "The old private link stops working. Copy the new one right away.", rotated: "New private link copied. The old one no longer works.", rotateNew: "Your new private link",
    del: "Delete this calendar", delHelp: "Removes the calendar and every note for good. This cannot be undone.", delConfirm: "Tap again to delete for good", deleted: "Calendar deleted.",
  },
  "zh-hans": {
    ownerBadge: "主人视角 · 朋友看到的页面没有这些管理按钮", privLabel: "你的私密链接", privTag: "仅自己", copyPriv: "复制我的私密链接", privHelp: "在别的手机或电脑上打开它，就能在那里管理日历。千万不要发给朋友。",
    inviteBadge: "你收到了邀请", inviteTitle: "{name}的 2026 圣诞倒数日历", inviteLead: "{name}做了一个有 24 扇门的日历，想在其中一扇门后收到你的一句话。",
    step1: "挑一扇空门，第 N 扇门在 12 月 N 日开启。", step2: "写一张 200 字以内的纸条，无需注册。", step3: "你的纸条会在那一天出现。", privacy: "纸条在开门前一直封存，没人能提前看到，{name}也不行。", start: "挑一扇门",
    progress: "24 扇门里已填 {a} 扇", surprise: "随机一扇", ideas: "没灵感？", ideaList: ["谢谢你……", "我很喜欢我们的一段回忆……", "新的一年，我想对你说……"], preview: "预览", previewOn: "预览效果", previewOff: "收起预览",
    ownerRemove: "删除这条留言", removeTitle: "删除这条留言？", removeBody: "它会对所有人消失，这扇门变成空门。门开启后无法再填写。", removeYes: "删除留言", removeNo: "保留", removed: "已删除留言。",
    nudge: "提醒朋友（还有 {n} 扇空门）", nudgeMsg: "我的圣诞倒数日历还有 {n} 扇空门，来给我留言吧：{url}", nudgeNone: "所有门都有留言了。",
    manage: "管理日历", manageName: "日历名称", manageTheme: "主题", themes: { pine: "松绿", snow: "雪白", candy: "糖果" }, save: "保存修改", savedOk: "已保存。",
    rotate: "生成新的私密链接", rotateHelp: "旧的私密链接会立刻失效，请马上复制新链接。", rotated: "已复制新的私密链接，旧链接已失效。", rotateNew: "你的新私密链接",
    del: "删除这个日历", delHelp: "将永久删除日历和所有留言，无法恢复。", delConfirm: "再点一次，永久删除", deleted: "日历已删除。",
  },
  ja: {
    ownerBadge: "オーナー表示 · 友だちにはこの管理ボタンは表示されません", privLabel: "プライベートリンク", privTag: "自分だけ", copyPriv: "プライベートリンクをコピー", privHelp: "別のスマホやパソコンで開くと、そこでカレンダーを管理できます。友だちには送らないでください。",
    inviteBadge: "招待されました", inviteTitle: "{name}さんの 2026 アドベントカレンダー", inviteLead: "{name}さんが 24 の扉のカレンダーを作りました。どれか 1 つの扉の中に、あなたのひとことがほしいそうです。",
    step1: "空いている扉を選ぶ。扉 N は 12 月 N 日に開きます。", step2: "200 文字までのメッセージを書く。登録は不要です。", step3: "あなたのメッセージはその日に現れます。", privacy: "メッセージは扉が開くまで封印されます。{name}さんにも先に読まれません。", start: "扉を選ぶ",
    progress: "24 の扉のうち {a} が埋まっています", surprise: "おまかせ", ideas: "思いつかない？", ideaList: ["ありがとう、…", "ふたりの好きな思い出…", "来年のあなたへの願い…"], preview: "プレビュー", previewOn: "表示を確認", previewOff: "プレビューを閉じる",
    ownerRemove: "このメッセージを削除", removeTitle: "このメッセージを削除しますか？", removeBody: "全員から見えなくなり、扉は空になります。開いた後は書き直せません。", removeYes: "削除する", removeNo: "残す", removed: "メッセージを削除しました。",
    nudge: "友だちに声をかける（空き {n}）", nudgeMsg: "アドベントカレンダーの扉がまだ {n} つ空いています。メッセージを残してね：{url}", nudgeNone: "すべての扉が埋まりました。",
    manage: "カレンダーの管理", manageName: "カレンダー名", manageTheme: "テーマ", themes: { pine: "パイン", snow: "スノー", candy: "キャンディ" }, save: "変更を保存", savedOk: "保存しました。",
    rotate: "新しいプライベートリンクを作る", rotateHelp: "古いプライベートリンクは使えなくなります。すぐに新しいリンクをコピーしてください。", rotated: "新しいプライベートリンクをコピーしました。古いリンクは無効です。", rotateNew: "新しいプライベートリンク",
    del: "このカレンダーを削除", delHelp: "カレンダーとすべてのメッセージを完全に削除します。元に戻せません。", delConfirm: "もう一度押すと完全に削除", deleted: "カレンダーを削除しました。",
  },
  ko: {
    ownerBadge: "주인 화면 · 친구들에게는 이 관리 버튼이 보이지 않아요", privLabel: "내 비공개 링크", privTag: "나만", copyPriv: "내 비공개 링크 복사", privHelp: "다른 휴대폰이나 컴퓨터에서 열면 거기서 캘린더를 관리할 수 있어요. 친구에게 보내지 마세요.",
    inviteBadge: "초대받았어요", inviteTitle: "{name}님의 2026 어드벤트 캘린더", inviteLead: "{name}님이 24개의 문이 있는 캘린더를 만들었어요. 문 하나 뒤에 당신의 쪽지를 남겨 주세요.",
    step1: "빈 문을 고르세요. N번 문은 12월 N일에 열려요.", step2: "200자 이내로 쪽지를 쓰세요. 가입은 필요 없어요.", step3: "당신의 쪽지는 그날 나타나요.", privacy: "쪽지는 문이 열리기 전까지 봉인돼요. {name}님도 미리 볼 수 없어요.", start: "문 고르기",
    progress: "24개 중 {a}개 문이 채워졌어요", surprise: "아무거나", ideas: "아이디어가 필요하세요?", ideaList: ["고마워, …", "우리의 좋았던 기억…", "내년에 너에게 바라는 것…"], preview: "미리보기", previewOn: "어떻게 보일지 보기", previewOff: "미리보기 닫기",
    ownerRemove: "이 쪽지 삭제", removeTitle: "이 쪽지를 삭제할까요?", removeBody: "모두에게서 사라지고 문은 비게 돼요. 열린 뒤에는 다시 채울 수 없어요.", removeYes: "삭제", removeNo: "유지", removed: "쪽지를 삭제했어요.",
    nudge: "친구에게 알리기 (빈 문 {n}개)", nudgeMsg: "어드벤트 캘린더에 아직 빈 문이 {n}개 있어요. 쪽지를 남겨 주세요: {url}", nudgeNone: "모든 문이 채워졌어요.",
    manage: "캘린더 관리", manageName: "캘린더 이름", manageTheme: "테마", themes: { pine: "파인", snow: "스노우", candy: "캔디" }, save: "변경 저장", savedOk: "저장했어요.",
    rotate: "새 비공개 링크 만들기", rotateHelp: "이전 비공개 링크는 작동하지 않아요. 새 링크를 바로 복사하세요.", rotated: "새 비공개 링크를 복사했어요. 이전 링크는 무효예요.", rotateNew: "새 비공개 링크",
    del: "이 캘린더 삭제", delHelp: "캘린더와 모든 쪽지가 영구 삭제돼요. 되돌릴 수 없어요.", delConfirm: "한 번 더 누르면 영구 삭제", deleted: "캘린더를 삭제했어요.",
  },
}
