import httpx
from fastapi import HTTPException
from app.core.config import settings
import base64
import os

class PinterestService:
    AUTH_URL = "https://www.pinterest.com/oauth/"
    TOKEN_URL = "https://api.pinterest.com/v5/oauth/token"
    API_BASE = "https://api.pinterest.com/v5"
    
    def __init__(self, client: httpx.AsyncClient | None = None):
        self.client_id = getattr(settings, "PINTEREST_CLIENT_ID", None) or os.getenv("PINTEREST_CLIENT_ID")
        self.client_secret = getattr(settings, "PINTEREST_CLIENT_SECRET", None) or os.getenv("PINTEREST_CLIENT_SECRET")
        self.redirect_uri = getattr(settings, "PINTEREST_REDIRECT_URI", None) or os.getenv("PINTEREST_REDIRECT_URI")
        self.client = client or httpx.AsyncClient()
    
    def get_auth_url(self, state: str) -> str:
        """Generate Pinterest OAuth URL for user to click"""
        scopes = "pins:read,pins:write,boards:read,user_accounts:read"
        return (
            f"{self.AUTH_URL}?client_id={self.client_id}"
            f"&redirect_uri={self.redirect_uri}"
            f"&response_type=code"
            f"&scope={scopes}"
            f"&state={state}"
        )
    
    async def exchange_code(self, code: str) -> dict:
        """Exchange authorization code for access + refresh tokens"""
        auth_str = f"{self.client_id}:{self.client_secret}"
        auth_b64 = base64.b64encode(auth_str.encode()).decode()
        
        response = await self.client.post(
            self.TOKEN_URL,
            headers={"Authorization": f"Basic {auth_b64}"},
            data={
                "grant_type": "authorization_code",
                "code": code,
                "redirect_uri": self.redirect_uri
            }
        )
        
        if response.status_code != 200:
            raise HTTPException(400, f"Pinterest auth failed: {response.text}")
        
        data = response.json()
        # Returns: access_token, refresh_token, token_type, expires_in, scope
        return data
    
    async def refresh_token(self, refresh_token: str) -> dict:
        """Refresh expired access token"""
        auth_str = f"{self.client_id}:{self.client_secret}"
        auth_b64 = base64.b64encode(auth_str.encode()).decode()
        
        response = await self.client.post(
            self.TOKEN_URL,
            headers={"Authorization": f"Basic {auth_b64}"},
            data={
                "grant_type": "refresh_token",
                "refresh_token": refresh_token
            }
        )
        return response.json()
    
    async def create_pin(self, access_token: str, pin_data: dict) -> dict:
        """Post a pin to Pinterest"""
        response = await self.client.post(
            f"{self.API_BASE}/pins",
            headers={
                "Authorization": f"Bearer {access_token}",
                "Content-Type": "application/json"
            },
            json=pin_data
        )
        
        if response.status_code not in (200, 201):
            raise HTTPException(400, f"Pin creation failed: {response.text}")
        
        return response.json()
    
    async def get_boards(self, access_token: str) -> list:
        """Get user's boards for dropdown selection"""
        response = await self.client.get(
            f"{self.API_BASE}/boards",
            headers={"Authorization": f"Bearer {access_token}"},
            params={"page_size": 100}
        )
        return response.json().get("items", [])