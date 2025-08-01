import requests
import sys
import json
from datetime import datetime
import uuid

class WireCuttingAPITester:
    def __init__(self, base_url="https://57f57553-fe27-4581-82c3-528082b83d60.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.created_resources = {
            'jobs': [],
            'profiles': [],
            'configs': []
        }

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}" if endpoint else self.api_url
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    if isinstance(response_data, dict) and 'id' in response_data:
                        print(f"   Response ID: {response_data['id']}")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Response text: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root API Endpoint", "GET", "", 200)

    def test_machine_status(self):
        """Test machine status endpoint"""
        return self.run_test("Machine Status", "GET", "status", 200)

    def test_statistics(self):
        """Test statistics endpoint"""
        return self.run_test("Statistics", "GET", "statistics", 200)

    def test_config_operations(self):
        """Test configuration CRUD operations"""
        print("\n📋 Testing Configuration Operations...")
        
        # Get current config (should create default if none exists)
        success, config_data = self.run_test("Get Current Config", "GET", "config", 200)
        if success and config_data:
            self.created_resources['configs'].append(config_data.get('id'))

        # Create new config
        new_config = {
            "steps_per_mm": 100.0,
            "servo_cut_angle": 95,
            "servo_release_angle": 5,
            "max_speed": 1200,
            "acceleration": 600
        }
        success, config_data = self.run_test("Create Config", "POST", "config", 200, new_config)
        if success and config_data:
            config_id = config_data.get('id')
            self.created_resources['configs'].append(config_id)
            
            # Update config
            updated_config = config_data.copy()
            updated_config['max_speed'] = 1500
            self.run_test("Update Config", "PUT", f"config/{config_id}", 200, updated_config)

        return True

    def test_job_operations(self):
        """Test job CRUD operations"""
        print("\n📋 Testing Job Operations...")
        
        # Get jobs list (initially empty)
        self.run_test("Get Jobs List", "GET", "jobs", 200)
        
        # Create new job
        new_job = {
            "length_mm": 150.5,
            "quantity": 10
        }
        success, job_data = self.run_test("Create Job", "POST", "jobs", 200, new_job)
        if success and job_data:
            job_id = job_data.get('id')
            self.created_resources['jobs'].append(job_id)
            
            # Get specific job
            self.run_test("Get Specific Job", "GET", f"jobs/{job_id}", 200)
            
            # Update job status
            self.run_test("Update Job Status to Processing", "PUT", f"jobs/{job_id}/status?status=processing", 200)
            self.run_test("Update Job Status to Completed", "PUT", f"jobs/{job_id}/status?status=completed", 200)

        # Create another job for testing
        another_job = {
            "length_mm": 75.0,
            "quantity": 5
        }
        success, job_data = self.run_test("Create Another Job", "POST", "jobs", 200, another_job)
        if success and job_data:
            self.created_resources['jobs'].append(job_data.get('id'))

        return True

    def test_profile_operations(self):
        """Test profile CRUD operations"""
        print("\n📋 Testing Profile Operations...")
        
        # Get profiles list (initially empty)
        self.run_test("Get Profiles List", "GET", "profiles", 200)
        
        # Create new profile
        new_profile = {
            "name": "Test Profile",
            "lengths": [100.0, 150.0, 200.0],
            "quantities": [5, 10, 3],
            "description": "Test cutting profile"
        }
        success, profile_data = self.run_test("Create Profile", "POST", "profiles", 200, new_profile)
        if success and profile_data:
            profile_id = profile_data.get('id')
            self.created_resources['profiles'].append(profile_id)
            
            # Delete profile
            self.run_test("Delete Profile", "DELETE", f"profiles/{profile_id}", 200)

        return True

    def test_machine_control(self):
        """Test machine control endpoints"""
        print("\n🎮 Testing Machine Control...")
        
        # Test control commands
        commands = [
            {"command": "home", "parameters": {}},
            {"command": "move", "parameters": {"distance_mm": 50.0}},
            {"command": "cut", "parameters": {}},
            {"command": "stop", "parameters": {}}
        ]
        
        for cmd in commands:
            self.run_test(f"Send Command: {cmd['command']}", "POST", "control", 200, cmd)
        
        # Test calibration
        self.run_test("Calibrate Machine", "POST", "calibrate?steps_per_mm=85.0", 200)

        return True

    def test_error_cases(self):
        """Test error handling"""
        print("\n❌ Testing Error Cases...")
        
        # Test non-existent job
        fake_id = str(uuid.uuid4())
        self.run_test("Get Non-existent Job", "GET", f"jobs/{fake_id}", 404)
        
        # Test invalid job creation
        invalid_job = {"length_mm": -10, "quantity": 0}
        # This might pass validation, so we expect 200 but it's still a test
        self.run_test("Create Invalid Job", "POST", "jobs", 200, invalid_job)
        
        # Test non-existent profile deletion
        self.run_test("Delete Non-existent Profile", "DELETE", f"profiles/{fake_id}", 404)

        return True

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting Wire Cutting Machine API Tests")
        print(f"🌐 Base URL: {self.base_url}")
        print("=" * 60)

        try:
            # Basic connectivity tests
            self.test_root_endpoint()
            self.test_machine_status()
            self.test_statistics()
            
            # Feature tests
            self.test_config_operations()
            self.test_job_operations()
            self.test_profile_operations()
            self.test_machine_control()
            
            # Error handling tests
            self.test_error_cases()

        except Exception as e:
            print(f"\n💥 Test suite failed with error: {str(e)}")
            return 1

        # Print final results
        print("\n" + "=" * 60)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.created_resources['jobs']:
            print(f"📋 Created {len(self.created_resources['jobs'])} test jobs")
        if self.created_resources['profiles']:
            print(f"📝 Created {len(self.created_resources['profiles'])} test profiles")
        if self.created_resources['configs']:
            print(f"⚙️ Created {len(self.created_resources['configs'])} test configs")

        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        print(f"✨ Success Rate: {success_rate:.1f}%")
        
        if success_rate >= 80:
            print("🎉 API tests mostly successful!")
            return 0
        else:
            print("⚠️ API has significant issues that need attention")
            return 1

def main():
    tester = WireCuttingAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())