import csv
import requests
import os
import re

# Ensure posters directory exists
posters_dir = os.path.join('public', 'posters')
if not os.path.exists(posters_dir):
    os.makedirs(posters_dir)

def get_high_res_url(url):
    """Convert IMDB thumbnail URL to higher resolution"""
    if not url or 'media-amazon.com' not in url:
        return url
    
    # Remove ALL size restrictions from IMDB URLs to get maximum resolution
    # Pattern: ._V1_UX67_CR0,0,67,98_AL_.jpg -> ._V1_SY1000_CR0,0,675,1000_AL_.jpg (larger)
    # Or even better: just ._V1_.jpg for original size
    
    # Remove the size parameters completely to get original/largest available
    url = re.sub(r'\._V1_[^.]+\.jpg', '._V1_.jpg', url)
    
    return url

def fetch_poster(movie_id, title, img_url):
    file_path = os.path.join(posters_dir, f"{movie_id}.jpg")
    
    if os.path.exists(file_path):
        return

    print(f"Fetching poster for '{title}' (ID: {movie_id})...")
    
    try:
        if not img_url or img_url == "N/A":
            print(f"  No image URL for '{title}'. Using placeholder.")
            img_url = f"https://placehold.co/400x600/1e293b/ffffff?text={requests.utils.quote(title)}"
        else:
            # Get higher resolution version
            img_url = get_high_res_url(img_url)
        
        # Download image
        headers = {'User-Agent': 'Mozilla/5.0'}
        img_data = requests.get(img_url, headers=headers, timeout=10).content
        with open(file_path, 'wb') as handler:
            handler.write(img_data)
            
        print(f"  Saved poster for '{title}'.")
        
    except Exception as e:
        print(f"  Error fetching poster for '{title}': {e}")

def main():
    # Use movie.csv (100 movies)
    csv_path = os.path.join('csv_data', 'imdb_top_100.csv')
    
    if not os.path.exists(csv_path):
        print(f"Error: {csv_path} not found.")
        return

    try:
        with open(csv_path, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            
            movie_id = 1
            rows = list(reader)
            print(f"Found {len(rows)} movies in CSV. Starting download...")
            
            for row in rows:
                title = row['Series_Title']
                poster_link = row['Poster_Link']
                
                fetch_poster(movie_id, title, poster_link)
                movie_id += 1
                
    except Exception as e:
        print(f"Error reading CSV: {e}")

if __name__ == "__main__":
    main()
