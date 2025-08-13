import requests
import sys
import json
from datetime import datetime
import io
import os

class BemMeQuerAPITester:
    def __init__(self, base_url="https://c0923e05-dc32-4482-beff-b1369c085767.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.created_product_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, files=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if headers:
            test_headers.update(headers)
            
        if self.token and 'Authorization' not in test_headers:
            test_headers['Authorization'] = f'Bearer {self.token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers)
            elif method == 'POST':
                if files:
                    # Remove Content-Type for multipart/form-data
                    if 'Content-Type' in test_headers:
                        del test_headers['Content-Type']
                    response = requests.post(url, data=data, files=files, headers=test_headers)
                else:
                    response = requests.post(url, json=data, headers=test_headers)
            elif method == 'PUT':
                if files:
                    if 'Content-Type' in test_headers:
                        del test_headers['Content-Type']
                    response = requests.put(url, data=data, files=files, headers=test_headers)
                else:
                    response = requests.put(url, json=data, headers=test_headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                    return success, response_data
                except:
                    return success, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_health_check(self):
        """Test health endpoint"""
        success, response = self.run_test(
            "Health Check",
            "GET",
            "api/health",
            200
        )
        return success

    def test_get_settings(self):
        """Test getting settings (public endpoint)"""
        success, response = self.run_test(
            "Get Settings",
            "GET",
            "api/settings",
            200
        )
        return success

    def test_get_products_public(self):
        """Test getting products (public endpoint)"""
        success, response = self.run_test(
            "Get Products (Public)",
            "GET",
            "api/products",
            200
        )
        return success, response

    def test_admin_login_invalid(self):
        """Test admin login with invalid password"""
        success, response = self.run_test(
            "Admin Login (Invalid Password)",
            "POST",
            "api/admin/login",
            401,
            data={"password": "wrongpassword"}
        )
        return success

    def test_admin_login_valid(self):
        """Test admin login with valid password"""
        success, response = self.run_test(
            "Admin Login (Valid Password)",
            "POST",
            "api/admin/login",
            200,
            data={"password": "admin123"}
        )
        if success and 'token' in response:
            self.token = response['token']
            print(f"   Token obtained: {self.token}")
            return True
        return False

    def test_admin_products_unauthorized(self):
        """Test admin products endpoint without token"""
        # Temporarily remove token
        temp_token = self.token
        self.token = None
        
        success, response = self.run_test(
            "Admin Products (Unauthorized)",
            "GET",
            "api/admin/products",
            401
        )
        
        # Restore token
        self.token = temp_token
        return success

    def test_admin_products_authorized(self):
        """Test admin products endpoint with token"""
        success, response = self.run_test(
            "Admin Products (Authorized)",
            "GET",
            "api/admin/products",
            200
        )
        return success, response

    def test_create_product(self):
        """Test creating a product with form data"""
        # Create test data
        product_data = {
            'name': 'Vestido Teste',
            'description': 'Um lindo vestido para teste',
            'category': 'roupas',
            'price': '99.90',
            'featured': 'false'
        }
        
        # Create a fake image file for testing
        fake_image = io.BytesIO(b"fake image content")
        fake_image.name = "test_image.jpg"
        
        files = {
            'images': ('test_image.jpg', fake_image, 'image/jpeg')
        }
        
        success, response = self.run_test(
            "Create Product",
            "POST",
            "api/admin/products",
            201,
            data=product_data,
            files=files
        )
        
        if success and 'id' in response:
            self.created_product_id = response['id']
            print(f"   Created product ID: {self.created_product_id}")
        
        return success

    def test_update_product(self):
        """Test updating a product"""
        if not self.created_product_id:
            print("❌ No product ID available for update test")
            return False
            
        product_data = {
            'name': 'Vestido Teste Atualizado',
            'description': 'Descrição atualizada do vestido',
            'category': 'roupas',
            'price': '129.90',
            'featured': 'true'
        }
        
        success, response = self.run_test(
            "Update Product",
            "PUT",
            f"api/admin/products/{self.created_product_id}",
            200,
            data=product_data
        )
        return success

    def test_delete_product(self):
        """Test deleting a product"""
        if not self.created_product_id:
            print("❌ No product ID available for delete test")
            return False
            
        success, response = self.run_test(
            "Delete Product",
            "DELETE",
            f"api/admin/products/{self.created_product_id}",
            200
        )
        return success

    def test_update_settings(self):
        """Test updating settings"""
        settings_data = {
            "background_music": None,
            "music_enabled": True,
            "welcome_text": "Bem-vindas à Bem m'Quer Moda Feminina - Teste",
            "catalog_title": "Nosso Catálogo de Teste",
            "music_playlist": []
        }
        
        success, response = self.run_test(
            "Update Settings",
            "PUT",
            "api/admin/settings",
            200,
            data=settings_data
        )
        return success

    def test_music_upload(self):
        """Test uploading music file"""
        # Create a fake MP3 file for testing
        fake_mp3 = io.BytesIO(b"fake mp3 content for testing")
        fake_mp3.name = "test_music.mp3"
        
        files = {
            'music_file': ('test_music.mp3', fake_mp3, 'audio/mpeg')
        }
        
        success, response = self.run_test(
            "Upload Music",
            "POST",
            "api/admin/upload/music",
            200,
            files=files
        )
        
        if success and 'music_url' in response:
            print(f"   Music uploaded: {response['music_url']}")
        
        return success

    def test_music_settings_toggle(self):
        """Test toggling music enabled/disabled"""
        # First disable music
        settings_data = {
            "background_music": None,
            "music_enabled": False,
            "welcome_text": "Bem-vindas à Bem m'Quer Moda Feminina",
            "catalog_title": "Nosso Catálogo",
            "music_playlist": []
        }
        
        success1, response1 = self.run_test(
            "Disable Music",
            "PUT",
            "api/admin/settings",
            200,
            data=settings_data
        )
        
        # Then enable music
        settings_data["music_enabled"] = True
        
        success2, response2 = self.run_test(
            "Enable Music",
            "PUT",
            "api/admin/settings",
            200,
            data=settings_data
        )
        
        return success1 and success2

def main():
    print("🚀 Iniciando testes da API Bem m'Quer Moda Feminina")
    print("=" * 60)
    
    tester = BemMeQuerAPITester()
    
    # Test sequence
    tests = [
        ("Health Check", tester.test_health_check),
        ("Get Settings", tester.test_get_settings),
        ("Get Products (Public)", lambda: tester.test_get_products_public()[0]),
        ("Admin Login (Invalid)", tester.test_admin_login_invalid),
        ("Admin Login (Valid)", tester.test_admin_login_valid),
        ("Admin Products (Unauthorized)", tester.test_admin_products_unauthorized),
        ("Admin Products (Authorized)", lambda: tester.test_admin_products_authorized()[0]),
        ("Create Product", tester.test_create_product),
        ("Update Product", tester.test_update_product),
        ("Delete Product", tester.test_delete_product),
        ("Update Settings", tester.test_update_settings),
        ("Upload Music", tester.test_music_upload),
        ("Music Settings Toggle", tester.test_music_settings_toggle),
    ]
    
    print(f"\n📋 Executando {len(tests)} testes...")
    
    for test_name, test_func in tests:
        try:
            result = test_func()
            if not result:
                print(f"⚠️  Teste '{test_name}' falhou, mas continuando...")
        except Exception as e:
            print(f"💥 Erro no teste '{test_name}': {str(e)}")
    
    # Print final results
    print("\n" + "=" * 60)
    print(f"📊 RESULTADOS FINAIS:")
    print(f"   Testes executados: {tester.tests_run}")
    print(f"   Testes aprovados: {tester.tests_passed}")
    print(f"   Taxa de sucesso: {(tester.tests_passed/tester.tests_run*100):.1f}%")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 Todos os testes passaram!")
        return 0
    else:
        print(f"⚠️  {tester.tests_run - tester.tests_passed} testes falharam")
        return 1

if __name__ == "__main__":
    sys.exit(main())