from gradio_client import Client
client = Client("openbmb/VoxCPM-Demo")
for fn in client.endpoints:
    print(f"FN_INDEX: {fn.fn_index}, API_NAME: {fn.api_name}")
