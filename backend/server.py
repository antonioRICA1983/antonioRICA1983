from fastapi import FastAPI, HTTPException, Depends, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import List, Optional
import os
import pymongo
from pymongo import MongoClient
import uuid
import shutil
from pathlib import Path
import json
from datetime import datetime

# Initialize FastAPI app
app = FastAPI()

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Security
security = HTTPBearer()

# MongoDB connection
MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "bem_me_quer_catalog")

client = MongoClient(MONGO_URL)
db = client[DB_NAME]

# Collections
products_collection = db.products
settings_collection = db.settings
admin_collection = db.admin
social_posts_collection = db.social_posts

# Create uploads directory
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

# Mount static files
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# Models
class Product(BaseModel):
    id: Optional[str] = None
    name: str
    description: str
    category: str  # 'roupas', 'acessorios', 'conjuntos'
    price: Optional[float] = None
    images: List[str] = []
    videos: List[str] = []
    featured: bool = False
    created_at: Optional[str] = None

class Settings(BaseModel):
    background_music: Optional[str] = None
    music_enabled: bool = True
    welcome_text: str = "Bem-vindas à Bem m'Quer Moda Feminina"
    catalog_title: str = "Nosso Catálogo"
    music_playlist: List[str] = []
    instagram_url: Optional[str] = None
    facebook_url: Optional[str] = None
    twitter_url: Optional[str] = None
    youtube_url: Optional[str] = None
    store_address: Optional[str] = None
    store_phone: Optional[str] = None
    show_product_count: bool = False

class AdminAuth(BaseModel):
    password: str

class SocialPost(BaseModel):
    id: Optional[str] = None
    platform: str  # 'instagram', 'facebook', 'twitter'
    message: str
    product_id: Optional[str] = None
    image_url: Optional[str] = None
    video_url: Optional[str] = None
    created_at: Optional[str] = None

# Initialize default admin password and settings
async def init_database():
    # Check if admin exists
    admin = admin_collection.find_one({"type": "admin"})
    if not admin:
        admin_collection.insert_one({
            "type": "admin",
            "password": "admin123",  # Default password
            "created_at": datetime.now().isoformat()
        })
    
    # Check if settings exist
    settings = settings_collection.find_one({"type": "settings"})
    if not settings:
        settings_collection.insert_one({
            "type": "settings",
            "background_music": None,
            "music_enabled": True,
            "welcome_text": "Bem-vindas à Bem m'Quer Moda Feminina",
            "catalog_title": "Nosso Catálogo",
            "music_playlist": [],
            "instagram_url": "https://instagram.com/bemmequer",
            "facebook_url": "https://facebook.com/bemmequer",
            "twitter_url": "https://twitter.com/bemmequer",
            "youtube_url": "https://youtube.com/bemmequer",
            "store_address": "",
            "store_phone": "",
            "show_product_count": False,
            "created_at": datetime.now().isoformat()
        })

@app.on_event("startup")
async def startup_event():
    await init_database()

# Helper functions
def verify_admin_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    if credentials.credentials != "admin_authenticated":
        raise HTTPException(status_code=401, detail="Unauthorized")
    return True

# Routes

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "service": "Bem m'Quer Catalog API"}

# Public routes
@app.get("/api/products")
async def get_products():
    products = list(products_collection.find({}))
    for product in products:
        product["_id"] = str(product["_id"])
    return products

@app.get("/api/settings")
async def get_settings():
    settings = settings_collection.find_one({"type": "settings"})
    if settings:
        settings["_id"] = str(settings["_id"])
        return settings
    return {
        "background_music": None,
        "music_enabled": True,
        "welcome_text": "Bem-vindas à Bem m'Quer Moda Feminina",
        "catalog_title": "Nosso Catálogo",
        "music_playlist": [],
        "instagram_url": "https://instagram.com/bemmequer",
        "facebook_url": "https://facebook.com/bemmequer",
        "twitter_url": "https://twitter.com/bemmequer",
        "youtube_url": "https://youtube.com/bemmequer",
        "store_address": "",
        "store_phone": "",
        "show_product_count": False
    }

# Admin authentication
@app.post("/api/admin/login")
async def admin_login(auth: AdminAuth):
    admin = admin_collection.find_one({"type": "admin"})
    if admin and admin["password"] == auth.password:
        return {"token": "admin_authenticated", "success": True}
    raise HTTPException(status_code=401, detail="Invalid password")

# Admin routes (protected)
@app.get("/api/admin/products")
async def get_admin_products(authorized: bool = Depends(verify_admin_token)):
    products = list(products_collection.find({}))
    for product in products:
        product["_id"] = str(product["_id"])
    return products

@app.post("/api/admin/products")
async def create_product(
    name: str = Form(...),
    description: str = Form(...),
    category: str = Form(...),
    price: Optional[float] = Form(None),
    featured: bool = Form(False),
    images: List[UploadFile] = File([]),
    videos: List[UploadFile] = File([]),
    authorized: bool = Depends(verify_admin_token)
):
    product_id = str(uuid.uuid4())
    
    # Handle image uploads
    image_paths = []
    for image in images:
        if image.filename:
            file_extension = image.filename.split(".")[-1]
            filename = f"{product_id}_img_{uuid.uuid4().hex[:8]}.{file_extension}"
            file_path = UPLOAD_DIR / filename
            
            with open(file_path, "wb") as buffer:
                shutil.copyfileobj(image.file, buffer)
            
            image_paths.append(f"/uploads/{filename}")
    
    # Handle video uploads
    video_paths = []
    for video in videos:
        if video.filename:
            file_extension = video.filename.split(".")[-1]
            filename = f"{product_id}_vid_{uuid.uuid4().hex[:8]}.{file_extension}"
            file_path = UPLOAD_DIR / filename
            
            with open(file_path, "wb") as buffer:
                shutil.copyfileobj(video.file, buffer)
            
            video_paths.append(f"/uploads/{filename}")
    
    product_data = {
        "id": product_id,
        "name": name,
        "description": description,
        "category": category,
        "price": price,
        "featured": featured,
        "images": image_paths,
        "videos": video_paths,
        "created_at": datetime.now().isoformat()
    }
    
    products_collection.insert_one(product_data)
    product_data["_id"] = str(product_data["_id"]) if "_id" in product_data else None
    
    return product_data

@app.put("/api/admin/products/{product_id}")
async def update_product(
    product_id: str,
    name: str = Form(...),
    description: str = Form(...),
    category: str = Form(...),
    price: Optional[float] = Form(None),
    featured: bool = Form(False),
    images: List[UploadFile] = File([]),
    videos: List[UploadFile] = File([]),
    authorized: bool = Depends(verify_admin_token)
):
    # Find existing product
    existing_product = products_collection.find_one({"id": product_id})
    if not existing_product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    # Handle new image uploads
    image_paths = existing_product.get("images", [])
    for image in images:
        if image.filename:
            file_extension = image.filename.split(".")[-1]
            filename = f"{product_id}_img_{uuid.uuid4().hex[:8]}.{file_extension}"
            file_path = UPLOAD_DIR / filename
            
            with open(file_path, "wb") as buffer:
                shutil.copyfileobj(image.file, buffer)
            
            image_paths.append(f"/uploads/{filename}")
    
    # Handle new video uploads
    video_paths = existing_product.get("videos", [])
    for video in videos:
        if video.filename:
            file_extension = video.filename.split(".")[-1]
            filename = f"{product_id}_vid_{uuid.uuid4().hex[:8]}.{file_extension}"
            file_path = UPLOAD_DIR / filename
            
            with open(file_path, "wb") as buffer:
                shutil.copyfileobj(video.file, buffer)
            
            video_paths.append(f"/uploads/{filename}")
    
    update_data = {
        "name": name,
        "description": description,
        "category": category,
        "price": price,
        "featured": featured,
        "images": image_paths,
        "videos": video_paths
    }
    
    products_collection.update_one({"id": product_id}, {"$set": update_data})
    
    updated_product = products_collection.find_one({"id": product_id})
    updated_product["_id"] = str(updated_product["_id"])
    
    return updated_product

@app.delete("/api/admin/products/{product_id}")
async def delete_product(product_id: str, authorized: bool = Depends(verify_admin_token)):
    result = products_collection.delete_one({"id": product_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"message": "Product deleted successfully"}

@app.post("/api/admin/upload/music")
async def upload_music(
    music_file: UploadFile = File(...),
    authorized: bool = Depends(verify_admin_token)
):
    if not music_file.filename.lower().endswith(('.mp3', '.wav', '.ogg')):
        raise HTTPException(status_code=400, detail="Only audio files are allowed")
    
    filename = f"music_{uuid.uuid4().hex[:8]}_{music_file.filename}"
    file_path = UPLOAD_DIR / filename
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(music_file.file, buffer)
    
    music_url = f"/uploads/{filename}"
    
    # Add to playlist
    settings = settings_collection.find_one({"type": "settings"})
    if settings:
        playlist = settings.get("music_playlist", [])
        playlist.append(music_url)
        settings_collection.update_one(
            {"type": "settings"},
            {"$set": {"music_playlist": playlist}}
        )
    
    return {"music_url": music_url, "filename": music_file.filename}

@app.put("/api/admin/settings")
async def update_settings(settings: Settings, authorized: bool = Depends(verify_admin_token)):
    settings_data = settings.dict()
    settings_collection.update_one(
        {"type": "settings"},
        {"$set": settings_data},
        upsert=True
    )
    return {"message": "Settings updated successfully"}

@app.put("/api/admin/password")
async def update_admin_password(
    current_password: str = Form(...),
    new_password: str = Form(...),
    authorized: bool = Depends(verify_admin_token)
):
    admin = admin_collection.find_one({"type": "admin"})
    if not admin or admin["password"] != current_password:
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    
    admin_collection.update_one(
        {"type": "admin"},
        {"$set": {"password": new_password}}
    )
    
    return {"message": "Password updated successfully"}

# Social Media Posts endpoints
@app.post("/api/admin/social-post")
async def create_social_post(
    platform: str = Form(...),
    message: str = Form(...),
    product_id: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None),
    video: Optional[UploadFile] = File(None),
    authorized: bool = Depends(verify_admin_token)
):
    post_id = str(uuid.uuid4())
    image_url = None
    video_url = None
    
    # Handle image upload
    if image and image.filename:
        file_extension = image.filename.split(".")[-1]
        filename = f"social_{post_id}_img_{uuid.uuid4().hex[:8]}.{file_extension}"
        file_path = UPLOAD_DIR / filename
        
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(image.file, buffer)
        
        image_url = f"/uploads/{filename}"
    
    # Handle video upload
    if video and video.filename:
        file_extension = video.filename.split(".")[-1]
        filename = f"social_{post_id}_vid_{uuid.uuid4().hex[:8]}.{file_extension}"
        file_path = UPLOAD_DIR / filename
        
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(video.file, buffer)
        
        video_url = f"/uploads/{filename}"
    
    # Get product info if specified
    product_info = None
    if product_id:
        product = products_collection.find_one({"id": product_id})
        if product:
            product_info = {
                "name": product["name"],
                "description": product["description"],
                "price": product.get("price")
            }
    
    post_data = {
        "id": post_id,
        "platform": platform,
        "message": message,
        "product_id": product_id,
        "product_info": product_info,
        "image_url": image_url,
        "video_url": video_url,
        "created_at": datetime.now().isoformat()
    }
    
    social_posts_collection.insert_one(post_data)
    post_data["_id"] = str(post_data["_id"]) if "_id" in post_data else None
    
    # Create a shareable link or file for mobile app integration
    share_text = f"{message}"
    if product_info:
        share_text += f"\n\n{product_info['name']}"
        if product_info.get('price'):
            share_text += f" - R$ {product_info['price']:.2f}"
    
    # Return post data with share information
    return {
        **post_data,
        "share_text": share_text,
        "share_instructions": f"Post criado para {platform}. Você pode copiar o texto e usar a mídia para publicar manualmente no aplicativo."
    }

@app.get("/api/admin/social-posts")
async def get_social_posts(authorized: bool = Depends(verify_admin_token)):
    posts = list(social_posts_collection.find({}))
    for post in posts:
        post["_id"] = str(post["_id"])
    return posts

@app.delete("/api/admin/social-posts/{post_id}")
async def delete_social_post(post_id: str, authorized: bool = Depends(verify_admin_token)):
    result = social_posts_collection.delete_one({"id": post_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Post not found")
    return {"message": "Post deleted successfully"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)