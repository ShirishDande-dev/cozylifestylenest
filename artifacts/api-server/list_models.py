#!/usr/bin/env python3
"""Simple script to list available Gemini models."""

from google import genai

# API key from .env
API_KEY = "AIzaSyD-PDTd974_CqbAQzRbSgsdnWmFKV9QFOs"

print(f"Using API Key: {API_KEY[:20]}...")
print("=" * 70)

try:
    client = genai.Client(api_key=API_KEY)
    print("Listing available Gemini models...\n")
    
    models = list(client.models.list())
    
    for model in models:
        name = model.name
        print(f"✓ {name}")
        if hasattr(model, 'supported_generation_methods'):
            methods = model.supported_generation_methods
            print(f"  Methods: {methods}")
        print()
    
    print("=" * 70)
    print("\nModels supporting generateContent:\n")
    for model in models:
        if hasattr(model, 'supported_generation_methods'):
            if 'generateContent' in model.supported_generation_methods:
                print(f"  • {model.name}")
    
except Exception as e:
    print(f"ERROR: {e}")
    import traceback
    traceback.print_exc()
