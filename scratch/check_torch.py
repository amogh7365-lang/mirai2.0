try:
    import torch
    print(torch.__version__)
except ImportError:
    print("NOT_INSTALLED")
