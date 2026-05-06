from fastapi import APIRouter, HTTPException, Body, Query
from pydantic import BaseModel
from typing import List, Optional
from app.database import db
from app.models.cell import CellModel, UpdateCellModel
from datetime import datetime
from bson import ObjectId

router = APIRouter()

@router.post("/", response_description="Add new cell", response_model=CellModel)
async def create_cell(cell: CellModel = Body(...)):
    cell_dict = cell.model_dump(by_alias=True, exclude=["id"])
    new_cell = await db["cells"].insert_one(cell_dict)
    created_cell = await db["cells"].find_one({"_id": new_cell.inserted_id})
    created_cell["_id"] = str(created_cell["_id"])
    return created_cell

@router.get("/folder/{folder_id}", response_description="List cells for folder", response_model=List[CellModel])
async def list_cells(folder_id: str):
    cells = await db["cells"].find({"folder_id": folder_id}).sort("order", 1).to_list(1000)
    for cell in cells:
        cell["_id"] = str(cell["_id"])
    return cells

@router.patch("/{id}", response_description="Update a cell", response_model=CellModel)
async def update_cell(id: str, cell: UpdateCellModel = Body(...)):
    cell_data = {k: v for k, v in cell.model_dump().items() if v is not None}
    if cell_data:
        cell_data["updated_at"] = datetime.utcnow()
        update_result = await db["cells"].update_one(
            {"_id": ObjectId(id)}, {"$set": cell_data}
        )
        if update_result.modified_count == 1:
            if (updated_cell := await db["cells"].find_one({"_id": ObjectId(id)})) is not None:
                updated_cell["_id"] = str(updated_cell["_id"])
                return updated_cell
    
    if (existing_cell := await db["cells"].find_one({"_id": ObjectId(id)})) is not None:
        existing_cell["_id"] = str(existing_cell["_id"])
        return existing_cell

    raise HTTPException(status_code=404, detail=f"Cell {id} not found")

class ReorderItem(BaseModel):
    id: str
    order: int
    parent_id: Optional[str] = None

class ReorderRequest(BaseModel):
    items: List[ReorderItem]

@router.patch("/reorder/bulk", response_description="Reorder cells")
async def reorder_cells(request: ReorderRequest = Body(...)):
    for item in request.items:
        await db["cells"].update_one(
            {"_id": ObjectId(item.id)},
            {"$set": {"order": item.order, "parent_id": item.parent_id, "updated_at": datetime.utcnow()}}
        )
    return {"status": "success"}

@router.delete("/{id}", response_description="Delete a cell")
async def delete_cell(id: str):
    delete_result = await db["cells"].delete_one({"_id": ObjectId(id)})
    if delete_result.deleted_count == 1:
        # Cascade delete sub-cells
        await db["cells"].delete_many({"parent_id": id})
        return {"status": "success"}

    raise HTTPException(status_code=404, detail=f"Cell {id} not found")
