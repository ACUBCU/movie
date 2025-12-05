CREATE DATABASE IF NOT EXISTS moive;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS MOVIE;
DROP TABLE IF EXISTS DIRECTOR;
DROP TABLE IF EXISTS ACTOR;
DROP TABLE IF EXISTS GENRE;
DROP TABLE IF EXISTS DIRECTOR_MOVIE;
DROP TABLE IF EXISTS ACTOR_MOVIE;
DROP TABLE IF EXISTS MOVIE_GENRE;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. MOVIE 테이블
CREATE TABLE MOVIE (
    movie_id INT PRIMARY KEY AUTO_INCREMENT, -- 영화 ID (기본키)
    title VARCHAR(255) NOT NULL, -- 제목
    release_year YEAR, -- 출시년도
    rating DECIMAL(3, 1), -- 평점 (0.0 ~ 10.0)
    metascore INT, -- 메타스코어 (0 ~ 100)
    runtime_min INT, -- 러닝타임 (분)
    rating_code VARCHAR(30) -- 관람등급 (예: 전체관람가, 15세 이용가)
);

-- 2. DIRECTOR 테이블
CREATE TABLE DIRECTOR (
    director_id INT PRIMARY KEY AUTO_INCREMENT, -- 감독 ID (기본키)
    name VARCHAR(100) NOT NULL UNIQUE -- 이름
);

-- 3. ACTOR 테이블
CREATE TABLE ACTOR (
    actor_id INT PRIMARY KEY AUTO_INCREMENT, -- 배우 ID (기본키)
    name VARCHAR(100) NOT NULL UNIQUE -- 이름
);

-- 4. GENRE 테이블
CREATE TABLE GENRE (
    genre_id INT PRIMARY KEY AUTO_INCREMENT, -- 장르 ID (기본키)
    name VARCHAR(50) NOT NULL UNIQUE -- 장르명 (중복 불가)
);

-- 5. DIRECTOR_MOVIE (감독-영화 연결) 테이블
CREATE TABLE DIRECTOR_MOVIE (
    director_movie_id INT PRIMARY KEY AUTO_INCREMENT,
    director_id INT NOT NULL,
    movie_id INT not null,
    FOREIGN KEY (director_id) REFERENCES DIRECTOR(director_id),
    FOREIGN KEY (movie_id) REFERENCES MOVIE(movie_id),
    -- 동일 영화-감독 쌍 중복 방지
    UNIQUE KEY uk_director_movie (director_id, movie_id)
);

-- 6. ACTOR_MOVIE (배우-영화 연결) 테이블
CREATE TABLE ACTOR_MOVIE (
    actor_movie_id INT PRIMARY KEY AUTO_INCREMENT,
    actor_id INT NOT NULL,
    movie_id INT NOT NULL,
    FOREIGN KEY (actor_id) REFERENCES ACTOR(actor_id),
    FOREIGN KEY (movie_id) REFERENCES MOVIE(movie_id),
    -- 동일 영화-배우 쌍 중복 방지
    UNIQUE KEY uk_actor_movie (actor_id, movie_id)
);

-- 7. MOVIE_GENRE (영화-장르 연결) 테이블
CREATE TABLE MOVIE_GENRE (
    movie_genre_id INT PRIMARY KEY AUTO_INCREMENT,
    movie_id INT NOT NULL,
    genre_id INT NOT NULL,
    FOREIGN KEY (movie_id) REFERENCES MOVIE(movie_id),
    FOREIGN KEY (genre_id) REFERENCES GENRE(genre_id),
    -- 동일 영화-장르 쌍 중복 방지
    UNIQUE KEY uk_movie_genre (movie_id, genre_id)
);