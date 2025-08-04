import requests
import sys
import json
from datetime import datetime

class BemMiQuerAPITester:
    def __init__(self, base_url="https://bbf95c14-ef81-4645-9734-5a993b23de68.preview.emergentagent.com"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.product_ids = []

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        if headers is None:
            headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    if isinstance(response_data, list) and len(response_data) > 0:
                        print(f"   Response: Found {len(response_data)} items")
                    elif isinstance(response_data, dict):
                        print(f"   Response keys: {list(response_data.keys())}")
                except:
                    print(f"   Response: {response.text[:100]}...")
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}...")

            return success, response.json() if response.text and response.status_code < 500 else {}

        except requests.exceptions.Timeout:
            print(f"❌ Failed - Request timeout")
            return False, {}
        except requests.exceptions.ConnectionError:
            print(f"❌ Failed - Connection error")
            return False, {}
        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_health_check(self):
        """Test health check endpoint"""
        success, response = self.run_test(
            "Health Check",
            "GET",
            "api/health",
            200
        )
        return success

    def test_get_products(self):
        """Test GET /api/products - should return 5 sample products"""
        success, response = self.run_test(
            "Get All Products",
            "GET",
            "api/products",
            200
        )
        
        if success and isinstance(response, list):
            print(f"   Found {len(response)} products")
            if len(response) >= 5:
                print("✅ Expected 5+ products found")
                # Store product IDs for later tests
                self.product_ids = [product.get('id') for product in response if product.get('id')]
                print(f"   Product IDs: {self.product_ids[:3]}...")
                
                # Check product structure
                first_product = response[0]
                required_fields = ['id', 'name', 'description', 'price', 'category', 'sizes', 'colors', 'images', 'stock']
                missing_fields = [field for field in required_fields if field not in first_product]
                if not missing_fields:
                    print("✅ Product structure is correct")
                else:
                    print(f"⚠️  Missing fields in product: {missing_fields}")
            else:
                print(f"⚠️  Expected 5+ products, found {len(response)}")
        
        return success

    def test_get_categories(self):
        """Test GET /api/categories - should return categories"""
        success, response = self.run_test(
            "Get Categories",
            "GET",
            "api/categories",
            200
        )
        
        if success and 'categories' in response:
            categories = response['categories']
            print(f"   Categories found: {categories}")
            expected_categories = ["Vestidos", "Blazers", "Conjuntos", "Acessórios", "Jaquetas"]
            found_categories = [cat for cat in expected_categories if cat in categories]
            print(f"   Expected categories found: {found_categories}")
            if len(found_categories) >= 3:
                print("✅ Good category coverage")
        
        return success

    def test_get_products_by_category(self):
        """Test GET /api/products with category filter"""
        success, response = self.run_test(
            "Get Products by Category (Vestidos)",
            "GET",
            "api/products?category=Vestidos",
            200
        )
        
        if success and isinstance(response, list):
            vestido_products = [p for p in response if p.get('category') == 'Vestidos']
            print(f"   Found {len(vestido_products)} Vestidos products")
            if len(vestido_products) > 0:
                print("✅ Category filtering works")
        
        return success

    def test_get_single_product(self):
        """Test GET /api/products/{product_id}"""
        if not self.product_ids:
            print("⚠️  No product IDs available for single product test")
            return False
            
        product_id = self.product_ids[0]
        success, response = self.run_test(
            f"Get Single Product ({product_id})",
            "GET",
            f"api/products/{product_id}",
            200
        )
        
        if success and response.get('id') == product_id:
            print("✅ Single product retrieval works")
        
        return success

    def test_create_order(self):
        """Test POST /api/orders endpoint with a sample order"""
        if not self.product_ids:
            print("⚠️  No product IDs available for order test")
            return False

        sample_order = {
            "customer": {
                "name": "Maria Silva",
                "email": "maria.silva@test.com",
                "phone": "(11) 99999-9999",
                "address": "Rua das Flores, 123",
                "city": "São Paulo",
                "state": "SP",
                "zipcode": "01234-567"
            },
            "items": [
                {
                    "product_id": self.product_ids[0],
                    "quantity": 2,
                    "size": "M",
                    "color": "Preto"
                }
            ],
            "total": 599.80  # This should match the calculated total
        }

        success, response = self.run_test(
            "Create Order",
            "POST",
            "api/orders",
            201,
            data=sample_order
        )
        
        if success and response.get('id'):
            print(f"✅ Order created with ID: {response.get('id')}")
            print(f"   Order status: {response.get('status', 'unknown')}")
        
        return success

    def test_newsletter_subscription(self):
        """Test POST /api/newsletter endpoint"""
        newsletter_data = {
            "email": f"test_{datetime.now().strftime('%H%M%S')}@bemmiquer.com"
        }

        success, response = self.run_test(
            "Newsletter Subscription",
            "POST",
            "api/newsletter",
            200,
            data=newsletter_data
        )
        
        if success and response.get('message'):
            print(f"✅ Newsletter subscription: {response.get('message')}")
        
        return success

    def test_duplicate_newsletter_subscription(self):
        """Test duplicate newsletter subscription handling"""
        newsletter_data = {
            "email": "duplicate@test.com"
        }

        # First subscription
        self.run_test(
            "First Newsletter Subscription",
            "POST",
            "api/newsletter",
            200,
            data=newsletter_data
        )

        # Duplicate subscription
        success, response = self.run_test(
            "Duplicate Newsletter Subscription",
            "POST",
            "api/newsletter",
            200,  # Should still return 200 but with different message
            data=newsletter_data
        )
        
        if success and "already subscribed" in response.get('message', '').lower():
            print("✅ Duplicate subscription handled correctly")
        
        return success

    def test_social_sharing(self):
        """Test POST /api/share endpoint for social media sharing"""
        if not self.product_ids:
            print("⚠️  No product IDs available for sharing test")
            return False

        share_data = {
            "product_id": self.product_ids[0],
            "platform": "whatsapp"
        }

        success, response = self.run_test(
            "Social Media Sharing",
            "POST",
            "api/share",
            200,
            data=share_data
        )
        
        if success and response.get('sharing_urls'):
            sharing_urls = response.get('sharing_urls', {})
            print(f"   Available platforms: {list(sharing_urls.keys())}")
            if 'whatsapp' in sharing_urls:
                print("✅ WhatsApp sharing URL generated")
            if 'facebook' in sharing_urls:
                print("✅ Facebook sharing URL generated")
        
        return success

    def test_invalid_endpoints(self):
        """Test error handling for invalid endpoints"""
        # Test non-existent product
        success, response = self.run_test(
            "Non-existent Product",
            "GET",
            "api/products/invalid-id",
            404
        )
        
        # Test invalid order (missing required fields)
        invalid_order = {
            "customer": {
                "name": "Test User"
                # Missing required fields
            },
            "items": [],
            "total": 0
        }
        
        success2, response2 = self.run_test(
            "Invalid Order Creation",
            "POST",
            "api/orders",
            422,  # Validation error
            data=invalid_order
        )
        
        return success and success2

def main():
    print("🚀 Starting Bem m'i Quer API Tests")
    print("=" * 50)
    
    tester = BemMiQuerAPITester()
    
    # Run all tests
    test_results = []
    
    # Basic functionality tests
    test_results.append(tester.test_health_check())
    test_results.append(tester.test_get_products())
    test_results.append(tester.test_get_categories())
    test_results.append(tester.test_get_products_by_category())
    test_results.append(tester.test_get_single_product())
    
    # Business logic tests
    test_results.append(tester.test_create_order())
    test_results.append(tester.test_newsletter_subscription())
    test_results.append(tester.test_duplicate_newsletter_subscription())
    test_results.append(tester.test_social_sharing())
    
    # Error handling tests
    test_results.append(tester.test_invalid_endpoints())
    
    # Print final results
    print("\n" + "=" * 50)
    print("📊 TEST RESULTS SUMMARY")
    print("=" * 50)
    print(f"Tests run: {tester.tests_run}")
    print(f"Tests passed: {tester.tests_passed}")
    print(f"Success rate: {(tester.tests_passed/tester.tests_run*100):.1f}%")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed! Backend API is working correctly.")
        return 0
    else:
        failed_tests = tester.tests_run - tester.tests_passed
        print(f"⚠️  {failed_tests} test(s) failed. Check the details above.")
        return 1

if __name__ == "__main__":
    sys.exit(main())