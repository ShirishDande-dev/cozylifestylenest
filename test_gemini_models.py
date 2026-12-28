#!/usr/bin/env python3
"""Test script to list available Gemini models."""

import os
import sys

# Add the project root to path
sys.path.insert(0, str(os.path.dirname(__file__)))

try:
    from google import genai
    from app.core.config import settings
    
    # Get API key
    api_key = settings.GOOGLE_API_KEY or os.getenv('GOOGLE_API_KEY')
    if not api_key:
        print('ERROR: No API key found in settings or environment')
        sys.exit(1)
    
    print(f"Using API Key: {api_key[:20]}...")
    print('=' * 70)
    
    # Initialize client
    client = genai.Client(api_key=api_key)
    
    # List available models
    print('Available Gemini Models:\n')
    models = list(client.models.list())
    
    if not models:
        print('No models found!')
        sys.exit(1)
    
    for i, model in enumerate(models, 1):
        print(f"{i}. {model.name}")
        if hasattr(model, 'display_name'):
            print(f"   Display Name: {model.display_name}")
        if hasattr(model, 'supported_generation_methods'):
            methods = model.supported_generation_methods
            print(f"   Supported Methods: {methods}")
        print()
    
    # Find generateContent capable models
    print("\n" + "=" * 70)
    print("Models supporting generateContent (suitable for content generation):\n")
    
    for model in models:
        if hasattr(model, 'supported_generation_methods'):
            if 'generateContent' in model.supported_generation_methods:
                print(f"✓ {model.name}")
    
except Exception as e:
    print(f'ERROR: {e}')
    import traceback
    traceback.print_exc()
    sys.exit(1)
