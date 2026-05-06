from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import folders, cells, search

app = FastAPI(title="CmdVault API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For local dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "Welcome to CmdVault API"}

app.include_router(folders.router, tags=["folders"], prefix="/api/folders")
app.include_router(cells.router, tags=["cells"], prefix="/api/cells")
app.include_router(search.router, tags=["search"], prefix="/api/search")
