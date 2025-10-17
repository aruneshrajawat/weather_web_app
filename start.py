#!/usr/bin/env python3
"""
Weather Pro - Modern Weather App Startup Script
Created by Arunesh Singh Rajawat
"""
import webbrowser
import time
import threading
from app import app

def open_browser():
    """Open browser after app starts"""
    time.sleep(2)
    webbrowser.open('http://localhost:8080')

if __name__ == '__main__':
    print("🌤️  Weather Pro - Modern Weather Forecasting")
    print("=" * 50)
    print("📍 Server: http://localhost:8080")
    print("🚀 Features:")
    print("   • Real-time weather data")
    print("   • 5-day forecast")
    print("   • Dark/Light mode toggle")
    print("   • Auto-location detection")
    print("   • City search with autocomplete")
    print("   • Responsive glassmorphism UI")
    print("=" * 50)
    print("🎯 Opening browser automatically...")
    
    # Start browser in background
    browser_thread = threading.Thread(target=open_browser)
    browser_thread.daemon = True
    browser_thread.start()
    
    # Start Flask app
    app.run(debug=True, port=8080, host='0.0.0.0')