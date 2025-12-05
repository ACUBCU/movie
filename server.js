// npm run dev

const express = require('express');
const path = require('path');
const db = require('./db');
const app = express();

const port = 3000;

// Middleware
app.use(express.json());
app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
    next();
});

// Serve static files (CSS, JS, images)
app.use(express.static(__dirname));
app.use('/public', express.static(path.join(__dirname, 'public')));

// 데이터베이스에서 영화 정보를 가져오는 헬퍼 함수
async function getMovieWithDetails(movieId) {
    const sql = `
        SELECT 
            M.movie_id,
            M.title,
            M.release_year,
            M.rating,
            M.metascore,
            M.runtime_min,
            M.rating_code,
            GROUP_CONCAT(DISTINCT G.name ORDER BY G.name SEPARATOR ', ') as genres,
            GROUP_CONCAT(DISTINCT D.name ORDER BY D.name SEPARATOR ', ') as directors,
            GROUP_CONCAT(DISTINCT A.name ORDER BY A.name SEPARATOR ', ') as actors
        FROM MOVIE M
        LEFT JOIN MOVIE_GENRE MG ON M.movie_id = MG.movie_id
        LEFT JOIN GENRE G ON MG.genre_id = G.genre_id
        LEFT JOIN DIRECTOR_MOVIE DM ON M.movie_id = DM.movie_id
        LEFT JOIN DIRECTOR D ON DM.director_id = D.director_id
        LEFT JOIN ACTOR_MOVIE AM ON M.movie_id = AM.movie_id
        LEFT JOIN ACTOR A ON AM.actor_id = A.actor_id
        WHERE M.movie_id = ?
        GROUP BY M.movie_id
    `;

    const [rows] = await db.query(sql, [movieId]);
    if (rows.length === 0) return null;

    const movie = rows[0];
    return {
        id: movie.movie_id,
        title: movie.title,
        year: movie.release_year,
        rating: movie.rating,
        metascore: movie.metascore,
        runtime: movie.runtime_min,
        rating_code: movie.rating_code,
        genres: movie.genres ? movie.genres.split(', ') : [],
        director: movie.directors ? movie.directors.split(', ')[0] : '',
        actors: movie.actors ? movie.actors.split(', ') : [],
        poster: `/public/posters/${movie.movie_id}.jpg`
    };
}

// 모든 영화 정보를 가져오는 헬퍼 함수
async function getAllMovies() {
    const sql = `
        SELECT 
            M.movie_id,
            M.title,
            M.release_year,
            M.rating,
            M.metascore,
            M.runtime_min,
            M.rating_code,
            GROUP_CONCAT(DISTINCT G.name ORDER BY G.name SEPARATOR ', ') as genres,
            GROUP_CONCAT(DISTINCT D.name ORDER BY D.name SEPARATOR ', ') as directors,
            GROUP_CONCAT(DISTINCT A.name ORDER BY A.name SEPARATOR ', ') as actors
        FROM MOVIE M
        LEFT JOIN MOVIE_GENRE MG ON M.movie_id = MG.movie_id
        LEFT JOIN GENRE G ON MG.genre_id = G.genre_id
        LEFT JOIN DIRECTOR_MOVIE DM ON M.movie_id = DM.movie_id
        LEFT JOIN DIRECTOR D ON DM.director_id = D.director_id
        LEFT JOIN ACTOR_MOVIE AM ON M.movie_id = AM.movie_id
        LEFT JOIN ACTOR A ON AM.actor_id = A.actor_id
        GROUP BY M.movie_id
        ORDER BY M.rating DESC
    `;

    const [rows] = await db.query(sql);
    return rows.map(movie => ({
        id: movie.movie_id,
        title: movie.title,
        year: movie.release_year,
        rating: movie.rating,
        metascore: movie.metascore,
        runtime: movie.runtime_min,
        rating_code: movie.rating_code,
        genres: movie.genres ? movie.genres.split(', ') : [],
        director: movie.directors ? movie.directors.split(', ')[0] : '',
        actors: movie.actors ? movie.actors.split(', ') : [],
        poster: `/public/posters/${movie.movie_id}.jpg`
    }));
}

// Search API with autocomplete
app.get('/api/movies/search', async (req, res) => {
    try {
        const { q } = req.query;

        if (!q) {
            const movies = await getAllMovies();
            return res.json(movies);
        }

        const query = `%${q}%`;
        const sql = `
            SELECT DISTINCT
                M.movie_id,
                M.title,
                M.release_year,
                M.rating,
                M.metascore,
                M.runtime_min,
                M.rating_code,
                GROUP_CONCAT(DISTINCT G.name ORDER BY G.name SEPARATOR ', ') as genres,
                GROUP_CONCAT(DISTINCT D.name ORDER BY D.name SEPARATOR ', ') as directors,
                GROUP_CONCAT(DISTINCT A.name ORDER BY A.name SEPARATOR ', ') as actors
            FROM MOVIE M
            LEFT JOIN MOVIE_GENRE MG ON M.movie_id = MG.movie_id
            LEFT JOIN GENRE G ON MG.genre_id = G.genre_id
            LEFT JOIN DIRECTOR_MOVIE DM ON M.movie_id = DM.movie_id
            LEFT JOIN DIRECTOR D ON DM.director_id = D.director_id
            LEFT JOIN ACTOR_MOVIE AM ON M.movie_id = AM.movie_id
            LEFT JOIN ACTOR A ON AM.actor_id = A.actor_id
            WHERE M.title LIKE ? 
               OR D.name LIKE ? 
               OR A.name LIKE ? 
               OR G.name LIKE ?
            GROUP BY M.movie_id
            ORDER BY M.rating DESC
        `;

        const [rows] = await db.query(sql, [query, query, query, query]);
        const results = rows.map(movie => ({
            id: movie.movie_id,
            title: movie.title,
            year: movie.release_year,
            rating: movie.rating,
            metascore: movie.metascore,
            runtime: movie.runtime_min,
            rating_code: movie.rating_code,
            genres: movie.genres ? movie.genres.split(', ') : [],
            director: movie.directors ? movie.directors.split(', ')[0] : '',
            actors: movie.actors ? movie.actors.split(', ') : [],
            poster: `/public/posters/${movie.movie_id}.jpg`
        }));

        res.json(results);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Autocomplete suggestions
app.get('/api/movies/autocomplete', async (req, res) => {
    try {
        const { q } = req.query;

        if (!q || q.length < 2) {
            return res.json([]);
        }

        const query = `%${q}%`;
        const sql = `
            SELECT title 
            FROM MOVIE 
            WHERE title LIKE ? 
            ORDER BY rating DESC 
            LIMIT 5
        `;

        const [rows] = await db.query(sql, [query]);
        const suggestions = rows.map(row => row.title);

        res.json(suggestions);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Recommendation API (데이터베이스 기반 + 동점자 처리)
app.get('/api/movies/recommend', async (req, res) => {
    try {
        const { targetId } = req.query;
        let recommended = [];

        if (targetId) {
            // 타겟 영화 정보 가져오기
            const targetMovie = await getMovieWithDetails(targetId);

            if (targetMovie) {
                // 모든 영화 가져오기
                const allMovies = await getAllMovies();

                // 유사도 계산 및 정렬
                recommended = allMovies
                    .filter(m => m.id != targetId)
                    .map(m => {
                        let score = 0;

                        // 1. 장르 유사도 (가중치: 2)
                        const sharedGenres = m.genres.filter(g => targetMovie.genres.includes(g));
                        score += sharedGenres.length * 2;

                        // 2. 감독 일치 (가중치: 3)
                        if (m.director === targetMovie.director) {
                            score += 3;
                        }

                        // 3. 배우 유사도 (가중치: 1)
                        const sharedActors = m.actors.filter(a => targetMovie.actors.includes(a));
                        score += sharedActors.length * 1;

                        return { ...m, score };
                    })
                    .sort((a, b) => {
                        // 동점자 처리: 점수 → 평점 → 연도 → 제목
                        if (b.score !== a.score) {
                            return b.score - a.score;  // 1차: 유사도 점수
                        }
                        if (parseFloat(b.rating) !== parseFloat(a.rating)) {
                            return parseFloat(b.rating) - parseFloat(a.rating);  // 2차: 평점
                        }
                        if (parseInt(b.year) !== parseInt(a.year)) {
                            return parseInt(b.year) - parseInt(a.year);  // 3차: 최신 영화
                        }
                        return a.title.localeCompare(b.title);  // 4차: 제목 알파벳순
                    })
                    .slice(0, 5);
            }
        }

        // 타겟 영화가 없거나 추천 결과가 없을 경우 랜덤 추천
        if (recommended.length === 0) {
            const allMovies = await getAllMovies();
            recommended = allMovies
                .slice(0, 50)
                .sort(() => 0.5 - Math.random())
                .slice(0, 5);
        }

        res.json(recommended);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Root route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
    console.log('Using MySQL database for all operations');
});