# CineSearch - 영화 검색 & 추천 시스템

영화 데이터베이스를 기반으로 한 영화 검색 및 추천 웹 애플리케이션입니다. IMDB Top 100 영화 데이터를 활용하여 사용자에게 영화 검색, 자동완성, 그리고 유사도 기반 추천 기능을 제공합니다.

## 목차

- [주요 기능](#주요-기능)
- [기술 스택](#기술-스택)
- [프로젝트 구조](#프로젝트-구조)
- [설치 및 실행 방법](#설치-및-실행-방법)
- [데이터베이스 설정](#데이터베이스-설정)
- [API 엔드포인트](#api-엔드포인트)
- [추천 알고리즘](#추천-알고리즘)

## 주요 기능

- **영화 검색**: 제목, 감독, 배우, 장르로 영화 검색
- **자동완성**: 실시간 검색어 자동완성 기능
- **영화 추천**: 선택한 영화와 유사한 영화 추천
- **상세 정보**: 영화 포스터, 평점, 장르, 감독, 배우 등 상세 정보 제공

## 기술 스택

### Backend
- **Node.js** - 서버 런타임
- **Express.js** - 웹 프레임워크
- **MySQL2** - 데이터베이스 연결

### Frontend
- **HTML5/CSS3** - 마크업 및 스타일링
- **Vanilla JavaScript** - 클라이언트 사이드 로직

### Database
- **MySQL 8.0** - 관계형 데이터베이스

## 프로젝트 구조

```
데이터베이스_설계_movie/
├── server.js                 # Express 서버 메인 파일
├── db.js                     # MySQL 데이터베이스 연결 설정
├── index.html                # 메인 HTML 페이지
├── styles.css                # 스타일시트
├── movieSearch.js            # 클라이언트 사이드 JavaScript
├── package.json              # 프로젝트 의존성 관리
├── sql code/                 # SQL 스크립트
│   ├── create_table.sql      # 테이블 생성 스크립트
│   └── insert_table.sql      # 데이터 삽입 스크립트
├── csv_data/                 # CSV 데이터 파일
│   ├── movie.csv
│   ├── actor.csv
│   ├── director.csv
│   ├── genre.csv
│   ├── actor_movie.csv
│   ├── director_movie.csv
│   └── movie_genre.csv
└── public/
    └── posters/              # 영화 포스터 이미지
```

##  설치 및 실행 방법

### 1. 사전 요구사항

- **Node.js** (v14 이상)
- **MySQL** (v8.0 이상)
- **npm** (Node.js와 함께 설치됨)

### 2. 프로젝트 클론 또는 다운로드

```bash
# 프로젝트 디렉토리로 이동
cd "c:/Users/seoow/OneDrive/바탕 화면/기타/데이터베이스_설계_movie"
```

### 3. 의존성 설치

```bash
npm install
```

설치되는 패키지:
- `express` - 웹 서버 프레임워크
- `mysql2` - MySQL 데이터베이스 드라이버
- `axios` - HTTP 클라이언트
- `cheerio` - HTML 파싱 (포스터 스크래핑용)
- `nodemon` - 개발 시 자동 재시작 (개발 의존성)

## 데이터베이스 설정

### 1. MySQL 서버 실행

MySQL 서버가 실행 중인지 확인하세요.

### 2. 데이터베이스 생성 및 테이블 생성

MySQL Workbench 또는 MySQL CLI를 사용하여 다음 단계를 수행하세요:

```sql
-- 1. 데이터베이스 생성 및 테이블 생성
-- sql code/create_table.sql 파일의 내용을 실행
```

**create_table.sql** 파일은 다음을 수행합니다:
- `moive` 데이터베이스 생성
- 7개의 테이블 생성:
  - `MOVIE` - 영화 정보
  - `DIRECTOR` - 감독 정보
  - `ACTOR` - 배우 정보
  - `GENRE` - 장르 정보
  - `DIRECTOR_MOVIE` - 감독-영화 연결 테이블
  - `ACTOR_MOVIE` - 배우-영화 연결 테이블
  - `MOVIE_GENRE` - 영화-장르 연결 테이블

### 3. CSV 파일 업로드 경로 확인

MySQL에서 파일 업로드가 허용된 경로를 확인합니다:

```sql
SHOW VARIABLES LIKE 'secure_file_priv';
```

일반적으로 `C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/` 경로가 표시됩니다.

### 4. CSV 파일 복사

`csv_data/` 폴더의 모든 CSV 파일을 MySQL의 업로드 허용 경로로 복사합니다:

```
csv_data/actor.csv → C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/actor.csv
csv_data/director.csv → C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/director.csv
csv_data/genre.csv → C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/genre.csv
csv_data/movie.csv → C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/movie.csv
csv_data/actor_movie.csv → C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/actor_movie.csv
csv_data/director_movie.csv → C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/director_movie.csv
csv_data/movie_genre.csv → C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/movie_genre.csv
```

### 5. 데이터 삽입

```sql
-- 2. 데이터 삽입
-- sql code/insert_table.sql 파일의 내용을 실행
```

**insert_table.sql** 파일은 CSV 파일에서 데이터를 읽어 테이블에 삽입합니다.

### 6. 데이터베이스 연결 설정

`db.js` 파일을 열어 MySQL 연결 정보를 수정합니다:

```javascript
const pool = mysql.createPool({
    host: 'localhost',      // MySQL 호스트 (기본값: localhost)
    user: 'root',           // MySQL 사용자명 (본인의 사용자명으로 변경)
    password: '1234',       // MySQL 비밀번호 (본인의 비밀번호로 변경)
    database: 'moive',      // 데이터베이스 이름 (변경하지 마세요)
    waitForConnections: true,
    connectionLimit: 10
});
```

**중요**: `user`와 `password`를 본인의 MySQL 계정 정보로 변경하세요!

### 7. 데이터베이스 연결 테스트 (선택사항)

```bash
node test_db.js
```

연결이 성공하면 "Database connected successfully!"가 출력됩니다.

## 애플리케이션 실행

### 개발 모드 (자동 재시작)

```bash
npm run dev
```

### 프로덕션 모드

```bash
npm start
```

서버가 시작되면 브라우저에서 다음 주소로 접속:

```
http://localhost:3000
```

## API 엔드포인트

### 1. 영화 검색

```
GET /api/movies/search?q={검색어}
```

**파라미터:**
- `q` (선택): 검색어 (제목, 감독, 배우, 장르)
- 검색어가 없으면 모든 영화 반환

**응답 예시:**
```json
[
  {
    "id": 1,
    "title": "The Shawshank Redemption",
    "year": 1994,
    "rating": 9.3,
    "metascore": 80,
    "runtime": 142,
    "rating_code": "R",
    "genres": ["Drama"],
    "director": "Frank Darabont",
    "actors": ["Tim Robbins", "Morgan Freeman"],
    "poster": "/public/posters/1.jpg"
  }
]
```

### 2. 자동완성

```
GET /api/movies/autocomplete?q={검색어}
```

**파라미터:**
- `q`: 검색어 (최소 2글자)

**응답 예시:**
```json
[
  "The Shawshank Redemption",
  "The Godfather",
  "The Dark Knight"
]
```

### 3. 영화 추천

```
GET /api/movies/recommend?targetId={영화ID}
```

**파라미터:**
- `targetId` (선택): 기준 영화 ID
- ID가 없으면 랜덤 추천

**응답 예시:**
```json
[
  {
    "id": 2,
    "title": "The Godfather",
    "year": 1972,
    "rating": 9.2,
    "score": 8,
    ...
  }
]
```

## 추천 알고리즘

추천 시스템은 다음 기준으로 유사도 점수를 계산합니다:

### 유사도 계산 가중치

1. **장르 유사도** (가중치: 2)
   - 공통 장르 1개당 2점

2. **감독 일치** (가중치: 3)
   - 같은 감독이면 3점

3. **배우 유사도** (가중치: 1)
   - 공통 배우 1명당 1점

### 동점자 처리 우선순위

1차: 유사도 점수 (높은 순)  
2차: 평점 (높은 순)  
3차: 출시 연도 (최신 순)  
4차: 제목 (알파벳 순)

### 추천 로직

```javascript
// 유사도 점수 계산
score = (공통 장르 수 × 2) + (감독 일치 × 3) + (공통 배우 수 × 1)

// 정렬 및 상위 5개 반환
추천 영화 = 전체 영화
  .filter(타겟 영화 제외)
  .map(유사도 점수 계산)
  .sort(동점자 처리 규칙)
  .slice(0, 5)
```

## 주요 기능 설명

### 검색 기능
- 제목, 감독, 배우, 장르를 통한 통합 검색
- 실시간 자동완성 지원
- 대소문자 구분 없는 검색

### 추천 기능
- 선택한 영화와 유사한 영화 5개 추천
- 장르, 감독, 배우 기반 유사도 계산
- 추천 결과가 없을 경우 랜덤 추천

### UI/UX
- 반응형 디자인
- 영화 포스터 표시
- 평점 및 메타스코어 시각화
- 부드러운 애니메이션 효과

## 데이터베이스 스키마

### ER 다이어그램 개요

```
MOVIE (1) ──< (N) MOVIE_GENRE (N) >── (1) GENRE
  │
  ├─< (N) DIRECTOR_MOVIE (N) >── (1) DIRECTOR
  │
  └─< (N) ACTOR_MOVIE (N) >── (1) ACTOR
```

### 테이블 설명

- **MOVIE**: 영화 기본 정보 (제목, 연도, 평점, 러닝타임 등)
- **DIRECTOR**: 감독 정보
- **ACTOR**: 배우 정보
- **GENRE**: 장르 정보
- **DIRECTOR_MOVIE**: 영화-감독 다대다 관계
- **ACTOR_MOVIE**: 영화-배우 다대다 관계
- **MOVIE_GENRE**: 영화-장르 다대다 관계

## 문제 해결

### 데이터베이스 연결 오류

```
Error: connect ECONNREFUSED 127.0.0.1:3306
```

**해결 방법:**
1. MySQL 서버가 실행 중인지 확인
2. `db.js`의 연결 정보 확인 (host, user, password)
3. 방화벽 설정 확인

### CSV 파일 로드 오류

```
Error: The MySQL server is running with the --secure-file-priv option
```

**해결 방법:**
1. `SHOW VARIABLES LIKE 'secure_file_priv';`로 허용 경로 확인
2. CSV 파일을 해당 경로로 복사
3. `insert_table.sql`의 파일 경로 수정

### 포트 충돌

```
Error: listen EADDRINUSE: address already in use :::3000
```

**해결 방법:**
1. 다른 프로세스가 3000번 포트를 사용 중인지 확인
2. `server.js`에서 포트 번호 변경
3. 또는 기존 프로세스 종료

## 개발자

데이터베이스 설계 Term Project 3팀

## 라이선스

이 프로젝트는 교육 목적으로 제작되었습니다.