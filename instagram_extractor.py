import json
import re
import urllib.request
import urllib.parse

def extract_instagram_stats(instagram_url: str) -> dict:
    """
    Fetches Instagram meta data via the Microlink API and extracts 
    the number of likes, comments, and the username from the description.
    
    Args:
        instagram_url (str): The URL of the Instagram post.
        
    Returns:
        dict: A dictionary containing the username, likes, comments, 
              and the raw description.
    """
    encoded_url = urllib.parse.quote(instagram_url)
    api_url = f"https://api.microlink.io/?url={encoded_url}"
    
    try:
        # Fetch the JSON payload from Microlink
        req = urllib.request.Request(api_url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req) as response:
            data = json.loads(response.read().decode('utf-8'))
            
        if data.get("status") != "success":
            return {"error": data.get("message", "Failed to fetch metadata from Microlink.")}
            
        microlink_data = data.get("data", {})
        description = microlink_data.get("description", "")
        title = microlink_data.get("title", "")
        
        # 1. Extract likes (e.g., "163 likes", "1.2M likes", "1,000 likes")
        likes_match = re.search(r"([\d.,kmKMB]+)\s+likes?", description, re.IGNORECASE)
        likes = likes_match.group(1) if likes_match else None
        
        # 2. Extract comments (e.g., "7 comments", "14K comments")
        comments_match = re.search(r"([\d.,kmKMB]+)\s+comments?", description, re.IGNORECASE)
        comments = comments_match.group(1) if comments_match else None
        
        # 3. Extract username
        # Typically looks like: "- username on February 17, 2026:"
        username_match = re.search(r"-\s+(.+?)\s+on\s+", description, re.IGNORECASE)
        username = username_match.group(1) if username_match else None
        
        # Fallback for username: Look in the title, e.g., "Name (@username) • Instagram"
        if not username and title:
            title_match = re.search(r"\(@(.*?)\)", title)
            if title_match:
                username = title_match.group(1)
        
        return {
            "username": username,
            "likes": likes,
            "comments": comments,
            "raw_description": description
        }
        
    except Exception as e:
        return {"error": str(e)}

if __name__ == "__main__":
    # Test with the provided link
    test_url = "https://www.instagram.com/___sanchit_3/p/DU3mBG8iNCN/"
    print("Fetching data for:", test_url)
    result = extract_instagram_stats(test_url)
    print(json.dumps(result, indent=2))
