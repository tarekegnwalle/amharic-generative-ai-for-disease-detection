import json
import os

def generate_js_data():
    json_file = "dataset.json"
    js_file = "data.js"
    
    if not os.path.exists(json_file):
        print(f"Error: {json_file} not found.")
        return
        
    with open(json_file, "r", encoding="utf-8") as f:
        data = f.read()
        
    with open(js_file, "w", encoding="utf-8") as f:
        f.write(f"window.diseaseDataset = {data};\n")
        
    print(f"Successfully generated {js_file} for offline CORS-free usage.")

if __name__ == "__main__":
    generate_js_data()
