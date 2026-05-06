from fastapi import APIRouter, HTTPException, Body, status
from pydantic import BaseModel
from typing import List
from app.database import db
from app.models.folder import FolderModel, UpdateFolderModel
from datetime import datetime
from bson import ObjectId

router = APIRouter()

@router.post("/", response_description="Add new folder", response_model=FolderModel)
async def create_folder(folder: FolderModel = Body(...)):
    folder_dict = folder.model_dump(by_alias=True, exclude=["id"])
    new_folder = await db["folders"].insert_one(folder_dict)
    created_folder = await db["folders"].find_one({"_id": new_folder.inserted_id})
    created_folder["_id"] = str(created_folder["_id"])
    return created_folder

@router.get("/", response_description="List all folders", response_model=List[FolderModel])
async def list_folders():
    folders = await db["folders"].find().to_list(1000)
    for folder in folders:
        folder["_id"] = str(folder["_id"])
    return folders

@router.get("/{id}", response_description="Get a single folder", response_model=FolderModel)
async def show_folder(id: str):
    if (folder := await db["folders"].find_one({"_id": ObjectId(id)})) is not None:
        folder["_id"] = str(folder["_id"])
        return folder
    raise HTTPException(status_code=404, detail=f"Folder {id} not found")

@router.patch("/{id}", response_description="Update a folder", response_model=FolderModel)
async def update_folder(id: str, folder: UpdateFolderModel = Body(...)):
    folder_data = {k: v for k, v in folder.model_dump().items() if v is not None}
    if folder_data:
        folder_data["updated_at"] = datetime.utcnow()
        update_result = await db["folders"].update_one(
            {"_id": ObjectId(id)}, {"$set": folder_data}
        )
        if update_result.modified_count == 1:
            if (updated_folder := await db["folders"].find_one({"_id": ObjectId(id)})) is not None:
                updated_folder["_id"] = str(updated_folder["_id"])
                return updated_folder
    
    if (existing_folder := await db["folders"].find_one({"_id": ObjectId(id)})) is not None:
        existing_folder["_id"] = str(existing_folder["_id"])
        return existing_folder

    raise HTTPException(status_code=404, detail=f"Folder {id} not found")

@router.delete("/{id}", response_description="Delete a folder")
async def delete_folder(id: str):
    delete_result = await db["folders"].delete_one({"_id": ObjectId(id)})
    if delete_result.deleted_count == 1:
        # Cascade delete cells
        await db["cells"].delete_many({"folder_id": id})
        return {"status": "success"}

    raise HTTPException(status_code=404, detail=f"Folder {id} not found")
