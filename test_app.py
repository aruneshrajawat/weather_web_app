#!/usr/bin/env python3
"""
Test script for Weather Pro app
"""
import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app import app

def test_routes():
    """Test if all routes work"""
    with app.test_client() as client:
        # Test home page
        response = client.get('/')
        print(f"Home page status: {response.status_code}")
        
        # Test about page
        response = client.get('/about')
        print(f"About page status: {response.status_code}")
        
        # Test contact page
        response = client.get('/contact')
        print(f"Contact page status: {response.status_code}")
        
        # Test weather search (this will fail without valid city, but should not crash)
        response = client.post('/', data={'city': 'London'})
        print(f"Weather search status: {response.status_code}")

if __name__ == '__main__':
    print("Testing Weather Pro app...")
    test_routes()
    print("All tests completed!")
    print("\nTo run the app, use: python app.py")
    print("Then visit: http://localhost:8080")