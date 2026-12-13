<p align="center">
  <br>
  <img src="assets/brand/saegyeol-logo-vertical.png" alt="새결 SAEGYEOL" width="320">
  <br><br>
</p>

# Stage Planner

밴드·공연 무대를 위에서 본 평면도로 구상하는 도구입니다. 장비를 끌어다
놓고, 스태프 포스트잇을 붙이고, 배치를 JSON이나 이미지로 내보냅니다.
태블릿과 터치 화면에서 쓰도록 만들고, 인터넷 없이도 동작합니다.

> Think Better Act Smarter

## 무엇을 하나요

- 무대 모양을 템플릿 7종에서 고르고, 꼭짓점을 끌어 고칩니다. 변 중점을 끌면
  곡선(원호)이 됩니다.
- 장비 15종(드럼킷, 앰프, 스피커, 믹서 등)과 직접 추가한 커스텀 장비를
  미터 격자에 맞춰 배치합니다. 크기와 회전은 손잡이나 숫자로 조절합니다.
- 구역을 그립니다. 라이저·단차는 높이를, 객석·FOH·출입구·대기실 동선은
  무대 밖 자리를 표시합니다.
- 스태프 메모를 붙이고 장비와 연결선으로 잇습니다.
- 공연장 정보와 편성을 넣으면 PA 기본 세팅을 조언합니다. 메인·서브·모니터 수,
  딜레이 스피커 지연, 예상 음압, 입력 채널 리스트 초안, 전원 점검을 근거 공식과
  함께 보여 주고, 결과를 도면에 배치 초안으로 넣습니다.
- 하루 순서(타임테이블)를 만들고 공연 중에 시작·종료를 기록합니다. 한 순서가
  밀리면 뒤 순서의 예상 시각을 다시 계산하고, 목록과 가로 타임라인으로 봅니다.
- 같은 와이파이의 기기들이 호스트에 붙어 같은 내용을 봅니다. 인터넷은 필요
  없습니다. 역할별 접속 코드로 들어가고, 권한은 호스트가 확인합니다.
- 앱을 열면 **FOH · 운영팀 · 대기실** 중 자리를 고릅니다. 자리에 따라 보이는
  화면이 다릅니다.
- 공연 중에는 대시보드로 순서를 시작·종료하고, 대기실에는 공지를, 운영팀에는
  지시(몇 번 마이크, 무대 세팅 등)를 보냅니다. 대기실 화면은 공지를 단색 배경에
  큰 글씨로 띄웁니다.
- 배치를 JSON으로 저장하고 다시 불러옵니다. PNG와 PDF로 내보냅니다.

## 처음 시작하기 (설치부터 공연 당일까지)

코딩을 몰라도 아래 순서대로 따라 하면 됩니다. 명령어는 **터미널**(Windows는
PowerShell 또는 "명령 프롬프트", Mac은 "터미널" 앱)에 붙여 넣고 Enter를 누릅니다.

### 1단계. Node.js 설치

이 도구는 Node.js(자바스크립트 실행 환경)가 있어야 돌아갑니다.

1. <https://nodejs.org> 에 들어가 **LTS** 버튼으로 설치 파일을 받습니다.
2. 설치 파일을 열어 "다음"만 눌러 끝까지 설치합니다.
3. 터미널을 **새로 열고** 아래를 입력해 버전이 나오면 성공입니다.

```bash
node -v
npm -v
```

> **버전:** 도면과 타임테이블 화면만 쓰면 Node.js 18 이상이면 됩니다. 여러 기기가
> 붙는 **호스트**까지 쓰려면 **22.18 이상(LTS 24 권장)** 이 필요합니다. 그냥 최신
> LTS를 받으면 둘 다 됩니다.

### 2단계. 프로젝트 내려받기

방법은 둘 중 하나입니다.

**A. ZIP으로 받기 (git을 모를 때)**

1. 이 저장소 페이지에서 초록색 **Code** 버튼 → **Download ZIP**.
2. 받은 ZIP의 압축을 풉니다. 예: `Downloads\stage`.
3. 터미널에서 그 폴더로 이동합니다.

```bash
cd Downloads/stage
```

**B. git으로 받기**

```bash
git clone https://github.com/watson296/stage.git
cd stage
```

### 3단계. 설치와 실행

```bash
npm install     # 필요한 부품을 내려받습니다. 처음 한 번만, 몇 분 걸릴 수 있습니다.
npm run dev     # 앱을 켭니다.
```

터미널에 `Local: http://localhost:5173/` 같은 줄이 뜨면, 브라우저(Chrome 권장)에서
그 주소를 엽니다. 끄려면 터미널에서 `Ctrl + C`를 누릅니다.

혼자 도면을 그리거나 타임테이블을 만들 때는 여기까지만 하면 됩니다.

### 4단계. 앱 사용법

1. **자리 고르기:** 앱을 열면 **FOH · 운영팀 · 대기실** 중 하나를 고릅니다.
2. **도면:** 무대 템플릿을 고르고, 장비를 끌어다 놓고, 스태프 메모를 붙입니다.
   크기와 회전은 손잡이나 숫자로 고칩니다.
3. **타임테이블:** 하루 순서를 추가합니다. 담당자 이름을 적어 두면 그 사람이
   자기 순서를 시작·종료할 수 있습니다.
4. **저장:** 배치를 JSON으로 저장하고 다시 불러옵니다. PNG·PDF로도 내보냅니다.
   브라우저를 닫으면 작업이 사라질 수 있으니 **JSON 저장을 꼭 해 두세요.**

### 5단계. 공연 당일: 여러 기기로 함께 쓰기

같은 와이파이에 있는 태블릿·휴대폰이 한 내용을 같이 봅니다. 인터넷은 필요 없습니다.

1. FOH 담당 컴퓨터에서 한 번만 빌드합니다. 내용을 바꾸면 다시 합니다.

   ```bash
   npm run build
   ```

2. 호스트를 켭니다. 저장해 둔 공연 파일이 있으면 `--file`로 지정하면, 끝날 때 거기에
   저장됩니다.

   ```bash
   npm run host
   npm run host -- --file plan.json
   ```

3. 호스트 컴퓨터의 브라우저에 **안내 페이지**(`http://localhost:7321/host`)가
   열립니다. 여기에 역할별 QR과 링크, 접속 코드가 있습니다.
4. 다른 기기에서 QR을 찍거나 링크를 열면 바로 들어옵니다. 코드는 직접 입력해도
   됩니다.

| 역할 | 할 수 있는 일 |
|---|---|
| **FOH** | 도면과 타임테이블 편집, 공지·지시 보내기, 순서 시작·종료 |
| **운영팀** | 타임테이블 편집, 지시 확인, 자기가 담당인 순서 시작·종료 |
| **대기실** | 공지를 큰 글씨로 보기 (읽기 전용) |

**문제가 생기면**

- *접속이 안 돼요* → 모든 기기가 **같은 와이파이**인지 확인하세요. 호스트는 같은
  네트워크(사설 IP)에서 오는 연결만 받습니다. 회사·학교 와이파이는 기기끼리의
  접속을 막는 경우가 있으니 휴대폰 핫스팟이나 별도 공유기를 쓰세요.
- *`stage.local`이 안 열려요* → 안내 페이지에 같이 나오는 **IP 주소**로 들어가세요.
- *`npm`을 찾을 수 없다고 나와요* → Node.js 설치 후 터미널을 **새로** 열었는지
  확인하세요.
- *Windows 방화벽 창이 떠요* → "개인 네트워크 허용"을 누르세요.
- *접속 코드를 다시 만들고 싶어요* → 안내 페이지에서 코드를 새로 발급합니다.
  이전 코드로는 들어올 수 없습니다.

## 개발

개발자를 위한 명령어 모음입니다.

```bash
npm install          # 의존성 설치
npm run dev          # 개발 서버 실행
npm run build        # 배포용 빌드
npm run build:single # 단일 HTML 파일로 빌드 (packages/app/dist)
npm test             # 테스트 실행
npm run typecheck    # 타입 검사
npm run host         # 호스트 서버 (빌드 뒤에 실행합니다)
```

호스트를 띄우면 터미널에 접속 주소와 역할별 링크가 뜨고, 호스트 기기의 브라우저로
안내 페이지(`http://localhost:7321/host`)가 열립니다. 이 페이지에서 **QR을 찍거나
링크를 복사해** 다른 기기에 주면 자리 고르기와 코드 입력 없이 바로 들어옵니다.
안내 페이지는 **호스트 기기에서만** 열립니다.

`stage.local:7321` 이름으로도 접속할 수 있습니다(`--name`으로 바꿉니다). 다만 `.local`
이름을 못 여는 기기와 멀티캐스트를 막는 공유기가 있어서 **IP 주소를 늘 함께** 보여
줍니다. 이름이 안 되면 IP로 들어가면 됩니다.

| 옵션 | 뜻 |
|---|---|
| `--port 7321` | 포트 |
| `--file plan.json` | 공연 파일을 열고 끝낼 때 저장 |
| `--address 192.168.0.5` | 네트워크가 여럿일 때 쓸 주소 |
| `--name stage` | 이름 접속에 쓸 이름 (`stage.local`) |
| `--no-open` | 뜰 때 안내 페이지를 열지 않음 |
| `--allow-public` | 사설 IP 제한을 풂 (쓸 일이 거의 없습니다) |

호스트는 같은 네트워크(사설 IP)에서 오는 연결만 받습니다. **접속 코드와 링크는
터미널과 안내 페이지에만 보여 주고**, 저장 파일이나 내보내기에는 넣지 않습니다.

### 저장소 구조

```
packages/
├── app/      브라우저 앱 (Vite + Preact)
├── server/   호스트 서버 (5단계에서 구현)
└── shared/   데이터 스키마, 계산 함수, 메시지 타입
```

스택은 Vite + TypeScript + Preact이고 테스트는 vitest입니다. 좌표는 모두
미터 단위의 월드 좌표이며, 입력은 Pointer Events로 마우스·터치·펜을 함께
처리합니다.

자세한 명세는 [docs/SPEC.md](docs/SPEC.md), 앞으로의 계획은
[docs/ROADMAP.md](docs/ROADMAP.md)를 보세요.

## 라이선스

소스 코드는 [Apache License 2.0](LICENSE)입니다.

새결 로고와 "새결 / SAEGYEOL" 이름은 상표이며 코드 라이선스에 포함되지
않습니다. 포크할 때는 [`assets/brand/`](assets/brand/)의 로고를 본인 또는
본인 조직의 로고로 교체해야 합니다. 자세한 조건은 [NOTICE](NOTICE)를 보세요.

---

## English

**Stage Planner** is a touch-first, offline-capable tool for laying out band
and performance stages as a top-down plan. You place equipment on a metric grid,
pin staff notes, connect them to gear, and export the layout as JSON or PNG. The
source code is licensed under Apache-2.0; the Saegyeol logo and name are
trademarks and are **not** covered by that license — forks must replace the
brand assets in [`assets/brand/`](assets/brand/) with their own (see
[NOTICE](NOTICE)). Built and maintained by Team Saegyeol.
