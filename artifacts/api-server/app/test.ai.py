import asyncio
import os
import json
import sys

# Add current directory to path so 'app' can be imported
sys.path.append(os.getcwd())

# Force environment variables if they aren't in your .env yet
# Keys are loaded from the environment / .env file; do not hardcode them here.

from app.services.content_generator import ContentGenerator

async def test_generation():
    generator = ContentGenerator()
    
    print("--- Environment Check ---")
    print(f"OpenRouter Key Set: {bool(generator.openrouter_key)}")
    print(f"Groq Key Set: {bool(generator.groq_key)}")
    
    if not generator.openrouter_key and not generator.groq_key:
        print("\nERROR: No API keys found. The service will default to static mock data.")
        return

    test_keyword = "Boho Living Room DIY Decor"
    test_niche = "Home Decor"

    print(f"\n--- Calling AI for: '{test_keyword}' ---")
    
    try:
        # Testing the raw implementation to see the actual AI output
        raw_output = await generator.generate_outline_impl(
            keyword=test_keyword,
            niche=test_niche,
            tone="casual",
            word_count=1000
        )
        
        print("\n--- Raw AI JSON Response ---")
        print(json.dumps(raw_output, indent=2))
        
        # Manually trigger your internal validation check
        is_valid = generator._is_valid_outline(raw_output)
        print(f"\n--- Validation Check ---")
        print(f"Passes '_is_valid_outline': {is_valid}")
        
    except Exception as e:
        print(f"\nAI call failed with: {type(e).__name__}: {str(e)}")

if __name__ == "__main__":
    asyncio.run(test_generation())
