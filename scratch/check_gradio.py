try:
    import gradio_client
    print(gradio_client.__version__)
except ImportError:
    print("NOT_INSTALLED")
