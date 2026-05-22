import sys
import os
import io

# Add the local repo to sys.path
repo_path = os.path.abspath("scratch/VoxCPM/src")
sys.path.insert(0, repo_path)

try:
    from voxcpm.core import VoxCPM
    import soundfile as sf
    
    print("Initializing VoxCPM2 and downloading weights (if needed)...")
    # This will trigger the download of weights from Hugging Face (~2GB)
    vox_model = VoxCPM.from_pretrained(
        "openbmb/VoxCPM2", 
        load_denoiser=False, 
        optimize=False,
        device="cpu"
    )
    
    print("Generating test audio...")
    control = "A professional voice."
    text = "The voice model is now fully initialized and ready to use."
    final_text = f"({control}){text}"
    
    audio_array = vox_model.generate(
        text=final_text, 
        cfg_value=2.0,
        inference_timesteps=10
    )
    
    if audio_array is not None:
        output_file = "scratch/voice_test_ready.wav"
        sf.write(output_file, audio_array, vox_model.tts_model.sample_rate)
        print(f"SUCCESS: Test audio saved to {output_file}")
    else:
        print("FAILURE: Audio generation returned None")

except Exception as e:
    import traceback
    print(f"FAILURE: {e}")
    traceback.print_exc()
