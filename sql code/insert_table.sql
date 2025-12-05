-- 다음 코드로 파일 업로드가 가능한 경로를 찾음
SHOW VARIABLES LIKE 'secure_file_priv';

-- 장르테이블 21row
LOAD DATA INFILE 'C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/genre.csv' 
INTO TABLE genre
FIELDS TERMINATED BY ','
LINES TERMINATED BY '\n'
IGNORE 1 ROWS
(@name_var) -- CSV의 'name' 값을 임시 변수(@name_var)로 읽어옴
SET
    -- 캐리지 리턴(\r)과 앞뒤 공백을 제거하여 name 열에 삽입
    name = REPLACE(TRIM(@name_var), '\r', '');

-- 감독테이블 100 -> 70row
LOAD DATA INFILE 'C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/director.csv' 
ignore INTO TABLE director
FIELDS TERMINATED BY ','
LINES TERMINATED BY '\n'
IGNORE 1 ROWS
(@name_var) -- CSV의 'name' 값을 임시 변수(@name_var)로 읽어옴
SET
    -- 캐리지 리턴(\r)과 앞뒤 공백을 제거하여 name 열에 삽입
    name = REPLACE(TRIM(@name_var), '\r', '');

-- 배우테이블 400 -> 344row
LOAD DATA INFILE 'C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/actor.csv' 
ignore INTO TABLE actor
FIELDS TERMINATED BY ','
LINES TERMINATED BY '\n'
IGNORE 1 ROWS
(@name_var)
SET
    name = REPLACE(TRIM(@name_var), '\r', '');

-- 영화테이블 100row
LOAD DATA INFILE 'C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/movie.csv' 
INTO TABLE movie
FIELDS TERMINATED BY ',' ENCLOSED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 ROWS
(@t, release_year,rating,@ms,runtime_min,@rc)
SET 
	title = REPLACE(REPLACE(TRIM(@t), '"', ''), '\r', ''),
    metascore = NULLIF(@ms, ''),
    rating_code = IF(LENGTH(REPLACE(TRIM(@rc), '\r', '')) = 0, NULL, TRIM(@rc));

-- 감독영화테이블
LOAD DATA INFILE 'C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/director_movie.csv' 
INTO TABLE DIRECTOR_MOVIE
FIELDS TERMINATED BY ',' ENCLOSED BY '"'
LINES TERMINATED BY '\n'
(@director_name, @movie_title)
SET
    director_id = (SELECT director_id FROM DIRECTOR WHERE name = @director_name),
    movie_id = (
        SELECT movie_id 
        FROM MOVIE 
        WHERE REPLACE(TRIM(title), '\r', '') = REPLACE(TRIM(@movie_title), '\r', '')
		);

-- 배우영화테이블
LOAD DATA INFILE 'C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/actor_movie.csv' 
INTO TABLE actor_movie
FIELDS TERMINATED BY ',' ENCLOSED BY '"'
LINES TERMINATED BY '\n'
(@movie_title, @actor_name)
SET
	actor_id = (SELECT actor_id FROM actor WHERE name = REPLACE(TRIM(@actor_name), '\r', '')),
	movie_id = (SELECT movie_id FROM movie WHERE title = REPLACE(TRIM(@movie_title), '\r', ''));

-- 영화장르테이블
LOAD DATA INFILE 'C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/movie_genre.csv' 
INTO TABLE movie_genre
FIELDS TERMINATED BY ',' ENCLOSED BY '"'
LINES TERMINATED BY '\n'
(@movie_title, @genre_name)
set
	movie_id = (SELECT movie_id FROM movie WHERE title = REPLACE(TRIM(@movie_title), '\r', '')),
    genre_id = (SELECT genre_id FROM genre WHERE name = REPLACE(TRIM(@genre_name), '\r', ''));

-- 테이블 값 확인
select * from genre;
select * from director;
select * from actor;
select * from movie;
select * from director_movie;
select * from actor_movie;
select * from movie_genre;