// API Configuration
const API_BASE = 'http://localhost:3000/api/movies';

// DOM Elements
const searchInput = document.getElementById('searchInput');
const autocompleteDropdown = document.getElementById('autocompleteDropdown');
const recommendationGrid = document.getElementById('recommendationGrid');
const searchGrid = document.getElementById('searchGrid');
const searchSection = document.getElementById('searchSection');
const recommendationSection = document.getElementById('recommendationSection');
const movieDetailSection = document.getElementById('movieDetailSection');
const detailHeader = document.getElementById('detailHeader');
const detailRecommendationGrid = document.getElementById('detailRecommendationGrid');
const browseView = document.getElementById('browseView');

// State
let currentMovie = null;

// Utility: Debounce
function debounce(func, wait) {
    let timeout;
    return function (...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Create Movie Card HTML
function createMovieCard(movie) {
    const genresHtml = movie.genres.slice(0, 3).map(g => `<span class="genre-tag">${g}</span>`).join('');
    const posterSrc = movie.poster || `https://placehold.co/300x450/e2e8f0/64748b?text=${encodeURIComponent(movie.title)}`;

    return `
    <div class="movie-card" data-movie-id="${movie.id}">
      <div class="card-poster">
        <img src="${posterSrc}" alt="${movie.title}" onerror="this.src='https://placehold.co/300x450/e2e8f0/64748b?text=${encodeURIComponent(movie.title)}'">
        <div class="card-rating">★ ${movie.rating || 'N/A'}</div>
      </div>
      <div class="card-content">
        <h3 class="card-title">${movie.title}</h3>
        <div class="card-meta">
          <span>${movie.year || 'Unknown'}</span>
          <span>${movie.runtime || 'N/A'}</span>
        </div>
        <div class="card-genres">${genresHtml}</div>
      </div>
    </div>
  `;
}

// Show Movie Detail View
async function showMovieDetail(movieId) {
    try {
        const response = await fetch(`${API_BASE}/search?q=`);
        const allMovies = await response.json();
        const movie = allMovies.find(m => m.id === movieId);

        if (!movie) return;

        currentMovie = movie;

        const genresHtml = movie.genres.map(g => `<span class="detail-genre-tag">${g}</span>`).join('');
        const posterSrc = movie.poster || `https://placehold.co/400x600/e2e8f0/64748b?text=${encodeURIComponent(movie.title)}`;

        detailHeader.innerHTML = `
      <div class="detail-poster">
        <img src="${posterSrc}" alt="${movie.title}" onerror="this.src='https://placehold.co/400x600/e2e8f0/64748b?text=${encodeURIComponent(movie.title)}'">
      </div>
      <div class="detail-info">
        <h1 class="detail-title">${movie.title}</h1>
        <div class="detail-meta">
          <span class="detail-rating">★ ${movie.rating || 'N/A'}</span>
          <span>${movie.year || 'Unknown'}</span>
          <span>${movie.runtime || 'N/A'}</span>
          <span>${movie.rating_code || ''}</span>
        </div>
        <div class="detail-section">
          <h3>감독</h3>
          <p>${movie.director || 'Unknown'}</p>
        </div>
        <div class="detail-section">
          <h3>출연</h3>
          <p>${movie.actors.join(', ') || 'Unknown'}</p>
        </div>
        <div class="detail-section">
          <h3>장르</h3>
          <div class="detail-genres">${genresHtml}</div>
        </div>
      </div>
    `;

        const recResponse = await fetch(`${API_BASE}/recommend?targetId=${movieId}`);
        const recommendations = await recResponse.json();

        if (recommendations.length > 0) {
            detailRecommendationGrid.innerHTML = recommendations.map(createMovieCard).join('');
        } else {
            detailRecommendationGrid.innerHTML = '<div class="loading">추천 영화가 없습니다.</div>';
        }

        movieDetailSection.classList.add('show');
        browseView.style.display = 'none';
        window.scrollTo({ top: 0, behavior: 'smooth' });

    } catch (error) {
        console.error('Error showing movie detail:', error);
    }
}

// Hide Movie Detail View
function hideMovieDetail() {
    movieDetailSection.classList.remove('show');
    browseView.style.display = 'block';
    currentMovie = null;
}

// Fetch and display autocomplete suggestions
async function fetchAutocomplete(query) {
    if (query.length < 2) {
        autocompleteDropdown.classList.remove('show');
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/search?q=${encodeURIComponent(query)}`);
        const movies = await response.json();

        if (movies.length > 0) {
            const suggestions = movies.slice(0, 5);
            autocompleteDropdown.innerHTML = suggestions.map(movie => {
                const posterSrc = movie.poster || `https://placehold.co/50x75/e2e8f0/64748b?text=${encodeURIComponent(movie.title.substring(0, 1))}`;
                return `
                    <div class="autocomplete-item" data-movie-id="${movie.id}">
                        <img src="${posterSrc}" alt="${movie.title}" class="autocomplete-poster" onerror="this.src='https://placehold.co/50x75/e2e8f0/64748b?text=${encodeURIComponent(movie.title.substring(0, 1))}'">
                        <div class="autocomplete-info">
                            <div class="autocomplete-title">${movie.title}</div>
                            <div class="autocomplete-meta">
                                <span class="autocomplete-rating">★ ${movie.rating || 'N/A'}</span>
                                <span>${movie.year || 'Unknown'}</span>
                                <span>${movie.genres.slice(0, 2).join(', ')}</span>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
            autocompleteDropdown.classList.add('show');
        } else {
            autocompleteDropdown.classList.remove('show');
        }
    } catch (error) {
        console.error('Error fetching autocomplete:', error);
    }
}

// Perform search
async function performSearch(query) {
    if (!query.trim()) {
        searchSection.style.display = 'none';
        recommendationSection.style.display = 'block';
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/search?q=${encodeURIComponent(query)}`);
        const movies = await response.json();

        if (movies.length > 0) {
            searchGrid.innerHTML = movies.map(createMovieCard).join('');
            searchSection.style.display = 'block';
            recommendationSection.style.display = 'none';
        } else {
            searchGrid.innerHTML = '<div class="loading">검색 결과가 없습니다.</div>';
            searchSection.style.display = 'block';
            recommendationSection.style.display = 'none';
        }
    } catch (error) {
        console.error('Error searching movies:', error);
        searchGrid.innerHTML = '<div class="loading">검색 중 오류가 발생했습니다.</div>';
        searchSection.style.display = 'block';
    }
}

// Fetch initial recommendations
async function fetchInitialRecommendations() {
    try {
        const response = await fetch(`${API_BASE}/recommend`);
        const movies = await response.json();

        if (movies.length > 0) {
            recommendationGrid.innerHTML = movies.map(createMovieCard).join('');
        } else {
            recommendationGrid.innerHTML = '<div class="loading">추천 영화를 불러오는 중...</div>';
        }
    } catch (error) {
        console.error('Error fetching recommendations:', error);
        recommendationGrid.innerHTML = '<div class="loading">추천 영화를 불러올 수 없습니다.</div>';
    }
}

// Event Listeners
searchInput.addEventListener('input', debounce((e) => {
    const query = e.target.value;
    fetchAutocomplete(query);
    performSearch(query);
}, 300));

// Combined click event handler
document.addEventListener('click', (e) => {
    // Handle autocomplete item clicks
    const autocompleteItem = e.target.closest('.autocomplete-item');
    if (autocompleteItem && autocompleteItem.dataset.movieId) {
        const movieId = parseInt(autocompleteItem.dataset.movieId);
        if (!isNaN(movieId)) {
            autocompleteDropdown.classList.remove('show');
            searchInput.value = '';
            showMovieDetail(movieId);
            return;
        }
    }

    // Handle movie card clicks
    const movieCard = e.target.closest('.movie-card');
    if (movieCard && movieCard.dataset.movieId) {
        const movieId = parseInt(movieCard.dataset.movieId);
        if (!isNaN(movieId)) {
            showMovieDetail(movieId);
            return;
        }
    }

    // Close autocomplete when clicking outside
    if (!searchInput.contains(e.target) && !autocompleteDropdown.contains(e.target)) {
        autocompleteDropdown.classList.remove('show');
    }
});

// Scroll Grid Navigation
function scrollGrid(gridId, direction) {
    const grid = document.getElementById(gridId);
    const scrollAmount = 600;

    if (direction === 'left') {
        grid.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    } else {
        grid.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
}

// Make functions globally accessible
window.showMovieDetail = showMovieDetail;
window.hideMovieDetail = hideMovieDetail;
window.scrollGrid = scrollGrid;

// Initialize
fetchInitialRecommendations();
