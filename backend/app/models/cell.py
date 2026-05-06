from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, List
from app.models.folder import PyObjectId

class CellModel(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    folder_id: str = Field(...)
    parent_id: Optional[str] = None # null means it's a MainCell, string means it's a SubCell
    type: str = Field(..., pattern="^(main|sub)$")
    title: str = Field(...)
    content: str = ""
    tags: List[str] = []
    is_starred: bool = False
    order: int = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    model_config = {
        "populate_by_name": True,
        "arbitrary_types_allowed": True
    }

class UpdateCellModel(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    tags: Optional[List[str]] = None
    is_starred: Optional[bool] = None
    order: Optional[int] = None
    parent_id: Optional[str] = None
