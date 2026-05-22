from gradio_client import Client
import os

client = Client("openbmb/VoxCPM-Demo")
result = client.predict(
		text_input="Hello, this is VoxCPM2 speaking.",
		control_instruction="",
		reference_wav_path_input=None,
		use_prompt_text=False,
		prompt_text_input="",
		cfg_value_input=2.0,
		do_normalize=False,
		denoise=False,
		api_name="/generate"
)
print(f"RESULT: {result}")
