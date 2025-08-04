import os
import uuid
from typing import List, Optional, Dict, Any
from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from motor.motor_asyncio import AsyncIOMotorClient
import asyncio
from datetime import datetime
from bson import ObjectId

# Environment variables
MONGO_URL = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')

# FastAPI app setup
app = FastAPI(title="Bem m'i Quer API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database setup
client = AsyncIOMotorClient(MONGO_URL)
db = client.bemmiquer_store

# Pydantic models
class ProductBase(BaseModel):
    name: str
    description: str
    price: float
    category: str
    sizes: List[str]
    colors: List[str]
    images: List[str]
    stock: int
    featured: bool = False
    on_sale: bool = False
    sale_price: Optional[float] = None

class Product(ProductBase):
    id: str
    created_at: datetime

class ProductCreate(ProductBase):
    pass

class CartItem(BaseModel):
    product_id: str
    quantity: int
    size: str
    color: str

class Cart(BaseModel):
    items: List[CartItem]

class CustomerInfo(BaseModel):
    name: str
    email: EmailStr
    phone: str
    address: str
    city: str
    state: str
    zipcode: str

class Order(BaseModel):
    id: str
    customer: CustomerInfo
    items: List[CartItem]
    total: float
    status: str
    created_at: datetime

class OrderCreate(BaseModel):
    customer: CustomerInfo
    items: List[CartItem]
    total: float

class NewsletterSubscription(BaseModel):
    email: EmailStr

# Helper functions
def serialize_product(product: dict) -> dict:
    """Convert MongoDB document to API response format"""
    if product:
        product['id'] = str(product.get('_id', ''))
        if '_id' in product:
            del product['_id']
    return product

async def get_product_by_id(product_id: str) -> Optional[dict]:
    """Get product by ID from database"""
    try:
        product = await db.products.find_one({"id": product_id})
        return serialize_product(product) if product else None
    except Exception:
        return None

# Startup event
@app.on_event("startup")
async def startup_event():
    """Initialize database with sample products if empty"""
    try:
        count = await db.products.count_documents({})
        if count == 0:
            # Sample products for the store
            sample_products = [
                {
                    "id": str(uuid.uuid4()),
                    "name": "Vestido Elegante Preto",
                    "description": "Vestido preto clássico, perfeito para ocasiões especiais. Tecido de alta qualidade e corte impecável.",
                    "price": 299.90,
                    "category": "Vestidos",
                    "sizes": ["P", "M", "G", "GG"],
                    "colors": ["Preto"],
                    "images": [
                        "https://images.unsplash.com/photo-1589212987511-4a924cb9d8ac?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDF8MHwxfHNlYXJjaHwyfHx3b21lbiUyMGZhc2hpb258ZW58MHx8fGJsYWNrfDE3NTQyNzc1NjV8MA&ixlib=rb-4.1.0&q=85"
                    ],
                    "stock": 15,
                    "featured": True,
                    "on_sale": False,
                    "sale_price": None,
                    "created_at": datetime.now()
                },
                {
                    "id": str(uuid.uuid4()),
                    "name": "Blazer Sofisticado",
                    "description": "Blazer elegante para look profissional. Corte moderno e versátil para diversas ocasiões.",
                    "price": 399.90,
                    "category": "Blazers",
                    "sizes": ["P", "M", "G"],
                    "colors": ["Caramelo", "Preto"],
                    "images": [
                        "https://images.unsplash.com/photo-1618244972963-dbee1a7edc95?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDF8MHwxfHNlYXJjaHwxfHx3b21lbiUyMGZhc2hpb258ZW58MHx8fGJsYWNrfDE3NTQyNzc1NjV8MA&ixlib=rb-4.1.0&q=85"
                    ],
                    "stock": 8,
                    "featured": True,
                    "on_sale": True,
                    "sale_price": 299.90,
                    "created_at": datetime.now()
                },
                {
                    "id": str(uuid.uuid4()),
                    "name": "Conjunto Luxury",
                    "description": "Conjunto sofisticado para mulheres modernas. Peça única para ocasiões especiais.",
                    "price": 599.90,
                    "category": "Conjuntos",
                    "sizes": ["P", "M", "G"],
                    "colors": ["Verde", "Preto"],
                    "images": [
                        "https://images.unsplash.com/photo-1618244965061-1d27b208d6e8?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDF8MHwxfHNlYXJjaHw0fHx3b21lbiUyMGZhc2hpb258ZW58MHx8fGJsYWNrfDE3NTQyNzc1NjV8MA&ixlib=rb-4.1.0&q=85"
                    ],
                    "stock": 5,
                    "featured": False,
                    "on_sale": False,
                    "sale_price": None,
                    "created_at": datetime.now()
                },
                {
                    "id": str(uuid.uuid4()),
                    "name": "Acessórios Dourados",
                    "description": "Conjunto de acessórios dourados de alta qualidade. Brincos e sapatos que complementam qualquer look.",
                    "price": 199.90,
                    "category": "Acessórios",
                    "sizes": ["Único"],
                    "colors": ["Dourado", "Preto"],
                    "images": [
                        "https://images.pexels.com/photos/6766233/pexels-photo-6766233.jpeg"
                    ],
                    "stock": 12,
                    "featured": True,
                    "on_sale": True,
                    "sale_price": 149.90,
                    "created_at": datetime.now()
                },
                {
                    "id": str(uuid.uuid4()),
                    "name": "Jaqueta de Couro Premium",
                    "description": "Jaqueta de couro sintético de alta qualidade. Style moderno e atemporal.",
                    "price": 449.90,
                    "category": "Jaquetas",
                    "sizes": ["P", "M", "G"],
                    "colors": ["Preto"],
                    "images": [
                        "https://images.unsplash.com/photo-1591884807235-1dc6c2e148b1?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDN8MHwxfHNlYXJjaHw0fHxsdXh1cnklMjBjbG90aGluZ3xlbnwwfHx8fDE3NTQyNzc1NzF8MA&ixlib=rb-4.1.0&q=85"
                    ],
                    "stock": 6,
                    "featured": False,
                    "on_sale": False,
                    "sale_price": None,
                    "created_at": datetime.now()
                }
            ]
            
            await db.products.insert_many(sample_products)
            print("Sample products added to database")
            
        # Create indexes for better performance
        await db.products.create_index("id", unique=True)
        await db.orders.create_index("id", unique=True)
        await db.newsletter.create_index("email", unique=True)
        
    except Exception as e:
        print(f"Startup error: {e}")

# API Endpoints

# Products endpoints
@app.get("/api/products", response_model=List[dict])
async def get_products(category: Optional[str] = None, featured: Optional[bool] = None):
    """Get all products with optional filtering"""
    try:
        query = {}
        if category:
            query["category"] = category
        if featured is not None:
            query["featured"] = featured
            
        products = await db.products.find(query).to_list(100)
        return [serialize_product(product) for product in products]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching products: {str(e)}")

@app.get("/api/products/{product_id}")
async def get_product(product_id: str):
    """Get single product by ID"""
    product = await get_product_by_id(product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@app.post("/api/products", response_model=dict)
async def create_product(product: ProductCreate):
    """Create a new product"""
    try:
        product_dict = product.dict()
        product_dict["id"] = str(uuid.uuid4())
        product_dict["created_at"] = datetime.now()
        
        await db.products.insert_one(product_dict)
        return serialize_product(product_dict)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating product: {str(e)}")

@app.get("/api/categories")
async def get_categories():
    """Get all product categories"""
    try:
        categories = await db.products.distinct("category")
        return {"categories": categories}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching categories: {str(e)}")

# Orders endpoints
@app.post("/api/orders", response_model=dict)
async def create_order(order: OrderCreate, background_tasks: BackgroundTasks):
    """Create a new order"""
    try:
        order_dict = order.dict()
        order_dict["id"] = str(uuid.uuid4())
        order_dict["status"] = "pending"
        order_dict["created_at"] = datetime.now()
        
        # Validate products and calculate total
        total_calculated = 0
        for item in order_dict["items"]:
            product = await get_product_by_id(item["product_id"])
            if not product:
                raise HTTPException(status_code=404, detail=f"Product {item['product_id']} not found")
            
            price = product.get("sale_price", product["price"]) if product.get("on_sale") else product["price"]
            total_calculated += price * item["quantity"]
        
        # Verify total matches
        if abs(total_calculated - order_dict["total"]) > 0.01:
            raise HTTPException(status_code=400, detail="Order total mismatch")
            
        await db.orders.insert_one(order_dict)
        
        # Process order in background (update stock, send emails, etc.)
        background_tasks.add_task(process_order, order_dict)
        
        return serialize_product(order_dict)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating order: {str(e)}")

@app.get("/api/orders/{order_id}")
async def get_order(order_id: str):
    """Get order by ID"""
    try:
        order = await db.orders.find_one({"id": order_id})
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")
        return serialize_product(order)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching order: {str(e)}")

# Newsletter endpoint
@app.post("/api/newsletter")
async def subscribe_newsletter(subscription: NewsletterSubscription):
    """Subscribe to newsletter"""
    try:
        subscription_dict = {
            "email": subscription.email,
            "subscribed_at": datetime.now()
        }
        
        await db.newsletter.insert_one(subscription_dict)
        return {"message": "Subscription successful", "email": subscription.email}
    except Exception as e:
        # Handle duplicate email gracefully
        if "duplicate key" in str(e).lower():
            return {"message": "Email already subscribed", "email": subscription.email}
        raise HTTPException(status_code=500, detail=f"Error subscribing to newsletter: {str(e)}")

# Social media sharing endpoint
@app.post("/api/share")
async def share_product(data: dict):
    """Generate social media sharing links"""
    try:
        product_id = data.get("product_id")
        platform = data.get("platform", "instagram")
        
        product = await get_product_by_id(product_id)
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")
        
        # Generate sharing URLs
        base_url = "https://bemmiquer.emergent.com"  # Replace with actual domain
        product_url = f"{base_url}/product/{product_id}"
        
        sharing_urls = {
            "whatsapp": f"https://wa.me/?text=Confira este produto incrível da Bem m'i Quer: {product['name']} - {product_url}",
            "instagram": f"https://www.instagram.com/",  # Instagram doesn't support direct sharing URLs
            "facebook": f"https://www.facebook.com/sharer/sharer.php?u={product_url}",
            "twitter": f"https://twitter.com/intent/tweet?text=Confira este produto da Bem m'i Quer: {product['name']}&url={product_url}"
        }
        
        return {
            "product": product,
            "sharing_urls": sharing_urls,
            "message": f"Sharing links generated for {product['name']}"
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating sharing links: {str(e)}")

# Background task for order processing
async def process_order(order: dict):
    """Background task to process order (update stock, send notifications, etc.)"""
    try:
        # Update stock for each product
        for item in order["items"]:
            await db.products.update_one(
                {"id": item["product_id"]},
                {"$inc": {"stock": -item["quantity"]}}
            )
        
        # Update order status
        await db.orders.update_one(
            {"id": order["id"]},
            {"$set": {"status": "confirmed", "processed_at": datetime.now()}}
        )
        
        print(f"Order {order['id']} processed successfully")
    except Exception as e:
        print(f"Error processing order {order['id']}: {e}")
        # Update order status to error
        await db.orders.update_one(
            {"id": order["id"]},
            {"$set": {"status": "error", "error": str(e)}}
        )

# Health check
@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "service": "Bem m'i Quer API"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)