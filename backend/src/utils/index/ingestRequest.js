from fastapi import FastAPI
from pydantic import BaseModel
from ingest_user import ingest_user_info

app = FastAPI()

class UserIngestRequest(BaseModel):
    content: str
    categoria: str | None = None
    user_id: str | None = None

@app.post("/ingest/user")
def ingest_user(req: UserIngestRequest):
    ingest_user_info(
        content=req.content,
        categoria=req.categoria or "local_usuario",
        user_id=req.user_id
    )
    return {"status": "ok"}
