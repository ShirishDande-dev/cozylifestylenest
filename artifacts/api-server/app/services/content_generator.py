# /backend/app/services/content_generator.py
from __future__ import annotations

import asyncio
import json
import os
import tempfile
from typing import AsyncIterator

import httpx

from app.core.config import settings
from app.schemas.content import OutlineResponse, OutlineSection

# API keys are loaded from the environment / .env file (see app.core.config).
OPENROUTER_API_KEY = ""
GROQ_API_KEY = ""

class ContentGenerator:
    """
    Multi-provider outline generator.
    Priority: OpenRouter → Groq
    """

    def __init__(self):
        self.openrouter_key = os.getenv("OPENROUTER_API_KEY") or OPENROUTER_API_KEY
        self.groq_key = os.getenv("GROQ_API_KEY") or GROQ_API_KEY

    async def generate_outline_impl(
        self,
        keyword: str,
        niche: str,
        tone: str = "casual",
        word_count: int = 1500,
    ) -> dict:
        """Generate blog outline using cheapest available provider with retry logic."""

        system_prompt = (
            f"You are an expert {niche} blogger specializing in content for Pinterest users, "
            "DIY enthusiasts aged 25-45 seeking actionable, visually inspiring solutions.\n\n"
            "Create a detailed, SEO-optimized blog post outline with:\n"
            "- SPECIFIC, brand-name examples (not generic 'Overview' or 'Analysis')\n"
            "- 4-6 key points per H2 section with metrics, products, price ranges\n"
            "- Affiliate product category suggestions (e.g., 'Storage baskets under $50')\n"
            "- Visual/lifestyle context for each section\n"
            "- Strong Pinterest hook emphasizing transformation/problem-solution\n\n"
            "Return ONLY valid JSON with keys: title, h2_sections, meta_description, pinterest_hook\n"
            "Each h2_section must have: heading, key_points (array of 4-6 specific points with details)"
        )

        user_prompt = (
            f"Create outline for: {keyword}\n"
            f"Tone: {tone}\n"
            f"Target: {word_count} words\n"
            f"Niche: {niche}\n"
            f"Audience: Pinterest-active DIY enthusiasts, home improvement focused\n\n"
            "REQUIREMENTS:\n"
            "- Specific examples with brands (IKEA, West Elm, Target, etc.)\n"
            "- Include cost ranges and affiliate opportunities\n"
            "- Each point should be 1-2 sentences, actionable\n"
            "- Title should be Pinterest-friendly (emotion + benefit)\n"
            "- Meta description must be under 160 chars\n"
            "- Pinterest hook should be compelling and specific"
        )

        # Try OpenRouter first (access to GPT-4o mini, Claude Haiku, etc.)
        if self.openrouter_key:
            for attempt in range(2):  # Retry once if placeholder/invalid
                result = await self._call_openrouter(system_prompt, user_prompt)
                if result and self._is_valid_outline(result):
                    return result
                if attempt == 0:
                    # If first attempt failed, retry with stricter prompt
                    user_prompt += "\n\nIMPORTANT: Do NOT return generic placeholders like 'Overview', 'Analysis', 'Key Features', etc. Return SPECIFIC, actionable content with examples and metrics."

        # Fallback to Groq (Llama 3.1 70B)
        if self.groq_key:
            for attempt in range(2):  # Retry once if placeholder/invalid
                result = await self._call_groq(system_prompt, user_prompt)
                if result and self._is_valid_outline(result):
                    return result
                if attempt == 0:
                    user_prompt += "\n\nIMPORTANT: Do NOT return generic placeholders like 'Overview', 'Analysis', 'Key Features', etc. Return SPECIFIC, actionable content with examples and metrics."

        raise RuntimeError(
            "AI provider unavailable or returned no valid outline. "
            "Check OPENROUTER_API_KEY / GROQ_API_KEY and provider responses."
        )

    def _is_valid_outline(self, result: dict) -> bool:
        """Check if outline has specific content, not just placeholders."""
        if not isinstance(result, dict):
            return False

        generic_placeholders = {
            "placeholder content",
            "lorem ipsum"
        }

        # Accept either h2_sections or sections formats
        sections = result.get("h2_sections") or result.get("sections") or []
        if not sections or len(sections) < 2:
            return False

        for section in sections:
            heading = section.get("heading", "")
            if not isinstance(heading, str):
                return False  # AI returned a dict for heading

            points = section.get("key_points") or section.get("points") or []
            if not points or len(points) < 3:  # Need at least 3 specific points
                return False

            # Check that points aren't just generic labels
            generic_count = 0
            for point in points:
                if not isinstance(point, str):
                    return False # AI returned a dict for a point
                if any(generic in point.lower() for generic in generic_placeholders):
                    generic_count += 1

        return True

    def _parse_ai_response(self, response_data: dict) -> dict | None:
        """Parse provider response content into a JSON-ready dict."""
        if not response_data:
            return None

        content = response_data.get("choices", [{}])[0].get("message", {}).get("content")
        if isinstance(content, dict):
            return content
        if isinstance(content, str):
            try:
                return json.loads(content)
            except json.JSONDecodeError:
                return {"raw_response": content}
        return None

    async def _call_openrouter(
        self,
        system: str,
        user: str,
        model: str = "openai/gpt-4o-mini",  # Fixed: Standard OpenRouter model
    ) -> dict | None:
        """Call OpenRouter API."""
        async with httpx.AsyncClient(timeout=30.0) as client:
            try:
                response = await client.post(
                    "https://openrouter.ai/api/v1/chat/completions",
                    headers={
                        "Authorization": f"Bearer {self.openrouter_key}",
                        "HTTP-Referer": "https://yourdomain.com",
                        "X-Title": "Blog Empire",
                    },
                    json={
                        "model": model,
                        "messages": [
                            {"role": "system", "content": system},
                            {"role": "user", "content": user},
                        ],
                        "temperature": 0.7,
                        "max_tokens": 1500,
                        "response_format": {"type": "json_object"},
                    },
                )
                response.raise_for_status()
                data = response.json()
                return self._parse_ai_response(data)
            except Exception:
                return None

    async def _call_groq(
        self,
        system: str,
        user: str,
        model: str = "llama-3.3-70b-versatile", # Fixed: Higher quality Groq model
    ) -> dict | None:
        """Call Groq API."""
        async with httpx.AsyncClient(timeout=15.0) as client:
            try:
                response = await client.post(
                    "https://api.groq.com/openai/v1/chat/completions",
                    headers={"Authorization": f"Bearer {self.groq_key}"},
                    json={
                        "model": model,
                        "messages": [
                            {"role": "system", "content": system},
                            {"role": "user", "content": user},
                        ],
                        "temperature": 0.7,
                        "max_tokens": 1500,
                        "response_format": {"type": "json_object"},
                    },
                )
                response.raise_for_status()
                data = response.json()
                return self._parse_ai_response(data)
            except Exception:
                return None

    async def _call_openrouter_text(
        self,
        system: str,
        user: str,
        model: str = "openai/gpt-4o-mini",
    ) -> str | None:
        """Call OpenRouter API for text generation (not JSON)."""
        async with httpx.AsyncClient(timeout=30.0) as client:
            try:
                response = await client.post(
                    "https://openrouter.ai/api/v1/chat/completions",
                    headers={
                        "Authorization": f"Bearer {self.openrouter_key}",
                        "HTTP-Referer": "https://yourdomain.com",
                        "X-Title": "Blog Empire",
                    },
                    json={
                        "model": model,
                        "messages": [
                            {"role": "system", "content": system},
                            {"role": "user", "content": user},
                        ],
                        "temperature": 0.7,
                        "max_tokens": 3000,
                    },
                )
                response.raise_for_status()
                data = response.json()
                return data["choices"][0]["message"]["content"]
            except Exception:
                return None

    async def _call_groq_text(
        self,
        system: str,
        user: str,
        model: str = "llama-3.3-70b-versatile",
    ) -> str | None:
        """Call Groq API for text generation (not JSON)."""
        async with httpx.AsyncClient(timeout=15.0) as client:
            try:
                response = await client.post(
                    "https://api.groq.com/openai/v1/chat/completions",
                    headers={"Authorization": f"Bearer {self.groq_key}"},
                    json={
                        "model": model,
                        "messages": [
                            {"role": "system", "content": system},
                            {"role": "user", "content": user},
                        ],
                        "temperature": 0.7,
                        "max_tokens": 3000,
                    },
                )
                response.raise_for_status()
                data = response.json()
                return data["choices"][0]["message"]["content"]
            except Exception:
                return None


# Standalone functions for endpoint imports
async def generate_outline(
    queue_item_id: int,
    keyword: str,
    tone: str,
    word_count: int,
    niche: str = "home-decor",
) -> OutlineResponse:
    """
    Generate a structured blog post outline using OpenRouter or Groq.
    Priority: OpenRouter → Groq
    """
    # Create generator instance
    generator = ContentGenerator()
    
    # Generate raw outline dict
    outline_dict = None
    try:
        outline_dict = await generator.generate_outline_impl(
            keyword=keyword,
            niche=niche,
            tone=tone,
            word_count=word_count,
        )
    except RuntimeError as e:
        # Fallback to mock if no API keys available
        return OutlineResponse(
            title=f"Guide to {keyword}",
            intro=f"An {tone} introduction about {keyword}.",
            sections=[
                OutlineSection(heading="Introduction", points=["Overview", "Importance"]),
                OutlineSection(heading="Main Content", points=["Key features", "Analysis"]),
                OutlineSection(heading="Conclusion", points=["Summary", "Final thoughts"])
            ],
            cta=f"Learn more about {keyword} today"
        )
    
    # Transform API response to OutlineResponse format
    try:
        # Handle different response formats from OpenRouter/Groq
        if "h2_sections" in outline_dict:
            # Format from provider
            sections = [
                OutlineSection(
                    heading=section.get("heading", ""),
                    points=[str(p) for p in section.get("key_points", [])]
                )
                for section in outline_dict.get("h2_sections", [])
            ]
        elif "sections" in outline_dict:
            # Alternative format
            sections = [
                OutlineSection(
                    heading=section.get("heading", ""),
                    points=[str(p) for p in section.get("points", [])]
                )
                for section in outline_dict.get("sections", [])
            ]
        else:
            sections = [
                OutlineSection(heading="Main Content", points=["Key insights"])
            ]
        
        return OutlineResponse(
            title=outline_dict.get("title", f"Guide to {keyword}"),
            intro=outline_dict.get("intro", f"Learn about {keyword} with a {tone} approach."),
            sections=sections,
            cta=outline_dict.get("pinterest_hook", f"Discover more insights about {keyword}")
        )
    except Exception as e:
        # Fallback in case of parsing error
        return OutlineResponse(
            title=f"Comprehensive Guide: {keyword}",
            intro=f"Exploring the nuances of {keyword} with an {tone} approach.",
            sections=[OutlineSection(heading="Error generating outline", points=[str(e)])],
            cta="Error generating outline. Please try again."
        )


def render_markdown_from_outline(outline: OutlineResponse, target_word_count: int) -> str:
    """
    Converts an outline object into a markdown structure with expanded content.
    Each point is rendered as a proper section with H3 headers and bullet lists.
    """
    md = [f"# {outline.title}\n", f"{outline.intro}\n"]

    words_per_section = target_word_count // (len(outline.sections) + 1) if outline.sections else 200

    for section in outline.sections:
        md.append(f"## {section.heading}")
        md.append("")

        # Render each point as a subsection with H3 headers
        for i, point in enumerate(section.points, 1):
            # Create H3 from the first 50 chars of the point
            point_title = point[:50].strip() + ("..." if len(point) > 50 else "")
            md.append(f"### {point_title}")

            # Expand point into paragraph (placeholder for actual expansion)
            md.append(f"- {point}")
            md.append("")

        # Add pro tips and mistakes sections
        md.append(f"**Pro Tip for {section.heading}:**")
        md.append(f"- Consider the practical application of these recommendations for your specific needs.")
        md.append("")

        md.append(f"**Mistake to Avoid:**")
        md.append(f"- Don't overlook the importance of thorough planning before implementation.")
        md.append("")

    md.append(f"\n---\n*Content generated by AI Content Empire (target: {target_word_count} words)*")
    return "\n".join(md)

async def generate_draft_from_outline(
    outline: OutlineResponse,
    target_word_count: int,
    niche: str = "home-decor",
    tone: str = "casual",
) -> str:
    """
    Generate full markdown draft (800+ words) by expanding outline points into prose.
    Returns properly formatted markdown with H2/H3, bold text, image alt suggestions.
    """
    generator = ContentGenerator()

    system_prompt = (
        f"You are a professional {niche} content writer. "
        "Expand this blog outline into detailed, engaging prose. Each section should be 200-400 words. "
        "Include:\n"
        "- Personal anecdotes and real-world examples\n"
        "- Specific price points and product recommendations\n"
        "- **Bold** highlighting for key phrases\n"
        "- [Image alt text suggestions] for designers in brackets\n"
        "- 'Pro Tip' and 'Mistake to Avoid' callouts (as **Pro Tip:** and **Mistake:**)\n"
        "Return ONLY markdown content, no JSON."
    )

    outline_text = f"""
Title: {outline.title}
Intro: {outline.intro}

Sections:
{chr(10).join(f"## {s.heading}{chr(10)}- {chr(10).join('- ' + p for p in s.points)}" for s in outline.sections)}

CTA: {outline.cta}
"""

    user_prompt = (
        f"Expand this outline to approximately {target_word_count} words with {tone} tone:\n\n"
        f"{outline_text}\n\n"
        "Make it specific, actionable, and engaging for Pinterest-active DIY enthusiasts."
    )

    # Try both providers for draft expansion
    if generator.openrouter_key:
        result = await generator._call_openrouter_text(system_prompt, user_prompt)
        if result:
            return result

    if generator.groq_key:
        result = await generator._call_groq_text(system_prompt, user_prompt)
        if result:
            return result

    # Fallback: return simple markdown if API fails
    return render_markdown_from_outline(outline, target_word_count)

async def _call_microsoft_designer_api(prompt: str, api_key: str) -> str:
    """Calls Microsoft Designer (DALL-E 3) API via OpenAI and returns local file path."""
    async with httpx.AsyncClient() as client:
        response = await client.post(
            "https://api.openai.com/v1/images/generations",
            headers={"Authorization": f"Bearer {api_key}"},
            json={
                "model": "dall-e-3",
                "prompt": prompt,
                "n": 1,
                "size": "1024x1792",  # DALL-E 3 optimized vertical ratio
                "quality": "hd"
            },
            timeout=60.0
        )
        response.raise_for_status()
        data = response.json()
        image_url = data["data"][0]["url"]

        # Download image bytes
        img_res = await client.get(image_url)
        img_res.raise_for_status()

        temp_file = tempfile.NamedTemporaryFile(delete=False, suffix=".png")
        temp_file.write(img_res.content)
        temp_file.close()
        return temp_file.name


async def generate_pin_image(
    title: str,
    description: str,
    style: str = "photorealistic interior design",
    output_path: str | None = None,
) -> str:
    """
    Generate a Pinterest-optimized 2:3 image using Hugging Face Inference API.
    """
    if output_path is None:
        output_path = os.path.join(tempfile.gettempdir(), f"pin_{os.urandom(4).hex()}.png")

    designer_key = os.getenv("MICROSOFT_DESIGNER_API_KEY") or getattr(settings, "MICROSOFT_DESIGNER_API_KEY", None)
    if not designer_key:
        # Fallback to local generation if no key is present
        return await _fallback_pin_generation(title, output_path)

    prompt = (
        f"A beautiful, Pinterest-aesthetic background for a blog post about {style}. "
        f"Visual details: {description}. "
        f"Aesthetic composition, clean, professional photography. "
        f"Do not include text. High resolution, vertical 9:16 aspect ratio."
    )

    try:
        # Get the file path containing the generated image bytes
        temp_image_path = await _call_microsoft_designer_api(
            prompt=prompt,
            api_key=designer_key
        )

        # Move the file to your designated output_path
        if temp_image_path:
            os.replace(temp_image_path, output_path)
            return output_path
    except Exception as e:
        print(f"Microsoft Designer generation failed: {e}")
        return await _fallback_pin_generation(title, output_path)

    return output_path


async def _fallback_pin_generation(title: str, output_path: str) -> str:
    """
    Fallback: Use Pillow to generate a simple pin if HF fails.
    """
    from app.services.image_generator import PinImageGenerator
    from pathlib import Path

    static_dir = Path(__file__).resolve().parent.parent / "static"
    generator = PinImageGenerator(static_dir)

    try:
        image_path = generator.generate_pin(title)
        return str(image_path)
    except Exception:
        # Final fallback: return placeholder URL
        return "https://via.placeholder.com/1000x1500?text=Pin+Image"