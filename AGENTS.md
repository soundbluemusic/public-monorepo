# AGENTS.md

## 공통 규칙 저장소 (2026-12-19 결정)

- 모든 저장소가 함께 따르는 규칙의 원본은 비공개 저장소 https://github.com/soundbluemusic/all-agents-rules.git 이다. 일을 시작할 때마다 언제나 그 저장소의 `AGENTS.md` 를 먼저 읽는다. 한 번 읽었어도 새 일마다 다시 읽는다.
  `gh api -H "Accept: application/vnd.github.raw" repos/soundbluemusic/all-agents-rules/contents/AGENTS.md`
- `guides/`(Cloudflare 사이트·검색·광고 규칙)와 `memory/`(옛 클로드 프로젝트 메모리, 목록은 `memory/MEMORY.md`)는 확인이 필요할 때 읽는다. 같은 방법으로 `contents/guides/<파일>`, `contents/memory/<파일>` 을 읽는다.
- 읽지 못하면(로그인·권한 없음) 일을 시작하기 전에 사용자에게 알린다.
- 공통 규칙과 이 파일이 부딪히면 이 파일이 이긴다.
- 이 저장소는 공개 저장소다. 공통 규칙 저장소는 비공개라 바깥 기여자는 읽지 못할 수 있다. 바깥 기여자 안내는 `CONTRIBUTING.md` 를 따른다.
