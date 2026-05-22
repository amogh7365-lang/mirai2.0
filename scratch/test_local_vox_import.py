import sys
import os

# Add the local repo to sys.path
repo_path = os.path.abspath("scratch/VoxCPM/src")
sys.path.insert(0, repo_path)

try:
    from voxcpm.core import VoxCPM
    print("SUCCESS: Imported VoxCPM")
except Exception as e:
    import traceback
    print(f"FAILURE: {e}")
    traceback.print_exc()
