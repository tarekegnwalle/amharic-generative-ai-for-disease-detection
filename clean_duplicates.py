import json
import os

def clean_covid_duplicate():
    json_file = "dataset.json"
    
    if not os.path.exists(json_file):
        print(f"Error: {json_file} not found.")
        return
        
    with open(json_file, "r", encoding="utf-8") as f:
        dataset = json.load(f)
        
    # Find and remove the less detailed COVID entry.
    # The detailed one is named "ኮቪድ-19 (COVID-19)"
    # The original one is likely just "ኮቪድ-19"
    
    cleaned_dataset = []
    removed_count = 0
    
    for item in dataset:
        name = item.get("disease_name", "").strip()
        
        # If it's the less detailed one (doesn't have the English bracket)
        if "ኮቪድ-19" in name and "(COVID-19)" not in name:
            removed_count += 1
            continue # Skip adding it to cleaned_dataset
            
        cleaned_dataset.append(item)
        
    if removed_count > 0:
        with open(json_file, "w", encoding="utf-8") as f:
            json.dump(cleaned_dataset, f, ensure_ascii=False, indent=2)
        print(f"Successfully removed {removed_count} less detailed duplicate(s).")
    else:
        print("No duplicates found to remove.")

if __name__ == "__main__":
    clean_covid_duplicate()
