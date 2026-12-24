import {
  GLOBAL_COUNTRIES,
  type GlobalCountryCode,
  type GlobalLocaleCode,
} from './globalCountries';
import type {ProductivityToolSlug} from './productivityMeta';

export interface ProdToolLocaleCopy {
  name: string;
  shortDesc: string;
  seoTitle: string;
  seoDescription: string;
  howToSteps: [string, string, string];
  faqs: Array<{q: string; a: string}>;
}

export interface ProductivityStrings {
  suiteLabel: string;
  hubTitle: string;
  hubSubtitle: string;
  backToHub: string;
  existingWorkToolsTitle: string;
  existingWorkToolsDesc: string;
  openTool: string;
  favoriteAdd: string;
  favoriteRemove: string;
  localOnlyTitle: string;
  localOnlyDesc: string;
  storageQuotaError: string;
  storageUnavailableError: string;
  storageRecoveredNotice: string;
  dataPanelTitle: string;
  dataPanelDesc: string;
  exportBackup: string;
  importBackup: string;
  clearAllData: string;
  clearAllConfirm: string;
  clearAllCancel: string;
  clearAllDone: string;
  backupImported: string;
  backupInvalidError: string;
  howToTitle: string;
  faqTitle: string;
  relatedTitle: string;
  common: {
    add: string;
    save: string;
    cancel: string;
    edit: string;
    delete: string;
    confirmDelete: string;
    searchPlaceholder: string;
    all: string;
    print: string;
    exportCsv: string;
    none: string;
    daily: string;
    weekly: string;
    monthly: string;
    today: string;
    prev: string;
    next: string;
    notes: string;
    category: string;
    date: string;
    title: string;
    description: string;
    noResults: string;
    close: string;
  };
  tools: Record<ProductivityToolSlug, ProdToolLocaleCopy>;
  hubSummaries: {
    todoSummary: string;
    todoDueAlert: string;
    calendarToday: string;
    ledgerMonthBalance: string;
    habitsToday: string;
    goalsActive: string;
    focusToday: string;
    emptyState: string;
  };
  todo: {
    newTask: string;
    editTask: string;
    titlePlaceholder: string;
    descPlaceholder: string;
    priority: string;
    priorityHigh: string;
    priorityMedium: string;
    priorityLow: string;
    dueDate: string;
    status: string;
    statusTodo: string;
    statusInProgress: string;
    statusDone: string;
    recurrence: string;
    overdue: string;
    dueSoon: string;
    completionRate: string;
    filterStatus: string;
    filterCategory: string;
    filterDate: string;
    dateAll: string;
    dateOverdue: string;
    dateToday: string;
    dateUpcoming: string;
    addCategoryPlaceholder: string;
    addCategoryBtn: string;
    kanbanHint: string;
    moveTo: string;
    emptyColumn: string;
    emptyAll: string;
    recurringCreatedHint: string;
    csvHeaders: string[];
  };
  calendar: {
    newEvent: string;
    editEvent: string;
    viewMonth: string;
    viewWeek: string;
    viewDay: string;
    titlePlaceholder: string;
    categoryPlaceholder: string;
    startTime: string;
    endTime: string;
    timeOrderError: string;
    color: string;
    recurrence: string;
    filterCategory: string;
    noEventsDay: string;
    noEventsMatch: string;
    weekDaysShort: [string, string, string, string, string, string, string];
    printTitle: string;
    moreEvents: string;
    colors: {
      blue: string;
      teal: string;
      purple: string;
      orange: string;
      rose: string;
      slate: string;
    };
  };
  ledger: {
    newEntry: string;
    editEntry: string;
    income: string;
    expense: string;
    balance: string;
    amount: string;
    amountPlaceholder: string;
    invalidAmount: string;
    paymentMethod: string;
    memo: string;
    memoPlaceholder: string;
    budgetTitle: string;
    budgetUnset: string;
    budgetSetPlaceholder: string;
    budgetSave: string;
    budgetOverrun: string;
    budgetRemaining: string;
    budgetUsed: string;
    momTitle: string;
    momExpenseDiff: string;
    momNoPrev: string;
    categoryBreakdown: string;
    noExpensesMonth: string;
    manageCategories: string;
    newCategoryPlaceholder: string;
    addCategory: string;
    deleteCategoryHint: string;
    entriesTitle: string;
    noEntriesMonth: string;
    paymentCard: string;
    paymentCash: string;
    paymentTransfer: string;
    paymentOther: string;
    printTitle: string;
    defaultCategories: Record<string, string>;
    csvHeaders: string[];
  };
  habits: {
    tabHabits: string;
    tabGoals: string;
    newHabit: string;
    editHabit: string;
    habitTitlePlaceholder: string;
    habitDescPlaceholder: string;
    frequency: string;
    freqDaily: string;
    freqWeekdays: string;
    selectDaysError: string;
    checkToday: string;
    checkedToday: string;
    notScheduledToday: string;
    streakLabel: string;
    daysUnit: string;
    weekRate: string;
    monthRate: string;
    totalRate: string;
    emptyHabits: string;
    newGoal: string;
    editGoal: string;
    goalTitlePlaceholder: string;
    goalDescPlaceholder: string;
    targetDate: string;
    progress: string;
    markComplete: string;
    reopenGoal: string;
    activeGoals: string;
    completedGoals: string;
    emptyActiveGoals: string;
    emptyCompletedGoals: string;
    weekDaysShort: [string, string, string, string, string, string, string];
  };
  focus: {
    modeFocus: string;
    modeShortBreak: string;
    modeLongBreak: string;
    start: string;
    pause: string;
    resume: string;
    reset: string;
    skip: string;
    sessionLabelPlaceholder: string;
    cycleLabel: string;
    todayMinutes: string;
    todaySessions: string;
    minutesUnit: string;
    sessionsUnit: string;
    settingsTitle: string;
    focusDuration: string;
    shortBreakDuration: string;
    longBreakDuration: string;
    sessionsBeforeLong: string;
    soundLabel: string;
    notifyLabel: string;
    notifyEnableBtn: string;
    notifyDisableBtn: string;
    notifyUnsupported: string;
    notifyDenied: string;
    notifyGranted: string;
    notifyCompleteTitle: string;
    notifyFocusDoneBody: string;
    notifyBreakDoneBody: string;
    historyTitle: string;
    clearHistory: string;
    clearHistoryConfirm: string;
    emptyHistory: string;
    unlabeledSession: string;
    driftSafeNote: string;
  };
}

export function getCurrencyForLocale(locale: GlobalLocaleCode): {
  code: string;
  decimals: number;
  intlLocale: string;
} {
  const entry = Object.values(GLOBAL_COUNTRIES).find((c) =>
    c.supportedLocales.includes(locale)
  );
  const countryCode: GlobalCountryCode = entry ? entry.code : 'us';
  const cfg = GLOBAL_COUNTRIES[countryCode];
  return {
    code: cfg.currency.code,
    decimals: cfg.currency.decimals,
    intlLocale: locale,
  };
}

const KO_KR: ProductivityStrings = {
  suiteLabel: '개인·업무 생산성 작업실',
  hubTitle: '개인·업무 생산성 작업실',
  hubSubtitle:
    '할 일, 일정, 가계부, 습관·목표, 집중 타이머까지 매일 쓰는 생산성 도구를 별도 가입 없이 브라우저에서 바로 관리하세요.',
  backToHub: '생산성 작업실',
  existingWorkToolsTitle: '함께 쓰는 기존 업무 도구',
  existingWorkToolsDesc:
    '문서 서식과 엑셀 실무 도구도 생산성 흐름에 맞춰 바로 이동할 수 있습니다.',
  openTool: '열기',
  favoriteAdd: '즐겨찾기 추가',
  favoriteRemove: '즐겨찾기 해제',
  localOnlyTitle: '브라우저 로컬 저장 안내',
  localOnlyDesc:
    '입력한 모든 데이터는 현재 브라우저의 localStorage에만 저장되며 서버로 전송되지 않습니다. 기기 간 자동 동기화는 지원하지 않으므로 정기적으로 JSON 백업을 권장합니다.',
  storageQuotaError:
    '브라우저 저장 공간이 부족해 변경사항을 저장하지 못했습니다. JSON 백업 후 불필요한 항목을 정리해 주세요.',
  storageUnavailableError:
    '브라우저 저장소(localStorage)를 사용할 수 없습니다. 시크릿 모드나 보안 설정을 확인해 주세요.',
  storageRecoveredNotice:
    '손상된 기존 저장 데이터를 감지하여 초기 상태로 안전하게 복구했습니다.',
  dataPanelTitle: '데이터 백업 및 복원',
  dataPanelDesc:
    '생산성 5개 도구 데이터를 하나의 JSON 파일로 백업하거나 복원할 수 있습니다. (기존 계산기·즐겨찾기 데이터에는 영향을 주지 않습니다.)',
  exportBackup: 'JSON 백업 다운로드',
  importBackup: 'JSON 백업 복원',
  clearAllData: '생산성 데이터 초기화',
  clearAllConfirm: '정말 5개 생산성 도구의 모든 저장 데이터를 삭제할까요?',
  clearAllCancel: '취소',
  clearAllDone: '생산성 5개 도구 데이터가 초기화되었습니다.',
  backupImported: '백업 복원 완료',
  backupInvalidError: '올바른 인포킷 생산성 백업 JSON 파일이 아닙니다.',
  howToTitle: '사용 방법',
  faqTitle: '자주 묻는 질문',
  relatedTitle: '함께 쓰면 좋은 도구',
  common: {
    add: '추가',
    save: '저장',
    cancel: '취소',
    edit: '수정',
    delete: '삭제',
    confirmDelete: '삭제 확인',
    searchPlaceholder: '검색어 입력...',
    all: '전체',
    print: '인쇄 / PDF 저장',
    exportCsv: 'CSV 내보내기',
    none: '반복 없음',
    daily: '매일',
    weekly: '매주',
    monthly: '매월',
    today: '오늘',
    prev: '이전',
    next: '다음',
    notes: '메모',
    category: '분류',
    date: '날짜',
    title: '제목',
    description: '설명',
    noResults: '조건에 맞는 항목이 없습니다.',
    close: '닫기',
  },
  tools: {
    todo: {
      name: '할 일·업무 관리',
      shortDesc: '우선순위·마감일·반복 업무와 드래그 앤 드롭 칸반 보드를 지원하는 투두 관리 도구입니다.',
      seoTitle: '할 일·업무 관리(칸반 보드) - 무료 온라인 투두리스트 | 인포킷',
      seoDescription:
        '회원가입 없이 브라우저에서 바로 쓰는 할 일 관리 도구. 우선순위, 마감일 경고, 반복 업무, 드래그 앤 드롭 칸반, CSV 내보내기를 지원합니다.',
      howToSteps: [
        '제목, 분류, 우선순위, 마감일, 반복 주기를 입력해 할 일을 추가하세요.',
        '칸반 보드에서 카드를 끌어 상태를 변경하거나 각 카드의 상태 선택 메뉴를 이용하세요.',
        '마감 임박·지연 필터와 CSV 내보내기로 업무 진행 현황을 손쉽게 정리하세요.',
      ],
      faqs: [
        {
          q: '반복 업무를 완료하면 어떻게 되나요?',
          a: '매일·매주·매월 반복이 설정된 항목을 완료 처리하면 다음 주기 날짜의 새 할 일이 자동으로 추가됩니다.',
        },
        {
          q: '입력한 업무 목록은 다른 기기에서도 보이나요?',
          a: '아니요. 개인정보 보호를 위해 현재 브라우저에만 저장됩니다. 기기를 옮길 때는 JSON 백업·복원을 이용해 주세요.',
        },
      ],
    },
    calendar: {
      name: '일정·주간 계획표',
      shortDesc: '월간·주간 시간표·일간 보기와 반복 일정, A4 인쇄 및 PDF 저장을 지원합니다.',
      seoTitle: '일정·주간 계획표 - 월간/주간/일간 온라인 캘린더 | 인포킷',
      seoDescription:
        '브라우저에 안전하게 저장되는 무료 일정 관리 및 주간 계획표. 시간대별 주간 보드, 반복 일정, 색상 분류, A4 인쇄/PDF 저장을 제공합니다.',
      howToSteps: [
        '월간·주간·일간 보기 탭을 전환하며 원하는 일정 흐름을 확인하세요.',
        '새 일정 추가에서 시작·종료 시간, 색상, 반복 주기를 지정해 저장하세요.',
        '인쇄 / PDF 저장 버튼으로 깔끔한 A4 계획표를 출력하거나 PDF로 보관하세요.',
      ],
      faqs: [
        {
          q: '주간 시간표는 몇 시부터 몇 시까지 표시되나요?',
          a: '오전 6시부터 오후 10시까지 시간대별로 정리되며, 등록된 반복 일정도 자동으로 펼쳐져 표시됩니다.',
        },
        {
          q: 'PDF로 저장하는 방법은 무엇인가요?',
          a: '상단의 인쇄 / PDF 저장 버튼을 누른 뒤 브라우저 인쇄 대화상자에서 대상을 PDF로 저장으로 선택하면 됩니다.',
        },
      ],
    },
    ledger: {
      name: '가계부·수입 지출 관리',
      shortDesc: '정확한 정수 금액 계산, 월별 예산 초과 경고, 분류별 통계, 전월 비교 및 CSV·인쇄를 지원합니다.',
      seoTitle: '가계부·수입 지출 관리 - 예산/통계/CSV 무료 온라인 가계부 | 인포킷',
      seoDescription:
        '브라우저 로컬 저장 무료 가계부. 수입·지출 기록, 사용자 분류 관리, 월 예산 초과 경고, 카테고리별 지출 통계, 전월 대비 비교, CSV 내보내기를 지원합니다.',
      howToSteps: [
        '수입 또는 지출을 선택하고 날짜, 금액, 분류, 결제수단, 메모를 입력해 저장하세요.',
        '월 예산 금액을 설정하면 사용률과 초과 여부를 즉시 확인할 수 있습니다.',
        '분류별 지출 막대와 전월 대비 증감을 확인하고 CSV 또는 A4 PDF로 보관하세요.',
      ],
      faqs: [
        {
          q: '금액 계산에서 소수점 오차가 생기지 않나요?',
          a: '모든 금액을 원화 등 통화의 최소 정수 단위로 저장·합산하여 부동소수점 오차 없이 정확하게 계산합니다.',
        },
        {
          q: '기본 분류 외에 직접 카테고리를 만들 수 있나요?',
          a: '네. 분류 관리 영역에서 수입·지출별 사용자 분류를 자유롭게 추가, 수정, 삭제할 수 있습니다.',
        },
      ],
    },
    habits: {
      name: '습관·목표 관리',
      shortDesc: '매일·요일별 습관 체크인, 월간 달력 격자, 연속 달성일(스트릭)과 목표 진행률을 관리합니다.',
      seoTitle: '습관·목표 관리 - 무료 습관 트래커 및 연속 달성 달력 | 인포킷',
      seoDescription:
        '매일 또는 원하는 요일의 습관을 체크하고 월간 달성 달력, 연속 달성일, 주간·월간 달성률, 진행 중/완료 목표를 한곳에서 관리하세요.',
      howToSteps: [
        '습관 제목과 주기(매일 또는 특정 요일)를 설정해 추가하세요.',
        '오늘 체크 버튼이나 월간 달력의 각 날짜 셀을 눌러 완료 여부를 기록하세요.',
        '목표 관리 탭에서 목표별 진행률 슬라이더를 업데이트하고 완료 목표를 분리 관리하세요.',
      ],
      faqs: [
        {
          q: '연속 달성일(스트릭)은 어떻게 계산되나요?',
          a: '설정한 주기(매일 또는 지정 요일) 기준으로 끊김 없이 체크한 일수를 계산하며, 오늘은 아직 체크하지 않아도 어제까지의 연속 기록을 유지해 보여줍니다.',
        },
        {
          q: '목표를 100%로 올리면 어떻게 되나요?',
          a: '진행 중 목록에서 완료된 목표 목록으로 자동 이동하며 언제든 다시 진행 중으로 돌릴 수 있습니다.',
        },
      ],
    },
    focus: {
      name: '집중력·시간 관리',
      shortDesc: '타임스탬프 기반 뽀모도로 타이머, 휴식 주기 설정, 오늘 집중 기록과 선택형 알림을 제공합니다.',
      seoTitle: '집중력·시간 관리 - 정확한 뽀모도로 타이머 | 인포킷',
      seoDescription:
        '탭 전환이나 화면 잠금에도 시간이 밀리지 않는 타임스탬프 기반 뽀모도로 집중 타이머. 사용자 설정 시간, 세션 기록, 선택형 알림음을 지원합니다.',
      howToSteps: [
        '집중·짧은 휴식·긴 휴식 시간과 반복 주기를 필요에 맞게 설정하세요.',
        '할 일 이름(선택)을 적고 시작 버튼을 눌러 세션을 진행하세요.',
        '알림이 필요하면 브라우저 알림 허용 버튼을 눌러 직접 권한을 켤 수 있습니다.',
      ],
      faqs: [
        {
          q: '다른 탭을 보거나 화면이 잠기면 타이머가 느려지나요?',
          a: '아니요. 단순 카운트다운 대신 종료 시각(타임스탬프)을 기준으로 남은 시간을 계산하므로 탭 전환이나 새로고침에도 정확합니다.',
        },
        {
          q: '알림 권한을 거부하면 어떻게 되나요?',
          a: '브라우저 알림만 비활성화되며 타이머, 완료 기록, 선택형 효과음은 정상적으로 사용할 수 있습니다.',
        },
      ],
    },
  },
  hubSummaries: {
    todoSummary: '{done}/{total} 완료',
    todoDueAlert: '마감 임박·지연 {count}건',
    calendarToday: '오늘 일정 {count}건',
    ledgerMonthBalance: '이번 달 잔액 {balance}',
    habitsToday: '오늘 체크 {done}/{total}',
    goalsActive: '진행 목표 {count}개',
    focusToday: '오늘 {minutes}분 ({count}세션)',
    emptyState: '아직 저장된 기록이 없습니다.',
  },
  todo: {
    newTask: '새 할 일 추가',
    editTask: '할 일 수정',
    titlePlaceholder: '예: 주간 보고서 초안 작성',
    descPlaceholder: '세부 메모 또는 체크할 내용',
    priority: '우선순위',
    priorityHigh: '높음',
    priorityMedium: '보통',
    priorityLow: '낮음',
    dueDate: '마감일',
    status: '상태',
    statusTodo: '할 일',
    statusInProgress: '진행 중',
    statusDone: '완료',
    recurrence: '반복',
    overdue: '기한 지남',
    dueSoon: '마감 임박',
    completionRate: '완료율',
    filterStatus: '상태 필터',
    filterCategory: '분류 필터',
    filterDate: '마감 필터',
    dateAll: '전체 날짜',
    dateOverdue: '지연됨',
    dateToday: '오늘 마감',
    dateUpcoming: '2일 이내',
    addCategoryPlaceholder: '새 분류명',
    addCategoryBtn: '분류 추가',
    kanbanHint: '카드를 드래그해 열을 이동하거나 각 카드의 상태 메뉴를 선택하세요.',
    moveTo: '상태 변경',
    emptyColumn: '항목 없음',
    emptyAll: '등록된 할 일이 없습니다. 위에서 새 할 일을 추가해 보세요.',
    recurringCreatedHint: '반복 업무가 다음 주기 날짜로 자동 생성되었습니다.',
    csvHeaders: ['제목', '설명', '분류', '우선순위', '상태', '마감일', '반복'],
  },
  calendar: {
    newEvent: '새 일정 추가',
    editEvent: '일정 수정',
    viewMonth: '월간',
    viewWeek: '주간',
    viewDay: '일간',
    titlePlaceholder: '예: 팀 주간 회의',
    categoryPlaceholder: '예: 업무',
    startTime: '시작 시간',
    endTime: '종료 시간',
    timeOrderError: '종료 시간은 시작 시간보다 늦어야 합니다.',
    color: '색상',
    recurrence: '반복',
    filterCategory: '분류 필터',
    noEventsDay: '선택한 날짜에 등록된 일정이 없습니다.',
    noEventsMatch: '검색 조건에 맞는 일정이 없습니다.',
    weekDaysShort: ['일', '월', '화', '수', '목', '금', '토'],
    printTitle: '일정·주간 계획표',
    moreEvents: '+{count}건 더',
    colors: {
      blue: '블루',
      teal: '틸',
      purple: '퍼플',
      orange: '오렌지',
      rose: '로즈',
      slate: '슬레이트',
    },
  },
  ledger: {
    newEntry: '내역 추가',
    editEntry: '내역 수정',
    income: '수입',
    expense: '지출',
    balance: '잔액',
    amount: '금액',
    amountPlaceholder: '예: 15000',
    invalidAmount: '0 이상의 올바른 금액을 입력해 주세요.',
    paymentMethod: '결제수단',
    memo: '메모',
    memoPlaceholder: '상세 내용(선택)',
    budgetTitle: '이번 달 예산',
    budgetUnset: '설정된 예산이 없습니다.',
    budgetSetPlaceholder: '월 예산 금액',
    budgetSave: '예산 저장',
    budgetOverrun: '예산을 {amount} 초과했습니다.',
    budgetRemaining: '예산이 {amount} 남았습니다.',
    budgetUsed: '예산 사용률 {percent}%',
    momTitle: '전월 대비 지출',
    momExpenseDiff: '전월({prev}) 대비 {diff}',
    momNoPrev: '전월 지출 기록이 없습니다.',
    categoryBreakdown: '분류별 지출 현황',
    noExpensesMonth: '이번 달 지출 내역이 없습니다.',
    manageCategories: '분류 관리',
    newCategoryPlaceholder: '새 분류 이름',
    addCategory: '분류 추가',
    deleteCategoryHint: '사용자 정의 분류만 삭제할 수 있습니다.',
    entriesTitle: '월별 내역',
    noEntriesMonth: '이 달에 기록된 수입·지출 내역이 없습니다.',
    paymentCard: '카드',
    paymentCash: '현금',
    paymentTransfer: '계좌이체',
    paymentOther: '기타',
    printTitle: '가계부 월간 내역',
    defaultCategories: {
      'exp-food': '식비',
      'exp-transport': '교통',
      'exp-housing': '주거',
      'exp-telecom': '통신',
      'exp-education': '교육',
      'exp-medical': '의료',
      'exp-shopping': '쇼핑',
      'exp-other': '기타',
      'inc-salary': '급여',
      'inc-side': '부수입',
      'inc-other': '기타 수입',
    },
    csvHeaders: ['날짜', '구분', '금액', '분류', '결제수단', '메모'],
  },
  habits: {
    tabHabits: '습관 관리',
    tabGoals: '목표 관리',
    newHabit: '새 습관 추가',
    editHabit: '습관 수정',
    habitTitlePlaceholder: '예: 물 1.5L 마시기',
    habitDescPlaceholder: '실천 기준 또는 연결 목표(선택)',
    frequency: '실천 주기',
    freqDaily: '매일',
    freqWeekdays: '요일 지정',
    selectDaysError: '최소 1개 이상의 요일을 선택해 주세요.',
    checkToday: '오늘 체크',
    checkedToday: '오늘 완료',
    notScheduledToday: '오늘 쉬는 날',
    streakLabel: '연속 달성',
    daysUnit: '일',
    weekRate: '최근 7일',
    monthRate: '이번 달',
    totalRate: '누적',
    emptyHabits: '등록된 습관이 없습니다. 첫 습관을 추가해 보세요.',
    newGoal: '새 목표 추가',
    editGoal: '목표 수정',
    goalTitlePlaceholder: '예: 자격증 필기 합격',
    goalDescPlaceholder: '세부 마일스톤이나 계획(선택)',
    targetDate: '목표일',
    progress: '진행률',
    markComplete: '완료 처리',
    reopenGoal: '다시 진행',
    activeGoals: '진행 중인 목표',
    completedGoals: '완료된 목표',
    emptyActiveGoals: '진행 중인 목표가 없습니다.',
    emptyCompletedGoals: '완료된 목표가 아직 없습니다.',
    weekDaysShort: ['일', '월', '화', '수', '목', '금', '토'],
  },
  focus: {
    modeFocus: '집중',
    modeShortBreak: '짧은 휴식',
    modeLongBreak: '긴 휴식',
    start: '시작',
    pause: '일시정지',
    resume: '계속하기',
    reset: '초기화',
    skip: '다음 단계로',
    sessionLabelPlaceholder: '지금 집중할 작업(선택)',
    cycleLabel: '완료 사이클',
    todayMinutes: '오늘 집중 시간',
    todaySessions: '오늘 완료 세션',
    minutesUnit: '분',
    sessionsUnit: '회',
    settingsTitle: '타이머 설정',
    focusDuration: '집중 시간(분)',
    shortBreakDuration: '짧은 휴식(분)',
    longBreakDuration: '긴 휴식(분)',
    sessionsBeforeLong: '긴 휴식 전 세션 수',
    soundLabel: '완료 알림음',
    notifyLabel: '브라우저 알림',
    notifyEnableBtn: '알림 권한 요청',
    notifyDisableBtn: '알림 끄기',
    notifyUnsupported: '이 브라우저는 웹 알림 API를 지원하지 않습니다.',
    notifyDenied: '브라우저 알림 권한이 차단되어 있습니다. 주소창 사이트 설정에서 허용하거나 알림음만 사용하세요.',
    notifyGranted: '브라우저 알림이 활성화되었습니다.',
    notifyCompleteTitle: '인포킷 집중 타이머',
    notifyFocusDoneBody: '집중 세션이 완료되었습니다. 잠시 휴식하세요.',
    notifyBreakDoneBody: '휴식이 끝났습니다. 다음 집중을 시작할 수 있습니다.',
    historyTitle: '최근 집중 기록',
    clearHistory: '기록 삭제',
    clearHistoryConfirm: '저장된 집중 기록을 모두 삭제할까요?',
    emptyHistory: '아직 완료된 집중 세션이 없습니다.',
    unlabeledSession: '집중 세션',
    driftSafeNote: '타임스탬프 기준으로 계산되어 탭 전환·새로고침 후에도 시간이 정확히 유지됩니다.',
  },
};

function makeEnglish(opts: {
  localeLabel?: string;
  ledgerTitle: string;
  ledgerSeo: string;
  todoPlaceholder: string;
  calendarName: string;
}): ProductivityStrings {
  return {
    suiteLabel: 'Personal & Work Productivity',
    hubTitle: 'Productivity Suite',
    hubSubtitle:
      'Manage daily tasks, schedules, budgets, habits, goals, and focus sessions directly in your browser with no sign-up.',
    backToHub: 'Productivity Suite',
    existingWorkToolsTitle: 'Related Work Tools',
    existingWorkToolsDesc:
      'Jump straight into existing document and spreadsheet tools built for daily work.',
    openTool: 'Open',
    favoriteAdd: 'Add to favorites',
    favoriteRemove: 'Remove from favorites',
    localOnlyTitle: 'Browser-local storage',
    localOnlyDesc:
      'All entries are stored strictly in this browser via localStorage and never uploaded. Automatic cross-device sync is not supported, so please export a JSON backup regularly.',
    storageQuotaError:
      'Browser storage is full and your changes could not be saved. Export a JSON backup and remove unused items.',
    storageUnavailableError:
      'localStorage is unavailable in this browser session. Check privacy or private-browsing restrictions.',
    storageRecoveredNotice:
      'Corrupted saved data was detected and safely reset to a clean state.',
    dataPanelTitle: 'Backup & Restore',
    dataPanelDesc:
      'Export or restore all five productivity tools as a single JSON file without affecting calculators or existing saved preferences.',
    exportBackup: 'Download JSON backup',
    importBackup: 'Restore JSON backup',
    clearAllData: 'Clear productivity data',
    clearAllConfirm: 'Delete all saved data across the five productivity tools?',
    clearAllCancel: 'Cancel',
    clearAllDone: 'All productivity suite data has been cleared.',
    backupImported: 'Backup restored',
    backupInvalidError: 'This file is not a valid Infokit productivity backup JSON.',
    howToTitle: 'How to use',
    faqTitle: 'Frequently asked questions',
    relatedTitle: 'Related tools',
    common: {
      add: 'Add',
      save: 'Save',
      cancel: 'Cancel',
      edit: 'Edit',
      delete: 'Delete',
      confirmDelete: 'Confirm delete',
      searchPlaceholder: 'Search...',
      all: 'All',
      print: 'Print / Save PDF',
      exportCsv: 'Export CSV',
      none: 'No repeat',
      daily: 'Daily',
      weekly: 'Weekly',
      monthly: 'Monthly',
      today: 'Today',
      prev: 'Prev',
      next: 'Next',
      notes: 'Notes',
      category: 'Category',
      date: 'Date',
      title: 'Title',
      description: 'Description',
      noResults: 'No matching items found.',
      close: 'Close',
    },
    tools: {
      todo: {
        name: 'Tasks & Kanban Board',
        shortDesc: 'Track tasks with priorities, due dates, recurrence, drag-and-drop Kanban columns, and CSV export.',
        seoTitle: 'Online Task Manager & Kanban Board - Free | Infokit',
        seoDescription:
          'Browser-local task manager with priorities, overdue indicators, recurring tasks, drag-and-drop Kanban board, filters, and CSV export.',
        howToSteps: [
          'Enter a task title, category, priority, due date, and optional recurrence rule.',
          'Drag cards across Kanban columns or use each card status dropdown to update progress.',
          'Filter by due date or status and export a spreadsheet-safe CSV anytime.',
        ],
        faqs: [
          {
            q: 'What happens when a recurring task is completed?',
            a: 'Completing a daily, weekly, or monthly task automatically creates the next occurrence with the updated due date.',
          },
          {
            q: 'Does it sync across my devices?',
            a: 'No. Data stays strictly inside this browser. Use JSON backup and restore when moving between devices.',
          },
        ],
      },
      calendar: {
        name: opts.calendarName,
        shortDesc: 'Switch between month, hourly week, and day views with recurring events and A4 PDF printing.',
        seoTitle: `${opts.calendarName} - Monthly, Weekly & Daily Planner | Infokit`,
        seoDescription:
          'Free browser-local calendar and weekly planner with color-coded events, recurrence, category filters, and printable A4 PDF output.',
        howToSteps: [
          'Switch between Month, Week, and Day tabs to inspect your schedule.',
          'Add events with start/end times, color tags, and optional repeat rules.',
          'Click Print / Save PDF to print or save a clean A4 planner sheet.',
        ],
        faqs: [
          {
            q: 'Which hours appear in the weekly timetable?',
            a: 'The hourly grid covers 06:00 through 22:00 and automatically expands recurring events inside the visible range.',
          },
          {
            q: 'How do I save the planner as a PDF?',
            a: 'Press Print / Save PDF and pick Save as PDF as the destination in your browser print dialog.',
          },
        ],
      },
      ledger: {
        name: opts.ledgerTitle,
        shortDesc: 'Exact integer currency math, monthly budgets, category breakdowns, month-over-month stats, CSV & print.',
        seoTitle: `${opts.ledgerSeo} | Infokit`,
        seoDescription:
          'Free browser-local income and expense tracker with custom categories, budget overrun alerts, category stats, month-over-month comparison, and CSV export.',
        howToSteps: [
          'Choose income or expense, then enter date, amount, category, payment method, and memo.',
          'Set a monthly budget to monitor usage percentage and remaining balance.',
          'Review category bars and month-over-month spending, then export CSV or print A4.',
        ],
        faqs: [
          {
            q: 'Are currency totals free from rounding drift?',
            a: 'Yes. All values are stored and summed as exact integer minor units so floating-point errors never accumulate.',
          },
          {
            q: 'Can I create custom categories?',
            a: 'Yes. Open category management to add, rename, or remove custom income and expense categories.',
          },
        ],
      },
      habits: {
        name: 'Habits & Goals Tracker',
        shortDesc: 'Check in daily or on custom weekdays with monthly calendar grids, streaks, and goal progress tracking.',
        seoTitle: 'Habit & Goal Tracker - Streaks & Monthly Calendar | Infokit',
        seoDescription:
          'Track daily or weekday habits with interactive monthly check-in grids, streak counts, weekly/monthly rates, and active vs completed goals.',
        howToSteps: [
          'Add a habit and choose daily or specific weekdays.',
          'Toggle today or click calendar cells to log completed days.',
          'Switch to Goals to update progress sliders and separate completed goals.',
        ],
        faqs: [
          {
            q: 'How are streaks calculated?',
            a: 'Streaks count consecutive scheduled days completed. If today is still pending, your streak through yesterday remains visible.',
          },
          {
            q: 'What happens when a goal reaches 100%?',
            a: 'It automatically moves to Completed Goals and can be reopened anytime.',
          },
        ],
      },
      focus: {
        name: 'Focus & Pomodoro Timer',
        shortDesc: 'Timestamp-accurate Pomodoro timer with customizable cycles, session logs, and opt-in notifications.',
        seoTitle: 'Focus & Pomodoro Timer - Drift-Free Online Timer | Infokit',
        seoDescription:
          'Accurate timestamp-based Pomodoro focus timer that stays in sync across tab switches, reloads, and screen locks, with session logs and opt-in alerts.',
        howToSteps: [
          'Adjust focus, short break, long break, and cycle counts in settings.',
          'Optionally label the task and press Start to begin a session.',
          'Enable browser notifications explicitly if you want desktop completion alerts.',
        ],
        faqs: [
          {
            q: 'Does switching tabs slow down the timer?',
            a: 'No. Remaining time is always derived from a stored completion timestamp rather than tick counts.',
          },
          {
            q: 'What if notification permission is denied?',
            a: 'The timer, session history, and optional sound chime continue working normally without notifications.',
          },
        ],
      },
    },
    hubSummaries: {
      todoSummary: '{done}/{total} done',
      todoDueAlert: '{count} overdue or due soon',
      calendarToday: '{count} events today',
      ledgerMonthBalance: 'This month: {balance}',
      habitsToday: '{done}/{total} checked today',
      goalsActive: '{count} active goals',
      focusToday: '{minutes}m today ({count} sessions)',
      emptyState: 'No local records yet.',
    },
    todo: {
      newTask: 'New task',
      editTask: 'Edit task',
      titlePlaceholder: opts.todoPlaceholder,
      descPlaceholder: 'Optional notes or details',
      priority: 'Priority',
      priorityHigh: 'High',
      priorityMedium: 'Medium',
      priorityLow: 'Low',
      dueDate: 'Due date',
      status: 'Status',
      statusTodo: 'To do',
      statusInProgress: 'In progress',
      statusDone: 'Done',
      recurrence: 'Repeat',
      overdue: 'Overdue',
      dueSoon: 'Due soon',
      completionRate: 'Completion',
      filterStatus: 'Status filter',
      filterCategory: 'Category filter',
      filterDate: 'Due filter',
      dateAll: 'All dates',
      dateOverdue: 'Overdue',
      dateToday: 'Due today',
      dateUpcoming: 'Next 2 days',
      addCategoryPlaceholder: 'New category',
      addCategoryBtn: 'Add category',
      kanbanHint: 'Drag cards between columns or use each card status selector.',
      moveTo: 'Move to',
      emptyColumn: 'No tasks',
      emptyAll: 'No tasks yet. Add your first task above.',
      recurringCreatedHint: 'Next recurring task was automatically scheduled.',
      csvHeaders: ['Title', 'Description', 'Category', 'Priority', 'Status', 'Due Date', 'Repeat'],
    },
    calendar: {
      newEvent: 'New event',
      editEvent: 'Edit event',
      viewMonth: 'Month',
      viewWeek: 'Week',
      viewDay: 'Day',
      titlePlaceholder: 'e.g. Weekly team sync',
      categoryPlaceholder: 'e.g. Work',
      startTime: 'Start time',
      endTime: 'End time',
      timeOrderError: 'End time must be later than start time.',
      color: 'Color',
      recurrence: 'Repeat',
      filterCategory: 'Category filter',
      noEventsDay: 'No events scheduled for this day.',
      noEventsMatch: 'No events match your filter.',
      weekDaysShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      printTitle: opts.calendarName,
      moreEvents: '+{count} more',
      colors: {
        blue: 'Blue',
        teal: 'Teal',
        purple: 'Purple',
        orange: 'Orange',
        rose: 'Rose',
        slate: 'Slate',
      },
    },
    ledger: {
      newEntry: 'Add entry',
      editEntry: 'Edit entry',
      income: 'Income',
      expense: 'Expense',
      balance: 'Balance',
      amount: 'Amount',
      amountPlaceholder: 'e.g. 42.50',
      invalidAmount: 'Enter a valid amount of 0 or greater.',
      paymentMethod: 'Payment method',
      memo: 'Memo',
      memoPlaceholder: 'Optional note',
      budgetTitle: 'Monthly budget',
      budgetUnset: 'No budget set for this month.',
      budgetSetPlaceholder: 'Budget amount',
      budgetSave: 'Save budget',
      budgetOverrun: 'Over budget by {amount}.',
      budgetRemaining: '{amount} remaining in budget.',
      budgetUsed: '{percent}% of budget used',
      momTitle: 'Month-over-month expenses',
      momExpenseDiff: '{diff} vs previous month ({prev})',
      momNoPrev: 'No expenses recorded last month.',
      categoryBreakdown: 'Expenses by category',
      noExpensesMonth: 'No expenses recorded this month.',
      manageCategories: 'Manage categories',
      newCategoryPlaceholder: 'New category name',
      addCategory: 'Add category',
      deleteCategoryHint: 'Only custom categories can be deleted.',
      entriesTitle: 'Monthly entries',
      noEntriesMonth: 'No income or expense entries for this month.',
      paymentCard: 'Card',
      paymentCash: 'Cash',
      paymentTransfer: 'Bank transfer',
      paymentOther: 'Other',
      printTitle: opts.ledgerTitle,
      defaultCategories: {
        'exp-food': 'Food',
        'exp-transport': 'Transport',
        'exp-housing': 'Housing',
        'exp-telecom': 'Telecom',
        'exp-education': 'Education',
        'exp-medical': 'Medical',
        'exp-shopping': 'Shopping',
        'exp-other': 'Other',
        'inc-salary': 'Salary',
        'inc-side': 'Side income',
        'inc-other': 'Other income',
      },
      csvHeaders: ['Date', 'Type', 'Amount', 'Category', 'Payment', 'Memo'],
    },
    habits: {
      tabHabits: 'Habits',
      tabGoals: 'Goals',
      newHabit: 'New habit',
      editHabit: 'Edit habit',
      habitTitlePlaceholder: 'e.g. Drink 2L of water',
      habitDescPlaceholder: 'Optional rule or linked goal',
      frequency: 'Schedule',
      freqDaily: 'Daily',
      freqWeekdays: 'Specific days',
      selectDaysError: 'Select at least one weekday.',
      checkToday: 'Check today',
      checkedToday: 'Done today',
      notScheduledToday: 'Rest day',
      streakLabel: 'Streak',
      daysUnit: 'd',
      weekRate: 'Last 7d',
      monthRate: 'This month',
      totalRate: 'Total',
      emptyHabits: 'No habits yet. Add your first habit above.',
      newGoal: 'New goal',
      editGoal: 'Edit goal',
      goalTitlePlaceholder: 'e.g. Finish certification exam',
      goalDescPlaceholder: 'Optional milestones or notes',
      targetDate: 'Target date',
      progress: 'Progress',
      markComplete: 'Mark complete',
      reopenGoal: 'Reopen',
      activeGoals: 'Active goals',
      completedGoals: 'Completed goals',
      emptyActiveGoals: 'No active goals yet.',
      emptyCompletedGoals: 'No completed goals yet.',
      weekDaysShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    },
    focus: {
      modeFocus: 'Focus',
      modeShortBreak: 'Short break',
      modeLongBreak: 'Long break',
      start: 'Start',
      pause: 'Pause',
      resume: 'Resume',
      reset: 'Reset',
      skip: 'Skip',
      sessionLabelPlaceholder: 'What are you focusing on? (optional)',
      cycleLabel: 'Completed cycles',
      todayMinutes: 'Focus minutes today',
      todaySessions: 'Sessions today',
      minutesUnit: 'm',
      sessionsUnit: '',
      settingsTitle: 'Timer settings',
      focusDuration: 'Focus (min)',
      shortBreakDuration: 'Short break (min)',
      longBreakDuration: 'Long break (min)',
      sessionsBeforeLong: 'Sessions before long break',
      soundLabel: 'Completion chime',
      notifyLabel: 'Browser notifications',
      notifyEnableBtn: 'Enable notifications',
      notifyDisableBtn: 'Turn off',
      notifyUnsupported: 'This browser does not support the Web Notification API.',
      notifyDenied: 'Notifications are blocked by your browser. Allow them in site settings or rely on the chime.',
      notifyGranted: 'Browser notifications are enabled.',
      notifyCompleteTitle: 'Infokit Focus Timer',
      notifyFocusDoneBody: 'Focus session complete. Take a short break.',
      notifyBreakDoneBody: 'Break is over. Ready for the next focus session.',
      historyTitle: 'Session history',
      clearHistory: 'Clear history',
      clearHistoryConfirm: 'Delete all recorded focus sessions?',
      emptyHistory: 'No completed focus sessions yet.',
      unlabeledSession: 'Focus session',
      driftSafeNote: 'Calculated from exact timestamps so tab switches and reloads never cause timer drift.',
    },
  };
}

const DE_DE: ProductivityStrings = {
  ...makeEnglish({
    ledgerTitle: 'Haushaltsbuch',
    ledgerSeo: 'Kostenloses Haushaltsbuch & Ausgabenplaner',
    todoPlaceholder: 'z. B. Wochenbericht erstellen',
    calendarName: 'Kalender & Wochenplaner',
  }),
  suiteLabel: 'Produktivitätsbereich',
  hubTitle: 'Produktivitäts-Werkzeuge',
  hubSubtitle: 'Aufgaben, Termine, Haushaltsbuch, Gewohnheiten und Fokus-Timer direkt im Browser ohne Anmeldung.',
  backToHub: 'Produktivität',
  existingWorkToolsTitle: 'Weitere Arbeitswerkzeuge',
  existingWorkToolsDesc: 'Direkter Zugriff auf vorhandene Dokument- und Tabellenwerkzeuge.',
  openTool: 'Öffnen',
  favoriteAdd: 'Zu Favoriten hinzufügen',
  favoriteRemove: 'Aus Favoriten entfernen',
  localOnlyTitle: 'Lokale Browser-Speicherung',
  localOnlyDesc: 'Alle Einträge bleiben ausschließlich lokal in Ihrem Browser (localStorage). Automatische Synchronisation zwischen Geräten wird nicht unterstützt.',
  storageQuotaError: 'Speicherplatz im Browser ist voll. Bitte JSON-Backup erstellen und alte Einträge entfernen.',
  storageUnavailableError: 'localStorage ist nicht verfügbar.',
  storageRecoveredNotice: 'Beschädigte Daten wurden sicher zurückgesetzt.',
  dataPanelTitle: 'Sicherung & Wiederherstellung',
  dataPanelDesc: 'Alle fünf Produktivitäts-Tools als einzelne JSON-Datei sichern oder wiederherstellen.',
  exportBackup: 'JSON-Backup laden',
  importBackup: 'JSON-Backup einspielen',
  clearAllData: 'Produktivitätsdaten löschen',
  clearAllConfirm: 'Alle Daten der fünf Produktivitäts-Tools wirklich löschen?',
  clearAllCancel: 'Abbrechen',
  clearAllDone: 'Alle Produktivitätsdaten wurden gelöscht.',
  backupImported: 'Backup wiederhergestellt',
  backupInvalidError: 'Ungültige Infokit-Backup-Datei.',
  howToTitle: 'Anleitung',
  faqTitle: 'Häufige Fragen',
  relatedTitle: 'Verwandte Tools',
  common: {
    add: 'Hinzufügen', save: 'Speichern', cancel: 'Abbrechen', edit: 'Bearbeiten', delete: 'Löschen',
    confirmDelete: 'Löschen bestätigen', searchPlaceholder: 'Suchen...', all: 'Alle', print: 'Drucken / PDF',
    exportCsv: 'CSV exportieren', none: 'Keine Wiederholung', daily: 'Täglich', weekly: 'Wöchentlich', monthly: 'Monatlich',
    today: 'Heute', prev: 'Zurück', next: 'Weiter', notes: 'Notizen', category: 'Kategorie', date: 'Datum',
    title: 'Titel', description: 'Beschreibung', noResults: 'Keine passenden Einträge.', close: 'Schließen',
  },
  tools: {
    todo: {
      name: 'Aufgaben & Kanban-Board',
      shortDesc: 'Prioritäten, Fristen, wiederkehrende Aufgaben, Kanban-Board und CSV-Export.',
      seoTitle: 'Aufgabenplaner & Kanban-Board - Kostenlos | Infokit',
      seoDescription: 'Lokaler Aufgabenmanager im Browser mit Prioritäten, Fristen, Wiederholungen, Kanban-Spalten und CSV-Export.',
      howToSteps: ['Aufgabe mit Priorität, Frist und Kategorie anlegen.', 'Karten per Drag-and-Drop oder Menü verschieben.', 'Mit Filtern und CSV-Export den Überblick behalten.'],
      faqs: [
        {q: 'Was passiert bei wiederkehrenden Aufgaben?', a: 'Beim Abschließen wird automatisch die nächste Fälligkeit erstellt.'},
        {q: 'Werden Daten synchronisiert?', a: 'Nein, alles bleibt lokal im Browser. Nutzen Sie JSON-Backups für den Gerätewechsel.'},
      ],
    },
    calendar: {
      name: 'Kalender & Wochenplaner',
      shortDesc: 'Monats-, Wochenstundenplan- und Tagesansicht mit A4-Druck/PDF.',
      seoTitle: 'Kalender & Wochenplaner - Online | Infokit',
      seoDescription: 'Kostenloser Browser-Kalender mit Terminwiederholungen, Farben und A4-PDF-Druck.',
      howToSteps: ['Zwischen Monat, Woche und Tag umschalten.', 'Termin mit Zeit, Farbe und Wiederholung speichern.', 'Über Drucken / PDF sauber als A4 speichern.'],
      faqs: [
        {q: 'Welcher Zeitraum wird angezeigt?', a: 'Der Wochenplan umfasst 06:00 bis 22:00 Uhr.'},
        {q: 'Wie speichere ich als PDF?', a: 'Klicken Sie Drucken / PDF und wählen Sie „Als PDF speichern“.'},
      ],
    },
    ledger: {
      name: 'Haushaltsbuch',
      shortDesc: 'Exakte Ganzzahl-Beträge, Monatsbudget, Kategorienstatistik, Vormonatsvergleich und CSV.',
      seoTitle: 'Kostenloses Haushaltsbuch & Ausgabenplaner | Infokit',
      seoDescription: 'Browser-Haushaltsbuch mit Budgetwarnung, Kategorien, Monatsvergleich, CSV-Export und A4-Druck.',
      howToSteps: ['Einnahme oder Ausgabe mit Betrag und Kategorie erfassen.', 'Monatsbudget festlegen, um Überschreitungen sofort zu sehen.', 'Statistiken prüfen und als CSV oder PDF exportieren.'],
      faqs: [
        {q: 'Gibt es Rundungsfehler?', a: 'Nein, Beträge werden exakt als ganzzahlige Cent-Einheiten gespeichert.'},
        {q: 'Sind eigene Kategorien möglich?', a: 'Ja, unter Kategorien verwalten jederzeit ergänzbar.'},
      ],
    },
    habits: {
      name: 'Gewohnheiten & Ziele',
      shortDesc: 'Tägliche oder wochentagsbezogene Gewohnheiten, Monatsraster, Serien und Ziele.',
      seoTitle: 'Gewohnheits- & Ziel-Tracker - Kostenlos | Infokit',
      seoDescription: 'Gewohnheiten abhaken, Serien verfolgen und Ziel-Fortschritte übersichtlich trennen.',
      howToSteps: ['Gewohnheit mit Rhythmus anlegen.', 'Heute oder im Monatsraster abhaken.', 'Unter Ziele Fortschritt aktualisieren.'],
      faqs: [
        {q: 'Wie zählt die Serie?', a: 'Alle aufeinanderfolgenden geplanten Tage mit Häkchen.'},
        {q: 'Was passiert bei 100 %?', a: 'Das Ziel wandert automatisch in die abgeschlossenen Ziele.'},
      ],
    },
    focus: {
      name: 'Fokus- & Pomodoro-Timer',
      shortDesc: 'Zeitstempelgenauer Pomodoro-Timer mit Sitzungsprotokoll und optionalen Benachrichtigungen.',
      seoTitle: 'Fokus- & Pomodoro-Timer - Online | Infokit',
      seoDescription: 'Präziser Pomodoro-Timer ohne Zeitverlust bei Tab-Wechsel mit Protokoll und optionalem Signal.',
      howToSteps: ['Intervalle bei Bedarf anpassen.', 'Optional Aufgabe benennen und Start drücken.', 'Benachrichtigungen nur auf Wunsch aktivieren.'],
      faqs: [
        {q: 'Verlangsamt ein Tab-Wechsel den Timer?', a: 'Nein, die Restzeit basiert auf einem festen End-Zeitstempel.'},
        {q: 'Geht es ohne Benachrichtigungen?', a: 'Ja, Timer, Protokoll und Signalton funktionieren auch ohne Berechtigung.'},
      ],
    },
  },
  hubSummaries: {
    todoSummary: '{done}/{total} erledigt', todoDueAlert: '{count} fällig/überfällig', calendarToday: '{count} Termine heute',
    ledgerMonthBalance: 'Monatssaldo: {balance}', habitsToday: '{done}/{total} heute erledigt', goalsActive: '{count} aktive Ziele',
    focusToday: '{minutes} Min. heute ({count} Sitzungen)', emptyState: 'Noch keine Daten gespeichert.',
  },
  todo: {
    ...makeEnglish({ledgerTitle: 'Haushaltsbuch', ledgerSeo: 'Haushaltsbuch', todoPlaceholder: 'z. B. Bericht prüfen', calendarName: 'Kalender'}).todo,
    newTask: 'Neue Aufgabe', editTask: 'Aufgabe bearbeiten', priority: 'Priorität', priorityHigh: 'Hoch', priorityMedium: 'Mittel', priorityLow: 'Niedrig',
    dueDate: 'Fällig am', status: 'Status', statusTodo: 'Offen', statusInProgress: 'In Arbeit', statusDone: 'Erledigt',
    recurrence: 'Wiederholung', overdue: 'Überfällig', dueSoon: 'Bald fällig', completionRate: 'Fortschritt',
    filterStatus: 'Status', filterCategory: 'Kategorie', filterDate: 'Fälligkeit', dateAll: 'Alle', dateOverdue: 'Überfällig', dateToday: 'Heute', dateUpcoming: '2 Tage',
    addCategoryPlaceholder: 'Neue Kategorie', addCategoryBtn: 'Hinzufügen', kanbanHint: 'Karten ziehen oder Status-Menü nutzen.',
    moveTo: 'Verschieben', emptyColumn: 'Leer', emptyAll: 'Noch keine Aufgaben vorhanden.', recurringCreatedHint: 'Nächste Wiederholung erstellt.',
    csvHeaders: ['Titel', 'Beschreibung', 'Kategorie', 'Priorität', 'Status', 'Fällig', 'Wiederholung'],
  },
  calendar: {
    ...makeEnglish({ledgerTitle: 'Haushaltsbuch', ledgerSeo: 'Haushaltsbuch', todoPlaceholder: '', calendarName: 'Kalender'}).calendar,
    newEvent: 'Neuer Termin', editEvent: 'Termin bearbeiten', viewMonth: 'Monat', viewWeek: 'Woche', viewDay: 'Tag',
    startTime: 'Start', endTime: 'Ende', timeOrderError: 'Endzeit muss nach Startzeit liegen.', color: 'Farbe',
    noEventsDay: 'Keine Termine an diesem Tag.', noEventsMatch: 'Keine passenden Termine.', weekDaysShort: ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'],
    printTitle: 'Kalender & Wochenplaner', moreEvents: '+{count} mehr',
    colors: {blue: 'Blau', teal: 'Petrol', purple: 'Violett', orange: 'Orange', rose: 'Rose', slate: 'Schiefer'},
  },
  ledger: {
    ...makeEnglish({ledgerTitle: 'Haushaltsbuch', ledgerSeo: 'Haushaltsbuch', todoPlaceholder: '', calendarName: 'Kalender'}).ledger,
    newEntry: 'Eintrag hinzufügen', editEntry: 'Eintrag bearbeiten', income: 'Einnahme', expense: 'Ausgabe', balance: 'Saldo', amount: 'Betrag',
    invalidAmount: 'Bitte gültigen Betrag >= 0 eingeben.', paymentMethod: 'Zahlungsart', memo: 'Notiz', budgetTitle: 'Monatsbudget',
    budgetUnset: 'Kein Budget festgelegt.', budgetSave: 'Speichern', budgetOverrun: 'Budget um {amount} überschritten.',
    budgetRemaining: '{amount} verbleibend.', budgetUsed: '{percent} % genutzt', momTitle: 'Vormonatsvergleich',
    momExpenseDiff: '{diff} ggü. Vormonat ({prev})', momNoPrev: 'Keine Ausgaben im Vormonat.', categoryBreakdown: 'Ausgaben nach Kategorie',
    noExpensesMonth: 'Keine Ausgaben in diesem Monat.', manageCategories: 'Kategorien verwalten', newCategoryPlaceholder: 'Kategoriename',
    addCategory: 'Hinzufügen', entriesTitle: 'Monatseinträge', noEntriesMonth: 'Keine Einträge in diesem Monat.',
    paymentCard: 'Karte', paymentCash: 'Bar', paymentTransfer: 'Überweisung', paymentOther: 'Sonstiges', printTitle: 'Haushaltsbuch',
    defaultCategories: {
      'exp-food': 'Lebensmittel', 'exp-transport': 'Verkehr', 'exp-housing': 'Wohnen', 'exp-telecom': 'Telekom',
      'exp-education': 'Bildung', 'exp-medical': 'Gesundheit', 'exp-shopping': 'Einkauf', 'exp-other': 'Sonstiges',
      'inc-salary': 'Gehalt', 'inc-side': 'Nebeneinkommen', 'inc-other': 'Sonst. Einnahme',
    },
    csvHeaders: ['Datum', 'Typ', 'Betrag', 'Kategorie', 'Zahlung', 'Notiz'],
  },
  habits: {
    ...makeEnglish({ledgerTitle: 'Haushaltsbuch', ledgerSeo: 'Haushaltsbuch', todoPlaceholder: '', calendarName: 'Kalender'}).habits,
    tabHabits: 'Gewohnheiten', tabGoals: 'Ziele', newHabit: 'Neue Gewohnheit', editHabit: 'Bearbeiten', frequency: 'Rhythmus',
    freqDaily: 'Täglich', freqWeekdays: 'Wochentage', checkToday: 'Heute abhaken', checkedToday: 'Erledigt', notScheduledToday: 'Pause',
    streakLabel: 'Serie', daysUnit: 'T', weekRate: '7 Tage', monthRate: 'Monat', totalRate: 'Gesamt', emptyHabits: 'Noch keine Gewohnheiten.',
    newGoal: 'Neues Ziel', editGoal: 'Ziel bearbeiten', targetDate: 'Zieldatum', progress: 'Fortschritt', markComplete: 'Abschließen',
    reopenGoal: 'Wieder öffnen', activeGoals: 'Aktive Ziele', completedGoals: 'Abgeschlossene Ziele',
    emptyActiveGoals: 'Keine aktiven Ziele.', emptyCompletedGoals: 'Keine abgeschlossenen Ziele.', weekDaysShort: ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'],
  },
  focus: {
    ...makeEnglish({ledgerTitle: 'Haushaltsbuch', ledgerSeo: 'Haushaltsbuch', todoPlaceholder: '', calendarName: 'Kalender'}).focus,
    modeFocus: 'Fokus', modeShortBreak: 'Kurze Pause', modeLongBreak: 'Lange Pause', start: 'Start', pause: 'Pause',
    resume: 'Weiter', reset: 'Zurücksetzen', skip: 'Überspringen', cycleLabel: 'Zyklen', todayMinutes: 'Fokuszeit heute',
    todaySessions: 'Sitzungen heute', minutesUnit: ' Min.', settingsTitle: 'Einstellungen', focusDuration: 'Fokus (Min.)',
    shortBreakDuration: 'Kurze Pause (Min.)', longBreakDuration: 'Lange Pause (Min.)', sessionsBeforeLong: 'Sitzungen bis lange Pause',
    soundLabel: 'Signalton', notifyLabel: 'Browser-Meldung', notifyEnableBtn: 'Erlauben', notifyDisableBtn: 'Aus',
    notifyUnsupported: 'Benachrichtigungen werden nicht unterstützt.', notifyDenied: 'Berechtigung verweigert. Signalton bleibt aktiv.',
    notifyGranted: 'Benachrichtigungen aktiv.', historyTitle: 'Verlauf', clearHistory: 'Verlauf löschen',
    clearHistoryConfirm: 'Alle Fokus-Sitzungen löschen?', emptyHistory: 'Noch keine abgeschlossenen Sitzungen.',
    driftSafeNote: 'Zeitstempelbasiert – kein Zeitverlust beim Tab-Wechsel.',
  },
};

const JA_JP: ProductivityStrings = {
  ...makeEnglish({
    ledgerTitle: '家計簿・収支管理',
    ledgerSeo: '無料オンライン家計簿・支出管理',
    todoPlaceholder: '例：週次レポート作成',
    calendarName: 'スケジュール・週間計画表',
  }),
  suiteLabel: '個人・業務生産性ワークスペース',
  hubTitle: '個人・業務生産性ワークスペース',
  hubSubtitle: 'タスク、スケジュール、家計簿、習慣・目標、集中タイマーを登録不要でブラウザ上からすぐ管理できます。',
  backToHub: '生産性ツール',
  existingWorkToolsTitle: '関連する既存ツール',
  existingWorkToolsDesc: '文書テンプレートや表計算ツールにもすぐ移動できます。',
  openTool: '開く',
  favoriteAdd: 'お気に入り追加',
  favoriteRemove: 'お気に入り解除',
  localOnlyTitle: 'ブラウザローカル保存について',
  localOnlyDesc: 'データは現在のブラウザの localStorage のみに保存され、サーバー送信されません。端末間の自動同期には非対応のため、定期的なJSONバックアップをおすすめします。',
  storageQuotaError: 'ブラウザの保存容量が不足しています。JSONバックアップ後に不要データを整理してください。',
  storageUnavailableError: 'localStorage を利用できません。',
  storageRecoveredNotice: '破損した保存データを検出し、初期状態へ安全に復旧しました。',
  dataPanelTitle: 'データのバックアップと復元',
  dataPanelDesc: '5つの生産性ツールのデータを1つのJSONファイルで保存・復元できます。',
  exportBackup: 'JSONバックアップ保存',
  importBackup: 'JSONから復元',
  clearAllData: '生産性データを初期化',
  clearAllConfirm: '5つの生産性ツールの保存データをすべて削除しますか？',
  clearAllCancel: 'キャンセル',
  clearAllDone: '生産性データを初期化しました。',
  backupImported: '復元完了',
  backupInvalidError: '有効なInfokitバックアップJSONファイルではありません。',
  howToTitle: '使い方',
  faqTitle: 'よくある質問',
  relatedTitle: '関連ツール',
  common: {
    add: '追加', save: '保存', cancel: 'キャンセル', edit: '編集', delete: '削除', confirmDelete: '削除確認',
    searchPlaceholder: '検索...', all: 'すべて', print: '印刷 / PDF保存', exportCsv: 'CSV出力', none: '繰り返しなし',
    daily: '毎日', weekly: '毎週', monthly: '毎月', today: '今日', prev: '前へ', next: '次へ', notes: 'メモ',
    category: '分類', date: '日付', title: 'タイトル', description: '説明', noResults: '該当する項目がありません。', close: '閉じる',
  },
  tools: {
    todo: {
      name: 'タスク・業務管理',
      shortDesc: '優先度・期限・繰り返し・ドラッグ＆ドロップのカンバンボードとCSV出力に対応。',
      seoTitle: 'タスク管理・カンバンボード - 無料オンライン | Infokit',
      seoDescription: '登録不要のブラウザ保存タスク管理。優先度、期限アラート、繰り返し、カンバン操作、CSV出力に対応。',
      howToSteps: ['タイトル・優先度・期限・繰り返しを入力して追加します。', 'カードをドラッグするかステータス選択で進捗を更新します。', '期限フィルターやCSV出力で管理します。'],
      faqs: [
        {q: '繰り返しタスクを完了するとどうなりますか？', a: '次回の日付の新しいタスクが自動作成されます。'},
        {q: '他端末と同期できますか？', a: 'いいえ。JSONバックアップ・復元をご利用ください。'},
      ],
    },
    calendar: {
      name: 'スケジュール・週間計画表',
      shortDesc: '月間・週間時間割・日間表示、繰り返し予定、A4印刷/PDF保存に対応。',
      seoTitle: 'スケジュール・週間計画表 - 無料カレンダー | Infokit',
      seoDescription: '月間・週間・日間ビューと色分け、繰り返し、A4印刷・PDF保存を備えたブラウザカレンダー。',
      howToSteps: ['月間・週間・日間を切り替えます。', '開始・終了時間や繰り返しを設定して登録します。', '印刷 / PDF保存でA4計画表として出力できます。'],
      faqs: [
        {q: '週間表の表示時間帯は？', a: '6時から22時まで時間別に表示されます。'},
        {q: 'PDF保存の方法は？', a: '印刷ダイアログで「PDFに保存」を選んでください。'},
      ],
    },
    ledger: {
      name: '家計簿・収支管理',
      shortDesc: '正確な整数計算、月予算超過アラート、分類別統計、前月比、CSV出力に対応。',
      seoTitle: '無料オンライン家計簿・収支管理 | Infokit',
      seoDescription: 'ブラウザローカル家計簿。カスタム分類、予算管理、支出グラフ、前月比、CSV・A4印刷対応。',
      howToSteps: ['収入/支出を選び金額・分類・支払方法を入力します。', '月予算を設定すると使用率と超過を即表示します。', '分類グラフや前月比を確認しCSV/PDFで保存します。'],
      faqs: [
        {q: '計算誤差は出ませんか？', a: 'すべての金額を整数単位で保持するため誤差が出ません。'},
        {q: '分類を追加できますか？', a: 'はい、分類管理から自由に追加・削除できます。'},
      ],
    },
    habits: {
      name: '習慣・目標管理',
      shortDesc: '毎日・曜日別のチェックイン、月間カレンダー、連続日数、目標進捗を管理。',
      seoTitle: '習慣・目標トラッカー - 連続達成カレンダー | Infokit',
      seoDescription: '習慣チェック、月間グリッド、ストリーク計算、進行中/完了目標を管理できます。',
      howToSteps: ['毎日または曜日指定で習慣を作成します。', '今日ボタンやカレンダーセルで記録します。', '目標タブで進捗スライダーを更新します。'],
      faqs: [
        {q: '連続日数はどう計算されますか？', a: '予定日に連続してチェックした日数を集計します。'},
        {q: '進捗100%にすると？', a: '完了目標へ自動移動し、いつでも戻せます。'},
      ],
    },
    focus: {
      name: '集中・ポモドーロタイマー',
      shortDesc: 'タイムスタンプ方式でズレないポモドーロタイマーと学習記録。',
      seoTitle: '集中・ポモドーロタイマー - 正確な時間管理 | Infokit',
      seoDescription: 'タブ切替や画面ロックでもズレないポモドーロタイマー。記録機能・任意通知対応。',
      howToSteps: ['集中・休憩時間を設定します。', '任意で作業名を入力して開始します。', '必要な場合のみブラウザ通知を許可します。'],
      faqs: [
        {q: '別タブを見てもズレませんか？', a: '終了時刻タイムスタンプ基準で計算するため正確です。'},
        {q: '通知を拒否しても使えますか？', a: 'はい、タイマー・記録・チャイムはそのまま使えます。'},
      ],
    },
  },
  hubSummaries: {
    todoSummary: '{done}/{total} 完了', todoDueAlert: '期限間近・超過 {count}件', calendarToday: '本日の予定 {count}件',
    ledgerMonthBalance: '今月残高 {balance}', habitsToday: '本日 {done}/{total}', goalsActive: '進行目標 {count}件',
    focusToday: '本日 {minutes}分 ({count}回)', emptyState: 'まだ記録がありません。',
  },
  todo: {
    ...makeEnglish({ledgerTitle: '家計簿', ledgerSeo: '家計簿', todoPlaceholder: '例：資料確認', calendarName: 'スケジュール'}).todo,
    newTask: 'タスク追加', editTask: 'タスク編集', priority: '優先度', priorityHigh: '高', priorityMedium: '中', priorityLow: '低',
    dueDate: '期限', status: '状態', statusTodo: '未着手', statusInProgress: '進行中', statusDone: '完了', recurrence: '繰り返し',
    overdue: '期限超過', dueSoon: '期限間近', completionRate: '完了率', filterStatus: '状態', filterCategory: '分類', filterDate: '期限',
    dateAll: 'すべて', dateOverdue: '超過', dateToday: '今日', dateUpcoming: '2日以内', addCategoryPlaceholder: '新しい分類', addCategoryBtn: '追加',
    kanbanHint: 'ドラッグまたは状態メニューで移動できます。', moveTo: '移動先', emptyColumn: 'なし', emptyAll: 'タスクがまだありません。',
    recurringCreatedHint: '次回の繰り返しタスクを作成しました。',
    csvHeaders: ['タイトル', '説明', '分類', '優先度', '状態', '期限', '繰り返し'],
  },
  calendar: {
    ...makeEnglish({ledgerTitle: '家計簿', ledgerSeo: '家計簿', todoPlaceholder: '', calendarName: 'スケジュール'}).calendar,
    newEvent: '予定追加', editEvent: '予定編集', viewMonth: '月間', viewWeek: '週間', viewDay: '日間', startTime: '開始', endTime: '終了',
    timeOrderError: '終了時間は開始時間より後にしてください。', color: '色', noEventsDay: 'この日の予定はありません。', noEventsMatch: '該当する予定がありません。',
    weekDaysShort: ['日', '月', '火', '水', '木', '金', '土'], printTitle: 'スケジュール・週間計画表', moreEvents: '他 {count}件',
    colors: {blue: 'ブルー', teal: 'ティール', purple: 'パープル', orange: 'オレンジ', rose: 'ローズ', slate: 'スレート'},
  },
  ledger: {
    ...makeEnglish({ledgerTitle: '家計簿', ledgerSeo: '家計簿', todoPlaceholder: '', calendarName: 'スケジュール'}).ledger,
    newEntry: '明細追加', editEntry: '明細編集', income: '収入', expense: '支出', balance: '残高', amount: '金額', invalidAmount: '0以上の金額を入力してください。',
    paymentMethod: '支払方法', memo: 'メモ', budgetTitle: '今月の予算', budgetUnset: '予算は未設定です。', budgetSave: '予算保存',
    budgetOverrun: '予算を {amount} 超過しています。', budgetRemaining: '予算残高 {amount}', budgetUsed: '使用率 {percent}%',
    momTitle: '前月比（支出）', momExpenseDiff: '前月({prev})比 {diff}', momNoPrev: '前月の支出データがありません。',
    categoryBreakdown: '分類別支出', noExpensesMonth: '今月の支出はありません。', manageCategories: '分類管理', newCategoryPlaceholder: '新規分類名',
    addCategory: '追加', entriesTitle: '月間明細', noEntriesMonth: '今月の収支記録はありません。', paymentCard: 'カード', paymentCash: '現金',
    paymentTransfer: '振込', paymentOther: 'その他', printTitle: '家計簿・月間明細',
    defaultCategories: {
      'exp-food': '食費', 'exp-transport': '交通', 'exp-housing': '住居', 'exp-telecom': '通信', 'exp-education': '教育',
      'exp-medical': '医療', 'exp-shopping': '買物', 'exp-other': 'その他', 'inc-salary': '給与', 'inc-side': '副収入', 'inc-other': 'その他収入',
    },
    csvHeaders: ['日付', '種別', '金額', '分類', '支払', 'メモ'],
  },
  habits: {
    ...makeEnglish({ledgerTitle: '家計簿', ledgerSeo: '家計簿', todoPlaceholder: '', calendarName: 'スケジュール'}).habits,
    tabHabits: '習慣', tabGoals: '目標', newHabit: '習慣追加', editHabit: '習慣編集', frequency: '頻度', freqDaily: '毎日', freqWeekdays: '曜日指定',
    checkToday: '今日チェック', checkedToday: '完了済み', notScheduledToday: '休日', streakLabel: '連続', daysUnit: '日',
    weekRate: '直近7日', monthRate: '今月', totalRate: '累計', emptyHabits: '習慣が登録されていません。', newGoal: '目標追加', editGoal: '目標編集',
    targetDate: '目標日', progress: '進捗', markComplete: '完了', reopenGoal: '再開', activeGoals: '進行中の目標', completedGoals: '完了した目標',
    emptyActiveGoals: '進行中の目標はありません。', emptyCompletedGoals: '完了目標はまだありません。', weekDaysShort: ['日', '月', '火', '水', '木', '金', '土'],
  },
  focus: {
    ...makeEnglish({ledgerTitle: '家計簿', ledgerSeo: '家計簿', todoPlaceholder: '', calendarName: 'スケジュール'}).focus,
    modeFocus: '集中', modeShortBreak: '小休憩', modeLongBreak: '長休憩', start: '開始', pause: '一時停止', resume: '再開', reset: 'リセット', skip: 'スキップ',
    cycleLabel: '完了サイクル', todayMinutes: '本日の集中', todaySessions: '本日の回数', minutesUnit: '分', sessionsUnit: '回',
    settingsTitle: 'タイマー設定', focusDuration: '集中(分)', shortBreakDuration: '小休憩(分)', longBreakDuration: '長休憩(分)',
    sessionsBeforeLong: '長休憩までの回数', soundLabel: '終了音', notifyLabel: 'ブラウザ通知', notifyEnableBtn: '通知を許可', notifyDisableBtn: 'オフ',
    notifyUnsupported: 'このブラウザは通知APIに非対応です。', notifyDenied: '通知がブロックされています。サイト設定をご確認ください。',
    notifyGranted: 'ブラウザ通知は有効です。', historyTitle: '集中履歴', clearHistory: '履歴削除', clearHistoryConfirm: '集中履歴をすべて削除しますか？',
    emptyHistory: '完了セッションはまだありません。', driftSafeNote: 'タイムスタンプ基準のためタブ切替でもズレません。',
  },
};

const ZH_CN: ProductivityStrings = {
  ...makeEnglish({
    ledgerTitle: '记账本·收支管理',
    ledgerSeo: '免费在线记账本与预算管理',
    todoPlaceholder: '例如：撰写周报',
    calendarName: '日程与周计划表',
  }),
  suiteLabel: '个人与工作效率工作台',
  hubTitle: '个人与工作效率工作台',
  hubSubtitle: '无需注册，直接在浏览器中使用待办、日程、记账、习惯目标与专注计时器。',
  backToHub: '效率工作台',
  existingWorkToolsTitle: '常用办公工具',
  existingWorkToolsDesc: '快速跳转至现有的文档与表格工具。',
  openTool: '打开',
  favoriteAdd: '收藏',
  favoriteRemove: '取消收藏',
  localOnlyTitle: '浏览器本地存储说明',
  localOnlyDesc: '所有数据仅保存在当前浏览器 localStorage 中，不会上传服务器，也不支持跨设备自动同步，请定期导出 JSON 备份。',
  storageQuotaError: '浏览器存储空间不足，请先备份后清理旧记录。',
  storageUnavailableError: '当前环境无法使用 localStorage。',
  storageRecoveredNotice: '检测到损坏数据，已安全恢复初始状态。',
  dataPanelTitle: '数据备份与恢复',
  dataPanelDesc: '可将 5 个效率工具的数据导出或恢复为单个 JSON 文件。',
  exportBackup: '下载 JSON 备份',
  importBackup: '恢复 JSON 备份',
  clearAllData: '清空效率数据',
  clearAllConfirm: '确定删除 5 个效率工具的全部本地数据吗？',
  clearAllCancel: '取消',
  clearAllDone: '已清空效率工具数据。',
  backupImported: '恢复完成',
  backupInvalidError: '不是有效的 Infokit 备份 JSON 文件。',
  howToTitle: '使用说明',
  faqTitle: '常见问题',
  relatedTitle: '相关工具',
  common: {
    add: '添加', save: '保存', cancel: '取消', edit: '编辑', delete: '删除', confirmDelete: '确认删除',
    searchPlaceholder: '搜索...', all: '全部', print: '打印 / 保存 PDF', exportCsv: '导出 CSV', none: '不重复',
    daily: '每天', weekly: '每周', monthly: '每月', today: '今天', prev: '上一项', next: '下一项', notes: '备注',
    category: '分类', date: '日期', title: '标题', description: '说明', noResults: '没有匹配的记录。', close: '关闭',
  },
  tools: {
    todo: {
      name: '待办与任务看板',
      shortDesc: '支持优先级、截止日期、重复任务、拖拽看板与 CSV 导出。',
      seoTitle: '待办事项与任务看板 - 免费在线 | Infokit',
      seoDescription: '浏览器本地任务管理工具，支持优先级、逾期提醒、重复任务、拖拽看板和 CSV 导出。',
      howToSteps: ['填写标题、分类、优先级、截止日期和重复规则。', '拖拽卡片或使用状态下拉菜单更新进度。', '使用筛选器和 CSV 导出整理任务。'],
      faqs: [{q: '重复任务完成后会怎样？', a: '系统会自动生成下一周期的新任务。'}, {q: '支持跨设备同步吗？', a: '不支持，请使用 JSON 备份与恢复。'}],
    },
    calendar: {
      name: '日程与周计划表',
      shortDesc: '月视图、周时间表、日视图，支持重复日程和 A4 PDF 打印。',
      seoTitle: '日程表与周计划表 - 免费在线 | Infokit',
      seoDescription: '支持月/周/日视图、颜色标记、重复日程与 A4 打印的浏览器日历。',
      howToSteps: ['切换月、周、日视图查看日程。', '添加开始结束时间、颜色与重复规则。', '点击打印 / 保存 PDF 导出 A4 计划表。'],
      faqs: [{q: '周视图显示哪些时段？', a: '从 06:00 到 22:00 按小时显示。'}, {q: '如何存为 PDF？', a: '在打印窗口选择“另存为 PDF”。'}],
    },
    ledger: {
      name: '记账本·收支管理',
      shortDesc: '精确整数金额计算、月度预算超支提醒、分类统计、环比分析与 CSV。',
      seoTitle: '免费在线记账本与预算管理 | Infokit',
      seoDescription: '浏览器本地记账本，支持自定义分类、预算提醒、分类图表、环比统计与导出。',
      howToSteps: ['选择收入或支出并填写金额、分类、支付方式。', '设置月度预算，实时查看使用率和剩余金额。', '查看分类柱状图和上月对比并导出 CSV/PDF。'],
      faqs: [{q: '会出现小数精度误差吗？', a: '不会，所有金额按最小整数单位存储汇总。'}, {q: '可以新增自定义分类吗？', a: '可以，在分类管理中随时增删。'}],
    },
    habits: {
      name: '习惯与目标追踪',
      shortDesc: '支持每日或指定星期打卡、月历网格、连续天数与目标进度管理。',
      seoTitle: '习惯打卡与目标追踪 - 免费 | Infokit',
      seoDescription: '记录每日习惯、连续打卡天数、周/月完成率与目标进度。',
      howToSteps: ['创建每日或指定星期的习惯。', '点击今天打卡或月历单元格记录完成。', '在目标标签中更新进度滑块。'],
      faqs: [{q: '连续天数如何计算？', a: '按计划执行日连续打卡计算。'}, {q: '目标达 100% 会怎样？', a: '自动移入已完成目标并支持重新开启。'}],
    },
    focus: {
      name: '专注与番茄钟',
      shortDesc: '基于时间戳不漂移的番茄钟计时器，支持记录与可选通知。',
      seoTitle: '专注番茄钟 - 精准在线计时器 | Infokit',
      seoDescription: '切后台或刷新页面也不会误差的番茄钟计时器，支持自定义周期和专注记录。',
      howToSteps: ['按需调整专注与休息时长。', '输入任务名（可选）点击开始。', '如需提醒可手动授权浏览器通知。'],
      faqs: [{q: '切换标签页会变慢吗？', a: '不会，计时器严格按结束时间戳计算。'}, {q: '拒绝通知还能用吗？', a: '可以，计时、记录与提示音均正常运行。'}],
    },
  },
  hubSummaries: {
    todoSummary: '已完成 {done}/{total}', todoDueAlert: '临期/逾期 {count} 项', calendarToday: '今日日程 {count} 项',
    ledgerMonthBalance: '本月结余 {balance}', habitsToday: '今日打卡 {done}/{total}', goalsActive: '进行目标 {count} 个',
    focusToday: '今日 {minutes} 分钟 ({count} 次)', emptyState: '暂无本地记录。',
  },
  todo: {
    ...makeEnglish({ledgerTitle: '记账本', ledgerSeo: '记账本', todoPlaceholder: '例如：整理会议纪要', calendarName: '日程表'}).todo,
    newTask: '新增任务', editTask: '编辑任务', priority: '优先级', priorityHigh: '高', priorityMedium: '中', priorityLow: '低',
    dueDate: '截止日期', status: '状态', statusTodo: '待办', statusInProgress: '进行中', statusDone: '已完成', recurrence: '重复',
    overdue: '已逾期', dueSoon: '即将到期', completionRate: '完成率', filterStatus: '状态筛选', filterCategory: '分类筛选', filterDate: '日期筛选',
    dateAll: '全部', dateOverdue: '逾期', dateToday: '今天', dateUpcoming: '2天内', addCategoryPlaceholder: '新分类', addCategoryBtn: '添加',
    kanbanHint: '可拖拽卡片或用状态下拉框切换列。', moveTo: '移至', emptyColumn: '无任务', emptyAll: '暂无待办任务。',
    recurringCreatedHint: '已自动创建下一周期任务。',
    csvHeaders: ['标题', '说明', '分类', '优先级', '状态', '截止日期', '重复'],
  },
  calendar: {
    ...makeEnglish({ledgerTitle: '记账本', ledgerSeo: '记账本', todoPlaceholder: '', calendarName: '日程表'}).calendar,
    newEvent: '新增日程', editEvent: '编辑日程', viewMonth: '月', viewWeek: '周', viewDay: '日', startTime: '开始', endTime: '结束',
    timeOrderError: '结束时间须晚于开始时间。', color: '颜色', noEventsDay: '当天没有日程。', noEventsMatch: '没有匹配日程。',
    weekDaysShort: ['日', '一', '二', '三', '四', '五', '六'], printTitle: '日程与周计划表', moreEvents: '另有 {count} 项',
    colors: {blue: '蓝色', teal: '青色', purple: '紫色', orange: '橙色', rose: '玫红', slate: '灰蓝'},
  },
  ledger: {
    ...makeEnglish({ledgerTitle: '记账本', ledgerSeo: '记账本', todoPlaceholder: '', calendarName: '日程表'}).ledger,
    newEntry: '记一笔', editEntry: '编辑记录', income: '收入', expense: '支出', balance: '结余', amount: '金额', invalidAmount: '请输入不小于 0 的金额。',
    paymentMethod: '支付方式', memo: '备注', budgetTitle: '本月预算', budgetUnset: '未设置预算。', budgetSave: '保存预算',
    budgetOverrun: '超出预算 {amount}。', budgetRemaining: '预算剩余 {amount}。', budgetUsed: '已用 {percent}%',
    momTitle: '较上月支出', momExpenseDiff: '较上月({prev}) {diff}', momNoPrev: '上月无支出记录。',
    categoryBreakdown: '分类支出统计', noExpensesMonth: '本月暂无支出。', manageCategories: '分类管理', newCategoryPlaceholder: '新分类名称',
    addCategory: '添加', entriesTitle: '本月明细', noEntriesMonth: '本月暂无收支记录。', paymentCard: '银行卡', paymentCash: '现金',
    paymentTransfer: '转账', paymentOther: '其他', printTitle: '月度记账明细',
    defaultCategories: {
      'exp-food': '餐饮', 'exp-transport': '交通', 'exp-housing': '住房', 'exp-telecom': '通讯', 'exp-education': '教育',
      'exp-medical': '医疗', 'exp-shopping': '购物', 'exp-other': '其他', 'inc-salary': '工资', 'inc-side': '副业收入', 'inc-other': '其他收入',
    },
    csvHeaders: ['日期', '类型', '金额', '分类', '支付', '备注'],
  },
  habits: {
    ...makeEnglish({ledgerTitle: '记账本', ledgerSeo: '记账本', todoPlaceholder: '', calendarName: '日程表'}).habits,
    tabHabits: '习惯', tabGoals: '目标', newHabit: '新增习惯', editHabit: '编辑习惯', frequency: '频率', freqDaily: '每天', freqWeekdays: '指定星期',
    checkToday: '今日打卡', checkedToday: '今日已完成', notScheduledToday: '休息日', streakLabel: '连续', daysUnit: '天',
    weekRate: '近7天', monthRate: '本月', totalRate: '累计', emptyHabits: '暂无习惯。', newGoal: '新增目标', editGoal: '编辑目标',
    targetDate: '目标日期', progress: '进度', markComplete: '标记完成', reopenGoal: '重新开启', activeGoals: '进行中目标', completedGoals: '已完成目标',
    emptyActiveGoals: '暂无进行中目标。', emptyCompletedGoals: '暂无已完成目标。', weekDaysShort: ['日', '一', '二', '三', '四', '五', '六'],
  },
  focus: {
    ...makeEnglish({ledgerTitle: '记账本', ledgerSeo: '记账本', todoPlaceholder: '', calendarName: '日程表'}).focus,
    modeFocus: '专注', modeShortBreak: '短休息', modeLongBreak: '长休息', start: '开始', pause: '暂停', resume: '继续', reset: '重置', skip: '跳过',
    cycleLabel: '完成周期', todayMinutes: '今日专注', todaySessions: '今日次数', minutesUnit: '分钟', sessionsUnit: '次',
    settingsTitle: '计时设置', focusDuration: '专注(分)', shortBreakDuration: '短休息(分)', longBreakDuration: '长休息(分)',
    sessionsBeforeLong: '长休息间隔次数', soundLabel: '提示音', notifyLabel: '浏览器通知', notifyEnableBtn: '开启通知', notifyDisableBtn: '关闭',
    notifyUnsupported: '当前浏览器不支持通知。', notifyDenied: '通知权限被拒绝，可使用提示音。',
    notifyGranted: '浏览器通知已开启。', historyTitle: '专注记录', clearHistory: '清空记录', clearHistoryConfirm: '确定清空所有专注记录吗？',
    emptyHistory: '暂无专注记录。', driftSafeNote: '基于时间戳计算，切后台或刷新也不会产生误差。',
  },
};

const FR_BASE: ProductivityStrings = {
  ...makeEnglish({
    ledgerTitle: 'Budget & Dépenses',
    ledgerSeo: 'Suivi budget et dépenses gratuit',
    todoPlaceholder: 'ex. Rédiger le rapport hebdo',
    calendarName: 'Agenda & Planning',
  }),
  suiteLabel: 'Espace Productivité',
  hubTitle: 'Outils de productivité',
  hubSubtitle: 'Tâches, agenda, budget, habitudes, objectifs et minuteur Pomodoro directement dans votre navigateur.',
  backToHub: 'Productivité',
  existingWorkToolsTitle: 'Autres outils de travail',
  existingWorkToolsDesc: 'Accédez rapidement aux outils bureautiques et tableurs existants.',
  openTool: 'Ouvrir',
  favoriteAdd: 'Ajouter aux favoris',
  favoriteRemove: 'Retirer des favoris',
  localOnlyTitle: 'Stockage local dans le navigateur',
  localOnlyDesc: 'Toutes vos données restent dans localStorage sans envoi serveur. Aucune synchronisation automatique entre appareils : exportez un JSON régulièrement.',
  storageQuotaError: 'Stockage saturé. Exportez une sauvegarde JSON puis libérez de l’espace.',
  storageUnavailableError: 'localStorage n’est pas disponible.',
  storageRecoveredNotice: 'Données corrompues détectées et réinitialisées en toute sécurité.',
  dataPanelTitle: 'Sauvegarde & Restauration',
  dataPanelDesc: 'Exportez ou restaurez les 5 outils en un seul fichier JSON.',
  exportBackup: 'Télécharger backup JSON',
  importBackup: 'Restaurer JSON',
  clearAllData: 'Réinitialiser les données',
  clearAllConfirm: 'Supprimer toutes les données des 5 outils de productivité ?',
  clearAllCancel: 'Annuler',
  clearAllDone: 'Données réinitialisées.',
  backupImported: 'Sauvegarde restaurée',
  backupInvalidError: 'Fichier JSON Infokit invalide.',
  howToTitle: 'Mode d’emploi',
  faqTitle: 'Questions fréquentes',
  relatedTitle: 'Outils associés',
  common: {
    add: 'Ajouter', save: 'Enregistrer', cancel: 'Annuler', edit: 'Modifier', delete: 'Supprimer', confirmDelete: 'Confirmer',
    searchPlaceholder: 'Rechercher...', all: 'Tous', print: 'Imprimer / PDF', exportCsv: 'Exporter CSV', none: 'Aucune',
    daily: 'Quotidien', weekly: 'Hebdomadaire', monthly: 'Mensuel', today: 'Aujourd’hui', prev: 'Préc.', next: 'Suiv.',
    notes: 'Notes', category: 'Catégorie', date: 'Date', title: 'Titre', description: 'Description', noResults: 'Aucun élément.', close: 'Fermer',
  },
  tools: {
    todo: {
      name: 'Tâches & Kanban',
      shortDesc: 'Priorités, échéances, récurrence, tableau Kanban et export CSV.',
      seoTitle: 'Gestionnaire de tâches & Kanban - Gratuit | Infokit',
      seoDescription: 'Outil local de gestion des tâches avec priorités, échéances, Kanban et export CSV.',
      howToSteps: ['Ajoutez une tâche avec priorité et échéance.', 'Glissez les cartes ou changez le statut.', 'Filtrez et exportez en CSV.'],
      faqs: [{q: 'Que fait une tâche récurrente ?', a: 'Elle crée automatiquement la prochaine occurrence.'}, {q: 'Synchronisation multi-appareils ?', a: 'Non, utilisez la sauvegarde JSON.'}],
    },
    calendar: {
      name: 'Agenda & Planning',
      shortDesc: 'Vues mois, semaine horaire et jour avec récurrence et impression A4.',
      seoTitle: 'Agenda & Planning hebdomadaire | Infokit',
      seoDescription: 'Calendrier local avec événements récurrents, couleurs et impression PDF A4.',
      howToSteps: ['Passez entre Mois, Semaine et Jour.', 'Ajoutez vos rendez-vous avec couleur et répétition.', 'Imprimez ou enregistrez en PDF A4.'],
      faqs: [{q: 'Quelle plage horaire ?', a: 'De 06:00 à 22:00.'}, {q: 'Comment enregistrer en PDF ?', a: 'Choisissez « Enregistrer au format PDF ».'}],
    },
    ledger: {
      name: 'Budget & Dépenses',
      shortDesc: 'Calcul entier exact, alerte de budget, statistiques et comparaison mensuelle.',
      seoTitle: 'Suivi budget et dépenses gratuit | Infokit',
      seoDescription: 'Gérez revenus, dépenses, budget mensuel, catégories personnalisées et export CSV.',
      howToSteps: ['Enregistrez un revenu ou une dépense.', 'Définissez votre budget mensuel.', 'Consultez les graphiques et exportez en CSV/PDF.'],
      faqs: [{q: 'Des erreurs d’arrondi ?', a: 'Non, tout est calculé en centimes entiers.'}, {q: 'Catégories personnalisées ?', a: 'Oui, ajout et suppression libres.'}],
    },
    habits: {
      name: 'Habitudes & Objectifs',
      shortDesc: 'Suivi quotidien, grille mensuelle, séries et progression des objectifs.',
      seoTitle: 'Suivi d’habitudes & objectifs | Infokit',
      seoDescription: 'Cochez vos habitudes, suivez vos séries et gérez vos objectifs.',
      howToSteps: ['Créez une habitude quotidienne ou ciblée.', 'Cochez aujourd’hui ou sur le calendrier.', 'Mettez à jour la progression des objectifs.'],
      faqs: [{q: 'Comment est calculée la série ?', a: 'Nombre de jours planifiés réussis d’affilée.'}, {q: 'À 100 % ?', a: 'L’objectif passe dans Terminés.'}],
    },
    focus: {
      name: 'Minuteur Focus & Pomodoro',
      shortDesc: 'Minuteur basé sur l’horodatage sans dérive avec historique.',
      seoTitle: 'Minuteur Pomodoro précis - Gratuit | Infokit',
      seoDescription: 'Minuteur de concentration fiable avec journal de sessions et alertes optionnelles.',
      howToSteps: ['Réglez vos durées focus et pauses.', 'Ajoutez un libellé et démarrez.', 'Activez les notifications uniquement si souhaité.'],
      faqs: [{q: 'Le changement d’onglet fausse le temps ?', a: 'Non, basé sur un horodatage exact.'}, {q: 'Sans notification ?', a: 'Oui, tout fonctionne avec le carillon optionnel.'}],
    },
  },
  hubSummaries: {
    todoSummary: '{done}/{total} faites', todoDueAlert: '{count} urgentes', calendarToday: '{count} aujourd’hui',
    ledgerMonthBalance: 'Solde : {balance}', habitsToday: '{done}/{total} cochées', goalsActive: '{count} objectifs actifs',
    focusToday: '{minutes} min ({count} sessions)', emptyState: 'Aucune donnée locale.',
  },
  todo: {
    ...makeEnglish({ledgerTitle: 'Budget', ledgerSeo: 'Budget', todoPlaceholder: 'ex. Vérifier le devis', calendarName: 'Agenda'}).todo,
    newTask: 'Nouvelle tâche', editTask: 'Modifier', priority: 'Priorité', priorityHigh: 'Haute', priorityMedium: 'Moyenne', priorityLow: 'Basse',
    dueDate: 'Échéance', status: 'Statut', statusTodo: 'À faire', statusInProgress: 'En cours', statusDone: 'Terminée', recurrence: 'Répétition',
    overdue: 'En retard', dueSoon: 'Bientôt', completionRate: 'Progression', addCategoryBtn: 'Ajouter', kanbanHint: 'Glissez les cartes ou utilisez le menu.',
    moveTo: 'Déplacer', emptyColumn: 'Vide', emptyAll: 'Aucune tâche pour le moment.', recurringCreatedHint: 'Occurrence suivante créée.',
    csvHeaders: ['Titre', 'Description', 'Catégorie', 'Priorité', 'Statut', 'Échéance', 'Répétition'],
  },
  calendar: {
    ...makeEnglish({ledgerTitle: 'Budget', ledgerSeo: 'Budget', todoPlaceholder: '', calendarName: 'Agenda'}).calendar,
    newEvent: 'Nouvel événement', editEvent: 'Modifier', viewMonth: 'Mois', viewWeek: 'Semaine', viewDay: 'Jour', startTime: 'Début', endTime: 'Fin',
    timeOrderError: 'La fin doit être après le début.', color: 'Couleur', noEventsDay: 'Aucun événement ce jour.', noEventsMatch: 'Aucun résultat.',
    weekDaysShort: ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'], printTitle: 'Agenda & Planning', moreEvents: '+{count}',
    colors: {blue: 'Bleu', teal: 'Sarcelle', purple: 'Violet', orange: 'Orange', rose: 'Rose', slate: 'Ardoise'},
  },
  ledger: {
    ...makeEnglish({ledgerTitle: 'Budget', ledgerSeo: 'Budget', todoPlaceholder: '', calendarName: 'Agenda'}).ledger,
    newEntry: 'Ajouter', editEntry: 'Modifier', income: 'Revenu', expense: 'Dépense', balance: 'Solde', amount: 'Montant',
    invalidAmount: 'Saisissez un montant valide >= 0.', paymentMethod: 'Paiement', memo: 'Note', budgetTitle: 'Budget mensuel',
    budgetUnset: 'Aucun budget défini.', budgetSave: 'Enregistrer', budgetOverrun: 'Dépassement de {amount}.', budgetRemaining: '{amount} restants.',
    budgetUsed: '{percent} % utilisé', momTitle: 'Vs mois précédent', momExpenseDiff: '{diff} vs mois préc. ({prev})', momNoPrev: 'Aucune dépense le mois dernier.',
    categoryBreakdown: 'Dépenses par catégorie', noExpensesMonth: 'Aucune dépense ce mois.', manageCategories: 'Catégories', addCategory: 'Ajouter',
    entriesTitle: 'Écritures du mois', noEntriesMonth: 'Aucune écriture ce mois.', paymentCard: 'Carte', paymentCash: 'Espèces', paymentTransfer: 'Virement',
    paymentOther: 'Autre', printTitle: 'Budget mensuel',
    defaultCategories: {
      'exp-food': 'Alimentation', 'exp-transport': 'Transport', 'exp-housing': 'Logement', 'exp-telecom': 'Télécom', 'exp-education': 'Éducation',
      'exp-medical': 'Santé', 'exp-shopping': 'Achats', 'exp-other': 'Autre', 'inc-salary': 'Salaire', 'inc-side': 'Revenu annexe', 'inc-other': 'Autre revenu',
    },
    csvHeaders: ['Date', 'Type', 'Montant', 'Catégorie', 'Paiement', 'Note'],
  },
  habits: {
    ...makeEnglish({ledgerTitle: 'Budget', ledgerSeo: 'Budget', todoPlaceholder: '', calendarName: 'Agenda'}).habits,
    tabHabits: 'Habitudes', tabGoals: 'Objectifs', newHabit: 'Nouvelle habitude', editHabit: 'Modifier', frequency: 'Fréquence', freqDaily: 'Quotidien',
    freqWeekdays: 'Jours précis', checkToday: 'Valider', checkedToday: 'Fait', notScheduledToday: 'Repos', streakLabel: 'Série', daysUnit: 'j',
    weekRate: '7 jours', monthRate: 'Mois', totalRate: 'Total', emptyHabits: 'Aucune habitude.', newGoal: 'Nouvel objectif', editGoal: 'Modifier',
    targetDate: 'Échéance', progress: 'Progression', markComplete: 'Terminer', reopenGoal: 'Rouvrir', activeGoals: 'Objectifs actifs',
    completedGoals: 'Terminés', emptyActiveGoals: 'Aucun objectif actif.', emptyCompletedGoals: 'Aucun objectif terminé.',
    weekDaysShort: ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'],
  },
  focus: {
    ...makeEnglish({ledgerTitle: 'Budget', ledgerSeo: 'Budget', todoPlaceholder: '', calendarName: 'Agenda'}).focus,
    modeFocus: 'Focus', modeShortBreak: 'Pause courte', modeLongBreak: 'Pause longue', start: 'Démarrer', pause: 'Pause', resume: 'Reprendre',
    reset: 'Réinitialiser', skip: 'Passer', cycleLabel: 'Cycles', todayMinutes: 'Focus du jour', todaySessions: 'Sessions du jour',
    settingsTitle: 'Réglages', focusDuration: 'Focus (min)', shortBreakDuration: 'Pause courte (min)', longBreakDuration: 'Pause longue (min)',
    sessionsBeforeLong: 'Sessions avant pause longue', soundLabel: 'Carillon', notifyLabel: 'Notifications', notifyEnableBtn: 'Autoriser',
    notifyDisableBtn: 'Désactiver', notifyUnsupported: 'Notifications non prises en charge.', notifyDenied: 'Permission refusée.',
    notifyGranted: 'Notifications actives.', historyTitle: 'Historique', clearHistory: 'Effacer', clearHistoryConfirm: 'Effacer tout l’historique ?',
    emptyHistory: 'Aucune session terminée.', driftSafeNote: 'Basé sur horodatage exact sans dérive.',
  },
};

const PT_BR: ProductivityStrings = {
  ...makeEnglish({
    ledgerTitle: 'Controle Financeiro',
    ledgerSeo: 'Controle financeiro e gastos grátis',
    todoPlaceholder: 'ex. Revisar relatório semanal',
    calendarName: 'Agenda & Planejador',
  }),
  suiteLabel: 'Produtividade Pessoal e Trabalho',
  hubTitle: 'Central de Produtividade',
  hubSubtitle: 'Tarefas, agenda, finanças, hábitos, metas e timer Pomodoro direto no navegador sem cadastro.',
  backToHub: 'Produtividade',
  existingWorkToolsTitle: 'Outras ferramentas de trabalho',
  existingWorkToolsDesc: 'Acesse rapidamente os modelos de documentos e planilhas existentes.',
  openTool: 'Abrir',
  favoriteAdd: 'Favoritar',
  favoriteRemove: 'Remover favorito',
  localOnlyTitle: 'Armazenamento local no navegador',
  localOnlyDesc: 'Seus dados ficam apenas no localStorage deste navegador, sem envio ao servidor. Faça backup JSON regularmente.',
  exportBackup: 'Baixar backup JSON',
  importBackup: 'Restaurar JSON',
  clearAllData: 'Limpar dados',
  clearAllConfirm: 'Excluir todos os dados das 5 ferramentas?',
  clearAllCancel: 'Cancelar',
  clearAllDone: 'Dados limpos com sucesso.',
  backupImported: 'Backup restaurado',
  backupInvalidError: 'Arquivo JSON de backup inválido.',
  howToTitle: 'Como usar',
  faqTitle: 'Perguntas frequentes',
  relatedTitle: 'Ferramentas relacionadas',
  common: {
    add: 'Adicionar', save: 'Salvar', cancel: 'Cancelar', edit: 'Editar', delete: 'Excluir', confirmDelete: 'Confirmar',
    searchPlaceholder: 'Buscar...', all: 'Todos', print: 'Imprimir / PDF', exportCsv: 'Exportar CSV', none: 'Não repetir',
    daily: 'Diário', weekly: 'Semanal', monthly: 'Mensal', today: 'Hoje', prev: 'Ant.', next: 'Próx.', notes: 'Notas',
    category: 'Categoria', date: 'Data', title: 'Título', description: 'Descrição', noResults: 'Nenhum item encontrado.', close: 'Fechar',
  },
  tools: {
    todo: {
      name: 'Tarefas & Kanban', shortDesc: 'Prioridades, prazos, recorrência, Kanban e exportação CSV.',
      seoTitle: 'Gerenciador de Tarefas & Kanban | Infokit', seoDescription: 'Organize tarefas localmente com prioridades, prazos e quadro Kanban.',
      howToSteps: ['Adicione uma tarefa com prazo e prioridade.', 'Arraste cartões entre colunas ou use o menu.', 'Exporte em CSV quando precisar.'],
      faqs: [{q: 'E tarefas recorrentes?', a: 'A próxima ocorrência é criada automaticamente.'}, {q: 'Sincroniza entre aparelhos?', a: 'Não; use backup e restauração JSON.'}],
    },
    calendar: {
      name: 'Agenda & Planejador', shortDesc: 'Visão mensal, semanal e diária com recorrência e PDF A4.',
      seoTitle: 'Agenda & Planejador Semanal | Infokit', seoDescription: 'Calendário local com eventos coloridos, recorrência e impressão A4.',
      howToSteps: ['Alterne entre Mês, Semana e Dia.', 'Crie eventos com horário, cor e repetição.', 'Salve em PDF A4 pelo botão imprimir.'],
      faqs: [{q: 'Qual horário aparece?', a: 'Das 06:00 às 22:00.'}, {q: 'Como salvar PDF?', a: 'Escolha Salvar como PDF ao imprimir.'}],
    },
    ledger: {
      name: 'Controle Financeiro', shortDesc: 'Soma exata em centavos, orçamento mensal, gráficos e comparativo.',
      seoTitle: 'Controle financeiro e gastos grátis | Infokit', seoDescription: 'Acompanhe receitas, despesas, orçamento e categorias personalizadas.',
      howToSteps: ['Lance receitas e despesas.', 'Defina um orçamento mensal.', 'Exporte em CSV ou PDF A4.'],
      faqs: [{q: 'Há erro de arredondamento?', a: 'Não, tudo é somado em inteiros.'}, {q: 'Categorias personalizadas?', a: 'Sim, adicione ou remova livremente.'}],
    },
    habits: {
      name: 'Hábitos & Metas', shortDesc: 'Check-in diário, grade mensal, sequências e progresso de metas.',
      seoTitle: 'Rastreador de Hábitos & Metas | Infokit', seoDescription: 'Registre hábitos, sequências e metas concluídas localmente.',
      howToSteps: ['Crie hábitos diários ou por dias.', 'Marque hoje ou no calendário.', 'Atualize metas na aba de metas.'],
      faqs: [{q: 'Como conta a sequência?', a: 'Dias programados concluídos em seguida.'}, {q: 'Quando chega a 100%?', a: 'Vai para Metas concluídas.'}],
    },
    focus: {
      name: 'Timer Foco & Pomodoro', shortDesc: 'Pomodoro preciso por timestamp com histórico e alertas opcionais.',
      seoTitle: 'Timer Pomodoro Online Preciso | Infokit', seoDescription: 'Temporizador sem atraso ao trocar de aba com registro de sessões.',
      howToSteps: ['Ajuste os tempos.', 'Nomeie a tarefa e clique Iniciar.', 'Ative notificações apenas se desejar.'],
      faqs: [{q: 'Trocar de aba atrasa?', a: 'Não, usa timestamp exato.'}, {q: 'Funciona sem notificação?', a: 'Sim, normalmente.'}],
    },
  },
  hubSummaries: {
    todoSummary: '{done}/{total} feitas', todoDueAlert: '{count} urgentes', calendarToday: '{count} eventos hoje',
    ledgerMonthBalance: 'Saldo: {balance}', habitsToday: '{done}/{total} hoje', goalsActive: '{count} metas ativas',
    focusToday: '{minutes} min ({count} sessões)', emptyState: 'Sem registros locais.',
  },
  todo: {
    ...makeEnglish({ledgerTitle: 'Controle Financeiro', ledgerSeo: 'Controle Financeiro', todoPlaceholder: 'ex. Revisar relatório semanal', calendarName: 'Agenda'}).todo,
    newTask: 'Nova tarefa', editTask: 'Editar tarefa', priority: 'Prioridade', priorityHigh: 'Alta', priorityMedium: 'Média', priorityLow: 'Baixa',
    dueDate: 'Prazo', status: 'Status', statusTodo: 'A fazer', statusInProgress: 'Em andamento', statusDone: 'Concluída', recurrence: 'Repetição',
    overdue: 'Atrasada', dueSoon: 'Em breve', completionRate: 'Conclusão', filterStatus: 'Status', filterCategory: 'Categoria', filterDate: 'Prazo',
    dateAll: 'Todas', dateOverdue: 'Atrasadas', dateToday: 'Hoje', dateUpcoming: '2 dias',
    addCategoryPlaceholder: 'Nova categoria', addCategoryBtn: 'Adicionar', kanbanHint: 'Arraste os cartões ou use o menu de status.',
    moveTo: 'Mover para', emptyColumn: 'Vazio', emptyAll: 'Nenhuma tarefa ainda.', recurringCreatedHint: 'Próxima tarefa recorrente agendada.',
    csvHeaders: ['Título', 'Descrição', 'Categoria', 'Prioridade', 'Status', 'Prazo', 'Repetição'],
  },
  ledger: {
    ...makeEnglish({ledgerTitle: 'Controle Financeiro', ledgerSeo: 'Controle Financeiro', todoPlaceholder: '', calendarName: 'Agenda'}).ledger,
    newEntry: 'Adicionar', editEntry: 'Editar', income: 'Receita', expense: 'Despesa', balance: 'Saldo', amount: 'Valor',
    paymentCard: 'Cartão', paymentCash: 'Dinheiro', paymentTransfer: 'Transferência', paymentOther: 'Outro',
    defaultCategories: {
      'exp-food': 'Alimentação', 'exp-transport': 'Transporte', 'exp-housing': 'Moradia', 'exp-telecom': 'Comunicação',
      'exp-education': 'Educação', 'exp-medical': 'Saúde', 'exp-shopping': 'Compras', 'exp-other': 'Outros',
      'inc-salary': 'Salário', 'inc-side': 'Renda extra', 'inc-other': 'Outras receitas',
    },
    csvHeaders: ['Data', 'Tipo', 'Valor', 'Categoria', 'Pagamento', 'Nota'],
  },
  calendar: {
    ...makeEnglish({ledgerTitle: 'Controle Financeiro', ledgerSeo: 'Controle Financeiro', todoPlaceholder: '', calendarName: 'Agenda'}).calendar,
    viewMonth: 'Mês', viewWeek: 'Semana', viewDay: 'Dia', weekDaysShort: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
    printTitle: 'Agenda & Planejador',
  },
  habits: {
    ...makeEnglish({ledgerTitle: 'Controle Financeiro', ledgerSeo: 'Controle Financeiro', todoPlaceholder: '', calendarName: 'Agenda'}).habits,
    tabHabits: 'Hábitos', tabGoals: 'Metas', weekDaysShort: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
    activeGoals: 'Metas ativas', completedGoals: 'Concluídas',
  },
  focus: {
    ...makeEnglish({ledgerTitle: 'Controle Financeiro', ledgerSeo: 'Controle Financeiro', todoPlaceholder: '', calendarName: 'Agenda'}).focus,
    modeFocus: 'Foco', modeShortBreak: 'Pausa curta', modeLongBreak: 'Pausa longa', start: 'Iniciar', pause: 'Pausar', resume: 'Retomar', reset: 'Resetar', skip: 'Pular',
  },
};

const ES_ES: ProductivityStrings = {
  ...makeEnglish({
    ledgerTitle: 'Control de Gastos',
    ledgerSeo: 'Control de gastos y presupuesto gratis',
    todoPlaceholder: 'ej. Preparar informe semanal',
    calendarName: 'Agenda y Planificador',
  }),
  suiteLabel: 'Productividad Personal y Laboral',
  hubTitle: 'Espacio de Productividad',
  hubSubtitle: 'Tareas, agenda, gastos, hábitos, metas y temporizador Pomodoro en tu navegador sin registro.',
  backToHub: 'Productividad',
  existingWorkToolsTitle: 'Otras herramientas de trabajo',
  existingWorkToolsDesc: 'Accede directamente a plantillas de documentos y hojas de cálculo.',
  openTool: 'Abrir',
  favoriteAdd: 'Añadir a favoritos',
  favoriteRemove: 'Quitar de favoritos',
  localOnlyTitle: 'Almacenamiento local',
  localOnlyDesc: 'Todos los datos se guardan solo en localStorage de este navegador. Exporta una copia JSON periódicamente.',
  exportBackup: 'Descargar copia JSON',
  importBackup: 'Restaurar JSON',
  clearAllData: 'Borrar datos',
  clearAllConfirm: '¿Eliminar todos los datos de las 5 herramientas?',
  clearAllCancel: 'Cancelar',
  clearAllDone: 'Datos eliminados.',
  backupImported: 'Copia restaurada',
  backupInvalidError: 'Archivo JSON de copia no válido.',
  howToTitle: 'Cómo usarlo',
  faqTitle: 'Preguntas frecuentes',
  relatedTitle: 'Herramientas relacionadas',
  common: {
    add: 'Añadir', save: 'Guardar', cancel: 'Cancelar', edit: 'Editar', delete: 'Eliminar', confirmDelete: 'Confirmar',
    searchPlaceholder: 'Buscar...', all: 'Todos', print: 'Imprimir / PDF', exportCsv: 'Exportar CSV', none: 'Sin repetir',
    daily: 'Diario', weekly: 'Semanal', monthly: 'Mensual', today: 'Hoy', prev: 'Ant.', next: 'Sig.', notes: 'Notas',
    category: 'Categoría', date: 'Fecha', title: 'Título', description: 'Descripción', noResults: 'Sin resultados.', close: 'Cerrar',
  },
  tools: {
    todo: {
      name: 'Tareas y Kanban', shortDesc: 'Prioridades, fechas límite, repetición, Kanban y exportación CSV.',
      seoTitle: 'Gestor de Tareas y Kanban | Infokit', seoDescription: 'Organiza tareas localmente con prioridades, fechas y tablero Kanban.',
      howToSteps: ['Añade una tarea con fecha y prioridad.', 'Arrastra tarjetas o usa el menú de estado.', 'Exporta a CSV cuando lo necesites.'],
      faqs: [{q: '¿Qué pasa al completar tareas recurrentes?', a: 'Se crea automáticamente la siguiente ocurrencia.'}, {q: '¿Sincroniza entre dispositivos?', a: 'No, utiliza la copia JSON.'}],
    },
    calendar: {
      name: 'Agenda y Planificador', shortDesc: 'Vistas mensual, semanal y diaria con PDF A4.',
      seoTitle: 'Agenda y Planificador Semanal | Infokit', seoDescription: 'Calendario local con eventos recurrentes, colores e impresión A4.',
      howToSteps: ['Alterna entre Mes, Semana y Día.', 'Crea eventos con hora, color y repetición.', 'Imprime o guarda en PDF A4.'],
      faqs: [{q: '¿Qué horas muestra?', a: 'De 06:00 a 22:00.'}, {q: '¿Cómo guardar PDF?', a: 'Elige Guardar como PDF al imprimir.'}],
    },
    ledger: {
      name: 'Control de Gastos', shortDesc: 'Cálculo entero exacto, presupuesto mensual, gráficos y comparativa.',
      seoTitle: 'Control de gastos y presupuesto gratis | Infokit', seoDescription: 'Registra ingresos, gastos, presupuesto y categorías personalizadas.',
      howToSteps: ['Registra ingresos y gastos.', 'Define un presupuesto mensual.', 'Exporta a CSV o PDF A4.'],
      faqs: [{q: '¿Hay errores de redondeo?', a: 'No, se suma en unidades enteras.'}, {q: '¿Categorías propias?', a: 'Sí, añade o elimina libremente.'}],
    },
    habits: {
      name: 'Hábitos y Metas', shortDesc: 'Registro diario, calendario mensual, rachas y progreso de metas.',
      seoTitle: 'Seguimiento de Hábitos y Metas | Infokit', seoDescription: 'Controla hábitos, rachas y metas en tu navegador.',
      howToSteps: ['Crea hábitos diarios o por días.', 'Marca hoy o en el calendario.', 'Actualiza el progreso en Metas.'],
      faqs: [{q: '¿Cómo cuenta la racha?', a: 'Días programados completados seguidos.'}, {q: '¿Al llegar al 100%?', a: 'Pasa a Metas completadas.'}],
    },
    focus: {
      name: 'Temporizador Pomodoro', shortDesc: 'Pomodoro exacto por marca de tiempo con historial y avisos.',
      seoTitle: 'Temporizador Pomodoro Preciso | Infokit', seoDescription: 'Temporizador sin retrasos al cambiar de pestaña con registro de sesiones.',
      howToSteps: ['Ajusta los minutos.', 'Escribe la tarea y pulsa Iniciar.', 'Activa notificaciones solo si lo deseas.'],
      faqs: [{q: '¿Se retrasa en segundo plano?', a: 'No, usa marca de tiempo exacta.'}, {q: '¿Sin notificaciones?', a: 'Sí, funciona con normalidad.'}],
    },
  },
  hubSummaries: {
    todoSummary: '{done}/{total} hechas', todoDueAlert: '{count} urgentes', calendarToday: '{count} hoy',
    ledgerMonthBalance: 'Saldo: {balance}', habitsToday: '{done}/{total} hoy', goalsActive: '{count} metas activas',
    focusToday: '{minutes} min ({count} sesiones)', emptyState: 'Sin registros locales.',
  },
  todo: {
    ...makeEnglish({ledgerTitle: 'Control de Gastos', ledgerSeo: 'Control de Gastos', todoPlaceholder: 'ej. Preparar informe semanal', calendarName: 'Agenda'}).todo,
    newTask: 'Nueva tarea', editTask: 'Editar tarea', priority: 'Prioridad', priorityHigh: 'Alta', priorityMedium: 'Media', priorityLow: 'Baja',
    dueDate: 'Fecha límite', status: 'Estado', statusTodo: 'Pendiente', statusInProgress: 'En progreso', statusDone: 'Completada', recurrence: 'Repetición',
    overdue: 'Atrasada', dueSoon: 'Pronta', completionRate: 'Progreso', filterStatus: 'Estado', filterCategory: 'Categoría', filterDate: 'Fecha',
    dateAll: 'Todas', dateOverdue: 'Atrasadas', dateToday: 'Hoy', dateUpcoming: '2 días',
    addCategoryPlaceholder: 'Nueva categoría', addCategoryBtn: 'Añadir', kanbanHint: 'Arrastra tarjetas o usa el selector de estado.',
    moveTo: 'Mover a', emptyColumn: 'Vacío', emptyAll: 'Aún no hay tareas.', recurringCreatedHint: 'Siguiente tarea recurrente creada.',
    csvHeaders: ['Título', 'Descripción', 'Categoría', 'Prioridad', 'Estado', 'Fecha límite', 'Repetición'],
  },
  ledger: {
    ...makeEnglish({ledgerTitle: 'Control de Gastos', ledgerSeo: 'Control de Gastos', todoPlaceholder: '', calendarName: 'Agenda'}).ledger,
    newEntry: 'Añadir', editEntry: 'Editar', income: 'Ingreso', expense: 'Gasto', balance: 'Saldo', amount: 'Importe',
    paymentCard: 'Tarjeta', paymentCash: 'Efectivo', paymentTransfer: 'Transferencia', paymentOther: 'Otro',
    defaultCategories: {
      'exp-food': 'Alimentación', 'exp-transport': 'Transporte', 'exp-housing': 'Vivienda', 'exp-telecom': 'Telefonía',
      'exp-education': 'Educación', 'exp-medical': 'Salud', 'exp-shopping': 'Compras', 'exp-other': 'Otros',
      'inc-salary': 'Salario', 'inc-side': 'Ingreso extra', 'inc-other': 'Otros ingresos',
    },
    csvHeaders: ['Fecha', 'Tipo', 'Importe', 'Categoría', 'Pago', 'Nota'],
  },
  calendar: {
    ...makeEnglish({ledgerTitle: 'Control de Gastos', ledgerSeo: 'Control de Gastos', todoPlaceholder: '', calendarName: 'Agenda'}).calendar,
    viewMonth: 'Mes', viewWeek: 'Semana', viewDay: 'Día', weekDaysShort: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
    printTitle: 'Agenda y Planificador',
  },
  habits: {
    ...makeEnglish({ledgerTitle: 'Control de Gastos', ledgerSeo: 'Control de Gastos', todoPlaceholder: '', calendarName: 'Agenda'}).habits,
    tabHabits: 'Hábitos', tabGoals: 'Metas', weekDaysShort: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
    activeGoals: 'Metas activas', completedGoals: 'Completadas',
  },
  focus: {
    ...makeEnglish({ledgerTitle: 'Control de Gastos', ledgerSeo: 'Control de Gastos', todoPlaceholder: '', calendarName: 'Agenda'}).focus,
    modeFocus: 'Enfoque', modeShortBreak: 'Descanso corto', modeLongBreak: 'Descanso largo', start: 'Iniciar', pause: 'Pausar', resume: 'Reanudar', reset: 'Reiniciar', skip: 'Saltar',
  },
};

export const PRODUCTIVITY_I18N: Record<GlobalLocaleCode, ProductivityStrings> = {
  'ko-KR': KO_KR,
  'en-US': makeEnglish({
    ledgerTitle: 'Budget & Expense Tracker',
    ledgerSeo: 'Free Budget & Expense Tracker',
    todoPlaceholder: 'e.g. Draft weekly status report',
    calendarName: 'Calendar & Weekly Planner',
  }),
  'en-GB': makeEnglish({
    ledgerTitle: 'Budget & Expense Tracker',
    ledgerSeo: 'Free Budget & Expense Tracker (UK)',
    todoPlaceholder: 'e.g. Organise weekly team review',
    calendarName: 'Calendar & Weekly Planner',
  }),
  'en-CA': makeEnglish({
    ledgerTitle: 'Budget & Expense Tracker',
    ledgerSeo: 'Free Budget & Expense Tracker (Canada)',
    todoPlaceholder: 'e.g. Prepare weekly summary',
    calendarName: 'Calendar & Weekly Planner',
  }),
  'en-AU': makeEnglish({
    ledgerTitle: 'Budget & Expense Tracker',
    ledgerSeo: 'Free Budget & Expense Tracker (Australia)',
    todoPlaceholder: 'e.g. Organise fortnightly plan',
    calendarName: 'Calendar & Weekly Planner',
  }),
  'en-IN': makeEnglish({
    ledgerTitle: 'Budget & Expense Tracker',
    ledgerSeo: 'Free Budget & Expense Tracker (India)',
    todoPlaceholder: 'e.g. Submit monthly expense sheet',
    calendarName: 'Calendar & Weekly Planner',
  }),
  'de-DE': DE_DE,
  'ja-JP': JA_JP,
  'zh-CN': ZH_CN,
  'fr-FR': FR_BASE,
  'fr-CA': {
    ...FR_BASE,
    suiteLabel: 'Espace Productivité (CA)',
    hubSubtitle: 'Tâches, agenda, budget, habitudes, objectifs et minuterie Pomodoro directement dans votre navigateur.',
  },
  'pt-BR': PT_BR,
  'es-ES': ES_ES,
};

export function getProductivityStrings(locale: GlobalLocaleCode): ProductivityStrings {
  return PRODUCTIVITY_I18N[locale] ?? PRODUCTIVITY_I18N['en-US'];
}
