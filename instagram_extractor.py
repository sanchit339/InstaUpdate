import json
import urllib.parse
import urllib.request

DEFAULT_API = "http://localhost:5173/api/v1/extract"


def extract_instagram_stats(instagram_url: str, api_base: str = DEFAULT_API) -> dict:
    """
    Calls the free InstaUpdate API and returns likes, comments, and username.

    Args:
        instagram_url: Public Instagram post URL.
        api_base: InstaUpdate extract endpoint (local or hosted).

    Returns:
        Dictionary with username, likes, comments, and the raw API payload.
    """
    query = urllib.parse.urlencode({"url": instagram_url})
    request = urllib.request.Request(
        f"{api_base}?{query}",
        headers={"User-Agent": "InstaUpdate-Python/1.0"},
    )

    try:
        with urllib.request.urlopen(request) as response:
            payload = json.loads(response.read().decode("utf-8"))
    except Exception as exc:
        return {"error": str(exc)}

    if not payload.get("success"):
        return {"error": payload.get("error", "Extract failed.")}

    data = payload.get("data", {})
    return {
        "username": data.get("username") or data.get("author"),
        "likes": data.get("likes"),
        "comments": data.get("comments"),
        "raw_description": data.get("description"),
        "payload": payload,
    }


if __name__ == "__main__":
    test_url = "https://www.instagram.com/___sanchit_3/p/DU3mBG8iNCN/"
    print("Fetching data for:", test_url)
    print(json.dumps(extract_instagram_stats(test_url), indent=2))
