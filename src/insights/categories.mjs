// The three report categories of /insights/ (Market Insights, 「市場レポート」).
// A category hub exists at /insights/{slug}/ in all five languages under the same slug.
export const CATS = [
  {
    slug: 'stats',
    ctaSlug: 'used-cars-machinery',
    label: {
      ja: '月次統計レポート',
      en: 'Monthly Export Statistics',
      zh: '月度出口统计',
      ko: '월간 수출 통계',
      ru: 'Ежемесячная статистика экспорта',
    },
    desc: {
      ja: '財務省貿易統計から、中古車・建設機械・自動車部品の輸出を月次・年次で読み解きます。台数・金額・単価と仕向地別の内訳を整理します。',
      en: 'Monthly and annual reading of used car, construction machinery and auto parts exports from Japan’s trade statistics: volumes, values, unit prices and destinations.',
      zh: '基于财务省贸易统计，按月度与年度解读二手车、工程机械及汽车零部件的出口：数量、金额、单价与目的地。',
      ko: '재무성 무역통계로 중고차·건설기계·자동차부품 수출을 월·연 단위로 읽습니다. 대수·금액·단가와 목적지별 내역을 정리합니다.',
      ru: 'Ежемесячный и годовой разбор экспорта подержанных автомобилей, спецтехники и автозапчастей по торговой статистике Японии: объёмы, стоимость, цена за единицу и направления.',
    },
    intro: {
      ja: '財務省「貿易統計」をはじめとする一次統計をもとに、日本からの中古車（HS 8702／8703／8704）・建設機械（8429）・自動車部品（8708など）の輸出台数・金額・単価を月次でまとめます。仕向地別の内訳、前年比、速報と確報の違いまで、輸出事業者と荷主が実務で使える形に整理しています。',
      en: 'Based on primary statistics such as Japan’s Ministry of Finance trade statistics, we summarise monthly export volumes, values and unit prices for used cars (HS 8702/8703/8704), construction machinery (8429) and auto parts (8708 etc.). Destination breakdowns, year-on-year changes and the difference between preliminary and final figures are set out so exporters and shippers can use them in practice.',
      zh: '以日本财务省《贸易统计》等一次统计为基础，按月整理二手车（HS 8702／8703／8704）、工程机械（8429）与汽车零部件（8708等）的出口数量、金额与单价。按目的地分项、同比变化以及速报与确报的差异，都整理成出口商与货主可直接使用的形式。',
      ko: '재무성 「무역통계」를 비롯한 1차 통계를 바탕으로 일본산 중고차(HS 8702／8703／8704)·건설기계(8429)·자동차부품(8708 등)의 수출 대수·금액·단가를 월간으로 정리합니다. 목적지별 내역, 전년 대비, 속보와 확정치의 차이까지 수출사업자와 화주가 실무에 쓸 수 있는 형태로 풀어냅니다.',
      ru: 'На основе первичной статистики, прежде всего торговой статистики Минфина Японии, мы ежемесячно сводим объёмы, стоимость и цену за единицу экспорта подержанных автомобилей (HS 8702/8703/8704), спецтехники (8429) и автозапчастей (8708 и др.). Разбивка по направлениям, изменение год к году и разница между предварительными и окончательными данными изложены так, чтобы экспортёры и грузоотправители могли использовать их в работе.',
    },
  },
  {
    slug: 'cis-logistics',
    ctaSlug: 'central-asia-truck-vs-rail',
    label: {
      ja: 'CIS・中央アジア物流動向',
      en: 'CIS & Central Asia Logistics',
      zh: '独联体·中亚物流动态',
      ko: 'CIS·중앙아 물류 동향',
      ru: 'Логистика СНГ и Центральной Азии',
    },
    desc: {
      ja: 'ロシア・中央アジアの鉄道とトラック、通関、国境、港の状況を読み解きます。相場データは Logisight Japan、その背景の解説がここです。',
      en: 'Rail and truck routes, customs, borders and ports for Russia and Central Asia. Daily market data is on Logisight Japan; the analysis behind it is here.',
      zh: '解读俄罗斯与中亚的铁路、卡车、通关、边境与港口形势。每日行情数据见 Logisight Japan，背景解读在这里。',
      ko: '러시아·중앙아시아의 철도·트럭·통관·국경·항만 상황을 읽습니다. 일일 시황 데이터는 Logisight Japan, 그 배경 해설은 이곳입니다.',
      ru: 'Железная дорога и автотранспорт, таможня, границы и порты России и Центральной Азии. Ежедневные рыночные данные — на Logisight Japan, их разбор — здесь.',
    },
    intro: {
      ja: '中央アジア5カ国とロシア向けの物流を、鉄道（TCR）とトラック、通関（EAEU規則・車齢制限）、国境の滞留、港の混雑から読み解きます。毎日更新の相場データは Logisight Japan、その背景を編集部が解説します。',
      en: 'We read logistics to the five Central Asian countries and Russia through rail (TCR) and truck, customs (EAEU rules, vehicle age limits), border waiting and port congestion. Daily market data is updated on Logisight Japan; here our editors explain what sits behind it.',
      zh: '从铁路（TCR）与卡车、通关（EAEU规则·车龄限制）、边境滞留、港口拥堵等角度，解读发往中亚五国与俄罗斯的物流。每日更新的行情数据见 Logisight Japan，背景解读由编辑部提供。',
      ko: '중앙아시아 5개국과 러시아향 물류를 철도(TCR)·트럭, 통관(EAEU 규정·차령 제한), 국경 대기, 항만 혼잡으로 읽습니다. 매일 갱신되는 시황 데이터는 Logisight Japan, 그 배경 해설은 편집부가 맡습니다.',
      ru: 'Логистику в пять стран Центральной Азии и Россию разбираем через железную дорогу (TCR) и автотранспорт, таможню (правила ЕАЭС, ограничения по возрасту автомобилей), ожидание на границах и загруженность портов. Ежедневные рыночные данные обновляются на Logisight Japan, а редакция объясняет, что за ними стоит.',
    },
  },
  {
    slug: 'practice',
    ctaSlug: 'small-lot',
    label: {
      ja: '輸出実務・ルート分析',
      en: 'Export Practice & Route Analysis',
      zh: '出口实务·线路分析',
      ko: '수출 실무·루트 분석',
      ru: 'Практика экспорта и маршруты',
    },
    desc: {
      ja: 'コンテナ不足時の迂回、小口貨物の損益分岐、RoRo、バンニング、通関書類など、輸出の実務とルート選びを条件・比率・判断基準で整理します。',
      en: 'Detours when 40ft containers are short, LCL vs FCL break-even, RoRo, vanning and customs paperwork — export practice and route choices set out by conditions and criteria.',
      zh: '40尺集装箱短缺时的绕行、拼箱与整箱的盈亏平衡、RoRo、装箱与报关单证等出口实务与线路选择，按条件、比例与判断标准整理。',
      ko: '40ft 컨테이너 부족 시 우회, 소량화물 손익분기, RoRo·바닝·통관 서류 등 수출 실무와 루트 선택을 조건·비율·판단 기준으로 정리합니다.',
      ru: 'Обходные маршруты при нехватке 40ft-контейнеров, точка безубыточности LCL и FCL, RoRo, загрузка и таможенные документы — практика экспорта и выбор маршрута по условиям, пропорциям и критериям.',
    },
    intro: {
      ja: '40フィートコンテナの不足時に検討する迂回ルート、小口貨物（LCL）とコンテナ1本（FCL）の損益分岐、RoRo・通関・バンニングの実務まで、輸出の現場で判断に迷う論点を条件と比較表で整理します。運賃の金額は公開せず、条件・比率・考え方でお伝えします。',
      en: 'From detours to consider when 40ft containers are short to the LCL vs FCL break-even and the practice of RoRo, customs and vanning, we set out the points exporters hesitate over, with conditions and comparison tables. Freight amounts are not published; we explain the conditions, ratios and how to judge.',
      zh: '从40尺集装箱短缺时考虑绕行的线路，到拼箱（LCL）与整箱（FCL）的盈亏平衡，以及RoRo、通关、装箱实务，把出口现场难以判断的要点按条件与对比表整理。不公开运价金额，而是说明条件、比例与思路。',
      ko: '40피트 컨테이너 부족 시 검토하는 우회 루트, 소량화물(LCL)과 컨테이너 1본(FCL)의 손익분기, RoRo·통관·바닝 실무까지 수출 현장에서 판단이 갈리는 논점을 조건과 비교표로 정리합니다. 운임 금액은 공개하지 않고 조건·비율·판단 기준으로 설명합니다.',
      ru: 'От обходных маршрутов при нехватке 40-футовых контейнеров до точки безубыточности LCL и FCL, практики RoRo, таможни и загрузки — спорные вопросы экспорта разобраны через условия и сравнительные таблицы. Ставки не публикуются: мы объясняем условия, пропорции и логику выбора.',
    },
  },
];

export const CAT_BY_SLUG = Object.fromEntries(CATS.map(c => [c.slug, c]));
