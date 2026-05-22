import sys
import os
import json
import base64
import traceback
import pypdfium2 as pdfium
from groq import Groq
from dotenv import load_dotenv

load_dotenv(dotenv_path=".env.local")

def process_pdf(pdf_path):
    try:
        groq_api_key = os.environ.get("GROQ_API_KEY", "")
        if not groq_api_key:
            raise ValueError("GROQ_API_KEY not found in .env.local")
            
        client = Groq(api_key=groq_api_key)
        
        # Load PDF using pypdfium2 (No AppLocker DLL issues)
        pdf = pdfium.PdfDocument(pdf_path)
        
        extracted_text_blocks = []
        
        # Process up to 3 pages max for a resume
        num_pages = min(len(pdf), 3)
        for page_idx in range(num_pages):
            page = pdf[page_idx]
            # Render page to a PIL Image
            bitmap = page.render(scale=2.0)  # 2x scale for better OCR
            pil_image = bitmap.to_pil()
            
            # Convert PIL image to base64
            import io
            buffered = io.BytesIO()
            pil_image.save(buffered, format="JPEG")
            img_str = base64.b64encode(buffered.getvalue()).decode("utf-8")
            
            # Try 90b first, fallback to 11b
            try:
                vision_completion = client.chat.completions.create(
                    messages=[
                        {
                            "role": "user",
                            "content": [
                                {"type": "text", "text": "Extract all text from this resume page image. Maintain structure. Output only the extracted text. If it is just an image with no text, describe it briefly."},
                                {
                                    "type": "image_url",
                                    "image_url": {
                                        "url": f"data:image/jpeg;base64,{img_str}"
                                    }
                                }
                            ]
                        }
                    ],
                    model="llama-3.2-90b-vision-preview",
                )
            except Exception as e:
                if "decommissioned" in str(e).lower() or "not found" in str(e).lower():
                    vision_completion = client.chat.completions.create(
                        messages=[
                            {
                                "role": "user",
                                "content": [
                                    {"type": "text", "text": "Extract all text from this resume page image. Maintain structure. Output only the extracted text."},
                                    {
                                        "type": "image_url",
                                        "image_url": {
                                            "url": f"data:image/jpeg;base64,{img_str}"
                                        }
                                    }
                                ]
                            }
                        ],
                        model="llama-3.2-11b-vision-preview",
                    )
                else:
                    raise e
            
            page_text = vision_completion.choices[0].message.content
            if page_text:
                extracted_text_blocks.append(page_text)
                
            page.close()
            
        pdf.close()
        
        final_text = "\n\n".join(extracted_text_blocks)
        print(json.dumps({"text": final_text}))
        
    except Exception as e:
        error_msg = str(e)
        if "decommissioned" in error_msg:
            sys.stderr.write("Vision OCR Error: Groq has decommissioned their Vision models. Image OCR is temporarily disabled.\n")
        else:
            sys.stderr.write(f"PDF Vision OCR failed: {error_msg}\n")
            sys.stderr.write(traceback.format_exc())
        sys.exit(1)

if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.stderr.write("Usage: python pdf_to_text_vision.py <path_to_pdf>\n")
        sys.exit(1)
        
    process_pdf(sys.argv[1])
