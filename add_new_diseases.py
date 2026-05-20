import json
import os

def add_diseases():
    json_file = "dataset.json"
    
    # Check if the dataset exists
    if not os.path.exists(json_file):
        print(f"Error: {json_file} not found.")
        return
        
    # Read the existing dataset
    with open(json_file, "r", encoding="utf-8") as f:
        dataset = json.load(f)
        
    # Define new diseases
    new_diseases = [
        {
            "disease_name": "ኮቪድ-19 (COVID-19)",
            "symptoms": "ትኩሳት፣ ደረቅ ሳል፣ የትንፋሽ ማጠር፣ ድካም፣ ጣዕም ወይም ጠረን ማጣት",
            "treatment": "የእረፍት ህክምና፣ ፈሳሽ መውሰድ፣ በኦክስጅን መታገዝ (ለከባድ ህመም)፣ የፀረ-ቫይረስ መድኃኒቶች",
            "cause": "ሳርስ-ኮቭ-2 (SARS-CoV-2) የተባለ የኮሮና ቫይረስ",
            "category": "በቫይረስ የሚመጣ ተላላፊ በሽታ"
        },
        {
            "disease_name": "የዝንጀሮ ፈንጣጣ (Mpox)",
            "symptoms": "ትኩሳት፣ ራስ ምታት፣ የጡንቻ ህመም፣ የሊምፍ እብጠት፣ እና በቆዳ ላይ የሚወጣ ሽፍታ ወይም ፈንጣጣ",
            "treatment": "የህመም ማስታገሻ፣ ፈሳሽ፣ እና ለተጋለጡ ሰዎች የፀረ-ቫይረስ ወይም የፈንጣጣ ክትባት",
            "cause": "ማንኪፖክስ ቫይረስ (በንክኪ ከእንስሳት ወይም ከሰው ወደ ሰው ይተላለፋል)",
            "category": "በቫይረስ የሚመጣ ተላላፊ በሽታ"
        },
        {
            "disease_name": "የውሃ ፍንጣጣ (Chickenpox)",
            "symptoms": "በሰውነት ላይ የሚወጣ ማሳከክ ያለው ቀይ ሽፍታ፣ ትኩሳት፣ የድካም ስሜት፣ የምግብ ፍላጎት መቀነስ",
            "treatment": "ማሳከክን የሚቀንሱ ቅባቶች፣ የህመም ማስታገሻ (ፓራሲታሞል)፣ ንጽህናን መጠበቅ",
            "cause": "ቫሪሴላ ዞስተር ቫይረስ (Varicella-zoster virus)",
            "category": "በቫይረስ የሚመጣ ተላላፊ በሽታ"
        },
        {
            "disease_name": "ዚካ ቫይረስ (Zika Virus)",
            "symptoms": "ቀላል ትኩሳት፣ የቆዳ ሽፍታ፣ የዓይን መቅላት፣ የመገጣጠሚያ እና የጡንቻ ህመም (ብዙ ጊዜ ምልክት ላያሳይ ይችላል)",
            "treatment": "እረፍት፣ ፈሳሽ መውሰድ፣ የህመም ማስታገሻ (እንደ ፓራሲታሞል)",
            "cause": "በኤዴስ (Aedes) ትንኝ ንክሻ የሚተላለፍ ዚካ ቫይረስ",
            "category": "በቫይረስ የሚመጣ ተላላፊ በሽታ"
        },
        {
            "disease_name": "ሜርስ (MERS)",
            "symptoms": "ከፍተኛ ትኩሳት፣ ሳል፣ የትንፋሽ ማጠር፣ አንዳንዴ ተቅማጥ እና ማስታወክ",
            "treatment": "ለበሽታው የተለየ ህክምና የለውም፣ ምልክቶችን ማስታገስ እና የመተንፈሻ አካል ድጋፍ መስጠት",
            "cause": "ሜርስ-ኮቭ (MERS-CoV) የተባለ የኮሮና ቫይረስ ዝርያ",
            "category": "በቫይረስ የሚመጣ ተላላፊ በሽታ"
        }
    ]
    
    # Append new diseases
    dataset.extend(new_diseases)
    
    # Save back to JSON
    with open(json_file, "w", encoding="utf-8") as f:
        json.dump(dataset, f, ensure_ascii=False, indent=2)
        
    print(f"Successfully added {len(new_diseases)} new diseases!")
    print(f"Total diseases now: {len(dataset)}")

if __name__ == "__main__":
    add_diseases()
