from fastapi import APIRouter
from app.database import db
from app.models.cell import CellModel
from app.models.folder import FolderModel
from typing import List, Dict, Any

router = APIRouter()

@router.get("/", response_description="Global search across all items")
async def search_all(q: str):
    if not q:
        return []
        
    # Search in folders
    folders = await db["folders"].find(
        {"name": {"$regex": q, "$options": "i"}}
    ).to_list(100)
    
    # Search in cells
    cells = await db["cells"].find(
        {"$or": [
            {"title": {"$regex": q, "$options": "i"}},
            {"content": {"$regex": q, "$options": "i"}},
            {"tags": {"$regex": q, "$options": "i"}}
        ]}
    ).to_list(100)

    results = []
    
    for folder in folders:
        results.append({
            "id": str(folder["_id"]),
            "type": "folder",
            "title": folder.get("name"),
            "content": "",
            "folder_id": str(folder["_id"]),
        })
        
    for cell in cells:
        results.append({
            "id": str(cell["_id"]),
            "type": "cell",
            "title": cell.get("title"),
            "content": cell.get("content"),
            "folder_id": cell.get("folder_id"),
        })

    # Optional: We could enrich cells with their parent folder name here

    return results
