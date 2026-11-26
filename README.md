# Show Explorer

TVmaze 공개 API로 TV 프로그램을 검색·탐색하는 앱. 서버 상태를 TanStack Query로 패칭·캐싱하고, 로딩/에러/빈 상태를 빠짐없이 처리하는 데 초점을 맞춘 프론트엔드 포트폴리오 프로젝트입니다.

**Live Demo:** https://minhahamin.github.io/show-explorer/

## 스크린샷

| 탐색 (장르·평점 필터, 무한스크롤) | 검색 결과 |
| --- | --- |
| ![홈](docs/screenshot-home.png) | ![검색](docs/screenshot-search.png) |

| 상세 페이지 (다크모드) | 모바일 |
| --- | --- |
| ![상세](docs/screenshot-dark.png) | ![모바일](docs/screenshot-mobile.png) |

## 한눈에 보기

| 항목 | 내용 |
| --- | --- |
| 프로젝트 목적 | 백엔드 없이 외부 REST API만으로 "데이터 패칭, 캐싱, UX 상태 처리"를 증명하는 탐색 앱 |
| 개발 기간 | 1인 개발 (기간 기입: `____`) |
| 담당 | 기획, 디자인, 개발 전체 |
| 핵심 역량 | 데이터 패칭(무한 쿼리, 프리패치) / 캐싱(staleTime, gcTime, 재시도 정책) / UX 상태 처리(스켈레톤, 에러+재시도, 빈 상태) |
| 데이터 | [TVmaze API](https://www.tvmaze.com/api) (API 키 불필요, CORS 허용) |

## 주요 기능

- **검색**: 입력은 즉시 반영하고 요청은 350ms 디바운스. 이전 결과를 유지(`keepPreviousData`)해 타이핑 중 화면이 깜빡이지 않음
- **무한스크롤**: `IntersectionObserver`로 스크롤 끝을 감지. 받아 둔 데이터를 먼저 24개씩 더 보여주고, 소진하면 다음 API 페이지(`useInfiniteQuery`)를 요청
- **장르(복수 선택, AND) / 최소 평점 / 정렬(기본, 평점, 최신, 이름)**
- **URL 동기화**: 검색어와 필터가 모두 URL 쿼리에 있어 새로고침, 뒤로가기, 링크 공유 시 같은 화면이 복원됨. 상세에서 돌아오면 스크롤 위치와 노출 개수도 복원
- **상세 페이지**: 줄거리, 출연진, 시즌 수 등. 카드 hover/focus 시 상세 데이터를 미리 가져와 이동 시 즉시 렌더
- **즐겨찾기**: localStorage 저장. 다른 탭 변경 반영, 저장소 접근 불가/손상된 값에도 동작
- **상태 UI**: 스켈레톤, 에러 + 재시도(목록 하단 "다음 페이지만 실패"는 별도 처리), 빈 상태, 이미지 실패 대체 화면
- **다크모드 / 반응형 / 접근성**: 시스템 설정 반영 + 수동 토글, 키보드 탐색, `aria-pressed`, `aria-live`, 건너뛰기 링크, `prefers-reduced-motion` 대응

## 기술 스택과 선택 이유

| 기술 | 선택 이유 |
| --- | --- |
| Vite + React 19 + TypeScript(strict) | 빠른 개발 루프. `noUncheckedIndexedAccess` 포함 strict 설정으로 API 응답의 null/undefined 취급을 타입으로 강제 |
| TanStack Query v5 | 캐시, 중복 요청 제거, 재시도, 무한 쿼리, 프리패치를 직접 구현하지 않고 선언적으로 다루기 위해 |
| React Router v7 (HashRouter) | URL 쿼리를 상태 저장소로 쓰고, GitHub Pages의 SPA 새로고침 404를 피하기 위해 |
| Tailwind CSS v4 | CSS 변수 토큰(`--accent` 등)을 `@theme`에 연결해 라이트/다크 테마를 한 곳에서 관리 |
| Vitest + Testing Library | Vite 설정을 그대로 재사용. 변환/필터 로직과 훅을 단위 테스트 |

## 서버 상태 캐시 전략

모든 값은 `src/api/queries.ts`, `src/queryClient.ts`에 있습니다.

| 대상 | staleTime | 이유 |
| --- | --- | --- |
| 목록 `/shows?page=N` | 10분 | 방송 목록은 분 단위로 바뀌지 않음. 상세에서 뒤로 왔을 때 즉시 렌더하고 불필요한 재요청을 막음 |
| 검색 `/search/shows` | 5분 | 같은 검색어를 다시 입력/복원할 때 재사용. 결과가 상대적으로 가변적이라 목록보다 짧게 |
| 상세 `/shows/:id` | 15분 | 출연진/시즌 정보는 거의 불변. 프리패치와 실제 진입이 같은 캐시를 공유 |

공통 정책
- `gcTime` 30분: 화면을 떠나도 캐시를 유지해 재방문 시 로딩 없이 표시
- `refetchOnWindowFocus: false`: 읽기 전용 공개 데이터라 탭 전환마다 재요청할 이유가 없음
- 재시도: 최대 2회, 지수 백오프. 단, 4xx(429 제외)는 재시도해도 결과가 같으므로 즉시 에러 처리. TVmaze는 호출 빈도 제한(429)이 있어 429만 재시도 대상

**프리패치**: 카드에 마우스를 올리거나 포커스하면 120ms 후 `prefetchQuery(detail)`을 실행합니다. 지연을 둔 이유는 마우스가 카드를 스쳐 지나갈 때 요청이 쏟아지는 것을 막기 위해서입니다. `prefetchQuery`는 캐시가 fresh하면 요청하지 않으므로 반복 hover에도 중복 호출이 없습니다(`usePrefetchShow.test.tsx`로 검증). 키보드 사용자도 같은 이점을 받도록 `focus`에도 연결했습니다.

## 기술적 도전과 해결

### 1. TVmaze API가 장르/평점 필터와 정렬을 지원하지 않음
- **문제**: 필터/정렬 UI는 필요한데 `/shows?page=N`은 id 순 페이지(250건)만 제공하고 서버 필터가 없음
- **원인**: API 자체의 제약
- **해결**: 검색어가 없으면 `useInfiniteQuery`로 페이지를 받아 누적하고, 장르/평점/정렬은 순수 함수(`applyFilters`)로 클라이언트에서 적용. 필터 후 결과가 화면을 못 채우면 센티널이 계속 보이므로 다음 페이지를 이어서 자동 요청. 상단에 "N편 (불러온 M편 중)"을 표시해 지금 결과의 범위를 숨기지 않음
- **결과**: 서버 지원 없이 필터가 동작. **한계**: "평점 높은 순"은 전체가 아니라 *불러온 데이터* 안에서의 정렬이며, 페이지가 추가로 로드되면 순서가 바뀔 수 있음. 희소한 장르/높은 평점 조합은 여러 페이지를 연속 요청함

### 2. 무한스크롤에서 필터 결과가 적을 때 로딩이 멈춤
- **문제**: 필터 결과가 몇 개뿐이라 센티널이 계속 화면 안에 있는데 다음 페이지가 로드되지 않음
- **원인**: `IntersectionObserver`는 교차 상태가 "변할 때"만 콜백을 호출하는데, 센티널은 이미 교차 중이라 변화가 없음
- **해결**: 콜백(`onVisible`)이 바뀔 때마다 observer를 새로 만들도록 함(`useOnVisible`). 새 observer는 생성 직후 현재 교차 상태를 한 번 통지하므로, 페치 완료나 노출 개수 변경 후에도 센티널이 보이면 로드가 이어짐. 중복 호출은 `isFetchingNextPage` 가드로 방지
- **결과**: 개발 중 `genre=Crime&rating=8` 조합에서 스크롤로 485편까지 순차 로드되며 31편 -> 43편으로 늘어나는 것을 확인

### 3. react-router `setSearchParams` 함수형 업데이트가 큐잉되지 않음
- **문제**: 장르를 연달아 토글하면(테스트에서 같은 틱에 두 번 호출) 마지막 선택만 남음
- **원인**: `setState`와 달리 `setSearchParams(prev => ...)`의 `prev`는 렌더 시점의 값이라 앞선 변경이 반영되지 않음. 검색 디바운스 커밋과 필터 클릭이 겹쳐도 같은 문제가 생길 수 있음
- **해결**: `useShowFilters`에서 마지막으로 쓴 `URLSearchParams`를 ref로 들고 그 위에 변경을 누적. 이 버그는 단위 테스트(`useShowFilters.test.tsx`)를 먼저 작성하다 발견
- **결과**: 연속 호출에도 선택이 유지됨

### 4. 입력창과 URL 사이의 양방향 동기화에서 입력이 되감김
- **문제**: 검색어를 디바운스해 URL에 쓰면서 URL 변경을 다시 입력창에 반영하면, 빠르게 타이핑할 때 이전 값으로 되돌아갈 수 있음
- **해결**: `useSearchDraft`가 "내가 마지막으로 URL에 쓴 값"을 ref로 기억. URL 값이 그것과 다를 때만 외부 변경(뒤로가기, 필터 초기화)으로 보고 입력창에 반영
- **결과**: 입력 중에는 덮어쓰이지 않고, 외부 변경은 따라감. 두 경로 모두 테스트로 검증

### 5. GitHub Pages에서 SPA 라우팅 404
- **문제**: `/show-explorer/show/169`를 새로고침하거나 링크로 직접 열면 404. GitHub Pages는 해당 경로의 파일을 찾기 때문
- **원인**: 정적 호스팅은 서버 측 rewrite가 없어 `BrowserRouter`의 경로가 실제 파일로 해석됨
- **해결**: `HashRouter`를 사용(`#/show/169`). 서버는 항상 `index.html`만 응답하므로 새로고침과 공유 링크가 동작. 필터 쿼리는 해시 안(`#/?genre=Crime`)에 들어가며 `useSearchParams`가 그대로 동작. 함께 `vite.config.ts`의 `base`를 `/show-explorer/`로 지정해 에셋 경로를 맞춤. 건너뛰기 링크도 `#main` 앵커가 해시 라우팅과 충돌해 직접 포커스를 옮기도록 처리
- **결과**: 개발 서버의 `/show-explorer/` base 경로에서 해시 라우팅으로 직접 진입/새로고침 동작 확인. **배포 후 실제 Pages 환경 확인은 아직 하지 않았습니다.** 트레이드오프로 URL에 `#`이 들어가고 SEO에는 불리함(이 앱은 SEO 대상이 아님)

### 6. 레이아웃 시프트와 이미지 로딩
- **해결**: 포스터 컨테이너에 `aspect-ratio: 210/295`(TVmaze medium 크기)를 고정하고 `width/height` 속성 지정, `loading="lazy"` + `decoding="async"`, 첫 6장만 eager. 로드 전에는 투명 -> 로드 후 fade-in, 이미지가 없거나 실패하면 같은 크기의 대체 UI
- **결과**: 이미지 로딩 전후로 카드 높이가 변하지 않음. (Lighthouse 등 CLS 수치는 측정하지 않았습니다)

## 폴더 구조

```
src/
  api/          tvmaze.ts(fetch, 에러), queries.ts(queryOptions, staleTime, 재시도 정책)
  components/   Header, FilterBar, ShowCard, Poster, FavoriteButton, States, Icons
  hooks/        useBrowseShows, useShowFilters(URL 동기화), useSearchDraft, useOnVisible,
                usePrefetchShow, useFavorites, useTheme, useDebouncedValue
  lib/          transform(응답 변환), filters(필터/정렬/쿼리 직렬화), favorites(스토어), listMemory
  pages/        BrowsePage, DetailPage, FavoritesPage
  test/         setup
.github/workflows/deploy.yml
```

## 실행 방법

```bash
npm install
npm run dev        # http://localhost:5173/show-explorer/
```

## 테스트 / 배포

```bash
npm test           # 단위 테스트 (35개)
npm run build      # 타입 체크 + 프로덕션 빌드 -> dist/
```

테스트 대상: API 응답 변환(`transform`), 필터/정렬/쿼리 직렬화(`filters`), URL 동기화 훅(`useShowFilters`), 검색 디바운스/동기화(`useSearchDraft`), 프리패치(`usePrefetchShow`), 즐겨찾기 스토어(`favorites`)

배포: GitHub 저장소 이름을 `show-explorer`로 만들고 `main`에 push하면 `.github/workflows/deploy.yml`이 테스트 -> 빌드 -> Pages 배포를 수행합니다. 저장소 Settings > Pages > Source를 **GitHub Actions**로 설정해야 합니다. 저장소 이름을 바꾸면 `vite.config.ts`의 `base`도 같이 바꿔야 합니다.

## 회고

**배운 점**
- 서버 상태를 직접 `useEffect`로 관리하지 않고 queryOptions로 분리하니, 프리패치와 실제 조회가 같은 키/staleTime을 공유해 캐시 전략이 한 곳에 모임
- "URL을 단일 출처로 삼는다"는 결정이 새로고침, 공유, 뒤로가기를 한 번에 해결했지만, 입력창 같은 로컬 상태와의 경계(디바운스, 외부 변경 구분)는 별도 설계가 필요했음
- 라이브러리 동작(`setSearchParams` 비큐잉, IntersectionObserver 통지 시점)은 테스트로 먼저 확인해야 안전하다는 것

**개선 계획**
- 서버가 정렬을 지원하지 않아 생기는 "불러온 데이터 내 정렬" 한계를 줄이기 위해 가상 스크롤과 함께 전체 인덱스 캐시를 고려
- 컴포넌트 단위 테스트(에러/빈 상태 렌더, 재시도 클릭)와 E2E 추가. 현재는 로직/훅 단위 테스트 위주이며 UI 상태 화면은 수동으로만 확인함
- 장르 목록을 하드코딩(`GENRES`)하지 않고 불러온 데이터에서 동적으로 도출
- 포스터 CLS 등 성능 지표 측정과 개선

## 출처

작품 데이터와 이미지는 [TVmaze](https://www.tvmaze.com/)에서 제공하며 [CC BY-SA](https://creativecommons.org/licenses/by-sa/4.0/) 라이선스를 따릅니다. 이 프로젝트는 TVmaze와 제휴 관계가 없습니다.
