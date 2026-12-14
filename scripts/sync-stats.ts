/**
 * 문서 통계 동기화 스크립트
 *
 * 실제 데이터를 기반으로 README.md, CLAUDE.md, metadata.json의 통계 숫자를 자동 업데이트합니다.
 * Single Source of Truth: packages/data/src/metadata.ts
 *
 * @example
 * ```bash
 * pnpm sync:stats              # 통계 동기화 (metadata.ts → 문서)
 * pnpm sync:stats --check      # 동기화 필요 여부만 확인 (CI용)
 * ```
 */

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = join(__dirname, '..');

// ============================================================================
// Types
// ============================================================================

interface AllStats {
  roots: {
    concepts: number;
    fields: number;
    routes: number;
  };
  permissive: {
    libraries: number;
    webApis: number;
    routes: number;
  };
  totalRoutes: number;
  generatedAt: string;
}

// ============================================================================
// Data Counting Functions
// ============================================================================

/**
 * JSON 파일들의 배열 항목 수를 카운트
 */
function countJsonArrayItems(dir: string): number {
  let files: string[];
  try {
    files = readdirSync(dir).filter((file) => file.endsWith('.json'));
  } catch (error) {
    if (isFileNotFoundError(error)) return 0;
    throw error;
  }

  let total = 0;

  for (const file of files) {
    const content = readFileSync(join(dir, file), 'utf-8');
    const data = JSON.parse(content);
    if (Array.isArray(data)) {
      total += data.length;
    }
  }

  return total;
}

/**
 * TypeScript 파일에서 배열 항목 수 추정 (id: 패턴 카운트)
 */
function countTsArrayItems(filePath: string, pattern: RegExp): number {
  const content = readOptionalTextFile(filePath);
  if (!content) return 0;
  const matches = content.match(pattern);
  return matches ? matches.length : 0;
}

function isFileNotFoundError(error: unknown): boolean {
  return error instanceof Error && 'code' in error && error.code === 'ENOENT';
}

function readOptionalTextFile(filePath: string): string | undefined {
  try {
    return readFileSync(filePath, 'utf-8');
  } catch (error) {
    if (isFileNotFoundError(error)) return undefined;
    throw error;
  }
}

/**
 * Roots 앱 통계 수집
 */
function getRootsStats() {
  const conceptsDir = join(ROOT_DIR, 'data/roots/concepts');
  const fieldsFile = join(ROOT_DIR, 'apps/roots/app/data/fields.ts');

  // concepts 디렉토리의 JSON 파일들에서 배열 항목 카운트
  const concepts = countJsonArrayItems(conceptsDir);

  const fields = countTsArrayItems(fieldsFile, /{\s*id:\s*'/g);

  // 라우트: (concepts * 2) + (fields * 2) + static
  const staticRoutes = 8;
  const routes = concepts * 2 + fields * 2 + staticRoutes;

  return { concepts, fields, routes };
}

/**
 * Permissive 앱 통계 수집.
 * SSoT는 apps/permissive/app/data/*.ts (TypeScript in-memory).
 * dynamic import는 빌드 부담이 크므로, 정규식으로 라이브러리/Web API
 * 항목을 카운트합니다.
 */
function getPermissiveStats() {
  const libraryOrderFile = join(
    ROOT_DIR,
    'apps/permissive/app/data/libraries/library-order.ts',
  );
  const webApisFile = join(ROOT_DIR, 'apps/permissive/app/data/web-apis.ts');

  const libraries = countTsArrayItems(libraryOrderFile, /^ {2}'[^']+',?$/gm);
  let webApis = 0;

  const webApisContent = readOptionalTextFile(webApisFile);
  if (webApisContent) {
    const matches = webApisContent.match(/^ {4}name: '/gm);
    webApis = matches ? matches.length : 0;
  }

  // 라우트: 정적 페이지만 (홈, libraries, web-api, tags, built-with x EN/KO + 404)
  const routes = 9;

  return { libraries, webApis, routes };
}

/**
 * 모든 통계 수집
 */
function getAllStats(): AllStats {
  const roots = getRootsStats();
  const permissive = getPermissiveStats();

  return {
    roots,
    permissive,
    totalRoutes: roots.routes + permissive.routes,
    generatedAt: new Date().toISOString(),
  };
}

// ============================================================================
// Document Update Functions
// ============================================================================

interface Replacement {
  pattern: RegExp;
  replacement: string;
}

/**
 * README.md 업데이트를 위한 치환 규칙 생성
 */
function getReadmeReplacements(stats: AllStats): Replacement[] {
  return [
    // Roots table row
    {
      pattern: /\| \*\*Roots\*\* \| \d+ concepts \+ \d+ fields \| [\d,]+ \| TypeScript \|/g,
      replacement: `| **Roots** | ${stats.roots.concepts} concepts + ${stats.roots.fields} fields | ${stats.roots.routes.toLocaleString()} | TypeScript |`,
    },
    // Total routes
    {
      pattern: /\| \*\*Total\*\* \| — \| \*\*[\d,]+\*\* \| — \|/g,
      replacement: `| **Total** | — | **${stats.totalRoutes.toLocaleString()}** | — |`,
    },
    {
      pattern: /│ {3}├── roots\/\s+# \d+ math concepts/g,
      replacement: `│   ├── roots/               # ${stats.roots.concepts} math concepts`,
    },
    // Roots features
    {
      pattern: /\| \*\*Features\*\* \| \d+ concepts, \d+ fields \|/g,
      replacement: `| **Features** | ${stats.roots.concepts} concepts, ${stats.roots.fields} fields |`,
    },
    // Permissive features
    {
      pattern: /\| \*\*Features\*\* \| \d+ libraries, \d+ Web APIs \|/g,
      replacement: `| **Features** | ${stats.permissive.libraries} libraries, ${stats.permissive.webApis} Web APIs |`,
    },
    // Roots routes in header
    {
      pattern: /> \*\*학습자를 위한 수학 문서\*\* \| [\d,]+ routes/g,
      replacement: `> **학습자를 위한 수학 문서** | ${stats.roots.routes.toLocaleString()} routes`,
    },
    // Permissive routes in header
    {
      pattern: /> \*\*무료 웹개발 자료 모음\*\* \| \d+ routes/g,
      replacement: `> **무료 웹개발 자료 모음** | ${stats.permissive.routes} routes`,
    },
    // Project structure - apps routes
    {
      pattern: /│ {3}└── roots\/\s+# Math documentation \([\d,]+ routes\)/g,
      replacement: `│   └── roots/               # Math documentation (${stats.roots.routes.toLocaleString()} routes)`,
    },
  ];
}

/**
 * CLAUDE.md 업데이트를 위한 치환 규칙 생성
 */
function getClaudeMdReplacements(stats: AllStats): Replacement[] {
  return [
    // Roots concepts comment
    {
      pattern: /│ {3}└── concepts\/\s+# \d+개 수학 개념/g,
      replacement: `│   └── concepts/      # ${stats.roots.concepts}개 수학 개념`,
    },
  ];
}

/**
 * apps/roots/README.md 업데이트를 위한 치환 규칙 생성
 */
function getRootsReadmeReplacements(stats: AllStats): Replacement[] {
  const concepts = stats.roots.concepts;
  const fields = stats.roots.fields;
  const ssg = stats.roots.routes;
  const enRoutes = Math.floor(ssg / 2);
  const koRoutes = ssg - enRoutes;

  return [
    // Badge
    {
      pattern: /Routes-\d+-blue/g,
      replacement: `Routes-${ssg}-blue`,
    },
    // Math concepts count
    {
      pattern: /- \*\*\d+ Math Concepts\*\*/g,
      replacement: `- **${concepts} Math Concepts**`,
    },
    // Math fields count
    {
      pattern: /- \*\*\d+ Math Fields\*\*/g,
      replacement: `- **${fields} Math Fields**`,
    },
    // prerender routes
    {
      pattern: /├── prerender\(\) → \d+ static routes generated/g,
      replacement: `├── prerender() → ${ssg} static routes generated`,
    },
    // concept routes
    {
      pattern: /│ {3}├── concept-names\.json → \d+ concept routes × 2 langs/g,
      replacement: `│   ├── concept-names.json → ${concepts} concept routes × 2 langs`,
    },
    // field routes
    {
      pattern: /│ {3}└── fields\.ts → \d+ field routes × 2 langs/g,
      replacement: `│   └── fields.ts → ${fields} field routes × 2 langs`,
    },
    // concept html files
    {
      pattern: /├── concept\/\{id\}\.html, ko\/concept\/\{id\}\.html \(×\d+\)/g,
      replacement: `├── concept/{id}.html, ko/concept/{id}.html (×${concepts})`,
    },
    // field html files
    {
      pattern: /├── field\/\{id\}\.html, ko\/field\/\{id\}\.html \(×\d+\)/g,
      replacement: `├── field/{id}.html, ko/field/{id}.html (×${fields})`,
    },
    // concepts total comment
    {
      pattern: /└── \.\.\. \(\d+ field files, \d+ concepts total\)/g,
      replacement: `└── ... (${fields} field files, ${concepts} concepts total)`,
    },
    // Total routes line
    {
      pattern: /\*\*Total:\*\* \d+ routes \(\d+ EN \+ \d+ KO\)/g,
      replacement: `**Total:** ${ssg} routes (${enRoutes} EN + ${koRoutes} KO)`,
    },
  ];
}

/**
 * apps/permissive/README.md 업데이트를 위한 치환 규칙 생성
 */
function getPermissiveReadmeReplacements(stats: AllStats): Replacement[] {
  const libraries = stats.permissive.libraries;
  const webApis = stats.permissive.webApis;
  const ssg = stats.permissive.routes;
  const enRoutes = Math.floor(ssg / 2);
  const koRoutes = ssg - enRoutes;

  return [
    // Badge
    {
      pattern: /Routes-\d+-blue/g,
      replacement: `Routes-${ssg}-blue`,
    },
    // Libraries count
    {
      pattern: /- \*\*\d+ Libraries\*\*/g,
      replacement: `- **${libraries} Libraries**`,
    },
    // Web APIs count
    {
      pattern: /- \*\*\d+ Web APIs\*\*/g,
      replacement: `- **${webApis} Web APIs**`,
    },
    // prerender routes
    {
      pattern: /├── prerender\(\) → \d+ static routes generated/g,
      replacement: `├── prerender() → ${ssg} static routes generated`,
    },
    // Library routes
    {
      pattern: /│ {3}└── Library detail routes from data \(\d+ × 2 langs\)/g,
      replacement: `│   └── Library detail routes from data (${libraries} × 2 langs)`,
    },
    // library html files
    {
      pattern: /├── library\/\{slug\}\/index\.html \(\d+ libraries × 2 langs\)/g,
      replacement: `├── library/{slug}/index.html (${libraries} libraries × 2 langs)`,
    },
    // Route table library count
    {
      pattern: /\| `\/library\/:slug` \| ✓ \| ✓ \| \d+ \| Library detail page \|/g,
      replacement: `| \`/library/:slug\` | ✓ | ✓ | ${libraries} | Library detail page |`,
    },
    // Total routes line
    {
      pattern: /\*\*Total:\*\* \d+ routes \(\d+ EN \+ \d+ KO\)/g,
      replacement: `**Total:** ${ssg} routes (${enRoutes} EN + ${koRoutes} KO)`,
    },
  ];
}

/**
 * 파일 내용 업데이트
 */
function updateFile(filePath: string, replacements: Replacement[]): boolean {
  const originalContent = readOptionalTextFile(filePath);
  if (originalContent === undefined) {
    console.warn(`⚠️  File not found: ${filePath}`);
    return false;
  }

  let content = originalContent;

  for (const { pattern, replacement } of replacements) {
    content = content.replace(pattern, replacement);
  }

  if (content !== originalContent) {
    writeFileSync(filePath, content, 'utf-8');
    return true;
  }

  return false;
}

// ============================================================================
// Main
// ============================================================================

function main() {
  const isCheckOnly = process.argv.includes('--check');

  console.log('📊 Collecting stats from data sources...\n');

  const stats = getAllStats();

  // 통계 출력
  console.log('Roots App:');
  console.log(`  - Concepts: ${stats.roots.concepts}`);
  console.log(`  - Fields: ${stats.roots.fields}`);
  console.log(`  - Routes: ${stats.roots.routes}`);

  console.log('\nPermissive App:');
  console.log(`  - Libraries: ${stats.permissive.libraries}`);
  console.log(`  - Web APIs: ${stats.permissive.webApis}`);
  console.log(`  - Routes: ${stats.permissive.routes}`);

  console.log(`\nTotal Routes: ${stats.totalRoutes}`);

  if (isCheckOnly) {
    console.log('\n🔍 Check mode: verifying docs are in sync...');

    const mismatches: string[] = [];

    // metadata.json 검증
    const metadataPath = join(ROOT_DIR, 'docs/docs-site/src/data/metadata.json');
    const metadataContent = readOptionalTextFile(metadataPath);
    if (metadataContent) {
      const metadata = JSON.parse(metadataContent);

      if (metadata.apps.roots.concepts !== stats.roots.concepts) {
        mismatches.push(
          `metadata.json: Roots concepts (${metadata.apps.roots.concepts} → ${stats.roots.concepts})`,
        );
      }
      if (metadata.apps.permissive.libraries !== stats.permissive.libraries) {
        mismatches.push(
          `metadata.json: Permissive libraries (${metadata.apps.permissive.libraries} → ${stats.permissive.libraries})`,
        );
      }
    }

    if (mismatches.length > 0) {
      console.log('\n❌ Found mismatches:\n');
      for (const mismatch of mismatches) {
        console.log(`  - ${mismatch}`);
      }
      console.log('\nRun `pnpm sync:stats` to fix these issues.\n');
      process.exit(1);
    }

    console.log('✅ All documentation is in sync with data sources.\n');
    process.exit(0);
  }

  // meta.json 저장
  const metaPath = join(ROOT_DIR, 'meta.json');
  writeFileSync(metaPath, JSON.stringify(stats, null, 2), 'utf-8');
  console.log(`\n✅ Saved stats to meta.json`);

  // 문서 업데이트
  console.log('\n📝 Updating documentation...\n');

  const readmePath = join(ROOT_DIR, 'README.md');
  const claudeMdPath = join(ROOT_DIR, 'CLAUDE.md');
  const rootsReadmePath = join(ROOT_DIR, 'apps/roots/README.md');
  const permissiveReadmePath = join(ROOT_DIR, 'apps/permissive/README.md');

  const readmeUpdated = updateFile(readmePath, getReadmeReplacements(stats));
  const claudeMdUpdated = updateFile(claudeMdPath, getClaudeMdReplacements(stats));
  const rootsReadmeUpdated = updateFile(rootsReadmePath, getRootsReadmeReplacements(stats));
  const permissiveReadmeUpdated = updateFile(
    permissiveReadmePath,
    getPermissiveReadmeReplacements(stats),
  );

  if (readmeUpdated) {
    console.log('✅ README.md updated');
  } else {
    console.log('ℹ️  README.md already in sync');
  }

  if (claudeMdUpdated) {
    console.log('✅ CLAUDE.md updated');
  } else {
    console.log('ℹ️  CLAUDE.md already in sync');
  }

  if (rootsReadmeUpdated) {
    console.log('✅ apps/roots/README.md updated');
  } else {
    console.log('ℹ️  apps/roots/README.md already in sync');
  }

  if (permissiveReadmeUpdated) {
    console.log('✅ apps/permissive/README.md updated');
  } else {
    console.log('ℹ️  apps/permissive/README.md already in sync');
  }

  // GitHub Pages metadata.json 업데이트
  const metadataJsonPath = join(ROOT_DIR, 'docs/docs-site/src/data/metadata.json');
  const metadataUpdated = updateMetadataJson(metadataJsonPath, stats);
  if (metadataUpdated) {
    console.log('✅ docs/docs-site/src/data/metadata.json updated');
  } else {
    console.log('ℹ️  docs/docs-site/src/data/metadata.json already in sync');
  }

  console.log('\n✨ Stats sync complete!');
}

/**
 * GitHub Pages metadata.json 업데이트
 */
function updateMetadataJson(filePath: string, stats: AllStats): boolean {
  const content = readOptionalTextFile(filePath);
  if (content === undefined) {
    console.warn(`⚠️  File not found: ${filePath}`);
    return false;
  }

  const metadata = JSON.parse(content);
  const originalContent = JSON.stringify(metadata, null, 2);

  // Permissive 통계 업데이트
  metadata.apps.permissive.libraries = stats.permissive.libraries;
  metadata.apps.permissive.webAPIs = stats.permissive.webApis;

  // Roots 통계 업데이트
  metadata.apps.roots.concepts = stats.roots.concepts;
  metadata.apps.roots.fields = stats.roots.fields;

  const newContent = `${JSON.stringify(metadata, null, 2)}\n`;

  if (newContent !== `${originalContent}\n` && newContent !== originalContent) {
    writeFileSync(filePath, newContent, 'utf-8');
    return true;
  }

  return false;
}

main();
