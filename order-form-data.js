const FORM_VERSION = '5.6';
const MAX_ITEMS = 6;
const ITEM_FIELDS = ['メーカー', '品名', '詳細', '艶', '色', '容量', '数量', '単位', '摘要'];
const DETAIL_OPTIONS = ['生ネタサンプル', '塗板', 'カタログ', '見本帳'];
const UNIT_OPTIONS = ['缶', '本', '袋', 'ケース', '枚', '部', 'パック', '個', 'セット', '巻', '丁'];
const REMARK_OPTIONS = ['在庫', '追加'];

const STORAGE_KEY_GAS_URL = 'tsubame_order_gas_url_v1';
const STORAGE_KEY_DEVICE_ISSUER = 'tsubame_device_issuer_v1';
const STORAGE_KEY_DEVICE_ID = 'tsubame_device_id_v1';
const STORAGE_KEY_RECENT_ORDERS = 'tsubame_recent_orders_v1';
const STORAGE_KEY_CATALOG_CACHE = 'tsubame_order_catalog_cache_v1';
const STORAGE_KEY_BACKUP_PAYLOAD = 'tsubame_order_backup_payload_v1';
const STORAGE_KEY_PENDING_QUEUE = 'tsubame_order_pending_queue_v1';
const STORAGE_KEY_DIRECT_HISTORY = 'tsubame_direct_delivery_history_v1';
const STORAGE_KEY_ISSUER_USER_USAGE = 'tsubame_issuer_user_usage_v1';
const STORAGE_KEY_LINE_MEMO = 'tsubame_line_memo_text_v1';
const STORAGE_KEY_LINE_MEMO_KEEP = 'tsubame_line_memo_keep_v1';
const STORAGE_KEY_LINE_MEMO_COLLAPSED = 'tsubame_line_memo_collapsed_v1';
const STORAGE_KEY_HISTORY_AUTO_ADVANCE = 'tsubame_history_auto_advance_v1';
const DEFAULT_GAS_URL = 'https://script.google.com/macros/s/AKfycbzm90lWQziIqNVPqeThucWMkRm84HJ-hZCbjDXOyR8hxIWueGwEJViiPR28qNLm9Q/exec';
const ZIPCLOUD_API_URL = 'https://zipcloud.ibsnet.co.jp/api/search';
const GAS_SEND_TIMEOUT_MS = 45000;

const FIELD_HELP_TEXTS = {
  recentOrder: '同じ発行者で最近送信した注文を呼び出せます。上部の絞り込み欄でスペース区切りの複数条件検索（ひらがな・カタカナ・半角カナ・全角半角対応）もできます。',
  editMode: '新規作成中か、過去送信データの編集中かを表示します。編集をやめる場合は「新規入力モードに戻す」を押してください。',
  issuer: 'この端末で入力した発行者を記憶します。送信後も維持され、同一発行者の送信履歴やよく使うユーザーチップに連動します。',
  userName: '顧客名または読み仮名（ひらがな・カタカナ・半角カナ可）で検索・選択できます。スマホ表示時は検索バーと発行者別のよく使うチップ付きボトムシートが開きます。',
  contactPerson: '選択したユーザーに紐づく担当者候補から選ぶか、直接入力できます。担当者を消すと担当者なし行の登録番号が反映されます（なければ空白）。',
  phone: '顧客マスターの登録情報から自動反映されます。必要に応じて直接入力・修正できます。',
  siteName: '選択したユーザーに紐づく現場名候補から選ぶか、手入力できます。現場を選ぶと現場住所や過去履歴に連動し、空にすると現場住所も空になります。',
  siteAddress: '現場名の選択に連動して自動入力されます。未登録の現場や個別指定がある場合は直接入力してください。',
  deliveryDate: '納品希望日を指定します。クイック入力の「店渡し（本日）」「明日AM」でも自動入力できます。',
  deliveryTime: '「指定なし」「AM」「PM」「至急」から希望の時間帯を選択します。',
  destination: '「貴社」「貴社直送」「現場」「現場直送」「店渡し」「倉庫」「直送」「その他」から納品先区分を選択します。「直送」を選ぶと直送先名称・直送住所・直送先電話番号欄が表示されます。',
  deliveryRequest: '配達手配や拠点の指示がある場合に選択します（フォーム管理マスター連動）。',
  orderSource: 'メーカーや仕入先など、発注先を指定する場合に選択または入力します。',
  directName: '「届け先」で「直送」を選んだときに入力する直送先の名称（宛名・現場名・会社名など）です。入力・送信時に端末内へ控え保存されます。',
  directAddress: '「届け先」で「直送」を選んだときに入力する直送先の住所です。入力・送信時に端末内へ控え保存されます。',
  directPhone: '「届け先」で「直送」を選んだときに入力する直送先の電話番号です。入力・送信時に端末内へ控え保存されます。',
  etcNote: '追加分、引き取り予定、時間指定の補足、納品条件など自由にご記入ください。',
  'メーカー': '塗料・資材メーカーを選択または入力します。選ぶと品名候補が絞り込まれます。メーカー・品名が両方空欄の明細は送信時に除外されます。',
  '品名': 'ひらがな・カタカナ・半角カナでも候補が絞り込まれます。過去の注文履歴がある品名は、ユーザー・現場優先で艶・色・容量・単位が自動反映されます。',
  '詳細': '「生ネタサンプル」「塗板」「カタログ」「見本帳」などを選択・入力します。「塗板」は容量20×30・単位枚、「カタログ」「見本帳」は容量空白・単位部が自動設定され、空にすると連動リセットされます。',
  '艶': '艶指定（例：5F、艶有、艶消し、クリヤーなど）を入力・選択します。',
  '色': '色番・色名（例：SR-178、白、N-95など）を入力・選択します。',
  '容量': '荷姿・容量（例：15kg、16L、4kg、20×30など）を入力・選択します。',
  '数量': '1を基準に「−」「＋」ボタンで1ずつ増減できます（最小値1固定・直接入力や全選択にも対応）。',
  '単位': '「缶」「本」「袋」「ケース」「枚」「部」などの単位を入力・選択します（初期値は「缶」）。',
  '摘要': '「在庫」「追加」などの明細メモを入力・選択します。過去履歴から反映した場合は「追加M/D」が自動入ります。'
};

const FALLBACK_DATA = {
  ok: true,
  updatedAt: 'オフライン初期値',
  makers: ['エスケー', 'ニッペ', 'カンペ', 'キクスイ', '大塚', 'フジワラ', '大阪ガス'],
  issuers: ['今井', '佐々木'],
  deliveryRequests: [],
  orderSources: [],
  productsByMaker: {
    'エスケー': ['プレミアムシリコン', 'クリーンマイルドウレタン', 'マイルドシーラーEPO'],
    'ニッペ': ['ケンエースGⅡ', '水性ケンエース', '1液ファインウレタンU100'],
    'カンペ': ['1液MレタンHG', 'ビニデラックス300S', 'ダイナミックMUKI'],
    'キクスイ': ['ビュートップEP', 'ロイヤルシリコン'],
    '大塚': ['無印目地刷毛油性筋 10号'],
    'フジワラ': ['ニューアールダンテKISO'],
    '大阪ガス': ['キシラデコール']
  },
  historyByProduct: {
    'プレミアムシリコン': {
      makers: ['エスケー'],
      defaultUnit: '缶',
      options: { gloss: ['5F', '艶有'], color: ['SR-178', '25-65B'], size: ['15kg', '16ks'], unit: ['缶'] },
      latest: { maker: 'エスケー', gloss: '5F', color: 'SR-178', size: '15kg', unit: '缶', detail: '' }
    },
    'ケンエースGⅡ': {
      makers: ['ニッペ'],
      defaultUnit: '缶',
      options: { gloss: [], color: ['白', 'ND-102', 'N-95'], size: ['16kg', '4kg'], unit: ['缶'] },
      latest: { maker: 'ニッペ', gloss: '', color: '白', size: '16kg', unit: '缶', detail: '' }
    },
    '1液MレタンHG': {
      makers: ['カンペ'],
      defaultUnit: '缶',
      options: { gloss: [], color: ['赤さび', '黄', '25-92B'], size: ['3kg', '15kg'], unit: ['缶'] },
      latest: { maker: 'カンペ', gloss: '', color: '赤さび', size: '3kg', unit: '缶', detail: '' }
    }
  },
  rankedUsers: ['㈲アベル', 'ケイスタイル㈱', '中澤塗装㈱', '川村塗装', '在庫'],
  customerOrders: [
    {
      userName: '㈲アベル',
      furigana: 'あべる',
      contactPerson: '根岸',
      phone: '090-2524-8332',
      siteName: 'サンドラッグ行徳店',
      siteAddress: '〒272-0133 千葉県市川市行徳駅前2丁目11−2',
      destination: '現場直送',
      deliveryRequest: ''
    },
    {
      userName: 'ケイスタイル㈱',
      furigana: 'けいすたいる',
      contactPerson: '主任',
      phone: '090-7171-5960',
      siteName: '羽生城沼住宅',
      siteAddress: '〒348-0052 埼玉県羽生市東7丁目15−8 県-78-1',
      destination: '現場',
      deliveryRequest: ''
    },
    {
      userName: 'ケイスタイル㈱',
      furigana: 'けいすたいる',
      contactPerson: '',
      phone: '090-3346-3470',
      siteName: '早稲田住宅',
      siteAddress: '〒367-0030 埼玉県本庄市早稲田の杜5丁目6−17',
      destination: '貴社',
      deliveryRequest: ''
    },
    {
      userName: '中澤塗装㈱',
      furigana: 'なかざわとそう',
      contactPerson: '',
      phone: '049-573-1234',
      siteName: 'いろりの友特別老人ホーム',
      siteAddress: '',
      destination: '貴社',
      deliveryRequest: ''
    },
    {
      userName: '川村塗装',
      furigana: 'かわむらとそう',
      contactPerson: '',
      phone: '',
      siteName: '',
      siteAddress: '',
      destination: '貴社',
      deliveryRequest: ''
    },
    {
      userName: '在庫',
      furigana: 'ざいこ',
      contactPerson: '',
      phone: '',
      siteName: '',
      siteAddress: '',
      destination: '貴社',
      deliveryRequest: ''
    }
  ],
  contactsByUser: {
    '㈲アベル': ['根岸'],
    'ケイスタイル㈱': ['主任', ''],
    '中澤塗装㈱': [''],
    '川村塗装': [''],
    '在庫': ['']
  },
  furiganaByUser: {
    '㈲アベル': ['あべる'],
    'ケイスタイル㈱': ['けいすたいる'],
    '中澤塗装㈱': ['なかざわとそう'],
    '川村塗装': ['かわむらとそう'],
    '在庫': ['ざいこ']
  }
};

let catalogState = {
  makers: [...FALLBACK_DATA.makers],
  issuers: [...FALLBACK_DATA.issuers],
  deliveryRequests: [...FALLBACK_DATA.deliveryRequests],
  orderSources: [...FALLBACK_DATA.orderSources],
  productsByMaker: { ...FALLBACK_DATA.productsByMaker },
  historyByProduct: { ...FALLBACK_DATA.historyByProduct },
  rankedUsers: [...FALLBACK_DATA.rankedUsers],
  customerOrders: [...FALLBACK_DATA.customerOrders],
  contactsByUser: { ...FALLBACK_DATA.contactsByUser },
  furiganaByUser: { ...FALLBACK_DATA.furiganaByUser }
};

let catalogState = {
  makers: [...FALLBACK_DATA.makers],
  issuers: [...FALLBACK_DATA.issuers],
  deliveryRequests: [...FALLBACK_DATA.deliveryRequests],
  orderSources: [...FALLBACK_DATA.orderSources],
  productsByMaker: { ...FALLBACK_DATA.productsByMaker },
  historyByProduct: { ...FALLBACK_DATA.historyByProduct },
  rankedUsers: [...FALLBACK_DATA.rankedUsers],
  customerOrders: [...FALLBACK_DATA.customerOrders],
  contactsByUser: { ...FALLBACK_DATA.contactsByUser },
  furiganaByUser: { ...FALLBACK_DATA.furiganaByUser }
};
