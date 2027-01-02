import type {GlobalLocaleCode} from './globalCountries';
import type {GlobalUiDictionary} from './globalTranslations';

export type ExtraLocaleCode = Extract<
  GlobalLocaleCode,
  'zh-CN' | 'fr-FR' | 'en-CA' | 'fr-CA' | 'en-AU' | 'en-IN' | 'pt-BR' | 'es-ES'
>;

export const EXTRA_TRANSLATIONS: Record<ExtraLocaleCode, GlobalUiDictionary> = {
  'zh-CN': {
    brandSubtitle: 'CN',
    switcherAriaLabel: '选择国家与语言',
    switcherTitle: '国家 / 语言',
    currentRegionLabel: '当前地区',
    nav: {
      home: '首页',
      calculators: '工具目录',
      planned: '准备中',
      about: '关于',
      contact: '联系我们',
      openMenu: '打开菜单',
      closeMenu: '关闭菜单',
      mainMenuLabel: '主导航',
      mobileMenuLabel: '移动端导航',
    },
    hero: {
      title: '实用计算工具，浏览器即开即用。',
      subtitle: '提供个人所得税、增值税与等额本息房贷参考计算器（CNY ¥、YYYY-MM-DD），无需注册、浏览器本地运行。五险一金与住房公积金仍在核验准备中。',
      searchPlaceholder: '搜索个人所得税、增值税、房贷等计算器...',
      searchLabel: '搜索中国区工具',
      clearSearch: '清除搜索',
      noResults: '未找到匹配的工具或分类。',
      viewAllTools: '查看工具目录',
    },
    sections: {
      categories: '工具分类',
      availableTools: '当前可用计算器',
      plannedTools: '核验准备中的中国本地工具',
      plannedNotice: '个人所得税、增值税与房贷计算器已上线可用。五险一金与住房公积金因涉及各地缴费基数差异，仍在核验官方规则，暂不展示未经验证的估算结果。',
      recentTools: '最近使用',
      clearRecent: '清除记录',
      officialResources: '官方参考机构',
      availableBadge: '可使用',
      comingSoonBadge: '准备中',
      openCalculator: '打开计算器',
      viewDetails: '查看说明',
      allRegionsLink: 'infokit 中国',
    },
    categories: {
      'tax-salary': {
        label: '薪酬与个税',
        description: '个人所得税参考计算已上线；五险一金与住房公积金核验准备中。',
      },
      'vat-sales': {
        label: '增值税与税费',
        description: '不含税与含税增值税金额换算工具（已上线）。',
      },
      'mortgage-loan': {
        label: '房贷与贷款',
        description: '商业贷款等额本息与等额本金参考试算（已上线）。',
      },
      everyday: {
        label: '日常通用计算',
        description: '百分比、单位换算及跨地区通用浏览器实用工具。',
      },
    },
    weather: {
      sectionAria: '本地日期、时间与当前天气',
      checkingTime: '正在同步时间',
      loading: '正在加载天气...',
      error: '暂时无法获取天气信息',
      humidityLabel: '湿度',
      staleLabel: '(缓存)',
      selectLabel: '选择天气城市',
      currentLocation: '当前位置',
      geoButtonLabel: '使用当前位置查询天气',
      refreshLabel: '刷新天气',
      geoUnsupported: '当前浏览器不支持地理定位。',
      geoDenied: '定位权限被拒绝或无法获取位置。',
      conditions: {
        clear: '晴',
        mostlyClear: '大部晴朗',
        partlyCloudy: '多云间晴',
        cloudy: '多云',
        fog: '雾',
        drizzle: '毛毛雨',
        rain: '雨',
        shower: '阵雨',
        snow: '雪',
        thunder: '雷阵雨',
        overcast: '阴',
      },
    },
    toolPage: {
      backToHome: '返回中国版首页',
      referenceYearLabel: '参考年度',
      currencyLabel: '币种',
      formulaTitle: '计算公式说明',
      scopeTitle: '适用范围与注意事项',
      faqTitle: '常见问题',
      officialLinksTitle: '官方参考链接',
      relatedToolsTitle: '同地区其他工具',
      copyResult: '复制结果',
      copied: '已复制',
      printPdf: '打印 / 保存 PDF',
      reset: '重置',
      validationError: '请输入有效的数字。',
      comingSoonTitle: '正在核验官方政策标准',
      comingSoonBody: '在完成最新官方税率与地区参数核验前，我们不会展示未经验证的估算公式。',
      comingSoonInputsTitle: '计划支持的输入项',
      disclaimerNote: '所有计算结果仅供浏览器端参考，不构成税务、法律或财务建议。',
      resultHeading: '计算结果',
      invalidInput: '请输入大于或等于 0 的有效数字。',
    },
    footer: {
      description: 'infokit 中国版采用浏览器本地运行架构，支持简体中文、人民币（CNY）与 YYYY-MM-DD 日期格式，提供个税、增值税与房贷参考计算器。',
      linksAria: '页脚导航链接',
      disclaimer: '页面信息仅供参考，具体税务、社保及金融政策请以国家税务总局、人社部及各官方机构发布为准。',
      copyright: '© 2027 infokit. All rights reserved.',
      links: {
        about: '关于我们',
        contact: '联系我们',
        privacy: '隐私政策',
        terms: '使用条款',
        disclaimer: '免责声明',
      },
      homeLink: 'infokit 中国',
      koreaEditionLink: '韩国版 (한국어)',
    },
    infoPages: {
      about: {
        title: '关于 infokit 中国版',
        seoTitle: '关于我们 | infokit 中国',
        seoDescription: '了解 infokit 中国版已上线的本地参考计算器、浏览器处理方式及仍在核验的项目。',
        lead: 'infokit 中国版是 infokit 多语言工具平台的简体中文站点，提供无需注册、直接在浏览器内运行的实用计算与文件处理工具。',
        sections: [
          {
            heading: '当前已上线工具与核验原则',
            paragraphs: [
              '中国版目前已上线个人所得税、增值税与等额本息房贷 3 款参考计算器，并可访问通用的 PDF、图片、文本、换算等浏览器本地工具。五险一金与住房公积金因涉及各城市基数与比例差异仍在核验中（暂不对搜索引擎开放索引），不展示未经核实的估算数据。',
            ],
          },
          {
            heading: '浏览器本地处理与透明度',
            paragraphs: [
              '网站无需登录账号，也不设会员数据库。您输入的金额、税率假设或打开的本地文件均在当前浏览器内存中完成处理，不会上传或保存至 infokit 服务器。',
            ],
          },
          {
            heading: '参考结果说明',
            paragraphs: [
              '各计算器均注明参考规则、公式及适用范围，并提供国家税务总局、中国人民银行等官方来源链接，便于您在申报或签约前核对最新规定。',
            ],
          },
        ],
      },
      contact: {
        title: '联系我们 — infokit 中国',
        seoTitle: '联系我们 | infokit 中国',
        seoDescription: '向 infokit 运营者反馈计算问题、页面显示异常或中国区新工具建议。',
        lead: '欢迎通过电子邮件 business0808@naver.com 直接联系 infokit 运营者，无需注册账号或填写第三方工单。',
        sections: [
          {
            heading: '反馈时建议提供的信息',
            paragraphs: [
              '为便于快速复现和排查问题，您可以在邮件中附上以下基本信息：',
            ],
            bullets: [
              '相关页面地址（例如：/cn/iit-calculator/）。',
              '使用的示例输入数值、页面显示结果以及您预期的结果。',
              '使用的设备类型与浏览器（例如：手机 Safari 或电脑 Chrome）。',
            ],
          },
          {
            heading: '隐私提醒与服务范围',
            paragraphs: [
              '请勿在邮件中发送身份证件、银行卡信息、工资单或敏感财务文件；使用虚构示例数字即可完成排查。我们欢迎错误报告、显示改进建议及新工具需求，但恕不提供一对一税务、法律或理财咨询。',
            ],
          },
        ],
      },
      privacy: {
        title: '隐私政策 — infokit 中国',
        seoTitle: '隐私政策 | infokit 中国',
        seoDescription: '说明 infokit 中国版的浏览器本地处理、本地存储、天气与汇率请求、访问统计及广告政策。',
        lead: 'infokit 不要求注册账号，也不会将您输入的财务数值或处理的文件上传至自有服务器。更新日期：2026-12-28。',
        sections: [
          {
            heading: '1. 本地处理与浏览器存储',
            paragraphs: [
              '所有计算和 PDF、图片等工具均在您的浏览器本地执行，站点不设用户数据库。浏览器本地存储仅用于保存国家与语言偏好、天气城市选择、最近使用记录以及短时天气/参考汇率缓存，您可随时在浏览器设置中清除。',
            ],
          },
          {
            heading: '2. 特定功能使用的外部服务',
            paragraphs: [
              '仅当您使用相关功能时，浏览器才会直接向对应服务发送必要请求：',
            ],
            bullets: [
              '天气小组件（Open-Meteo）：仅发送您所选城市的经纬度，或您在点击定位按钮并授权后的当前位置坐标。',
              '通用汇率换算器（Frankfurter）：仅发送基准币种代码以获取欧洲央行参考汇率，不发送个人信息或换算金额。',
              'IP 国家自动识别（当前已暂停）：站点当前以韩语优先模式运行，访问根域名时不会发送自动国家识别请求。',
              '网页字体（Google Fonts）：浏览器为加载显示字体会向 Google 服务器发出常规网页请求。',
              '邮件联系：发送至 business0808@naver.com 的邮件直接通过您的邮件应用发出。',
            ],
            links: [
              {label: 'Open-Meteo 官方说明', href: 'https://open-meteo.com/en/terms'},
              {label: 'Frankfurter 官方网站', href: 'https://www.frankfurter.app/'},
              {label: 'Google 隐私政策', href: 'https://policies.google.com/privacy'},
            ],
          },
          {
            heading: '3. Cookie、访问统计与广告',
            paragraphs: [
              '本站使用 Google Analytics 4 进行汇总访问统计，并使用 Google AdSense 展示广告以维持工具免费运行。计算器输入内容及本地文件名/内容不会发送给统计工具。第三方广告供应商可能依据其自身政策使用 Cookie，您可通过浏览器设置或以下官方页面进行管理或停用。',
            ],
            links: [
              {label: 'Google 广告与 Cookie 说明', href: 'https://policies.google.com/technologies/ads'},
              {label: 'Google 我的广告中心', href: 'https://myadcenter.google.com/'},
              {label: 'Google Analytics 停用插件', href: 'https://tools.google.com/dlpage/gaoptout'},
            ],
          },
          {
            heading: '4. 外部链接与联系方式',
            paragraphs: [
              '页面中的政府及官方机构链接遵循各自网站的隐私政策。如对本政策有疑问，请联系 business0808@naver.com。',
            ],
          },
        ],
      },
      terms: {
        title: '使用条款 — infokit 中国',
        seoTitle: '使用条款 | infokit 中国',
        seoDescription: 'infokit 中国版免费使用范围、文件备份提示、禁止行为与责任声明。',
        lead: 'infokit 中国版免费且无需注册即可访问，所有工具仅供一般信息参考与日常测算。更新日期：2026-12-28。',
        sections: [
          {
            heading: '1. 使用范围与禁止行为',
            paragraphs: [
              '您可出于个人学习、日常计算与信息参考目的在浏览器中免费使用本站工具。请勿进行影响网站运行的自动化抓取，亦不得未经授权复制或商业转售站点界面、文案与代码。',
            ],
          },
          {
            heading: '2. 本地文件处理与备份提示',
            paragraphs: [
              'PDF、图片及表格等浏览器工具在本地内存中处理文件，不会自动修改或删除您设备上的原文件。受浏览器内存与格式差异影响，重要文档请务必提前备份，并在正式提交前核查导出结果。',
            ],
          },
          {
            heading: '3. 更新说明与免责声明',
            paragraphs: [
              '我们将根据政策变化与技术维护需要调整、暂停或更新部分页面。本站不构成税务、法律、会计或信贷建议，具体事项请以国家税务总局、人社部门及金融机构的最新规定为准。',
            ],
          },
        ],
      },
      disclaimer: {
        title: '计算基准与免责声明 — infokit 中国',
        seoTitle: '免责声明 | infokit 中国',
        seoDescription: 'infokit 中国版已上线参考计算器的适用范围与免责声明。',
        lead: 'infokit 中国版已上线个人所得税、增值税与房贷参考计算器，所有结果仅供一般性测算参考。',
        sections: [
          {
            heading: '计算前提与适用限制',
            paragraphs: [
              '个人所得税采用年度综合所得 7 级超额累进税率及 60,000 元减除费用，需用户自行填入社保公积金个人扣除与专项附加扣除；增值税涵盖常见税率/征收率（13%、9%、6%、3%、1%）；房贷按固定利率等额本息公式估算，未包含 LPR 波动、提前还款或组合贷款。',
            ],
          },
          {
            heading: '不构成专业建议',
            paragraphs: [
              '页面结果与外部官方链接仅用于信息参考，不构成税务、法律、会计或信贷建议。涉及个税申报、五险一金缴纳或贷款签约时，请核对国家税务总局、中国人民银行及金融机构的官方说明。',
            ],
          },
        ],
      },
    },
  },

  'fr-FR': {
    brandSubtitle: 'FR',
    switcherAriaLabel: 'Choisir le pays et la langue',
    switcherTitle: 'Pays / Langue',
    currentRegionLabel: 'Région actuelle',
    nav: {
      home: 'Accueil',
      calculators: 'Catégories',
      planned: 'En préparation',
      about: 'À propos',
      contact: 'Contact',
      openMenu: 'Ouvrir le menu',
      closeMenu: 'Fermer le menu',
      mainMenuLabel: 'Navigation principale',
      mobileMenuLabel: 'Navigation mobile',
    },
    hero: {
      title: 'Des outils pratiques, directement dans votre navigateur.',
      subtitle: 'Utilisez nos calculateurs pour la France : impôt sur le revenu, TVA et crédit immobilier (EUR €, JJ/MM/AAAA). Les outils salaire net et cotisations sociales restent en vérification.',
      searchPlaceholder: 'Rechercher impôt, TVA, crédit immobilier...',
      searchLabel: 'Rechercher des outils France',
      clearSearch: 'Effacer la recherche',
      noResults: 'Aucun outil correspondant pour le moment.',
      viewAllTools: 'Voir les catégories',
    },
    sections: {
      categories: 'Catégories',
      availableTools: 'Outils disponibles',
      plannedTools: 'Outils France en cours de vérification',
      plannedNotice: 'Les calculateurs d’impôt sur le revenu, TVA et crédit immobilier sont disponibles. Les outils salaire brut-net et cotisations sociales restent en préparation tant que les barèmes complets ne sont pas vérifiés.',
      recentTools: 'Récemment consultés',
      clearRecent: 'Effacer l’historique',
      officialResources: 'Ressources officielles (France)',
      availableBadge: 'Disponible',
      comingSoonBadge: 'En préparation',
      openCalculator: 'Ouvrir',
      viewDetails: 'Voir les détails',
      allRegionsLink: 'infokit France',
    },
    categories: {
      'tax-salary': {
        label: 'Salaire & Impôts',
        description: 'Impôt sur le revenu disponible ; salaire net et cotisations sociales en préparation.',
      },
      'vat-sales': {
        label: 'TVA',
        description: 'Conversion HT / TTC selon les taux français (disponible).',
      },
      'mortgage-loan': {
        label: 'Crédit immobilier',
        description: 'Simulation de mensualités et d’intérêts en euros (disponible).',
      },
      everyday: {
        label: 'Outils du quotidien',
        description: 'Calculs universels rapides sans inscription dans le navigateur.',
      },
    },
    weather: {
      sectionAria: 'Date locale, heure et météo actuelle',
      checkingTime: 'Synchronisation de l’heure',
      loading: 'Chargement de la météo...',
      error: 'Météo indisponible actuellement',
      humidityLabel: 'Humidité',
      staleLabel: '(en cache)',
      selectLabel: 'Choisir une ville',
      currentLocation: 'Position actuelle',
      geoButtonLabel: 'Afficher la météo de ma position',
      refreshLabel: 'Actualiser la météo',
      geoUnsupported: 'La géolocalisation n’est pas prise en charge par ce navigateur.',
      geoDenied: 'Autorisation de localisation refusée ou indisponible.',
      conditions: {
        clear: 'Ciel dégagé',
        mostlyClear: 'Peu nuageux',
        partlyCloudy: 'Partiellement nuageux',
        cloudy: 'Nuageux',
        fog: 'Brouillard',
        drizzle: 'Bruine',
        rain: 'Pluie',
        shower: 'Averses',
        snow: 'Neige',
        thunder: 'Orage',
        overcast: 'Couvert',
      },
    },
    toolPage: {
      backToHome: 'Retour à l’accueil France',
      referenceYearLabel: 'Année de référence',
      currencyLabel: 'Devise',
      formulaTitle: 'Méthode de calcul',
      scopeTitle: 'Périmètre et remarques',
      faqTitle: 'Questions fréquentes',
      officialLinksTitle: 'Sources officielles',
      relatedToolsTitle: 'Autres outils',
      copyResult: 'Copier le résultat',
      copied: 'Copié',
      printPdf: 'Imprimer / PDF',
      reset: 'Réinitialiser',
      validationError: 'Veuillez saisir des valeurs valides.',
      comingSoonTitle: 'En attente de vérification officielle',
      comingSoonBody: 'Aucun barème non vérifié n’est affiché. Cet outil sera activé après validation des règles françaises en vigueur.',
      comingSoonInputsTitle: 'Champs prévus',
      disclaimerNote: 'Les résultats sont fournis à titre indicatif et ne constituent pas un conseil fiscal ou financier.',
      resultHeading: 'Résultats',
      invalidInput: 'Veuillez saisir un nombre valide positif ou nul.',
    },
    footer: {
      description: 'infokit France propose des calculateurs exécutés localement dans votre navigateur en français (EUR €, JJ/MM/AAAA) : impôt sur le revenu, TVA et crédit immobilier.',
      linksAria: 'Liens du pied de page',
      disclaimer: 'Informations fournies à titre indicatif. Consultez impots.gouv.fr, Service-Public.fr ou l’URSSAF pour toute démarche officielle.',
      copyright: '© 2027 infokit. Tous droits réservés.',
      links: {
        about: 'À propos',
        contact: 'Contact',
        privacy: 'Confidentialité',
        terms: 'Conditions d’utilisation',
        disclaimer: 'Avertissement',
      },
      homeLink: 'infokit France',
      koreaEditionLink: 'Corée (한국어)',
    },
    infoPages: {
      about: {
        title: 'À propos d’infokit France',
        seoTitle: 'À propos | infokit France',
        seoDescription: 'Présentation des calculateurs disponibles sur infokit France, des outils en préparation et du traitement local dans le navigateur.',
        lead: 'infokit France propose des outils clairs et gratuits en français (EUR €, JJ/MM/AAAA), exécutés directement dans votre navigateur sans inscription.',
        sections: [
          {
            heading: 'Outils disponibles et vérification',
            paragraphs: [
              'Trois calculateurs sont actuellement actifs : impôt sur le revenu, TVA et crédit immobilier, en complément des utilitaires PDF, image et texte. Les outils salaire net et cotisations sociales restent en préparation (non indexés) tant que leur vérification n’est pas achevée.',
            ],
          },
          {
            heading: 'Traitement local sans compte',
            paragraphs: [
              'Vos montants saisis et vos fichiers ouverts restent dans la mémoire de votre navigateur et ne sont ni téléversés ni stockés sur un serveur infokit.',
            ],
          },
        ],
      },
      contact: {
        title: 'Contact — infokit France',
        seoTitle: 'Contact | infokit France',
        seoDescription: 'Contacter l’équipe infokit pour signaler un problème ou proposer un nouvel outil.',
        lead: 'Écrivez-nous directement à business0808@naver.com pour toute correction, remarque ou idée de calculateur.',
        sections: [
          {
            heading: 'Informations utiles à préciser',
            paragraphs: [
              'Indiquez si possible l’URL de la page concernée, des valeurs d’exemple fictives ainsi que le navigateur utilisé afin de faciliter la vérification.',
            ],
          },
          {
            heading: 'Sécurité et portée',
            paragraphs: [
              'N’envoyez jamais de documents fiscaux, pièces d’identité, fiches de paie ou données sensibles. Nous acceptons les signalements de bugs et suggestions, sans fournir de conseil fiscal ou juridique personnalisé.',
            ],
          },
        ],
      },
      privacy: {
        title: 'Politique de confidentialité — infokit France',
        seoTitle: 'Confidentialité | infokit France',
        seoDescription: 'Informations sur le stockage local, la météo, la conversion de devises, Google Analytics et Google AdSense.',
        lead: 'infokit fonctionne sans création de compte et ne conserve ni les montants saisis ni les fichiers locaux sur ses serveurs. Mise à jour : 2026-12-28.',
        sections: [
          {
            heading: '1. Traitement local et stockage du navigateur',
            paragraphs: [
              'Vos préférences de pays, langue et ville météo, ainsi que l’historique récent et les caches temporaires (météo, taux de référence), restent dans le stockage local de votre navigateur et peuvent être supprimés à tout moment via ses paramètres.',
            ],
          },
          {
            heading: '2. Services externes sollicités',
            paragraphs: [
              'Les fonctionnalités optionnelles ci-dessous communiquent directement avec des prestataires tiers lorsqu’elles sont utilisées :',
            ],
            bullets: [
              'Open-Meteo (météo) : reçoit uniquement les coordonnées de la ville choisie ou votre position après clic explicite.',
              'Frankfurter (convertisseur de devises partagé) : reçoit uniquement le code de devise de base pour obtenir les taux de référence de la BCE (sans montant ni donnée personnelle).',
              'Détection de pays par IP (actuellement en pause) : désactivée tant que le site fonctionne en mode coréen prioritaire ; aucune requête automatique n’est effectuée à la racine.',
              'Google Fonts : requêtes standard du navigateur pour charger les polices.',
              'Contact e-mail : les messages adressés à business0808@naver.com partent directement depuis votre messagerie.',
            ],
            links: [
              {label: 'Conditions Open-Meteo', href: 'https://open-meteo.com/en/terms'},
              {label: 'Projet Frankfurter', href: 'https://www.frankfurter.app/'},
              {label: 'Règles de confidentialité Google', href: 'https://policies.google.com/privacy'},
            ],
          },
          {
            heading: '3. Cookies, statistiques et publicité',
            paragraphs: [
              'Le site utilise Google Analytics 4 pour mesurer la fréquentation globale et Google AdSense pour afficher des publicités. Les saisies des calculateurs et le contenu des fichiers locaux ne sont pas envoyés aux outils de mesure. Vous pouvez gérer les cookies dans votre navigateur ou via les liens officiels ci-dessous.',
            ],
            links: [
              {label: 'Publicité et cookies Google', href: 'https://policies.google.com/technologies/ads'},
              {label: 'Mon centre publicitaire Google', href: 'https://myadcenter.google.com/'},
              {label: 'Module de désactivation GA', href: 'https://tools.google.com/dlpage/gaoptout'},
            ],
          },
          {
            heading: '4. Liens externes et contact',
            paragraphs: [
              'Les sites officiels liés (impots.gouv.fr, URSSAF) disposent de leurs propres politiques de confidentialité. Pour toute question, écrivez à business0808@naver.com.',
            ],
          },
        ],
      },
      terms: {
        title: 'Conditions d’utilisation — infokit France',
        seoTitle: 'Conditions d’utilisation | infokit France',
        seoDescription: 'Conditions générales d’utilisation de l’édition française d’infokit.',
        lead: 'Les contenus d’infokit France sont accessibles gratuitement et sans inscription à titre purement informatif. Mise à jour : 2026-12-28.',
        sections: [
          {
            heading: '1. Usage autorisé et évolution du service',
            paragraphs: [
              'Vous pouvez utiliser infokit France librement pour un usage personnel et informatif dans votre navigateur. L’extraction automatisée massive ou la reproduction commerciale du contenu, du design ou du code sans autorisation est interdite.',
              'Les outils et formules peuvent évoluer ou être suspendus selon les changements réglementaires ou techniques.',
            ],
          },
          {
            heading: '2. Fichiers locaux et sauvegarde',
            paragraphs: [
              'Les utilitaires PDF, image et tableur traitent vos fichiers localement sans modifier les originaux. Conservez toujours une copie de sauvegarde des documents importants et vérifiez les fichiers exportés.',
            ],
          },
          {
            heading: '3. Responsabilité',
            paragraphs: [
              'Les estimations fournies ne constituent pas un conseil fiscal, juridique ou financier. Vérifiez toujours vos obligations auprès des administrations compétentes (impots.gouv.fr, URSSAF).',
            ],
          },
        ],
      },
      disclaimer: {
        title: 'Base de calcul et avertissement — infokit France',
        seoTitle: 'Avertissement | infokit France',
        seoDescription: 'Précisions sur les calculateurs disponibles d’infokit France, leurs limites et l’absence de conseil fiscal.',
        lead: 'Les calculateurs d’impôt sur le revenu, de TVA et de crédit immobilier fournissent uniquement des estimations indicatives dans votre navigateur.',
        sections: [
          {
            heading: '1. Portée et limites des calculs',
            paragraphs: [
              'Les simulateurs actifs reposent sur des barèmes simplifiés destinés à un premier ordre de grandeur. Ils n’intègrent pas l’ensemble des niches fiscales, situations familiales particulières, frais bancaires ou assurances emprunteur spécifiques.',
              'Les outils salaire brut-net et cotisations sociales en préparation n’affichent aucune estimation non vérifiée.',
            ],
          },
          {
            heading: '2. Vérification auprès des sources officielles',
            paragraphs: [
              'Les résultats affichés ne remplacent pas un avis d’imposition, une fiche de paie, une offre de prêt bancaire ni l’accompagnement d’un professionnel qualifié. Vérifiez systématiquement vos démarches auprès des administrations officielles (impots.gouv.fr, URSSAF, service-public.fr).',
            ],
          },
        ],
      },
    },
  },

  'en-CA': {
    brandSubtitle: 'CA',
    switcherAriaLabel: 'Select country and language',
    switcherTitle: 'Country / Language',
    currentRegionLabel: 'Current region',
    nav: {
      home: 'Home',
      calculators: 'Categories',
      planned: 'In verification',
      about: 'About',
      contact: 'Contact',
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
      mainMenuLabel: 'Primary navigation',
      mobileMenuLabel: 'Mobile navigation',
    },
    hero: {
      title: 'Practical Canadian tools, right in your browser.',
      subtitle: 'Bilingual infokit Canada tools (English & Français, CAD $, YYYY-MM-DD): federal income tax, GST/HST, RRSP, and mortgage calculators are live. Provincial tax and paycheque tools remain in verification.',
      searchPlaceholder: 'Search federal tax, GST/HST, RRSP, mortgage...',
      searchLabel: 'Search Canada tools',
      clearSearch: 'Clear search',
      noResults: 'No matching tools or categories found.',
      viewAllTools: 'Explore categories',
    },
    sections: {
      categories: 'Categories',
      availableTools: 'Available tools',
      plannedTools: 'Canada calculators in verification',
      plannedNotice: 'Federal income tax, GST/HST, RRSP, and mortgage calculators are live. Provincial income tax and paycheque calculators remain paused pending full provincial table verification.',
      recentTools: 'Recently viewed',
      clearRecent: 'Clear history',
      officialResources: 'Official Canadian resources',
      availableBadge: 'Available',
      comingSoonBadge: 'In verification',
      openCalculator: 'Open',
      viewDetails: 'View details',
      allRegionsLink: 'infokit Canada',
    },
    categories: {
      'tax-salary': {
        label: 'Payroll & Income Tax',
        description: 'Federal income tax and RRSP tools are live; provincial tax and paycheque tools are in verification.',
      },
      'vat-sales': {
        label: 'GST / HST / PST',
        description: 'GST/HST sales tax calculator by Canadian province and territory (live).',
      },
      'mortgage-loan': {
        label: 'Mortgages & Loans',
        description: 'Canadian semi-annual compounding mortgage estimates in CAD (live).',
      },
      everyday: {
        label: 'Everyday Tools',
        description: 'Fast universal browser utilities with no sign-up required.',
      },
    },
    weather: {
      sectionAria: 'Local date, time, and current weather',
      checkingTime: 'Syncing local clock',
      loading: 'Loading weather...',
      error: 'Weather unavailable right now',
      humidityLabel: 'Humidity',
      staleLabel: '(cached)',
      selectLabel: 'Select Canadian city for weather',
      currentLocation: 'Current location',
      geoButtonLabel: 'Use my current location for weather',
      refreshLabel: 'Refresh weather',
      geoUnsupported: 'Geolocation is not supported in this browser.',
      geoDenied: 'Location permission was denied or unavailable.',
      conditions: {
        clear: 'Clear',
        mostlyClear: 'Mostly clear',
        partlyCloudy: 'Partly cloudy',
        cloudy: 'Cloudy',
        fog: 'Fog',
        drizzle: 'Drizzle',
        rain: 'Rain',
        shower: 'Showers',
        snow: 'Snow',
        thunder: 'Thunderstorm',
        overcast: 'Overcast',
      },
    },
    toolPage: {
      backToHome: 'Back to Canada home',
      referenceYearLabel: 'Reference year',
      currencyLabel: 'Currency',
      formulaTitle: 'Calculation method',
      scopeTitle: 'Scope & notes',
      faqTitle: 'Frequently asked questions',
      officialLinksTitle: 'Official resources',
      relatedToolsTitle: 'More tools',
      copyResult: 'Copy result',
      copied: 'Copied',
      printPdf: 'Print / Save PDF',
      reset: 'Reset',
      validationError: 'Please enter valid numbers.',
      comingSoonTitle: 'Pending official verification',
      comingSoonBody: 'Federal and provincial rates are verified before any calculator goes live.',
      comingSoonInputsTitle: 'Planned inputs',
      disclaimerNote: 'Estimates are for informational purposes only and are not tax, legal, or financial advice.',
      resultHeading: 'Estimated results',
      invalidInput: 'Enter a valid non-negative number.',
    },
    footer: {
      description: 'infokit Canada offers bilingual English (en-CA) and French (fr-CA) tools with CAD ($) and YYYY-MM-DD formatting: federal tax, GST/HST, RRSP, and mortgage calculators.',
      linksAria: 'Footer links',
      disclaimer: 'For informational use only. Confirm official tax and benefit rules with the Canada Revenue Agency (CRA) or provincial agencies.',
      copyright: '© 2027 infokit. All rights reserved.',
      links: {
        about: 'About',
        contact: 'Contact',
        privacy: 'Privacy Policy',
        terms: 'Terms of Use',
        disclaimer: 'Disclaimer',
      },
      homeLink: 'infokit Canada',
      koreaEditionLink: 'Korea (한국어)',
    },
    infoPages: {
      about: {
        title: 'About infokit Canada',
        seoTitle: 'About | infokit Canada',
        seoDescription: 'Learn about infokit Canada’s live bilingual calculators, tools in verification, and browser-only design.',
        lead: 'infokit Canada serves both English-speaking and French-speaking Canadians with dedicated URLs (/ca/ and /ca/fr/) and four live reference calculators in CAD ($) and YYYY-MM-DD format.',
        sections: [
          {
            heading: 'Live tools & ongoing verification',
            paragraphs: [
              'Federal income tax, GST/HST, RRSP, and mortgage calculators are currently live alongside shared browser utilities. Provincial income tax and paycheque estimators remain in verification (noindex) until provincial tables are reviewed.',
            ],
          },
          {
            heading: 'Browser-only privacy & separate preferences',
            paragraphs: [
              'All calculations run locally in your browser without accounts or server uploads. Your selected country (Canada) and language (English or Français) are saved independently in browser local storage.',
            ],
          },
        ],
      },
      contact: {
        title: 'Contact infokit Canada',
        seoTitle: 'Contact | infokit Canada',
        seoDescription: 'Send feedback, bug reports, or calculator suggestions for infokit Canada.',
        lead: 'Email us directly at business0808@naver.com with feedback, corrections, or suggestions for Canadian calculators.',
        sections: [
          {
            heading: '1. How to reach us & topics we welcome',
            paragraphs: [
              'You can contact us via your email app for calculation discrepancies, broken links, translation suggestions (English or French), or ideas for Canadian browser utilities.',
            ],
            bullets: [
              'Include the page URL (for example, /ca/gst-hst-calculator/) and your browser name.',
              'Share hypothetical sample numbers rather than real personal figures so issues can be reproduced safely.',
            ],
          },
          {
            heading: '2. Privacy reminder & response scope',
            paragraphs: [
              'Please do not email Social Insurance Numbers (SINs), tax returns, pay stubs, or sensitive personal records. infokit provides general informational utilities only and cannot answer individual tax, legal, or financial planning inquiries.',
            ],
          },
        ],
      },
      privacy: {
        title: 'Privacy Policy — infokit Canada',
        seoTitle: 'Privacy Policy | infokit Canada',
        seoDescription: 'Privacy details for infokit Canada covering browser storage, optional weather and FX requests, analytics, and ads.',
        lead: 'infokit requires no account and does not transmit calculator inputs or local files to infokit servers. Last updated: 2026-12-28.',
        sections: [
          {
            heading: '1. Local storage & third-party services',
            paragraphs: [
              'Selected country, language, weather city, recent tool history, and short-lived weather or exchange-rate caches stay inside your browser storage and can be cleared anytime.',
            ],
            bullets: [
              'Open-Meteo (weather widget): receives only coordinates for your chosen city or your location after you press the location button.',
              'Frankfurter (shared currency converter): receives only the base currency code for ECB reference rates (no amounts or personal data).',
              'IP-based country detection (currently paused): disabled under Korean-first default mode, so no automatic country lookup runs on the root page.',
              'Google Fonts: standard browser requests to load page typography.',
              'Email inquiries: messages to business0808@naver.com are sent directly via your email client.',
            ],
            links: [
              {label: 'Open-Meteo terms', href: 'https://open-meteo.com/en/terms'},
              {label: 'Frankfurter project', href: 'https://www.frankfurter.app/'},
              {label: 'Google Privacy Policy', href: 'https://policies.google.com/privacy'},
            ],
          },
          {
            heading: '2. Cookies, analytics, and advertising',
            paragraphs: [
              'We use Google Analytics 4 for aggregate page statistics and Google AdSense for advertising. Calculator inputs and local files are not sent to analytics. Manage cookies in your browser or use the official links below.',
            ],
            links: [
              {label: 'Google advertising & cookies', href: 'https://policies.google.com/technologies/ads'},
              {label: 'Google My Ad Center', href: 'https://myadcenter.google.com/'},
              {label: 'Google Analytics opt-out', href: 'https://tools.google.com/dlpage/gaoptout'},
            ],
          },
        ],
      },
      terms: {
        title: 'Terms of Use — infokit Canada',
        seoTitle: 'Terms of Use | infokit Canada',
        seoDescription: 'Terms of use for infokit Canada.',
        lead: 'infokit Canada is provided free of charge without sign-up for general informational reference. Last updated: 2026-12-28.',
        sections: [
          {
            heading: '1. Permitted use & intellectual property',
            paragraphs: [
              'You may use infokit Canada calculators and local browser utilities freely for personal, educational, and general planning purposes. Automated scraping, mirroring, or unauthorized commercial republication of site content, design, or code is not permitted.',
            ],
          },
          {
            heading: '2. User responsibility & local backups',
            paragraphs: [
              'PDF, image, and data tools process files directly inside your browser without altering your originals. Always keep backup copies of important documents and review exported files before relying on them.',
            ],
          },
          {
            heading: '3. Service changes & limitations',
            paragraphs: [
              'Calculators, reference parameters, and site features may be updated, paused, or removed without prior notice as official tax rules or browser technologies change. Estimates do not constitute tax, legal, or financial advice—confirm obligations with the Canada Revenue Agency (CRA) or licensed professionals.',
            ],
          },
        ],
      },
      disclaimer: {
        title: 'Calculation Basis & Disclaimer — infokit Canada',
        seoTitle: 'Disclaimer | infokit Canada',
        seoDescription: 'Scope and disclaimer for infokit Canada live calculators and tools in verification.',
        lead: 'Federal income tax, GST/HST, RRSP, and mortgage calculators provide general estimates only. Provincial tax and paycheque calculators remain in verification.',
        sections: [
          {
            heading: '1. Limits of live estimates',
            paragraphs: [
              'The 2026 Federal Tax Calculator covers federal brackets and the Basic Personal Amount only—it does not include provincial/territorial taxes, surtaxes, CPP/QPP, EI, or specialized tax credits. Mortgage outputs use standard amortization and exclude lender fees, CMHC insurance, or closing costs.',
            ],
          },
          {
            heading: '2. Verification before publishing',
            paragraphs: [
              'We never publish unverified provincial or federal tax formulas. Provincial income tax and paycheque estimators remain paused until full table review is complete. Always verify final returns and payroll figures against official CRA or Revenu Québec publications.',
            ],
          },
        ],
      },
    },
  },

  'fr-CA': {
    brandSubtitle: 'CA · FR',
    switcherAriaLabel: 'Choisir le pays et la langue',
    switcherTitle: 'Pays / Langue',
    currentRegionLabel: 'Région actuelle',
    nav: {
      home: 'Accueil',
      calculators: 'Catégories',
      planned: 'En vérification',
      about: 'À propos',
      contact: 'Contact',
      openMenu: 'Ouvrir le menu',
      closeMenu: 'Fermer le menu',
      mainMenuLabel: 'Navigation principale',
      mobileMenuLabel: 'Navigation mobile',
    },
    hero: {
      title: 'Des outils canadiens pratiques, directement dans votre navigateur.',
      subtitle: 'Outils bilingues infokit Canada (CAD $, AAAA-MM-JJ) : impôt fédéral, TPS/TVH, REER et hypothèque sont disponibles. Les outils d’impôt provincial et de paie sont en vérification.',
      searchPlaceholder: 'Rechercher impôt fédéral, TPS/TVH, REER, hypothèque...',
      searchLabel: 'Rechercher des outils Canada (français)',
      clearSearch: 'Effacer la recherche',
      noResults: 'Aucun outil ou catégorie trouvé.',
      viewAllTools: 'Voir les catégories',
    },
    sections: {
      categories: 'Catégories',
      availableTools: 'Outils disponibles',
      plannedTools: 'Calculateurs Canada en vérification',
      plannedNotice: 'Les calculateurs d’impôt fédéral, TPS/TVH, REER et hypothèque sont actifs. Les outils d’impôt provincial et de paie demeurent en vérification avant leur publication.',
      recentTools: 'Consultés récemment',
      clearRecent: 'Effacer l’historique',
      officialResources: 'Ressources officielles du Canada',
      availableBadge: 'Disponible',
      comingSoonBadge: 'En vérification',
      openCalculator: 'Ouvrir',
      viewDetails: 'Voir les détails',
      allRegionsLink: 'infokit Canada (FR)',
    },
    categories: {
      'tax-salary': {
        label: 'Paie et impôts',
        description: 'Impôt fédéral et REER disponibles; impôt provincial et paie en vérification.',
      },
      'vat-sales': {
        label: 'TPS / TVH / TVQ',
        description: 'Taxes de vente TPS/TVH par province et territoire canadien (disponible).',
      },
      'mortgage-loan': {
        label: 'Hypothèques et prêts',
        description: 'Calculs hypothécaires canadiens en CAD (disponible).',
      },
      everyday: {
        label: 'Outils courants',
        description: 'Utilitaires rapides sans inscription dans le navigateur.',
      },
    },
    weather: {
      sectionAria: 'Date locale, heure et météo actuelle',
      checkingTime: 'Synchronisation de l’heure',
      loading: 'Chargement de la météo...',
      error: 'Météo indisponible pour le moment',
      humidityLabel: 'Humidité',
      staleLabel: '(en cache)',
      selectLabel: 'Choisir une ville canadienne',
      currentLocation: 'Position actuelle',
      geoButtonLabel: 'Afficher la météo de ma position',
      refreshLabel: 'Actualiser la météo',
      geoUnsupported: 'La géolocalisation n’est pas prise en charge par ce navigateur.',
      geoDenied: 'Autorisation de localisation refusée ou indisponible.',
      conditions: {
        clear: 'Dégagé',
        mostlyClear: 'Généralement dégagé',
        partlyCloudy: 'Partiellement nuageux',
        cloudy: 'Nuageux',
        fog: 'Brouillard',
        drizzle: 'Bruine',
        rain: 'Pluie',
        shower: 'Averses',
        snow: 'Neige',
        thunder: 'Orage',
        overcast: 'Couvert',
      },
    },
    toolPage: {
      backToHome: 'Retour à l’accueil Canada (FR)',
      referenceYearLabel: 'Année de référence',
      currencyLabel: 'Devise',
      formulaTitle: 'Méthode de calcul',
      scopeTitle: 'Portée et remarques',
      faqTitle: 'Questions fréquentes',
      officialLinksTitle: 'Sources officielles',
      relatedToolsTitle: 'Autres outils',
      copyResult: 'Copier le résultat',
      copied: 'Copié',
      printPdf: 'Imprimer / PDF',
      reset: 'Réinitialiser',
      validationError: 'Veuillez entrer des nombres valides.',
      comingSoonTitle: 'En cours de vérification officielle',
      comingSoonBody: 'Les taux fédéraux et provinciaux sont vérifiés avant toute mise en ligne.',
      comingSoonInputsTitle: 'Champs prévus',
      disclaimerNote: 'Résultats fournis à titre informatif seulement; ne constituent pas un avis fiscal ou financier.',
      resultHeading: 'Résultats estimés',
      invalidInput: 'Veuillez entrer un nombre valide positif ou nul.',
    },
    footer: {
      description: 'infokit Canada (français) prend en charge la locale fr-CA, le dollar canadien (CAD) et le format AAAA-MM-JJ avec quatre calculateurs actifs.',
      linksAria: 'Liens du pied de page',
      disclaimer: 'À titre informatif seulement. Vérifiez les règles officielles auprès de l’Agence du revenu du Canada (ARC) ou de Revenu Québec.',
      copyright: '© 2027 infokit. Tous droits réservés.',
      links: {
        about: 'À propos',
        contact: 'Contact',
        privacy: 'Confidentialité',
        terms: 'Conditions d’utilisation',
        disclaimer: 'Avertissement',
      },
      homeLink: 'infokit Canada (FR)',
      koreaEditionLink: 'Corée (한국어)',
    },
    infoPages: {
      about: {
        title: 'À propos d’infokit Canada (français)',
        seoTitle: 'À propos | infokit Canada (FR)',
        seoDescription: 'Découvrez les calculateurs bilingues disponibles sur infokit Canada (FR) et notre approche de vérification.',
        lead: 'infokit Canada offre des URL dédiées (/ca/ et /ca/fr/) ainsi que quatre calculateurs de référence actifs en français.',
        sections: [
          {
            heading: 'Outils actifs et vérifications',
            paragraphs: [
              'L’impôt fédéral, la TPS/TVH, le REER et le prêt hypothécaire sont actuellement actifs en plus des utilitaires communs. Les calculateurs d’impôt provincial et de paie restent en vérification (non indexés) jusqu’à validation complète.',
            ],
          },
          {
            heading: 'Traitement local et préférences séparées',
            paragraphs: [
              'Tous les calculs s’effectuent dans votre navigateur sans compte. Votre choix de pays (Canada) et de langue (Français ou English) est sauvegardé séparément.',
            ],
          },
        ],
      },
      contact: {
        title: 'Nous joindre — infokit Canada (FR)',
        seoTitle: 'Contact | infokit Canada (FR)',
        seoDescription: 'Transmettre vos commentaires ou demandes d’outils pour le Canada.',
        lead: 'Écrivez-nous directement à business0808@naver.com pour signaler un problème ou proposer une amélioration.',
        sections: [
          {
            heading: '1. Sujets acceptés et informations utiles',
            paragraphs: [
              'Vous pouvez nous contacter pour signaler une erreur de calcul, un lien rompu, une amélioration de traduction française ou suggérer un nouvel utilitaire canadien.',
            ],
            bullets: [
              'Précisez l’URL de la page concernée et le navigateur utilisé.',
              'Utilisez des montants fictifs afin de reproduire un problème sans partager de données réelles.',
            ],
          },
          {
            heading: '2. Protection des renseignements et portée',
            paragraphs: [
              'Ne transmettez aucun numéro d’assurance sociale (NAS), relevé fiscal, talon de paie ni document personnel sensible. Aucun conseil fiscal, juridique ou financier individuel n’est fourni.',
            ],
          },
        ],
      },
      privacy: {
        title: 'Politique de confidentialité — infokit Canada (FR)',
        seoTitle: 'Confidentialité | infokit Canada (FR)',
        seoDescription: 'Transparence sur le stockage local, la météo, la conversion de devises, Google Analytics et AdSense.',
        lead: 'Aucun compte n’est requis et aucune donnée financière saisie n’est envoyée aux serveurs d’infokit. Mise à jour : 2026-12-28.',
        sections: [
          {
            heading: '1. Stockage local et services tiers',
            paragraphs: [
              'Vos préférences de pays, de langue, de ville météo et vos caches temporaires demeurent dans le stockage local de votre navigateur et peuvent être effacés à tout moment.',
            ],
            bullets: [
              'Open-Meteo (météo) : reçoit uniquement les coordonnées de la ville choisie ou votre position après clic explicite.',
              'Frankfurter (convertisseur de devises partagé) : transmet uniquement le code de devise de base pour les taux de référence de la BCE (sans montant ni donnée personnelle).',
              'Détection de pays par IP (actuellement en pause) : désactivée en mode coréen prioritaire ; aucune requête automatique n’est effectuée à la racine.',
              'Google Fonts : requêtes standard pour le chargement des polices.',
              'Contact e-mail : les messages à business0808@naver.com passent directement par votre application de messagerie.',
            ],
            links: [
              {label: 'Conditions Open-Meteo', href: 'https://open-meteo.com/en/terms'},
              {label: 'Projet Frankfurter', href: 'https://www.frankfurter.app/'},
              {label: 'Règles de confidentialité Google', href: 'https://policies.google.com/privacy'},
            ],
          },
          {
            heading: '2. Cookies, analyse et publicité',
            paragraphs: [
              'Nous utilisons Google Analytics 4 (statistiques agrégées) et Google AdSense (publicité). Les saisies des calculateurs et fichiers locaux ne sont pas envoyés aux outils d’analyse.',
            ],
            links: [
              {label: 'Publicité et cookies Google', href: 'https://policies.google.com/technologies/ads'},
              {label: 'Mon centre publicitaire Google', href: 'https://myadcenter.google.com/'},
              {label: 'Désactivation Google Analytics', href: 'https://tools.google.com/dlpage/gaoptout'},
            ],
          },
        ],
      },
      terms: {
        title: 'Conditions d’utilisation — infokit Canada (FR)',
        seoTitle: 'Conditions d’utilisation | infokit Canada (FR)',
        seoDescription: 'Conditions d’utilisation d’infokit Canada en français.',
        lead: 'infokit Canada (FR) est offert gratuitement et sans inscription à titre de référence informative. Mise à jour : 2026-12-28.',
        sections: [
          {
            heading: '1. Usage autorisé',
            paragraphs: [
              'Les pages et utilitaires sont destinés à un usage personnel, éducatif et informatif directement dans votre navigateur. La reproduction commerciale, la copie intégrale ou l’extraction automatisée sans autorisation sont interdites.',
            ],
          },
          {
            heading: '2. Responsabilité et sauvegardes locales',
            paragraphs: [
              'Les outils PDF, image et tableur traitent vos fichiers localement sans modifier les originaux. Conservez toujours des copies de sauvegarde de vos documents importants et vérifiez le résultat avant usage.',
            ],
          },
          {
            heading: '3. Évolution et interruption du service',
            paragraphs: [
              'Les calculateurs, barèmes de référence et fonctionnalités peuvent être modifiés, suspendus ou retirés sans préavis selon l’évolution réglementaire ou technique. Consultez l’Agence du revenu du Canada (ARC), Revenu Québec ou un professionnel qualifié pour vos décisions officielles.',
            ],
          },
        ],
      },
      disclaimer: {
        title: 'Base de calcul et avertissement — infokit Canada (FR)',
        seoTitle: 'Avertissement | infokit Canada (FR)',
        seoDescription: 'Portée et avertissement des calculateurs actifs d’infokit Canada (FR).',
        lead: 'Les calculateurs d’impôt fédéral, TPS/TVH, REER et hypothèque fournissent des estimations générales seulement; les outils provinciaux et de paie restent en vérification.',
        sections: [
          {
            heading: '1. Limites des estimations actives',
            paragraphs: [
              'Le calculateur d’impôt fédéral 2026 couvre uniquement les paliers fédéraux et le montant personnel de base, sans les impôts provinciaux, les cotisations RRQ/RPC, l’assurance-emploi ni les crédits spécialisés. Les calculs hypothécaires excluent les frais de clôture et l’assurance prêt.',
            ],
          },
          {
            heading: '2. Vérification officielle avant publication',
            paragraphs: [
              'Aucune formule provinciale ou fédérale non vérifiée n’est affichée. Vérifiez toujours vos obligations auprès de l’ARC, de Revenu Québec ou d’un professionnel autorisé avant toute déclaration.',
            ],
          },
        ],
      },
    },
  },

  'en-AU': {
    brandSubtitle: 'AU',
    switcherAriaLabel: 'Select country and language',
    switcherTitle: 'Country / Language',
    currentRegionLabel: 'Current region',
    nav: {
      home: 'Home',
      calculators: 'Categories',
      planned: 'Tools',
      about: 'About',
      contact: 'Contact',
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
      mainMenuLabel: 'Primary navigation',
      mobileMenuLabel: 'Mobile navigation',
    },
    hero: {
      title: 'Practical Australian tools, right in your browser.',
      subtitle: 'Run free Australian calculators directly in your browser (AUD $, DD/MM/YYYY): income tax, Medicare levy, superannuation, GST, and home loan repayments.',
      searchPlaceholder: 'Search income tax, Medicare levy, super, GST, home loan...',
      searchLabel: 'Search Australia tools',
      clearSearch: 'Clear search',
      noResults: 'No matching tools or categories found.',
      viewAllTools: 'Explore categories',
    },
    sections: {
      categories: 'Categories',
      availableTools: 'Available tools',
      plannedTools: 'All regional calculators are live',
      plannedNotice: 'Income tax, Medicare levy, superannuation, GST, and home loan calculators are available above as general estimates aligned with reference thresholds.',
      recentTools: 'Recently viewed',
      clearRecent: 'Clear history',
      officialResources: 'Official Australian resources',
      availableBadge: 'Available',
      comingSoonBadge: 'Reference',
      openCalculator: 'Open',
      viewDetails: 'View details',
      allRegionsLink: 'infokit Australia',
    },
    categories: {
      'tax-salary': {
        label: 'Pay, Tax & Super',
        description: 'Income tax, Medicare levy, and superannuation reference calculators.',
      },
      'vat-sales': {
        label: 'GST',
        description: 'Add or remove 10% Australian GST quickly.',
      },
      'mortgage-loan': {
        label: 'Home Loans',
        description: 'Principal & interest repayment estimates in AUD.',
      },
      everyday: {
        label: 'Everyday Tools',
        description: 'Fast universal browser utilities with no sign-up required.',
      },
    },
    weather: {
      sectionAria: 'Local date, time, and current weather',
      checkingTime: 'Syncing local clock',
      loading: 'Loading weather...',
      error: 'Weather unavailable right now',
      humidityLabel: 'Humidity',
      staleLabel: '(cached)',
      selectLabel: 'Select Australian city for weather',
      currentLocation: 'Current location',
      geoButtonLabel: 'Use my current location for weather',
      refreshLabel: 'Refresh weather',
      geoUnsupported: 'Geolocation is not supported in this browser.',
      geoDenied: 'Location permission was denied or unavailable.',
      conditions: {
        clear: 'Clear',
        mostlyClear: 'Mostly clear',
        partlyCloudy: 'Partly cloudy',
        cloudy: 'Cloudy',
        fog: 'Fog',
        drizzle: 'Drizzle',
        rain: 'Rain',
        shower: 'Showers',
        snow: 'Snow',
        thunder: 'Thunderstorm',
        overcast: 'Overcast',
      },
    },
    toolPage: {
      backToHome: 'Back to Australia home',
      referenceYearLabel: 'Financial year',
      currencyLabel: 'Currency',
      formulaTitle: 'Calculation method',
      scopeTitle: 'Scope & notes',
      faqTitle: 'Frequently asked questions',
      officialLinksTitle: 'Official resources',
      relatedToolsTitle: 'More tools',
      copyResult: 'Copy result',
      copied: 'Copied',
      printPdf: 'Print / Save PDF',
      reset: 'Reset',
      validationError: 'Please enter valid numbers.',
      comingSoonTitle: 'Pending official ATO verification',
      comingSoonBody: 'We verify official financial-year brackets and thresholds before launching any calculator.',
      comingSoonInputsTitle: 'Planned inputs',
      disclaimerNote: 'General information only—not personal financial, tax, or credit advice.',
      resultHeading: 'Estimated results',
      invalidInput: 'Enter a valid non-negative number.',
    },
    footer: {
      description: 'infokit Australia delivers browser-based reference calculators formatted in AUD ($) and DD/MM/YYYY dates: income tax, Medicare levy, super, GST, and home loans.',
      linksAria: 'Footer links',
      disclaimer: 'General information only. Always confirm tax and super details with the ATO or Moneysmart.',
      copyright: '© 2027 infokit. All rights reserved.',
      links: {
        about: 'About',
        contact: 'Contact',
        privacy: 'Privacy Policy',
        terms: 'Terms of Use',
        disclaimer: 'Disclaimer',
      },
      homeLink: 'infokit Australia',
      koreaEditionLink: 'Korea (한국어)',
    },
    infoPages: {
      about: {
        title: 'About infokit Australia',
        seoTitle: 'About | infokit Australia',
        seoDescription: 'Learn about infokit Australia’s live reference calculators, service scope, and browser-only design.',
        lead: 'infokit Australia provides five browser-based reference calculators tailored for Australian English, AUD ($) formatting, and DD/MM/YYYY dates.',
        sections: [
          {
            heading: '1. Purpose & available calculators',
            paragraphs: [
              'Our goal is to make everyday Australian tax, superannuation, and repayment checks quick, transparent, and distraction-free without accounts or paywalls.',
              'Live calculators currently include Income Tax (2025–26 & 2026–27 ATO resident brackets), Medicare Levy (2% standard), Superannuation Guarantee (12.0%), GST (10%), and Home Loan principal-and-interest repayments, alongside shared PDF, image, CSV/JSON, and text utilities.',
            ],
          },
          {
            heading: '2. Service scope & local processing',
            paragraphs: [
              'All calculations and file tools run locally inside your browser without uploading entered values or documents to infokit servers. infokit Australia does not provide personal financial, tax, or credit advice, and does not include a per-pay-cycle PAYG withholding-table calculator.',
            ],
          },
        ],
      },
      contact: {
        title: 'Contact infokit Australia',
        seoTitle: 'Contact | infokit Australia',
        seoDescription: 'Reach the infokit team with Australian calculator suggestions or bug reports.',
        lead: 'Email us directly at business0808@naver.com with feedback, bug reports, or new calculator ideas.',
        sections: [
          {
            heading: '1. Inquiry topics & helpful details',
            paragraphs: [
              'Get in touch to report a calculation discrepancy, suggest an update when ATO thresholds change, flag a display bug, or propose a practical browser utility.',
            ],
            bullets: [
              'Include the page URL and browser version used.',
              'Provide hypothetical sample figures instead of personal financial data.',
            ],
          },
          {
            heading: '2. Privacy reminder & scope',
            paragraphs: [
              'Please do not send TFNs, payslips, tax assessments, or sensitive personal records by email. We cannot offer individual tax, superannuation, legal, or lending advice.',
            ],
          },
        ],
      },
      privacy: {
        title: 'Privacy Policy — infokit Australia',
        seoTitle: 'Privacy Policy | infokit Australia',
        seoDescription: 'Privacy details covering browser storage, optional weather and FX lookups, analytics, and ads.',
        lead: 'No account is required and entered calculator figures stay on your device. Last updated: 2026-12-28.',
        sections: [
          {
            heading: '1. Browser storage & external services',
            paragraphs: [
              'Region, language, weather city, recent tool history, and short-lived weather or exchange-rate caches stay inside your browser storage and can be cleared anytime.',
            ],
            bullets: [
              'Open-Meteo (weather widget): receives only coordinates for your chosen city or your location after you press the location button.',
              'Frankfurter (shared currency converter): receives only the base currency code for ECB reference rates (no amounts or personal data).',
              'IP-based country detection (currently paused): disabled under Korean-first default mode, so no automatic lookup runs on the root page.',
              'Google Fonts: standard browser requests to load page fonts.',
              'Email inquiries: messages to business0808@naver.com go directly through your email app.',
            ],
            links: [
              {label: 'Open-Meteo terms', href: 'https://open-meteo.com/en/terms'},
              {label: 'Frankfurter project', href: 'https://www.frankfurter.app/'},
              {label: 'Google Privacy Policy', href: 'https://policies.google.com/privacy'},
            ],
          },
          {
            heading: '2. Cookies, analytics, and advertising',
            paragraphs: [
              'We use Google Analytics 4 for aggregate visit stats and Google AdSense for advertising. Calculator inputs and local files are not sent to analytics. Manage cookies in your browser or via the official links below.',
            ],
            links: [
              {label: 'Google advertising & cookies', href: 'https://policies.google.com/technologies/ads'},
              {label: 'Google My Ad Center', href: 'https://myadcenter.google.com/'},
              {label: 'Google Analytics opt-out', href: 'https://tools.google.com/dlpage/gaoptout'},
            ],
          },
        ],
      },
      terms: {
        title: 'Terms of Use — infokit Australia',
        seoTitle: 'Terms of Use | infokit Australia',
        seoDescription: 'Terms of use for infokit Australia.',
        lead: 'Free informational platform available without sign-up or financial-advice warranties. Last updated: 2026-12-28.',
        sections: [
          {
            heading: '1. Permitted use',
            paragraphs: [
              'infokit Australia is provided for personal and general informational reference directly in your browser. Automated scraping, mirroring, or unauthorized commercial redistribution of site content, design, or code is prohibited.',
            ],
          },
          {
            heading: '2. User responsibility & backups',
            paragraphs: [
              'Local PDF, image, and data tools do not overwrite original files, but you should always keep backup copies of important documents and review generated outputs before use.',
            ],
          },
          {
            heading: '3. Service changes & limitations',
            paragraphs: [
              'Calculators and reference thresholds may be updated, paused, or removed without notice as statutory rules or browser capabilities evolve. Always verify tax, super, and loan obligations via the ATO, Moneysmart, or licensed advisers.',
            ],
          },
        ],
      },
      disclaimer: {
        title: 'Calculation Basis & Disclaimer — infokit Australia',
        seoTitle: 'Disclaimer | infokit Australia',
        seoDescription: 'Scope and general-information disclaimer for infokit Australia calculators.',
        lead: 'Australian income tax, Medicare levy, superannuation, GST, and home loan calculators provide general estimates only—not personal financial, tax, or credit advice.',
        sections: [
          {
            heading: '1. Scope & calculation limits',
            paragraphs: [
              'Reference calculations assume standard resident rules and exclude Medicare Levy Surcharge (MLS), low-income phase-ins, HELP/HECS repayments, offsets, salary sacrifice, lender fees, and offset-account effects. Superannuation estimates reflect the standard 12.0% SG rate capped at the annual earnings base.',
            ],
          },
          {
            heading: '2. Checking official guidance',
            paragraphs: [
              'Before lodging tax returns, setting payroll, or committing to a loan, confirm current thresholds and individual rules with the ATO, Moneysmart, your super fund, or a licensed adviser.',
            ],
          },
        ],
      },
    },
  },

  'en-IN': {
    brandSubtitle: 'IN',
    switcherAriaLabel: 'Select country and language',
    switcherTitle: 'Country / Language',
    currentRegionLabel: 'Current region',
    nav: {
      home: 'Home',
      calculators: 'Categories',
      planned: 'Tools',
      about: 'About',
      contact: 'Contact',
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
      mainMenuLabel: 'Primary navigation',
      mobileMenuLabel: 'Mobile navigation',
    },
    hero: {
      title: 'Practical India calculators, built for clarity.',
      subtitle: 'Run practical India calculators in your browser with INR (₹), Indian digit grouping, and DD-MM-YYYY dates: income tax, GST, EPF, and home loan EMI.',
      searchPlaceholder: 'Search income tax, GST, EPF, home loan EMI...',
      searchLabel: 'Search India tools',
      clearSearch: 'Clear search',
      noResults: 'No matching tools or categories found.',
      viewAllTools: 'Explore categories',
    },
    sections: {
      categories: 'Categories',
      availableTools: 'Available tools',
      plannedTools: 'All regional calculators are live',
      plannedNotice: 'Income tax, GST, EPF, and home loan EMI calculators are available above as reference estimates.',
      recentTools: 'Recently viewed',
      clearRecent: 'Clear history',
      officialResources: 'Official Indian resources',
      availableBadge: 'Available',
      comingSoonBadge: 'Reference',
      openCalculator: 'Open',
      viewDetails: 'View details',
      allRegionsLink: 'infokit India',
    },
    categories: {
      'tax-salary': {
        label: 'Salary & Income Tax',
        description: 'Income tax and EPF contribution reference calculators.',
      },
      'vat-sales': {
        label: 'GST',
        description: 'Exclusive & inclusive GST across common Indian slabs.',
      },
      'mortgage-loan': {
        label: 'Home Loan & EMI',
        description: 'Monthly EMI and total interest breakdown in INR.',
      },
      everyday: {
        label: 'Everyday Tools',
        description: 'Fast universal browser utilities without login.',
      },
    },
    weather: {
      sectionAria: 'Local date, time, and current weather',
      checkingTime: 'Syncing local clock',
      loading: 'Loading weather...',
      error: 'Weather unavailable right now',
      humidityLabel: 'Humidity',
      staleLabel: '(cached)',
      selectLabel: 'Select Indian city for weather',
      currentLocation: 'Current location',
      geoButtonLabel: 'Use my current location for weather',
      refreshLabel: 'Refresh weather',
      geoUnsupported: 'Geolocation is not supported in this browser.',
      geoDenied: 'Location permission was denied or unavailable.',
      conditions: {
        clear: 'Clear',
        mostlyClear: 'Mostly clear',
        partlyCloudy: 'Partly cloudy',
        cloudy: 'Cloudy',
        fog: 'Fog',
        drizzle: 'Drizzle',
        rain: 'Rain',
        shower: 'Showers',
        snow: 'Snow',
        thunder: 'Thunderstorm',
        overcast: 'Overcast',
      },
    },
    toolPage: {
      backToHome: 'Back to India home',
      referenceYearLabel: 'Assessment year',
      currencyLabel: 'Currency',
      formulaTitle: 'Calculation method',
      scopeTitle: 'Scope & notes',
      faqTitle: 'Frequently asked questions',
      officialLinksTitle: 'Official resources',
      relatedToolsTitle: 'More tools',
      copyResult: 'Copy result',
      copied: 'Copied',
      printPdf: 'Print / Save PDF',
      reset: 'Reset',
      validationError: 'Please enter valid numbers.',
      comingSoonTitle: 'Pending official verification',
      comingSoonBody: 'Official Income Tax Department and GST slabs are verified before launching any tool.',
      comingSoonInputsTitle: 'Planned inputs',
      disclaimerNote: 'Informational reference only—not tax, legal, or financial advice.',
      resultHeading: 'Estimated results',
      invalidInput: 'Enter a valid non-negative number.',
    },
    footer: {
      description: 'infokit India delivers browser-local calculators with INR (₹), Indian numbering (en-IN), and DD-MM-YYYY date formatting: income tax, GST, EPF, and EMI.',
      linksAria: 'Footer links',
      disclaimer: 'For informational reference only. Confirm official tax and GST requirements with the Income Tax Department or GST Council.',
      copyright: '© 2027 infokit. All rights reserved.',
      links: {
        about: 'About',
        contact: 'Contact',
        privacy: 'Privacy Policy',
        terms: 'Terms of Use',
        disclaimer: 'Disclaimer',
      },
      homeLink: 'infokit India',
      koreaEditionLink: 'Korea (한국어)',
    },
    infoPages: {
      about: {
        title: 'About infokit India',
        seoTitle: 'About | infokit India',
        seoDescription: 'Overview of infokit India’s live income tax, GST, EPF, and home loan EMI calculators.',
        lead: 'infokit India offers four live reference calculators formatted for INR currency, Indian numbering (lakhs/crores), and DD-MM-YYYY dates.',
        sections: [
          {
            heading: '1. Purpose & live features',
            paragraphs: [
              'infokit India helps residents run quick, clear estimates without sign-up or clutter. Live calculators cover New Regime Income Tax (FY 2025–26 / 2026–27), GST (0%–28% with CGST/SGST split), EPF contributions (12% employee / 8.33% EPS / 3.67% EPF), and reducing-balance Home Loan EMI, alongside shared PDF, image, CSV/JSON, and text tools.',
            ],
          },
          {
            heading: '2. Service scope & local design',
            paragraphs: [
              'Every calculation and file utility executes inside your browser with no server uploads. Note that Old Tax Regime deductions (such as Section 80C or HRA) are not currently modeled, and outputs are strictly informational rather than tax filing or investment advice.',
            ],
          },
        ],
      },
      contact: {
        title: 'Contact infokit India',
        seoTitle: 'Contact | infokit India',
        seoDescription: 'Send feedback or request India calculators via email.',
        lead: 'Reach us directly at business0808@naver.com with bug reports, formula updates, or suggestions.',
        sections: [
          {
            heading: '1. What you can write to us about',
            paragraphs: [
              'Use email to report calculation or formatting errors, notify us of updated statutory slabs, flag broken links, or suggest practical utilities for India.',
            ],
            bullets: [
              'Share the page URL and browser version.',
              'Include hypothetical sample numbers only rather than real personal figures.',
            ],
          },
          {
            heading: '2. Privacy reminder & scope',
            paragraphs: [
              'Please do not send PAN, Aadhaar, payslips, bank statements, or sensitive financial documents by email. Individual tax, EPF, or legal advice is not provided.',
            ],
          },
        ],
      },
      privacy: {
        title: 'Privacy Policy — infokit India',
        seoTitle: 'Privacy Policy | infokit India',
        seoDescription: 'Privacy details for infokit India covering browser storage, optional weather and FX requests, analytics, and ads.',
        lead: 'infokit requires no login and stores calculator preferences solely inside your browser. Last updated: 2026-12-28.',
        sections: [
          {
            heading: '1. Local storage & external services',
            paragraphs: [
              'Entered values and local files are never uploaded to infokit servers. Browser storage holds only optional preferences (region, language, weather city, history, and short-lived weather or exchange-rate caches).',
            ],
            bullets: [
              'Open-Meteo (weather widget): receives only coordinates for your chosen city or your location after you press the location button.',
              'Frankfurter (shared currency converter): receives only the base currency code for ECB reference rates (no amounts or personal data).',
              'IP-based country detection (currently paused): disabled under Korean-first default mode, so no automatic lookup runs on the root page.',
              'Google Fonts: standard browser requests to load display fonts.',
              'Email inquiries: messages to business0808@naver.com go straight through your email app.',
            ],
            links: [
              {label: 'Open-Meteo terms', href: 'https://open-meteo.com/en/terms'},
              {label: 'Frankfurter project', href: 'https://www.frankfurter.app/'},
              {label: 'Google Privacy Policy', href: 'https://policies.google.com/privacy'},
            ],
          },
          {
            heading: '2. Cookies, analytics, and advertising',
            paragraphs: [
              'Google Analytics 4 measures aggregate page traffic and Google AdSense serves ads. Calculator inputs and local files are not sent to analytics. Manage cookies in your browser or via the official links below.',
            ],
            links: [
              {label: 'Google advertising & cookies', href: 'https://policies.google.com/technologies/ads'},
              {label: 'Google My Ad Center', href: 'https://myadcenter.google.com/'},
              {label: 'Google Analytics opt-out', href: 'https://tools.google.com/dlpage/gaoptout'},
            ],
          },
        ],
      },
      terms: {
        title: 'Terms of Use — infokit India',
        seoTitle: 'Terms of Use | infokit India',
        seoDescription: 'Terms of use for infokit India.',
        lead: 'infokit India is provided free of charge without registration for general reference. Last updated: 2026-12-28.',
        sections: [
          {
            heading: '1. Permitted use',
            paragraphs: [
              'Pages and utilities may be used freely for personal and informational reference directly in your browser. Automated scraping, mirroring, or unauthorized commercial republication is not permitted.',
            ],
          },
          {
            heading: '2. User responsibility & backups',
            paragraphs: [
              'Browser-local document, image, and spreadsheet utilities leave your original files untouched. Always keep backups of important files and verify downloaded results.',
            ],
          },
          {
            heading: '3. Service changes & official verification',
            paragraphs: [
              'Tools and reference parameters may be updated, suspended, or removed without notice when statutory rates or browser features change. Confirm final tax, EPF, or GST filings with official government portals or a Chartered Accountant.',
            ],
          },
        ],
      },
      disclaimer: {
        title: 'Calculation Basis & Disclaimer — infokit India',
        seoTitle: 'Disclaimer | infokit India',
        seoDescription: 'Reference scope and disclaimer for infokit India calculators.',
        lead: 'India income tax, GST, EPF, and home loan EMI calculators provide general estimates only—not tax, legal, or financial advice.',
        sections: [
          {
            heading: '1. Calculation assumptions & limits',
            paragraphs: [
              'The Income Tax Calculator models the New Regime only (₹75,000 standard deduction, Section 87A rebate, and 4% cess) and excludes Old Regime exemptions, capital gains, and surcharges. GST outputs show standard slabs with CGST/SGST split and omit special cesses; EMI calculations assume fixed reducing-balance rates without processing fees.',
            ],
          },
          {
            heading: '2. Verify against official rules',
            paragraphs: [
              'Always confirm final tax, GST, EPF, and loan terms against the latest Income Tax Department, GST Council, EPFO, or lender documentation before acting on any estimate.',
            ],
          },
        ],
      },
    },
  },

  'pt-BR': {
    brandSubtitle: 'BR',
    switcherAriaLabel: 'Selecionar país e idioma',
    switcherTitle: 'País / Idioma',
    currentRegionLabel: 'Região atual',
    nav: {
      home: 'Início',
      calculators: 'Categorias',
      planned: 'Ferramentas',
      about: 'Sobre',
      contact: 'Contato',
      openMenu: 'Abrir menu',
      closeMenu: 'Fechar menu',
      mainMenuLabel: 'Navegação principal',
      mobileMenuLabel: 'Navegação móvel',
    },
    hero: {
      title: 'Ferramentas práticas, direto no navegador.',
      subtitle: 'Use calculadoras práticas para o Brasil direto no navegador (BRL R$, DD/MM/AAAA): INSS, salário líquido, FGTS e financiamento.',
      searchPlaceholder: 'Pesquisar INSS, salário líquido, FGTS, financiamento...',
      searchLabel: 'Pesquisar ferramentas do Brasil',
      clearSearch: 'Limpar busca',
      noResults: 'Nenhuma ferramenta ou categoria encontrada.',
      viewAllTools: 'Ver categorias',
    },
    sections: {
      categories: 'Categorias',
      availableTools: 'Ferramentas disponíveis',
      plannedTools: 'Todas as calculadoras regionais estão ativas',
      plannedNotice: 'As calculadoras de INSS, salário líquido, FGTS e financiamento estão disponíveis acima apenas para referência informativa.',
      recentTools: 'Vistos recentemente',
      clearRecent: 'Limpar histórico',
      officialResources: 'Fontes oficiais do Brasil',
      availableBadge: 'Disponível',
      comingSoonBadge: 'Referência',
      openCalculator: 'Abrir',
      viewDetails: 'Ver detalhes',
      allRegionsLink: 'infokit Brasil',
    },
    categories: {
      'tax-salary': {
        label: 'Salário e Impostos',
        description: 'Calculadoras de INSS, salário líquido e FGTS.',
      },
      'vat-sales': {
        label: 'Tributos',
        description: 'Ferramentas de referência sobre tributos e percentuais.',
      },
      'mortgage-loan': {
        label: 'Financiamentos',
        description: 'Simulação de parcelas e juros em reais (R$).',
      },
      everyday: {
        label: 'Ferramentas diárias',
        description: 'Utilitários universais rápidos sem cadastro.',
      },
    },
    weather: {
      sectionAria: 'Data local, hora e clima atual',
      checkingTime: 'Sincronizando horário',
      loading: 'Carregando clima...',
      error: 'Clima indisponível no momento',
      humidityLabel: 'Umidade',
      staleLabel: '(cache)',
      selectLabel: 'Selecionar cidade',
      currentLocation: 'Localização atual',
      geoButtonLabel: 'Usar minha localização atual para o clima',
      refreshLabel: 'Atualizar clima',
      geoUnsupported: 'Geolocalização não suportada neste navegador.',
      geoDenied: 'Permissão de localização negada ou indisponível.',
      conditions: {
        clear: 'Céu limpo',
        mostlyClear: 'Predominantemente limpo',
        partlyCloudy: 'Parcialmente nublado',
        cloudy: 'Nublado',
        fog: 'Nevoeiro',
        drizzle: 'Garoa',
        rain: 'Chuva',
        shower: 'Pancadas de chuva',
        snow: 'Neve',
        thunder: 'Tempestade',
        overcast: 'Encoberto',
      },
    },
    toolPage: {
      backToHome: 'Voltar para o início (Brasil)',
      referenceYearLabel: 'Ano de referência',
      currencyLabel: 'Moeda',
      formulaTitle: 'Fórmula de cálculo',
      scopeTitle: 'Escopo e observações',
      faqTitle: 'Perguntas frequentes',
      officialLinksTitle: 'Órgãos oficiais',
      relatedToolsTitle: 'Outras ferramentas',
      copyResult: 'Copiar resultado',
      copied: 'Copiado',
      printPdf: 'Imprimir / PDF',
      reset: 'Limpar',
      validationError: 'Informe números válidos.',
      comingSoonTitle: 'Aguardando verificação oficial',
      comingSoonBody: 'Nenhuma alíquota não verificada é exibida antes da validação oficial.',
      comingSoonInputsTitle: 'Campos planejados',
      disclaimerNote: 'Resultados estimados apenas para referência; não constituem aconselhamento fiscal ou financeiro.',
      resultHeading: 'Resultados estimados',
      invalidInput: 'Digite um número válido maior ou igual a zero.',
    },
    footer: {
      description: 'O infokit Brasil oferece calculadoras locais no navegador em português brasileiro (R$, DD/MM/AAAA): INSS, salário líquido, FGTS e financiamento.',
      linksAria: 'Links do rodapé',
      disclaimer: 'Informações apenas para referência. Confirme dados oficiais na Receita Federal e no Banco Central do Brasil.',
      copyright: '© 2027 infokit. Todos os direitos reservados.',
      links: {
        about: 'Sobre',
        contact: 'Contato',
        privacy: 'Privacidade',
        terms: 'Termos de uso',
        disclaimer: 'Aviso legal',
      },
      homeLink: 'infokit Brasil',
      koreaEditionLink: 'Coreia (한국어)',
    },
    infoPages: {
      about: {
        title: 'Sobre o infokit Brasil',
        seoTitle: 'Sobre | infokit Brasil',
        seoDescription: 'Conheça as calculadoras ativas do infokit Brasil, seu escopo e o processamento local no navegador.',
        lead: 'O infokit Brasil oferece quatro calculadoras gratuitas e sem cadastro adaptadas ao português do Brasil, ao real (R$) e ao formato DD/MM/AAAA.',
        sections: [
          {
            heading: '1. Propósito e ferramentas disponíveis',
            paragraphs: [
              'O objetivo do site é tornar consultas cotidianas rápidas e claras, sem login nem envio de arquivos. Estão ativas as calculadoras de INSS, salário líquido, FGTS e financiamento, além dos utilitários universais no navegador (PDF, imagem, CSV/JSON, texto e conversões).',
            ],
          },
          {
            heading: '2. Escopo e processamento local',
            paragraphs: [
              'Todos os cálculos e ferramentas de arquivos rodam diretamente no navegador, sem envio de valores ou documentos para servidores próprios. O infokit Brasil não oferece consultoria contábil, jurídica ou financeira individual.',
            ],
          },
        ],
      },
      contact: {
        title: 'Contato — infokit Brasil',
        seoTitle: 'Contato | infokit Brasil',
        seoDescription: 'Fale com a equipe do infokit para sugestões, correções ou relato de erros.',
        lead: 'Envie sua mensagem diretamente para business0808@naver.com.',
        sections: [
          {
            heading: '1. Assuntos atendidos e dados úteis',
            paragraphs: [
              'Você pode entrar em contato pelo seu aplicativo de e-mail para relatar diferenças de cálculo, sugerir ajustes de tabela, avisar sobre links quebrados ou propor novos utilitários.',
            ],
            bullets: [
              'Informe a URL da página e o navegador utilizado.',
              'Use apenas valores fictícios de exemplo ao descrever um problema.',
            ],
          },
          {
            heading: '2. Privacidade e limites de atendimento',
            paragraphs: [
              'Não envie CPF, holerites, comprovantes ou documentos pessoais sensíveis por e-mail. Não prestamos consultoria tributária, trabalhista, jurídica ou financeira individual.',
            ],
          },
        ],
      },
      privacy: {
        title: 'Política de Privacidade — infokit Brasil',
        seoTitle: 'Privacidade | infokit Brasil',
        seoDescription: 'Informações sobre armazenamento local, clima, conversão de moedas, Google Analytics e AdSense.',
        lead: 'O infokit não exige conta e não armazena valores digitados nem arquivos locais em servidores próprios. Atualização: 2026-12-28.',
        sections: [
          {
            heading: '1. Dados locais e serviços externos',
            paragraphs: [
              'Preferências de país, idioma, cidade do clima, histórico recente e caches temporários ficam apenas no armazenamento local do navegador e podem ser apagados a qualquer momento.',
            ],
            bullets: [
              'Open-Meteo (clima): envia apenas coordenadas da cidade escolhida ou sua localização após clique explícito.',
              'Frankfurter (conversor de moedas compartilhado): envia apenas o código da moeda base para taxas de referência do BCE (sem valores ou dados pessoais).',
              'Detecção de país por IP (pausada no momento): desativada no modo padrão em coreano; nenhuma consulta automática é feita na página raiz.',
              'Google Fonts: requisições padrão do navegador para carregar as fontes da página.',
              'Contato por e-mail: mensagens para business0808@naver.com são enviadas diretamente pelo seu aplicativo de e-mail.',
            ],
            links: [
              {label: 'Termos Open-Meteo', href: 'https://open-meteo.com/en/terms'},
              {label: 'Projeto Frankfurter', href: 'https://www.frankfurter.app/'},
              {label: 'Política de Privacidade do Google', href: 'https://policies.google.com/privacy'},
            ],
          },
          {
            heading: '2. Cookies, análise e publicidade',
            paragraphs: [
              'Google Analytics 4 mede estatísticas agregadas de visitas e Google AdSense exibe anúncios. Entradas de calculadoras e arquivos locais não são enviados para análise. Gerencie cookies no navegador ou nos links oficiais abaixo.',
            ],
            links: [
              {label: 'Publicidade e cookies do Google', href: 'https://policies.google.com/technologies/ads'},
              {label: 'Minha Central de Anúncios Google', href: 'https://myadcenter.google.com/'},
              {label: 'Desativar Google Analytics', href: 'https://tools.google.com/dlpage/gaoptout'},
            ],
          },
        ],
      },
      terms: {
        title: 'Termos de Uso — infokit Brasil',
        seoTitle: 'Termos de Uso | infokit Brasil',
        seoDescription: 'Termos de uso do infokit Brasil.',
        lead: 'Conteúdo gratuito e sem cadastro destinado exclusivamente a consultas informativas. Atualização: 2026-12-28.',
        sections: [
          {
            heading: '1. Uso permitido',
            paragraphs: [
              'O acesso é destinado ao uso pessoal e informativo diretamente no navegador. Não é permitido realizar coleta automatizada excessiva, espelhamento ou reprodução comercial sem autorização.',
            ],
          },
          {
            heading: '2. Responsabilidade do usuário e backups',
            paragraphs: [
              'Os utilitários locais de PDF, imagem e dados não alteram seus arquivos originais. Ainda assim, mantenha sempre cópias de backup de documentos importantes e revise o resultado exportado.',
            ],
          },
          {
            heading: '3. Alterações e disponibilidade',
            paragraphs: [
              'Calculadoras e parâmetros de referência podem ser atualizados, suspensos ou descontinuados sem aviso prévio conforme mudanças legais ou técnicas. Confirme obrigações fiscais e trabalhistas na Receita Federal, no Banco Central ou com profissional habilitado.',
            ],
          },
        ],
      },
      disclaimer: {
        title: 'Base de Cálculo e Aviso Legal — infokit Brasil',
        seoTitle: 'Aviso legal | infokit Brasil',
        seoDescription: 'Escopo e aviso legal das calculadoras ativas do infokit Brasil.',
        lead: 'As calculadoras de INSS, salário líquido, FGTS e financiamento fornecem apenas estimativas informativas baseadas em regras simplificadas.',
        sections: [
          {
            heading: '1. Limitações das estimativas',
            paragraphs: [
              'Os cálculos não incluem todos os adicionais, benefícios flexíveis, pensões, descontos sindicais, seguros ou tarifas bancárias específicas de cada contrato ou folha de pagamento.',
            ],
          },
          {
            heading: '2. Verificação em fontes oficiais',
            paragraphs: [
              'Os resultados não substituem a folha de pagamento oficial, a apuração da Receita Federal ou a proposta formal do banco. Consulte sempre órgãos oficiais ou profissional qualificado antes de tomar decisões financeiras.',
            ],
          },
        ],
      },
    },
  },

  'es-ES': {
    brandSubtitle: 'ES',
    switcherAriaLabel: 'Seleccionar país e idioma',
    switcherTitle: 'País / Idioma',
    currentRegionLabel: 'Región actual',
    nav: {
      home: 'Inicio',
      calculators: 'Categorías',
      planned: 'Herramientas',
      about: 'Acerca de',
      contact: 'Contacto',
      openMenu: 'Abrir menú',
      closeMenu: 'Cerrar menú',
      mainMenuLabel: 'Navegación principal',
      mobileMenuLabel: 'Navegación móvil',
    },
    hero: {
      title: 'Herramientas prácticas, directamente en tu navegador.',
      subtitle: 'Usa calculadoras prácticas para España directamente en tu navegador (EUR €, DD/MM/AAAA): nómina neta, IVA e hipoteca.',
      searchPlaceholder: 'Buscar nómina neta, IVA, hipoteca...',
      searchLabel: 'Buscar herramientas de España',
      clearSearch: 'Borrar búsqueda',
      noResults: 'No se encontraron herramientas ni categorías.',
      viewAllTools: 'Ver categorías',
    },
    sections: {
      categories: 'Categorías',
      availableTools: 'Herramientas disponibles',
      plannedTools: 'Todas las calculadoras regionales están activas',
      plannedNotice: 'Las calculadoras de nómina neta, IVA e hipoteca están disponibles arriba con fines exclusivamente orientativos.',
      recentTools: 'Vistas recientemente',
      clearRecent: 'Borrar historial',
      officialResources: 'Organismos oficiales (España)',
      availableBadge: 'Disponible',
      comingSoonBadge: 'Referencia',
      openCalculator: 'Abrir',
      viewDetails: 'Ver detalles',
      allRegionsLink: 'infokit España',
    },
    categories: {
      'tax-salary': {
        label: 'Salario e Impuestos',
        description: 'Estimación orientativa de nómina neta en España.',
      },
      'vat-sales': {
        label: 'IVA',
        description: 'Cálculo de base imponible e IVA en España.',
      },
      'mortgage-loan': {
        label: 'Hipotecas',
        description: 'Simulación de cuotas mensuales e intereses en euros.',
      },
      everyday: {
        label: 'Herramientas diarias',
        description: 'Utilidades universales rápidas sin registro.',
      },
    },
    weather: {
      sectionAria: 'Fecha local, hora y tiempo actual',
      checkingTime: 'Sincronizando hora',
      loading: 'Cargando el tiempo...',
      error: 'Tiempo no disponible en este momento',
      humidityLabel: 'Humedad',
      staleLabel: '(caché)',
      selectLabel: 'Seleccionar ciudad',
      currentLocation: 'Ubicación actual',
      geoButtonLabel: 'Usar mi ubicación actual para el tiempo',
      refreshLabel: 'Actualizar tiempo',
      geoUnsupported: 'La geolocalización no es compatible con este navegador.',
      geoDenied: 'Permiso de ubicación denegado o no disponible.',
      conditions: {
        clear: 'Despejado',
        mostlyClear: 'Poco nuboso',
        partlyCloudy: 'Parcialmente nublado',
        cloudy: 'Nublado',
        fog: 'Niebla',
        drizzle: 'Llovizna',
        rain: 'Lluvia',
        shower: 'Chubascos',
        snow: 'Nieve',
        thunder: 'Tormenta',
        overcast: 'Cubierto',
      },
    },
    toolPage: {
      backToHome: 'Volver al inicio de España',
      referenceYearLabel: 'Año de referencia',
      currencyLabel: 'Moneda',
      formulaTitle: 'Fórmula de cálculo',
      scopeTitle: 'Alcance y avisos',
      faqTitle: 'Preguntas frecuentes',
      officialLinksTitle: 'Fuentes oficiales',
      relatedToolsTitle: 'Otras herramientas',
      copyResult: 'Copiar resultado',
      copied: 'Copiado',
      printPdf: 'Imprimir / PDF',
      reset: 'Restablecer',
      validationError: 'Introduce valores numéricos válidos.',
      comingSoonTitle: 'En verificación oficial',
      comingSoonBody: 'No publicamos tipos ni tramos no verificados previamente.',
      comingSoonInputsTitle: 'Datos previstos',
      disclaimerNote: 'Resultados meramente orientativos; no constituyen asesoramiento fiscal ni financiero.',
      resultHeading: 'Resultados estimados',
      invalidInput: 'Introduce un número válido mayor o igual a cero.',
    },
    footer: {
      description: 'infokit España ofrece calculadoras locales en español (EUR €, DD/MM/AAAA): nómina neta, IVA e hipoteca.',
      linksAria: 'Enlaces del pie de página',
      disclaimer: 'Información orientativa. Consulta siempre la Agencia Tributaria o la Seguridad Social para trámites oficiales.',
      copyright: '© 2027 infokit. Todos los derechos reservados.',
      links: {
        about: 'Acerca de',
        contact: 'Contacto',
        privacy: 'Privacidad',
        terms: 'Condiciones de uso',
        disclaimer: 'Aviso legal',
      },
      homeLink: 'infokit España',
      koreaEditionLink: 'Corea (한국어)',
    },
    infoPages: {
      about: {
        title: 'Acerca de infokit España',
        seoTitle: 'Acerca de | infokit España',
        seoDescription: 'Información sobre las calculadoras activas de infokit España, su alcance y el procesamiento local.',
        lead: 'infokit España ofrece tres calculadoras gratuitas y sin registro adaptadas al español, al euro (€) y al formato DD/MM/AAAA.',
        sections: [
          {
            heading: '1. Propósito y herramientas disponibles',
            paragraphs: [
              'Nuestro objetivo es ofrecer consultas prácticas y directas desde el navegador sin necesidad de crear cuenta. Están activas las calculadoras de nómina neta, IVA e hipoteca junto con las utilidades universales (PDF, imagen, CSV/JSON, texto y conversiones).',
            ],
          },
          {
            heading: '2. Alcance del servicio y procesamiento local',
            paragraphs: [
              'Todos los cálculos y utilidades de archivos se ejecutan localmente en tu navegador sin subir tus documentos a servidores propios. infokit España no presta asesoramiento fiscal, laboral, legal ni financiero personalizado.',
            ],
          },
        ],
      },
      contact: {
        title: 'Contacto — infokit España',
        seoTitle: 'Contacto | infokit España',
        seoDescription: 'Contacta con el equipo de infokit para sugerencias, correcciones o incidencias.',
        lead: 'Escríbenos directamente a business0808@naver.com.',
        sections: [
          {
            heading: '1. Motivos de contacto y datos útiles',
            paragraphs: [
              'Puedes escribirnos para informar sobre posibles errores de cálculo, enlaces rotos, mejoras de texto o nuevas herramientas prácticas para España.',
            ],
            bullets: [
              'Incluye la URL de la página afectada y el navegador utilizado.',
              'Usa exclusivamente cantidades ficticias de ejemplo al describir una incidencia.',
            ],
          },
          {
            heading: '2. Privacidad y alcance',
            paragraphs: [
              'Evita enviar DNI, declaraciones, nóminas o documentos sensibles por correo electrónico. No prestamos asesoramiento fiscal, laboral o legal individual.',
            ],
          },
        ],
      },
      privacy: {
        title: 'Política de Privacidad — infokit España',
        seoTitle: 'Privacidad | infokit España',
        seoDescription: 'Aviso sobre almacenamiento local, clima, conversión de divisas, Google Analytics y AdSense.',
        lead: 'infokit funciona sin registro y no envía los importes introducidos ni los archivos locales a servidores propios. Actualización: 2026-12-28.',
        sections: [
          {
            heading: '1. Datos locales y servicios externos',
            paragraphs: [
              'Las preferencias de país, idioma, ciudad del tiempo, historial reciente y cachés temporales se guardan únicamente en el almacenamiento local de tu navegador y pueden borrarse cuando quieras.',
            ],
            bullets: [
              'Open-Meteo (tiempo): envía solo las coordenadas de la ciudad elegida o tu ubicación tras pulsar explícitamente el botón.',
              'Frankfurter (conversor de divisas compartido): solo envía el código de la divisa base para consultar los tipos de referencia del BCE (sin importes ni datos personales).',
              'Detección de país por IP (actualmente en pausa): desactivada en el modo predeterminado en coreano; no se realiza ninguna consulta automática en la raíz.',
              'Google Fonts: solicitudes estándar del navegador para cargar tipografías.',
              'Contacto por correo: los mensajes a business0808@naver.com se envían directamente desde tu aplicación de correo.',
            ],
            links: [
              {label: 'Términos de Open-Meteo', href: 'https://open-meteo.com/en/terms'},
              {label: 'Proyecto Frankfurter', href: 'https://www.frankfurter.app/'},
              {label: 'Política de Privacidad de Google', href: 'https://policies.google.com/privacy'},
            ],
          },
          {
            heading: '2. Cookies, analítica y publicidad',
            paragraphs: [
              'Google Analytics 4 mide estadísticas agregadas de visita y Google AdSense muestra anuncios. Las entradas de calculadoras y archivos locales no se envían a analítica. Gestiona las cookies en tu navegador o mediante los enlaces oficiales.',
            ],
            links: [
              {label: 'Publicidad y cookies de Google', href: 'https://policies.google.com/technologies/ads'},
              {label: 'Mi centro de anuncios de Google', href: 'https://myadcenter.google.com/'},
              {label: 'Complemento de inhabilitación GA', href: 'https://tools.google.com/dlpage/gaoptout'},
            ],
          },
        ],
      },
      terms: {
        title: 'Condiciones de Uso — infokit España',
        seoTitle: 'Condiciones de uso | infokit España',
        seoDescription: 'Condiciones generales de uso de infokit España.',
        lead: 'Acceso gratuito y sin registro con fines exclusivamente informativos. Actualización: 2026-12-28.',
        sections: [
          {
            heading: '1. Uso permitido',
            paragraphs: [
              'El sitio puede utilizarse libremente para consulta personal e informativa en el navegador. No se permite la extracción automatizada masiva ni la reutilización comercial sin autorización.',
            ],
          },
          {
            heading: '2. Responsabilidad y copias de seguridad',
            paragraphs: [
              'Las utilidades locales de PDF, imagen y datos no modifican tus archivos originales. Conserva siempre copias de seguridad de documentos importantes y comprueba los archivos exportados.',
            ],
          },
          {
            heading: '3. Cambios y disponibilidad del servicio',
            paragraphs: [
              'Las calculadoras y referencias pueden actualizarse, suspenderse o retirarse sin previo aviso por cambios normativos o técnicos. Verifica cualquier obligación en la Agencia Tributaria, la Seguridad Social o con un asesor autorizado.',
            ],
          },
        ],
      },
      disclaimer: {
        title: 'Base de Cálculo y Aviso Legal — infokit España',
        seoTitle: 'Aviso legal | infokit España',
        seoDescription: 'Alcance y aviso legal de las calculadoras activas de infokit España.',
        lead: 'Las calculadoras de nómina neta, IVA e hipoteca ofrecen únicamente estimaciones orientativas.',
        sections: [
          {
            heading: '1. Límites de las estimaciones',
            paragraphs: [
              'Los resultados emplean supuestos simplificados y no contemplan particularidades autonómicas, deducciones personales, pagas extraordinarias especiales, comisiones bancarias ni seguros vinculados.',
            ],
          },
          {
            heading: '2. Verificación con organismos oficiales',
            paragraphs: [
              'Comprueba siempre cualquier cálculo fiscal, laboral o hipotecario en fuentes oficiales (Agencia Tributaria, Seguridad Social, Banco de España) o con un profesional autorizado antes de tomar decisiones.',
            ],
          },
        ],
      },
    },
  },
};
