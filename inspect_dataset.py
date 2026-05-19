import pandas as pd
import os
import json

def inspect():
    file_path = "Tarekegn.xlsx"
    if not os.path.exists(file_path):
        print(f"Error: {file_path} not found.")
        return
        
    try:
        # Load excel file
        xls = pd.ExcelFile(file_path)
        sheet_name = xls.sheet_names[0]
        df = pd.read_excel(file_path, sheet_name=sheet_name)
        
        # Replace NaN with empty string
        df = df.fillna("")
        
        # Gather information
        info = {
            "sheet_names": xls.sheet_names,
            "total_rows": len(df),
            "columns": df.columns.tolist(),
            "first_few_rows": df.head(10).to_dict(orient="records")
        }
        
        # Write to JSON file with UTF-8 encoding
        output_path = "dataset_summary.json"
        with open(output_path, "w", encoding="utf-8") as f:
            json.dump(info, f, ensure_ascii=False, indent=2)
            
        print(f"Successfully wrote summary to {output_path}!")
        
    except Exception as e:
        print("An error occurred during inspection:", e)

if __name__ == "__main__":
    inspect()
