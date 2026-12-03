export type Locale = 'en' | 'ar';

export const LOCALES: Locale[] = ['en', 'ar'];

type Messages = {
  'nav.setup': string;
  'nav.tokens': string;
  'nav.playground': string;
  'nav.catalog': string;
  'nav.faq': string;
  'header.star': string;
  'header.download': string;
  'header.menuOpen': string;
  'header.menuClose': string;
  'header.theme': string;
  'header.language': string;
  'hero.h1a': string;
  'hero.h1b': string;
  'hero.badge': string;
  'hero.leadBefore': string;
  'hero.leadAfter': string;
  'setup.tag': string;
  'setup.title': string;
  'setup.lead': string;
  'tokens.tag': string;
  'tokens.title': string;
  'tokens.lead': string;
  'playground.tag': string;
  'playground.title': string;
  'playground.lead': string;
  'catalog.tag': string;
  'catalog.title': string;
  'catalog.lead': string;
  'faq.tag': string;
  'faq.title': string;
  'faq.lead': string;
  'footer.tagline': string;
};

const en: Messages = {
  'nav.setup': 'Setup',
  'nav.tokens': 'Token Budget',
  'nav.playground': 'Playground',
  'nav.catalog': 'Catalog',
  'nav.faq': 'FAQ',
  'header.star': 'Star',
  'header.download': 'Download npx',
  'header.menuOpen': 'Open navigation menu',
  'header.menuClose': 'Close navigation menu',
  'header.theme': 'Toggle dark mode',
  'header.language': 'Switch language',
  'hero.h1a': '15,019 SVG logos for AI agents,',
  'hero.h1b': 'without burning your context.',
  'hero.badge': '94% fewer tokens',
  'hero.leadBefore':
    'A zero-dependency MCP server built for Claude Code and OpenCode and run with',
  'hero.leadAfter':
    'It searches locally in under 2ms, returns pipe-delimited TSV instead of bloated JSON, and writes minified SVGs straight to disk so raw XML never touches your prompt window.',
  'setup.tag': '01. Agent Setup',
  'setup.title': 'Install in one command for Claude Code and OpenCode',
  'setup.lead':
    'Run locally via npx for zero-token disk saving, or point your client at the live Streamable HTTP endpoint at /api/mcp.',
  'tokens.tag': '02. Token Architecture',
  'tokens.title': "Engineered to keep raw SVG XML out of your agent's context window",
  'tokens.lead':
    'Every design choice in logos-mcp targets the four largest sources of MCP context bloat: static tool schemas, pretty-printed JSON lists, inline XML dumps, and serial N-call loops.',
  'playground.tag': '03. Live MCP Console',
  'playground.title': 'Execute real JSON-RPC 2.0 calls against /api/mcp',
  'playground.lead':
    'Send live tool calls to the hosted MCP endpoint and inspect the exact text an agent receives, without installing anything.',
  'catalog.tag': '04. Complete Catalog',
  'catalog.title': 'Search all indexed SVG logos',
  'catalog.lead':
    'Every brand mark is indexed locally in a compact catalog, so search stays instant and every download is one CDN request away.',
  'faq.tag': '05. Reference & FAQ',
  'faq.title': 'Answers for developers & AI agents',
  'faq.lead':
    'Structured technical answers synced with Schema.org JSON-LD and machine-readable documentation so both developers and AI assistants get exact setup commands and benchmarks.',
  'footer.tagline':
    'Zero-dependency, token-optimized MCP server indexing 15,019 SVG logos. Released under the MIT license; individual brand logos remain trademarks of their respective owners.',
};

const ar: Messages = {
  'nav.setup': 'الإعداد',
  'nav.tokens': 'ميزانية الرموز',
  'nav.playground': 'ساحة التجربة',
  'nav.catalog': 'الكتالوج',
  'nav.faq': 'الأسئلة',
  'header.star': 'تأييد',
  'header.download': 'تنزيل npx',
  'header.menuOpen': 'فتح قائمة التنقل',
  'header.menuClose': 'إغلاق قائمة التنقل',
  'header.theme': 'تبديل الوضع الليلي',
  'header.language': 'تغيير اللغة',
  'hero.h1a': '‏15,019 شعاراً بصيغة SVG لوكلاء الذكاء الاصطناعي،',
  'hero.h1b': 'دون استنزاف سياقك.',
  'hero.badge': 'رموز أقل بنسبة 94%',
  'hero.leadBefore': 'سيرفر MCP بلا اعتماديات، مبني لـ Claude Code وOpenCode ويعمل عبر',
  'hero.leadAfter':
    'يبحث محلياً في أقل من 2ms، ويعيد بيانات TSV مفصولة بخطوط بدل JSON منتفخ، ويكتب ملفات SVG مصغّرة مباشرة إلى القرص حتى لا يدخل XML الخام إلى نافذة سياقك.',
  'setup.tag': '01. إعداد الوكيل',
  'setup.title': 'التثبيت بأمر واحد لـ Claude Code وOpenCode',
  'setup.lead':
    'شغّله محلياً عبر npx للحفظ على القرص دون استهلاك رموز، أو وجّه عميلك إلى نقطة النهاية الحية /api/mcp.',
  'tokens.tag': '02. هندسة الرموز',
  'tokens.title': 'مصمم ليبقي XML الخام خارج نافذة سياق وكيلك',
  'tokens.lead':
    'كل خيار في logos-mcp يستهدف أكبر مصادر تضخم السياق في MCP: مخططات الأدوات الثابتة، وقوائم JSON المنسقة، وإغراق XML، وحلقات الاستدعاء التسلسلية.',
  'playground.tag': '03. وحدة تحكم MCP الحية',
  'playground.title': 'نفّذ استدعاءات JSON-RPC 2.0 حقيقية على /api/mcp',
  'playground.lead':
    'أرسل استدعاءات أدوات حية إلى نقطة نهاية MCP المستضافة وافحص النص الذي يستلمه الوكيل بالضبط، دون تثبيت أي شيء.',
  'catalog.tag': '04. الكتالوج الكامل',
  'catalog.title': 'ابحث في جميع الشعارات المفهرسة',
  'catalog.lead':
    'كل شعار مفهرس محلياً في كتالوج مضغوط، لذلك يبقى البحث فورياً وكل تنزيل على بعد طلب CDN واحد.',
  'faq.tag': '05. مرجع وأسئلة',
  'faq.title': 'إجابات للمطورين ووكلاء الذكاء الاصطناعي',
  'faq.lead':
    'إجابات تقنية منظمة ومتزامنة مع Schema.org JSON-LD وتوثيق قابل للقراءة آلياً، ليحصل المطورون والمساعدون على أوامر الإعداد والمقاييس الدقيقة.',
  'footer.tagline':
    'سيرفر MCP بلا اعتماديات ومحسّن للرموز، يفهرس 15,019 شعاراً بصيغة SVG. مرخص بموجب MIT؛ وشعارات العلامات التجارية ملك لأصحابها.',
};

export const dictionaries: Record<Locale, Messages> = { en, ar };

export type MessageKey = keyof Messages;

export function translate(locale: Locale, key: MessageKey): string {
  return dictionaries[locale][key] ?? dictionaries.en[key] ?? key;
}
