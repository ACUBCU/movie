// movieSearch.js 파일 내용

const express = require('express');
const router = express.Router();
const db = require('./db'); 

router.get('/search', async (req, res) => {
    // 1. 모든 잠재적인 입력 필드를 받습니다.
    const { 
        title, release_year, rating, metascore, 
        runtime_min, rating_code, director, actor, genre 
    } = req.query;

    // 2. 동적 SQL 생성을 위한 배열 초기화
    const joins = [];           // JOIN 구문 저장 (Actor, Director, Genre 검색 시 사용)
    const whereClauses = [];    // WHERE 조건 저장 (모든 조건)
    const params = [];          // SQL 파라미터 값 저장
    
    // 검색 조건이 하나도 없는 경우 오류 방지
    if (!Object.values(req.query).some(val => val)) {
        return res.status(400).json({ status: 'error', message: '최소한 하나의 검색 조건을 입력해야 합니다.' });
    }

    // --- 3. 동적 WHERE 절 구성 및 파라미터 추가 ---

    // 3-1. MOVIE 테이블의 직접 컬럼
    if (title) {
        whereClauses.push('M.title LIKE ?');
        params.push(`%${title}%`);
    }
    if (release_year) {
        whereClauses.push('M.release_year = ?');
        params.push(release_year);
    }
    if (rating) {
        whereClauses.push('M.rating >= ?'); // 최소 평점 검색으로 가정
        params.push(rating);
    }
    if (metascore) {
        whereClauses.push('M.metascore >= ?'); // 최소 메타스코어 검색으로 가정
        params.push(metascore);
    }
    if (runtime_min) {
        whereClauses.push('M.runtime_min >= ?'); // 최소 러닝타임 검색으로 가정
        params.push(runtime_min);
    }
    if (rating_code) {
        whereClauses.push('M.rating_code = ?');
        params.push(rating_code);
    }

    // 3-2. JOIN이 필요한 복합 컬럼 (INNER JOIN으로 필터링)
    if (director) {
        joins.push('INNER JOIN DIRECTOR_MOVIE DM ON M.movie_id = DM.movie_id INNER JOIN DIRECTOR D ON DM.director_id = D.director_id');
        whereClauses.push('D.name LIKE ?');
        params.push(`%${director}%`);
    }
    if (actor) {
        joins.push('INNER JOIN ACTOR_MOVIE AM ON M.movie_id = AM.movie_id INNER JOIN ACTOR A ON AM.actor_id = A.actor_id');
        whereClauses.push('A.name LIKE ?');
        params.push(`%${actor}%`);
    }
    if (genre) {
        joins.push('INNER JOIN MOVIE_GENRE MG ON M.movie_id = MG.movie_id INNER JOIN GENRE G ON MG.genre_id = G.genre_id');
        whereClauses.push('G.name = ?');
        params.push(genre);
    }
    
    // 4. SQL 쿼리 최종 조합
    // 필터링에 사용되지 않은 배우/장르 데이터도 결과에 포함하기 위해 LEFT JOIN도 유지해야 합니다.
    const sql = `
        SELECT
            M.title, 
            M.runtime_min, 
            M.rating,
            M.metascore,
            M.rating_code,
            -- 결과에 필요한 모든 배우 이름을 쉼표로 결합
            GROUP_CONCAT(DISTINCT A_ALL.name ORDER BY A_ALL.name SEPARATOR ', ') AS actors,
            -- 결과에 필요한 모든 장르 이름을 쉼표로 결합
            GROUP_CONCAT(DISTINCT G_ALL.name ORDER BY G_ALL.name SEPARATOR ', ') AS genres
        FROM 
            MOVIE M
        -- 동적 필터링을 위한 JOIN (위에서 조건이 있으면 INNER JOIN으로 추가됨)
        ${joins.join(' ')} 
        
        -- 결과 표시를 위한 LEFT JOIN (모든 배우/장르 정보를 가져오기 위함)
        LEFT JOIN ACTOR_MOVIE AM_ALL ON M.movie_id = AM_ALL.movie_id
        LEFT JOIN ACTOR A_ALL ON AM_ALL.actor_id = A_ALL.actor_id
        LEFT JOIN MOVIE_GENRE MG_ALL ON M.movie_id = MG_ALL.movie_id
        LEFT JOIN GENRE G_ALL ON MG_ALL.genre_id = G_ALL.genre_id

        WHERE 
            ${whereClauses.join(' AND ')} -- 모든 조건은 AND로 묶음
        GROUP BY 
            M.movie_id, M.title, M.release_year, M.rating, M.metascore, M.runtime_min, M.rating_code
        ORDER BY 
            M.rating DESC
        LIMIT 1;
    `;

    try {
        // 5. 쿼리 실행
        const [results] = await db.query(sql, params); 
        
        // 6. 응답
        if (results.length > 0) {
            res.json({
                status: 'success',
                searchQuery: req.query,
                data: results[0] // 단일 객체 반환
            });
        } else {
            res.json({
                status: 'not found',
                message: '일치하는 영화를 찾지 못했습니다.'
            });
        }

    } catch (error) {
        console.error('Database query error:', error);
        res.status(500).json({ status: 'error', message: '데이터베이스 처리 중 오류 발생' });
    }
});

module.exports = router;