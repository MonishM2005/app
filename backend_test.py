import requests
import sys
import json
from datetime import datetime

class JokeAPITester:
    def __init__(self, base_url="https://jokeabyss.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
        
        result = {
            "test": name,
            "success": success,
            "details": details,
            "timestamp": datetime.now().isoformat()
        }
        self.test_results.append(result)
        
        status = "✅ PASSED" if success else "❌ FAILED"
        print(f"{status} - {name}")
        if details:
            print(f"   Details: {details}")

    def test_api_root(self):
        """Test API root endpoint"""
        try:
            response = requests.get(f"{self.api_url}/", timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                details += f", Response: {data}"
            self.log_test("API Root Endpoint", success, details)
            return success
        except Exception as e:
            self.log_test("API Root Endpoint", False, f"Error: {str(e)}")
            return False

    def test_generate_joke(self, category="general"):
        """Test joke generation"""
        try:
            payload = {"category": category}
            response = requests.post(f"{self.api_url}/jokes/generate", 
                                   json=payload, timeout=30)
            
            success = response.status_code == 200
            details = f"Status: {response.status_code}, Category: {category}"
            
            if success:
                data = response.json()
                # Verify response structure
                required_fields = ['id', 'text', 'category', 'is_favorite', 'created_at']
                missing_fields = [field for field in required_fields if field not in data]
                
                if missing_fields:
                    success = False
                    details += f", Missing fields: {missing_fields}"
                else:
                    details += f", Joke length: {len(data['text'])} chars"
                    # Return the joke data for further testing
                    self.log_test(f"Generate Joke ({category})", success, details)
                    return success, data
            
            self.log_test(f"Generate Joke ({category})", success, details)
            return success, None
            
        except Exception as e:
            self.log_test(f"Generate Joke ({category})", False, f"Error: {str(e)}")
            return False, None

    def test_get_all_jokes(self):
        """Test getting all jokes"""
        try:
            response = requests.get(f"{self.api_url}/jokes", timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            
            if success:
                data = response.json()
                details += f", Count: {len(data)} jokes"
                self.log_test("Get All Jokes", success, details)
                return success, data
            
            self.log_test("Get All Jokes", success, details)
            return success, None
            
        except Exception as e:
            self.log_test("Get All Jokes", False, f"Error: {str(e)}")
            return False, None

    def test_get_favorites(self):
        """Test getting favorite jokes"""
        try:
            response = requests.get(f"{self.api_url}/jokes/favorites", timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            
            if success:
                data = response.json()
                details += f", Favorites count: {len(data)}"
            
            self.log_test("Get Favorite Jokes", success, details)
            return success
            
        except Exception as e:
            self.log_test("Get Favorite Jokes", False, f"Error: {str(e)}")
            return False

    def test_toggle_favorite(self, joke_id):
        """Test toggling favorite status"""
        try:
            payload = {"joke_id": joke_id}
            response = requests.post(f"{self.api_url}/jokes/favorite", 
                                   json=payload, timeout=10)
            
            success = response.status_code == 200
            details = f"Status: {response.status_code}, Joke ID: {joke_id}"
            
            if success:
                data = response.json()
                if 'success' in data and 'is_favorite' in data:
                    details += f", New favorite status: {data['is_favorite']}"
                else:
                    success = False
                    details += ", Missing response fields"
            
            self.log_test("Toggle Favorite", success, details)
            return success
            
        except Exception as e:
            self.log_test("Toggle Favorite", False, f"Error: {str(e)}")
            return False

    def test_all_categories(self):
        """Test joke generation for all categories"""
        categories = ["general", "death", "existential", "society", "relationships"]
        category_results = {}
        
        for category in categories:
            success, joke_data = self.test_generate_joke(category)
            category_results[category] = success
            if success and joke_data:
                # Test that the category matches
                if joke_data['category'] != category:
                    self.log_test(f"Category Validation ({category})", False, 
                                f"Expected {category}, got {joke_data['category']}")
                else:
                    self.log_test(f"Category Validation ({category})", True, "Category matches")
        
        return category_results

    def run_comprehensive_test(self):
        """Run all tests in sequence"""
        print("🧪 Starting Comprehensive API Testing...")
        print("=" * 50)
        
        # Test 1: API Root
        if not self.test_api_root():
            print("❌ API Root failed - stopping tests")
            return self.get_summary()
        
        # Test 2: Generate jokes for all categories
        print("\n📝 Testing Joke Generation...")
        category_results = self.test_all_categories()
        
        # Get a joke for further testing
        success, test_joke = self.test_generate_joke("general")
        
        # Test 3: Get all jokes
        print("\n📋 Testing Joke Retrieval...")
        self.test_get_all_jokes()
        
        # Test 4: Get favorites
        self.test_get_favorites()
        
        # Test 5: Toggle favorite (if we have a joke)
        if test_joke:
            print("\n❤️ Testing Favorite Functionality...")
            self.test_toggle_favorite(test_joke['id'])
            # Toggle back
            self.test_toggle_favorite(test_joke['id'])
        
        return self.get_summary()

    def get_summary(self):
        """Get test summary"""
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        
        summary = {
            "total_tests": self.tests_run,
            "passed_tests": self.tests_passed,
            "failed_tests": self.tests_run - self.tests_passed,
            "success_rate": f"{success_rate:.1f}%",
            "test_results": self.test_results
        }
        
        print("\n" + "=" * 50)
        print("📊 TEST SUMMARY")
        print("=" * 50)
        print(f"Total Tests: {self.tests_run}")
        print(f"Passed: {self.tests_passed}")
        print(f"Failed: {self.tests_run - self.tests_passed}")
        print(f"Success Rate: {success_rate:.1f}%")
        
        if self.tests_run - self.tests_passed > 0:
            print("\n❌ FAILED TESTS:")
            for result in self.test_results:
                if not result['success']:
                    print(f"  - {result['test']}: {result['details']}")
        
        return summary

def main():
    tester = JokeAPITester()
    summary = tester.run_comprehensive_test()
    
    # Save results to file
    with open('/app/backend_test_results.json', 'w') as f:
        json.dump(summary, f, indent=2)
    
    # Return appropriate exit code
    return 0 if summary['failed_tests'] == 0 else 1

if __name__ == "__main__":
    sys.exit(main())