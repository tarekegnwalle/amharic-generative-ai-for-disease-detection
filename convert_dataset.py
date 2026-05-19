import pandas as pd
import json
import os

def convert():
    excel_file = "Tarekegn.xlsx"
    json_file = "dataset.json"
    
    if not os.path.exists(excel_file):
        print(f"Error: {excel_file} not found.")
        return
        
    try:
        # Read Excel
        df = pd.read_excel(excel_file)
        
        # Standardize column names
        # Map:
        # 'የበሽታው ስም' -> disease_name
        # 'ምልክት' -> symptoms
        # 'ህክምና' -> treatment
        # 'መንስኤ' -> cause
        # 'ምድብ' -> category
        
        rename_map = {
            "የበሽታው ስም": "disease_name",
            "ምልክት": "symptoms",
            "ህክምና": "treatment",
            "መንስኤ": "cause",
            "ምድብ": "category"
        }
        
        # Rename columns if they match the map
        df = df.rename(columns=rename_map)
        
        # Fill missing values
        df = df.fillna("")
        
        # Strip whitespaces from string columns
        for col in df.columns:
            if df[col].dtype == "object":
                df[col] = df[col].astype(str).str.strip()
                
        # Convert to dictionary list
        records = df.to_dict(orient="records")
        
        # Log some stats
        print(f"Total records processed: {len(records)}")
        
        # Save to JSON
        with open(json_file, "w", encoding="utf-8") as f:
            json.dump(records, f, ensure_ascii=False, indent=2)
            
        print(f"Successfully converted and saved to {json_file}!")
        
    except Exception as e:
        print("An error occurred during conversion:", e)

if __name__ == "__main__":
    convert()
